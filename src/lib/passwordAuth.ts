import { authMessage, type AuthFailure } from './authMessages';
import { supabase } from './supabase';

export class AuthError extends Error {
  code?: string;
  constructor(failure: AuthFailure | undefined) {
    super(authMessage(failure));
    this.code = failure?.code;
  }
}

/** Passwords go through our own function, which counts wrong guesses and locks the account. */
async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('password-auth', { body });
  if (!error) return data as T;
  // On a refusal the reason is in the reply; on a dropped connection there is no reply.
  const reply = (error as { context?: Response }).context;
  throw new AuthError(typeof reply?.json === 'function' ? await reply.json().catch(() => undefined) : undefined);
}

export async function signInWithPassword(email: string, password: string, captchaToken?: string) {
  const session = await call<{ access_token: string; refresh_token: string }>({
    action: 'sign_in',
    email,
    password,
    captcha_token: captchaToken,
  });
  const { error } = await supabase.auth.setSession({ access_token: session.access_token, refresh_token: session.refresh_token });
  if (error) throw error;
}

export async function signUpWithPassword(p: { email: string; password: string; fullName: string; redirectTo?: string; captchaToken?: string }) {
  await call({
    action: 'sign_up',
    email: p.email,
    password: p.password,
    full_name: p.fullName,
    redirect_to: p.redirectTo,
    captcha_token: p.captchaToken,
  });
}

export async function captchaSiteKey(): Promise<string | null> {
  return (await call<{ captcha_site_key: string | null }>({ action: 'config' })).captcha_site_key;
}
