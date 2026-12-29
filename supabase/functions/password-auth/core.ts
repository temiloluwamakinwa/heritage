// Sign-in and sign-up rules, kept free of Deno and Supabase so they can be tested (tests/password-auth.test.ts).
//
// Why this exists: Supabase's own lockout hook needs its Team plan. Counting
// failures here would be pointless if a bot could guess against Supabase's public
// sign-in address instead, so the password Supabase stores is not the one people
// type. It is an HMAC of it, made with a secret only the server holds. Guessing
// typed passwords against the public address can therefore never succeed.

export const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;

type Reply = { status: number; body: Record<string, any> };

export type AuthDeps = {
  pepper: () => Promise<string>;
  /** Counts the attempt before the password is checked, so parallel guesses cannot slip past. */
  begin: (email: string, ip: string) => Promise<{ allowed: boolean; attempt_id: number | null; retry_after: number }>;
  /** Un-counts an attempt that turned out not to be a wrong password. */
  release: (attemptId: number) => Promise<void>;
  matches: (email: string, secret: string) => Promise<boolean>;
  signIn: (email: string, secret: string, captcha?: string) => Promise<Reply>;
  signUp: (email: string, secret: string, fullName: string, redirectTo?: string, captcha?: string) => Promise<Reply>;
  upgrade: (userId: string, secret: string) => Promise<void>;
  isLeaked: (password: string) => Promise<boolean>;
};

export async function derivePassword(pepper: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(password.normalize('NFKC'))));
  return 'v1.' + btoa(String.fromCharCode(...mac)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;

/** Pass on Supabase's reason without its internals. */
function failure(reply: Reply): Reply {
  return {
    status: reply.status >= 400 ? reply.status : 502,
    body: { code: reply.body?.error_code ?? 'unavailable', message: reply.body?.msg ?? reply.body?.message },
  };
}

export async function handlePasswordAuth(input: any, ip: string, deps: AuthDeps): Promise<Reply> {
  if (!input || !isText(input.email, 320) || !isText(input.password, MAX_PASSWORD)) {
    return { status: 400, body: { code: 'invalid_request' } };
  }
  const email = input.email.trim().toLowerCase();
  const password: string = input.password;
  const captcha = isText(input.captcha_token, 4096) ? input.captcha_token : undefined;

  if (input.action === 'sign_up') {
    if (password.length < MIN_PASSWORD) return { status: 422, body: { code: 'weak_password' } };
    if (await deps.isLeaked(password)) return { status: 422, body: { code: 'leaked_password' } };
    const fullName = isText(input.full_name, 200) ? input.full_name.trim() : '';
    const redirectTo = isText(input.redirect_to, 500) ? input.redirect_to : undefined;
    const reply = await deps.signUp(email, await derivePassword(await deps.pepper(), password), fullName, redirectTo, captcha);
    return reply.status < 300 ? reply : failure(reply);
  }

  if (input.action !== 'sign_in') return { status: 400, body: { code: 'invalid_request' } };

  const gate = await deps.begin(email, ip);
  if (!gate.allowed) return { status: 429, body: { code: 'locked', retry_after: gate.retry_after } };

  const derived = await derivePassword(await deps.pepper(), password);
  const current = await deps.matches(email, derived);
  // Accounts made before the lockout still hold the typed password until their next sign-in.
  const reply = await deps.signIn(email, current ? derived : password, captcha);

  const wrongPassword = reply.body?.error_code === 'invalid_credentials';
  if (!wrongPassword && gate.attempt_id !== null) await deps.release(gate.attempt_id);
  if (reply.status >= 300) return failure(reply);
  if (!current) await deps.upgrade(reply.body.user.id, derived);
  return reply;
}
