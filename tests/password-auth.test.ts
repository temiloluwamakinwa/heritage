import assert from 'node:assert/strict';
import { test } from 'node:test';

import { derivePassword, handlePasswordAuth, type AuthDeps } from '../supabase/functions/password-auth/core.ts';

const PEPPER = 'test-pepper';
const session = { access_token: 'a', refresh_token: 'r' };

function setup(over: Partial<AuthDeps> & { stored?: string } = {}) {
  const calls: string[] = [];
  const { stored = '', ...rest } = over;
  const deps: AuthDeps = {
    pepper: async () => PEPPER,
    begin: async () => ({ allowed: true, attempt_id: 7, retry_after: 0 }),
    release: async (id) => void calls.push(`release ${id}`),
    matches: async (_e, secret) => secret === stored,
    signIn: async (_e, secret) => {
      calls.push(`signIn ${secret}`);
      return secret === stored
        ? { status: 200, body: { ...session, user: { id: 'u1' } } }
        : { status: 400, body: { error_code: 'invalid_credentials' } };
    },
    signUp: async (_e, secret) => {
      calls.push(`signUp ${secret}`);
      return { status: 200, body: { id: 'u1' } };
    },
    upgrade: async (id, secret) => void calls.push(`upgrade ${id} ${secret}`),
    isLeaked: async () => false,
    ...rest,
  };
  return { deps, calls };
}

const signIn = (password: string) => ({ action: 'sign_in', email: ' Ada@Example.com ', password });

test('the server never uses the typed password as the stored one', async () => {
  const derived = await derivePassword(PEPPER, 'correct horse');
  assert.notEqual(derived, 'correct horse');
  assert.equal(derived, await derivePassword(PEPPER, 'correct horse'));
  assert.ok(derived.length <= 72, 'must fit in bcrypt');
});

test('correct password signs in and is not counted as a failure', async () => {
  const derived = await derivePassword(PEPPER, 'correct horse');
  const { deps, calls } = setup({ stored: derived });
  const res = await handlePasswordAuth(signIn('correct horse'), '1.1.1.1', deps);
  assert.equal(res.status, 200);
  assert.equal(res.body.access_token, 'a');
  assert.deepEqual(calls, [`signIn ${derived}`, 'release 7']);
});

test('an account from before the lockout is moved over on its next sign-in', async () => {
  const { deps, calls } = setup({ stored: 'old password' });
  const res = await handlePasswordAuth(signIn('old password'), '1.1.1.1', deps);
  assert.equal(res.status, 200);
  assert.ok(calls.includes(`upgrade u1 ${await derivePassword(PEPPER, 'old password')}`));
});

test('wrong password is refused and stays counted', async () => {
  const { deps, calls } = setup({ stored: 'something else' });
  const res = await handlePasswordAuth(signIn('guess'), '1.1.1.1', deps);
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'invalid_credentials');
  assert.ok(!calls.some((c) => c.startsWith('release')));
});

test('a locked account is refused without checking the password', async () => {
  const { deps, calls } = setup({ stored: 'x', begin: async () => ({ allowed: false, attempt_id: null, retry_after: 600 }) });
  const res = await handlePasswordAuth(signIn('x'), '1.1.1.1', deps);
  assert.equal(res.status, 429);
  assert.deepEqual(res.body, { code: 'locked', retry_after: 600 });
  assert.deepEqual(calls, []);
});

test('a failed CAPTCHA or server fault is not held against the account', async () => {
  for (const reply of [{ status: 400, body: { error_code: 'captcha_failed' } }, { status: 503, body: {} }]) {
    const { deps, calls } = setup({ signIn: async () => reply });
    await handlePasswordAuth(signIn('x'), '1.1.1.1', deps);
    assert.deepEqual(calls, ['release 7']);
  }
});

test('sign-up refuses short and leaked passwords on the server', async () => {
  const body = { action: 'sign_up', email: 'a@b.co', password: '1234567', full_name: 'Ada' };
  const short = setup();
  assert.equal((await handlePasswordAuth(body, '1.1.1.1', short.deps)).body.code, 'weak_password');
  const leaked = setup({ isLeaked: async () => true });
  assert.equal((await handlePasswordAuth({ ...body, password: 'password123' }, '1.1.1.1', leaked.deps)).body.code, 'leaked_password');
  assert.deepEqual([...short.calls, ...leaked.calls], []);
});

test('sign-up stores the derived password, and rejects malformed input', async () => {
  const { deps, calls } = setup();
  const body = { action: 'sign_up', email: 'a@b.co', password: 'long enough', full_name: 'Ada' };
  assert.equal((await handlePasswordAuth(body, '1.1.1.1', deps)).status, 200);
  assert.deepEqual(calls, [`signUp ${await derivePassword(PEPPER, 'long enough')}`]);
  assert.equal((await handlePasswordAuth({ action: 'sign_in', email: 5 }, '1.1.1.1', deps)).status, 400);
  assert.equal((await handlePasswordAuth(null, '1.1.1.1', deps)).status, 400);
});
