import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createQueue, uploadStory, type StoryRow } from '../src/lib/queueCore.ts';

// Stands in for the server: one row per audio file, as the database now enforces.
function fakeServer() {
  const rows: (StoryRow & { id: string; status: string })[] = [];
  const transcribed: string[] = [];
  let dropNextReply = false;
  return {
    rows,
    transcribed,
    loseNextReply: () => (dropNextReply = true),
    store: {
      putAudio: async () => {},
      insertOnce: async (row: StoryRow) => {
        let found = rows.find((r) => r.audio_path === row.audio_path);
        if (!found) rows.push((found = { ...row, id: `story-${rows.length + 1}`, status: 'uploaded' }));
        if (dropNextReply) {
          dropNextReply = false;
          throw new Error('Network request failed');
        }
        return { id: found.id, status: found.status };
      },
      transcribe: (id: string) => void transcribed.push(id),
    },
  };
}

function memoryStorage<T>(initial: T[] = []) {
  let items = initial;
  return { read: async () => items, write: async (next: T[]) => void (items = next), now: () => items };
}

const rec = (localId: string) => ({ localId, attempts: 0 });
const row = (id: string) => ({ audio_path: `fam/${id}.m4a` }) as StoryRow;

test('a retry after a lost reply does not create a second story', async () => {
  const server = fakeServer();
  const storage = memoryStorage([rec('a')]);
  const queue = createQueue(storage, (item) => uploadStory(server.store, row(item.localId)));

  server.loseNextReply();
  assert.deepEqual(await queue.flush(), { uploaded: 0, remaining: 1 });
  assert.deepEqual(await queue.flush(), { uploaded: 1, remaining: 0 });

  assert.equal(server.rows.length, 1);
  assert.deepEqual(server.transcribed, ['story-1']);
});

test('a retry leaves a story alone once transcription has started', async () => {
  const server = fakeServer();
  server.rows.push({ ...row('a'), id: 'story-1', status: 'transcribed' });
  await uploadStory(server.store, row('a'));
  assert.deepEqual(server.transcribed, []);
});

test('a recording saved while another is uploading stays in the queue', async () => {
  const storage = memoryStorage([rec('a')]);
  let finish = () => {};
  const queue = createQueue(storage, () => new Promise<void>((r) => (finish = r)));

  const flushing = queue.flush();
  await new Promise((r) => setTimeout(r, 5));
  await queue.add(rec('b'));
  finish();
  await flushing;

  assert.deepEqual(storage.now().map((i) => i.localId), ['b']);
});

test('a failed upload is kept and its attempts counted', async () => {
  const storage = memoryStorage([rec('a')]);
  const queue = createQueue(storage, async () => Promise.reject(new Error('offline')));
  await queue.flush();
  assert.deepEqual(storage.now(), [{ localId: 'a', attempts: 1 }]);
});
