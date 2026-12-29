// The upload queue's logic, free of React Native so it can be tested directly (tests/queue.test.ts).

export type StoryRow = {
  family_id: string;
  author_id: string;
  storyteller_name: string;
  language: string;
  prompt: string | null;
  chapter: string;
  duration_ms: number;
  audio_path: string;
  status: 'uploaded';
};

export type StoryStore = {
  putAudio: () => Promise<void>;
  /** Insert the row, or return the one already saved for the same audio_path. */
  insertOnce: (row: StoryRow) => Promise<{ id: string; status: string }>;
  transcribe: (id: string) => void;
};

/**
 * Safe to repeat: the audio path is fixed when the recording is made, and the
 * database allows one story per path, so a retry finds the first copy.
 */
export async function uploadStory(store: StoryStore, row: StoryRow): Promise<void> {
  await store.putAudio();
  const story = await store.insertOnce(row);
  if (story.status === 'uploaded') store.transcribe(story.id);
}

type Item = { localId: string; attempts: number };
type Storage<T> = { read: () => Promise<T[]>; write: (items: T[]) => Promise<void> };

export function createQueue<T extends Item>(
  storage: Storage<T>,
  upload: (item: T) => Promise<void>,
  onUploaded: (item: T) => void = () => {},
) {
  let flushing = false;
  let last: Promise<unknown> = Promise.resolve();

  // One read-change-write at a time, so adding and removing cannot undo each other.
  function change(fn: (items: T[]) => T[]): Promise<void> {
    const run = last.then(async () => storage.write(fn(await storage.read())));
    last = run.catch(() => undefined);
    return run;
  }

  return {
    add: (item: T) => change((items) => [...items, item]),

    /** Try to upload everything waiting. Safe to call repeatedly. */
    async flush(): Promise<{ uploaded: number; remaining: number }> {
      if (flushing) return { uploaded: 0, remaining: (await storage.read()).length };
      flushing = true;
      let uploaded = 0;
      try {
        for (const item of await storage.read()) {
          try {
            await upload(item);
          } catch {
            await change((items) => items.map((i) => (i.localId === item.localId ? { ...i, attempts: i.attempts + 1 } : i)));
            continue;
          }
          uploaded += 1;
          await change((items) => items.filter((i) => i.localId !== item.localId));
          onUploaded(item);
        }
        return { uploaded, remaining: (await storage.read()).length };
      } finally {
        flushing = false;
      }
    },
  };
}
