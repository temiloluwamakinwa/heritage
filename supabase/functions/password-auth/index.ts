// The only way to sign in or sign up with a password. See core.ts for the rules.
//
// POST { action: 'config' }                                    -> { captcha_site_key }
// POST { action: 'sign_in', email, password, captcha_token? }  -> a Supabase session
// POST { action: 'sign_up', email, password, full_name, redirect_to?, captcha_token? }
//
// CAPTCHA itself is checked by Supabase Auth once it is switched on in the dashboard.
import { createClient } from 'npm:@supabase/supabase-js@2';

import { handlePasswordAuth, type AuthDeps } from './core.ts';

const ALLOWED_ORIGINS = new Set([
  'https://myroots.expo.app',
  'http://localhost:8081',
  'http://localhost:19006',
  'http://localhost:3000',
]);

const url = Deno.env.get('SUPABASE_URL')!;
const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await admin.rpc(name, args);
  if (error) throw new Error(`${name}: ${error.message}`);
  return data as T;
}

async function auth(path: string, body: unknown) {
  const res = await fetch(`${url}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

let pepper: Promise<string> | undefined;

const deps: AuthDeps = {
  pepper: () => (pepper ??= rpc<string>('auth_password_pepper').catch((e) => ((pepper = undefined), Promise.reject(e)))),
  begin: async (email, ip) => (await rpc<any[]>('auth_sign_in_begin', { p_email: email, p_ip: ip }))[0],
  release: (id) => rpc('auth_sign_in_release', { p_attempt: id }),
  matches: (email, secret) => rpc('auth_password_matches', { p_email: email, p_secret: secret }),
  upgrade: (id, secret) => rpc('auth_password_upgrade', { p_user: id, p_secret: secret }),
  signIn: (email, password, captcha) =>
    auth('token?grant_type=password', { email, password, gotrue_meta_security: { captcha_token: captcha } }),
  signUp: (email, password, full_name, redirectTo, captcha) =>
    auth(`signup${redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : ''}`, {
      email,
      password,
      data: { full_name },
      gotrue_meta_security: { captcha_token: captcha },
    }),
  // haveibeenpwned.com sees only the first five characters of the password's hash. If it is down, carry on.
  isLeaked: async (password) => {
    try {
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password)));
      const hex = [...hash].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      const res = await fetch(`https://api.pwnedpasswords.com/range/${hex.slice(0, 5)}`, {
        headers: { 'Add-Padding': 'true' },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return false;
      return (await res.text()).split('\n').some((line) => {
        const [suffix, count] = line.trim().split(':');
        return suffix === hex.slice(5) && Number(count) > 0;
      });
    } catch {
      return false;
    }
  },
};

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const cors = {
    'Access-Control-Allow-Origin': origin && ALLOWED_ORIGINS.has(origin) ? origin : 'https://myroots.expo.app',
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ code: 'invalid_request' }, 405);

  try {
    const input = await req.json().catch(() => null);
    if (input?.action === 'config') return json({ captcha_site_key: await rpc('auth_captcha_site_key') });
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
    const { status, body } = await handlePasswordAuth(input, ip, deps);
    return json(body, status);
  } catch (e) {
    console.error('password-auth failed:', e instanceof Error ? e.message : 'unknown error');
    return json({ code: 'unavailable' }, 503);
  }
});
