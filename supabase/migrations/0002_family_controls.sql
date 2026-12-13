-- Harden family access: longer invite codes, a way to rotate a leaked code,
-- and a way to leave a family or remove a member. Security fix (Dec 2026):
-- the old 6-character hex-ish code (~16.7M combinations) was guessable, and
-- there was no way to undo someone joining.

-- A readable 10-character code (A-Z/2-9, no 0/O/1/I) from a 32-symbol alphabet:
-- 32^10 (~1.1e15) combinations, far beyond anything worth guessing over the API.
create or replace function public.generate_invite_code() returns text
language plpgsql as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  i int;
begin
  for i in 1..10 loop
    code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
  end loop;
  return code;
end;
$$;

alter table public.families alter column invite_code set default public.generate_invite_code();

-- Rotate every existing code to the new, longer format.
update public.families set invite_code = public.generate_invite_code();

-- Owner-only: rotate the code (e.g. if it was shared somewhere it shouldn't have been).
create or replace function public.regenerate_invite_code(fid uuid) returns public.families
language plpgsql security definer set search_path = public as $$
declare f public.families;
begin
  if not exists (select 1 from public.family_members where family_id = fid and user_id = auth.uid() and role = 'owner') then
    raise exception 'Only the family owner can do that';
  end if;
  update public.families set invite_code = public.generate_invite_code() where id = fid returning * into f;
  return f;
end;
$$;

-- Any member can remove themselves. An owner can only leave once no other
-- members remain, so a family never loses its last owner silently.
create or replace function public.leave_family(fid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare my_role text; others int;
begin
  select role into my_role from public.family_members where family_id = fid and user_id = auth.uid();
  if my_role is null then raise exception 'You are not a member of that family'; end if;
  select count(*) into others from public.family_members where family_id = fid and user_id <> auth.uid();
  if my_role = 'owner' and others > 0 then
    raise exception 'Remove the other members first, or regenerate the invite code, before you leave';
  end if;
  delete from public.family_members where family_id = fid and user_id = auth.uid();
end;
$$;

-- Owner-only: remove a member who joined by mistake or whose code leaked.
create or replace function public.remove_family_member(fid uuid, target_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.family_members where family_id = fid and user_id = auth.uid() and role = 'owner') then
    raise exception 'Only the family owner can do that';
  end if;
  if target_user = auth.uid() then raise exception 'Use "leave family" to remove yourself'; end if;
  delete from public.family_members where family_id = fid and user_id = target_user and role = 'member';
end;
$$;

-- Postgres grants EXECUTE on new functions to PUBLIC by default, which meant
-- these were reachable even by a caller with no session at all (they just hit
-- the "not signed in" check inside). Lock that down so only a signed-in app
-- user can call them.
revoke execute on function
  public.is_family_member(uuid),
  public.create_family(text),
  public.join_family(text),
  public.generate_invite_code(),
  public.regenerate_invite_code(uuid),
  public.leave_family(uuid),
  public.remove_family_member(uuid, uuid)
from public;

grant execute on function
  public.is_family_member(uuid),
  public.create_family(text),
  public.join_family(text),
  public.regenerate_invite_code(uuid),
  public.leave_family(uuid),
  public.remove_family_member(uuid, uuid)
to authenticated;
