import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { createQueue, uploadStory } from './queueCore';
import { RECORDINGS_BUCKET, supabase } from './supabase';
import type { PendingRecording } from './types';

const KEY = 'heritage.pendingRecordings.v1';

/** File extension for an audio mime type. Unknown types fall back to m4a. */
export function extFor(mime: string): string {
  const m = mime.toLowerCase();
  if (m.includes('webm')) return 'webm';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  if (m.includes('wav')) return 'wav';
  if (m.includes('ogg') || m.includes('opus')) return 'ogg';
  if (m.includes('flac')) return 'flac';
  if (m.includes('aac')) return 'aac';
  return 'm4a';
}

export function newLocalId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** A UUID for a story row. crypto.randomUUID is not available in every React Native runtime. */
export function newStoryId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 3) | 8).toString(16);
  });
}

export async function listPending(): Promise<PendingRecording[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as PendingRecording[]) : [];
}

async function savePending(items: PendingRecording[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

/** Copy the recording somewhere the OS will not clean up, then queue it. */
export async function enqueueRecording(
  item: Omit<PendingRecording, 'localId' | 'createdAt' | 'attempts' | 'localUri'> & { sourceUri: string },
): Promise<PendingRecording> {
  const localId = newLocalId();
  let localUri = item.sourceUri;
  if (Platform.OS !== 'web') {
    const ext = extFor(item.mime);
    const dest = new File(Paths.document, `recording-${localId}.${ext}`);
    new File(item.sourceUri).copy(dest);
    localUri = dest.uri;
  }
  const { sourceUri: _ignored, ...rest } = item;
  const entry: PendingRecording = { ...rest, localId, localUri, createdAt: Date.now(), attempts: 0 };
  await queue.add(entry);
  return entry;
}

async function readBytes(item: PendingRecording): Promise<ArrayBuffer | Blob> {
  if (Platform.OS === 'web') {
    const res = await fetch(item.localUri);
    return res.blob();
  }
  return new File(item.localUri).arrayBuffer();
}

/** Upload one queued recording: audio file, story row, then machine transcription. */
async function uploadOne(item: PendingRecording): Promise<void> {
  const path = `${item.familyId}/${item.localId}.${extFor(item.mime)}`;

  await uploadStory(
    {
      putAudio: async () => {
        const { error } = await supabase.storage
          .from(RECORDINGS_BUCKET)
          .upload(path, await readBytes(item), { contentType: item.mime, upsert: true });
        if (error) throw error;
      },
      insertOnce: async (row) => {
        const { error } = await supabase.from('stories').upsert(row, { onConflict: 'audio_path', ignoreDuplicates: true });
        if (error) throw error;
        const { data, error: readErr } = await supabase.from('stories').select('id, status').eq('audio_path', path).single();
        if (readErr) throw readErr;
        return data;
      },
      // Transcription is best effort: the recording is already safe.
      transcribe: (id) => {
        supabase.functions.invoke('transcribe', { body: { story_id: id } }).catch(() => undefined);
      },
    },
    {
      family_id: item.familyId,
      author_id: item.authorId,
      storyteller_name: item.storytellerName,
      language: item.language,
      prompt: item.prompt,
      chapter: item.chapter,
      duration_ms: item.durationMs,
      audio_path: path,
      status: 'uploaded',
    },
  );
}

const queue = createQueue<PendingRecording>({ read: listPending, write: savePending }, uploadOne, (item) => {
  if (Platform.OS === 'web') return;
  try {
    new File(item.localUri).delete();
  } catch {
    // Leaving the file behind is harmless.
  }
});

export const flushQueue = queue.flush;
