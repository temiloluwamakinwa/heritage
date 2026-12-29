// Read-only export for the nightly backup (see github.com/temiloluwamakinwa/myroots-backups).
//
// POST { action: 'database' }          -> every table as JSON, plus the list of stored recordings
// POST { action: 'files', paths: [] }  -> short-lived download links, at most 100 at a time
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@6';
import postgres from 'npm:postgres@3';

import { AUDIENCE, isBackupJob, ISSUER } from './claims.ts';

const jwks = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks`));
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function exportDatabase() {
  const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { max: 1, prepare: false });
  try {
    // One snapshot, so tables cannot disagree with each other.
    return await sql.begin('isolation level repeatable read read only', async (tx) => {
      const tables = await tx`
        select n.nspname as schema, c.relname as name,
          (select json_agg(json_build_object('name', a.attname, 'type', format_type(a.atttypid, a.atttypmod)) order by a.attnum)
             from pg_attribute a
            where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped and a.attgenerated = '') as columns
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where c.relkind = 'r'
          and (n.nspname = 'public' or (n.nspname, c.relname) in (('auth','users'), ('auth','identities'), ('storage','buckets'), ('storage','objects')))
        order by 1, 2`;
      const out = [];
      for (const t of tables) {
        const [{ rows }] = await tx`
          select coalesce(json_agg(x), '[]'::json) as rows
          from (select ${tx(t.columns.map((c: { name: string }) => c.name))} from ${tx(t.schema)}.${tx(t.name)}) x`;
        out.push({ ...t, rows });
      }
      // Without this secret nobody's password would work after a restore.
      const [pepper] = await tx`select decrypted_secret as value from vault.decrypted_secrets where name = 'password_pepper'`;
      return { format: 1, exported_at: new Date().toISOString(), tables: out, secrets: { password_pepper: pepper?.value ?? null } };
    });
  } finally {
    await sql.end();
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
  try {
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
    const { payload } = await jwtVerify(token, jwks, { issuer: ISSUER, audience: AUDIENCE, algorithms: ['RS256'] });
    if (!isBackupJob(payload)) throw new Error('wrong job');
  } catch {
    return json({ error: 'Not allowed' }, 401);
  }

  try {
    const { action, paths } = await req.json();
    if (action === 'database') return json(await exportDatabase());
    if (action === 'files' && Array.isArray(paths) && paths.length > 0 && paths.length <= 100) {
      const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      const { data, error } = await admin.storage.from('recordings').createSignedUrls(paths, 900);
      if (error) throw error;
      return json({ files: data.map((d) => ({ path: d.path, url: d.signedUrl, error: d.error })) });
    }
    return json({ error: 'Bad request' }, 400);
  } catch (e) {
    console.error('backup-export failed:', e instanceof Error ? e.message : 'unknown error');
    return json({ error: 'Export failed' }, 500);
  }
});
