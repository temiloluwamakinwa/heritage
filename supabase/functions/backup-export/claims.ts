// Who may export everything: the nightly job in the private backup repository, and nothing else.
// GitHub signs these claims for each run, so there is no password to store or leak.
export const ISSUER = 'https://token.actions.githubusercontent.com';
export const AUDIENCE = 'myroots-backup';

const REQUIRED: Record<string, string> = {
  repository: 'temiloluwamakinwa/myroots-backups',
  // The numeric ids stop someone who re-registers a deleted name from passing as it.
  repository_id: '1517269624',
  repository_owner_id: '357723956',
  repository_visibility: 'private',
  ref: 'refs/heads/main',
};

export function isBackupJob(claims: Record<string, unknown>): boolean {
  return (
    Object.entries(REQUIRED).every(([k, v]) => claims[k] === v) &&
    (claims.event_name === 'schedule' || claims.event_name === 'workflow_dispatch')
  );
}
