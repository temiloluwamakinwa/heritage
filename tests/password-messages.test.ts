import assert from 'node:assert/strict';
import { test } from 'node:test';

import { authMessage } from '../src/lib/authMessages.ts';

test('a locked account says how long to wait, rounded up', () => {
  assert.match(authMessage({ code: 'locked', retry_after: 841 }), /15 minutes/);
  assert.match(authMessage({ code: 'locked', retry_after: 30 }), /1 minute\b/);
});

test('known problems get plain words, unknown ones a safe fallback', () => {
  assert.match(authMessage({ code: 'invalid_credentials' }), /email or password/i);
  assert.match(authMessage({ code: 'leaked_password' }), /data leak/);
  assert.match(authMessage({ code: 'captcha_failed' }), /not a robot/);
  assert.match(authMessage({ code: 'over_email_send_rate_limit' }), /emails/);
  assert.equal(authMessage({ code: 'odd', message: 'Server words' }), 'Server words');
  assert.match(authMessage(undefined), /try again/i);
});
