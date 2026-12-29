// Runs against a throwaway local Supabase (see .github/workflows/end-to-end.yml), never the live one.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createClient } from '@supabase/supabase-js';

const { API_URL, ANON_KEY, SERVICE_ROLE_KEY, CAPTCHA } = process.env;
assert.ok(/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(API_URL), 'refusing to run against anything but a local backend');

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const client = () => createClient(API_URL, ANON_KEY, options);
const admin = createClient(API_URL, SERVICE_ROLE_KEY, options);
const call = async (name, body) => {
  const res = await fetch(`${API_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON_KEY },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const signIn = (email, password, captcha_token) => call('password-auth', { action: 'sign_in', email, password, captcha_token });
const unique = (name) => `${name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
const PASSWORD = 'a test phrase 7391 kola';

async function existingUser(name) {
  const email = unique(name);
  const { error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  assert.ifError(error);
  return email;
}

if (CAPTCHA) {
  test('with CAPTCHA on, sign-in needs a CAPTCHA token, directly or through the function', async () => {
    const email = await existingUser('captcha');
    assert.equal((await signIn(email, PASSWORD)).body.code, 'captcha_failed');
    const direct = await client().auth.signInWithPassword({ email, password: PASSWORD });
    assert.equal(direct.error?.code, 'captcha_failed');
    assert.equal((await signIn(email, PASSWORD, 'XXXX.DUMMY.TOKEN.XXXX')).status, 200);
  });
} else {
  test('an existing account signs in, stays signed in, and can no longer be guessed directly', async () => {
    const email = await existingUser('existing');
    const first = await signIn(email.toUpperCase(), PASSWORD);
    assert.equal(first.status, 200, JSON.stringify(first.body));

    const app = client();
    const { error } = await app.auth.setSession(first.body);
    assert.ifError(error);
    assert.equal((await app.auth.getUser()).data.user.email, email);
    assert.ifError((await app.auth.refreshSession()).error);

    const direct = await client().auth.signInWithPassword({ email, password: PASSWORD });
    assert.equal(direct.error?.code, 'invalid_credentials');
    assert.equal((await signIn(email, PASSWORD)).status, 200);
  });

  test('a new account made in the app can sign in', async () => {
    const email = unique('new');
    const body = { action: 'sign_up', email, password: PASSWORD, full_name: 'Ada' };
    assert.equal((await call('password-auth', { ...body, password: 'short' })).body.code, 'weak_password');
    const made = await call('password-auth', body);
    assert.equal(made.status, 200, JSON.stringify(made.body));
    assert.equal((await signIn(email, PASSWORD)).status, 200);
  });

  test('guessing locks the account, even for the right password, even in parallel', async () => {
    const email = await existingUser('guessed');
    const replies = await Promise.all(Array.from({ length: 12 }, (_, i) => signIn(email, `wrong ${i}`)));
    const count = (s) => replies.filter((r) => r.status === s).length;
    assert.deepEqual([count(400), count(429)], [5, 7]);
    const locked = await signIn(email, PASSWORD);
    assert.equal(locked.status, 429);
    assert.ok(locked.body.retry_after > 0 && locked.body.retry_after <= 900);
    assert.equal((await signIn(await existingUser('other'), PASSWORD)).status, 200);
  });

  test('saving the same story again never makes a second one', async () => {
    const app = client();
    await app.auth.setSession((await signIn(await existingUser('teller'), PASSWORD)).body);
    const author_id = (await app.auth.getUser()).data.user.id;
    const { data: family, error } = await app.rpc('create_family', { family_name: 'Test' });
    assert.ifError(error);

    // The same calls as src/lib/queue.ts.
    const audio_path = `${family.id}/clip.m4a`;
    const row = { family_id: family.id, author_id, storyteller_name: 'Mama', language: 'yo', audio_path, status: 'uploaded' };
    const save = async () => {
      const up = await app.storage.from('recordings').upload(audio_path, new Blob(['sound']), { contentType: 'audio/mp4', upsert: true });
      assert.ifError(up.error);
      assert.ifError((await app.from('stories').upsert(row, { onConflict: 'audio_path', ignoreDuplicates: true })).error);
      const found = await app.from('stories').select('id, status').eq('audio_path', audio_path).single();
      assert.ifError(found.error);
      return found.data.id;
    };
    const ids = [await save(), ...(await Promise.all([save(), save()]))];
    assert.equal(new Set(ids).size, 1);

    // What the nightly backup relies on to copy a recording and check it arrived whole.
    const [stored] = (await admin.storage.from('recordings').list(family.id)).data;
    assert.equal(stored.metadata.size, 5);
    assert.ok(stored.metadata.eTag);
    const [link] = (await admin.storage.from('recordings').createSignedUrls([audio_path], 60)).data;
    assert.equal(link.path, audio_path);
    assert.equal(await (await fetch(link.signedUrl)).text(), 'sound');

    // The same call as "Save text" in src/app/(tabs)/record.tsx.
    const typed = { ...row, id: crypto.randomUUID(), audio_path: null, transcript_text: 'one', transcript_source: 'human', status: 'transcribed' };
    for (const transcript_text of ['one', 'two']) {
      assert.ifError((await app.from('stories').upsert({ ...typed, transcript_text }).select('id').single()).error);
    }
    const all = await app.from('stories').select('transcript_text, audio_path');
    assert.equal(all.data.length, 2);
    assert.ok(all.data.some((s) => s.transcript_text === 'two'));

    for (const [fn, args] of [['auth_password_pepper', {}], ['auth_password_upgrade', { p_user: author_id, p_secret: 'x' }]]) {
      assert.ok((await app.rpc(fn, args)).error, `${fn} must not be callable from the app`);
    }
  });

  test('the backup export refuses anyone without a pass from the backup job', async () => {
    assert.equal((await call('backup-export', { action: 'database' })).status, 401);
  });
}
