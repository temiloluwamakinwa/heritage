export type AuthFailure = { code?: string; message?: string; retry_after?: number };

/** What to tell the person, in plain words. Never says whether an account exists. */
export function authMessage(f: AuthFailure | undefined): string {
  switch (f?.code) {
    case 'locked': {
      const minutes = Math.max(1, Math.ceil((f.retry_after ?? 900) / 60));
      return `Too many wrong passwords. For safety, sign-in is paused. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
    }
    case 'invalid_credentials':
      return 'That email or password is not right. Please check both and try again.';
    case 'weak_password':
      return 'Use at least 8 characters.';
    case 'leaked_password':
      return 'This password has appeared in a data leak, so bots will try it. Please choose a different one.';
    case 'captcha_failed':
      return 'Please complete the "not a robot" check and try again.';
    case 'over_email_send_rate_limit':
      return 'We have sent too many emails in the last hour. Please try again later.';
    case 'over_request_rate_limit':
      return 'MyRoots is busy. Please wait a few minutes and try again.';
    default:
      return f?.message || 'Something went wrong. Please check your connection and try again.';
  }
}
