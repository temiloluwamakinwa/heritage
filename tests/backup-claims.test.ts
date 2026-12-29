import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isBackupJob } from '../supabase/functions/backup-export/claims.ts';

const good = {
  repository: 'temiloluwamakinwa/myroots-backups',
  repository_id: '1517269624',
  repository_owner_id: '357723956',
  repository_visibility: 'private',
  ref: 'refs/heads/main',
  event_name: 'schedule',
};

test('only the private backup repository, on main, may export data', () => {
  assert.equal(isBackupJob(good), true);
  assert.equal(isBackupJob({ ...good, event_name: 'workflow_dispatch' }), true);
  for (const bad of [
    { repository: 'temiloluwamakinwa/heritage' },
    { repository_id: '1' },
    { repository_owner_id: '1' },
    { repository_visibility: 'public' },
    { ref: 'refs/heads/other' },
    { event_name: 'pull_request' },
  ]) {
    assert.equal(isBackupJob({ ...good, ...bad }), false, JSON.stringify(bad));
  }
  assert.equal(isBackupJob({}), false);
});
