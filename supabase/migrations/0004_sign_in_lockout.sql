-- Lockout after repeated wrong passwords, enforced on the server by the
-- password-auth function (see supabase/functions/password-auth/core.ts).
--
--   5 wrong passwords for one account from one address in 15 minutes, or
--  20 wrong passwords for one account from anywhere in an hour, or
--  50 wrong passwords from one address in 15 minutes.
--
-- The account-wide limit is higher so a stranger cannot easily lock out the real owner.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.sign_in_attempts (
  id bigint generated always as identity primary key,
  email_hash text not null,
  ip text not null,
  at timestamptz not null default now()
);
create index sign_in_attempts_email_idx on private.sign_in_attempts (email_hash, at);
create index sign_in_attempts_ip_idx on private.sign_in_attempts (ip, at);

-- Public, non-secret settings. captcha_site_key switches the CAPTCHA box on in the app.
create table private.settings (key text primary key, value text not null);

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'password_pepper') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'password_pepper',
      'Used by password-auth. If this is lost or changed, no password works.'
    );
  end if;
end;
$$;

create function public.auth_password_pepper() returns text
language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'password_pepper';
$$;

create function public.auth_captcha_site_key() returns text
language sql stable security definer set search_path = '' as $$
  select value from private.settings where key = 'captcha_site_key';
$$;

create function public.auth_sign_in_begin(p_email text, p_ip text)
returns table (allowed boolean, attempt_id bigint, retry_after integer)
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := encode(extensions.digest(p_email, 'sha256'), 'hex');
  v_until timestamptz;
begin
  -- One attempt at a time per account, so parallel guesses are all counted.
  perform pg_advisory_xact_lock(hashtextextended(v_email, 0));
  delete from private.sign_in_attempts a where a.at < now() - interval '1 day';

  -- Each limit lifts when the oldest attempt that still counts ages out.
  select max(t.until) into v_until from (
    (select a.at + interval '15 minutes' as until from private.sign_in_attempts a
      where a.email_hash = v_email and a.ip = p_ip order by a.at desc offset 4 limit 1)
    union all
    (select a.at + interval '1 hour' from private.sign_in_attempts a
      where a.email_hash = v_email order by a.at desc offset 19 limit 1)
    union all
    (select a.at + interval '15 minutes' from private.sign_in_attempts a
      where a.ip = p_ip order by a.at desc offset 49 limit 1)
  ) t;

  if v_until > now() then
    return query select false, null::bigint, ceil(extract(epoch from v_until - now()))::integer;
    return;
  end if;

  insert into private.sign_in_attempts (email_hash, ip) values (v_email, p_ip) returning id into attempt_id;
  allowed := true;
  retry_after := 0;
  return next;
end;
$$;

create function public.auth_sign_in_release(p_attempt bigint) returns void
language sql security definer set search_path = '' as $$
  delete from private.sign_in_attempts where id = p_attempt;
$$;

create function public.auth_password_matches(p_email text, p_secret text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  v_hash text;
begin
  select u.encrypted_password into v_hash from auth.users u
   where u.email = p_email and not u.is_sso_user limit 1;
  -- Do the same work for unknown addresses, so timing does not reveal who has an account.
  if coalesce(v_hash, '') = '' then
    perform extensions.crypt(p_secret, '$2a$10$abcdefghijklmnopqrstuu');
    return false;
  end if;
  return extensions.crypt(p_secret, v_hash) = v_hash;
end;
$$;

create function public.auth_password_upgrade(p_user uuid, p_secret text) returns void
language sql security definer set search_path = '' as $$
  update auth.users set encrypted_password = extensions.crypt(p_secret, extensions.gen_salt('bf', 10)), updated_at = now()
   where id = p_user;
$$;

-- Only the server functions may call these. Supabase grants new functions to the app's roles by default.
revoke execute on function
  public.auth_password_pepper(),
  public.auth_captcha_site_key(),
  public.auth_sign_in_begin(text, text),
  public.auth_sign_in_release(bigint),
  public.auth_password_matches(text, text),
  public.auth_password_upgrade(uuid, text)
from public, anon, authenticated;
grant execute on function
  public.auth_password_pepper(),
  public.auth_captcha_site_key(),
  public.auth_sign_in_begin(text, text),
  public.auth_sign_in_release(bigint),
  public.auth_password_matches(text, text),
  public.auth_password_upgrade(uuid, text)
to service_role;
