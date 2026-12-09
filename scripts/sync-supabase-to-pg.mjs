#!/usr/bin/env node
/**
 * Sync all TMRDA tables from Supabase -> Standalone PostgreSQL (DATABASE_URL).
 * Safe to re-run (uses ON CONFLICT DO UPDATE and resets all SERIAL sequences).
 *
 * Usage:
 *   DATABASE_URL=postgresql://postgres:PASS@127.0.0.1:5432/tmrda node scripts/sync-supabase-to-pg.mjs
 */

import pg from 'pg';

const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iccvbxlfntrkqzdhgzqn.supabase.co'
)
  .replace(/\/rest\/v1\/?$/, '')
  .replace(/\/+$/, '');

const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImljY3ZieGxmbnRya3F6ZGhnenFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwNDc5OTMsImV4cCI6MjEwMDYyMzk5M30.HIFaJCqKRg2y7ZnPK0wuEjoZdXe-GMSS3rsl_kjv-y4';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('Error: DATABASE_URL environment variable is required.');
  process.exit(1);
}

const USER_COLUMNS = [
  'id', 'th_human_number', 'title_th', 'first_name_th', 'last_name_th',
  'title_en', 'first_name_en', 'last_name_en', 'gender_id', 'sex_name',
  'nationality_name', 'birth_day', 'phone_number', 'email', 'house_number',
  'house_group', 'road_name', 'alley_name', 'province_name', 'district_name',
  'subdistrict_name', 'zip_code', 'education_level', 'branch_name',
  'physical_id', 'disability_types', 'id_photo_file_pathname',
  'identification_file_pathname', 'eq_file_pathname', 'is_allowed',
  'is_admin', 'role', 'position_title', 'created_at',
].join(',');

const JSONB_COLS = new Set([
  'questions',
  'practical_items',
  'question_snapshot',
  'answers',
  'manual_scores',
  'item_scores',
  'data',
]);

// Known seed/demo account passwords (since password_hash is column-restricted on Supabase anon key)
const KNOWN_PASSWORDS = {
  '1111111111111': 'admin123',
  '3333333333333': 'director123',
  '4444444444441': 'evaluator123',
  '4444444444442': 'evaluator123',
  '4444444444443': 'evaluator123',
  '1234567890123': 'user123',
  '1101700230708': 'test1234',
  '3100400123456': 'test1234',
  '1509900456789': 'test1234',
  '3401200789017': 'test1234',
  '5100300567898': 'test1234',
};

const TABLES = [
  { name: 'users', select: USER_COLUMNS, conflict: 'id' },
  { name: 'training', select: '*', conflict: 'id' },
  { name: 'test_form', select: '*', conflict: 'id' },
  { name: 'practical_rounds', select: '*', conflict: 'id' },
  { name: 'apply_training', select: '*', conflict: 'id' },
  { name: 'histories_labor', select: '*', conflict: 'id' },
  { name: 'exam_attempts', select: '*', conflict: 'id' },
  { name: 'practical_scores', select: '*', conflict: 'id' },
  { name: 'site_settings', select: '*', conflict: 'id' },
  { name: 'site_covers', select: '*', conflict: 'id' },
  { name: 'site_posts', select: '*', conflict: 'id' },
  { name: 'site_mou_partners', select: '*', conflict: 'id' },
  { name: 'site_documents', select: '*', conflict: 'id' },
];

async function fetchTable(table, select) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=${encodeURIComponent(select)}&limit=10000`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase GET ${table} failed (${res.status}): ${body}`);
  }
  return await res.json();
}

async function getPgColumns(client, table) {
  const res = await client.query(
    `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1`,
    [table]
  );
  return new Set(res.rows.map((r) => r.column_name));
}

async function sync() {
  const pool = new pg.Pool({ connectionString: DATABASE_URL });
  const client = await pool.connect();

  try {
    console.log(`Connecting to PostgreSQL and syncing from ${SUPABASE_URL}...`);
    await client.query('BEGIN');

    for (const t of TABLES) {
      const rows = await fetchTable(t.name, t.select);
      const pgCols = await getPgColumns(client, t.name);
      let count = 0;

      for (const row of rows) {
        const cols = Object.keys(row).filter((c) => pgCols.has(c) && row[c] !== undefined);
        if (cols.length === 0) continue;

        const params = [];
        const placeholders = cols.map((c) => {
          const v = row[c];
          params.push(v === null ? null : JSONB_COLS.has(c) ? JSON.stringify(v) : v);
          return JSONB_COLS.has(c) ? `$${params.length}::jsonb` : `$${params.length}`;
        });

        const qCols = cols.map((c) => `"${c}"`).join(', ');
        const updates = cols
          .filter((c) => c !== t.conflict)
          .map((c) => `"${c}" = EXCLUDED."${c}"`)
          .join(', ');

        const sql = `INSERT INTO "${t.name}" (${qCols}) VALUES (${placeholders.join(', ')}) ON CONFLICT ("${t.conflict}") DO UPDATE SET ${updates}`;
        await client.query(sql, params);
        count++;
      }

      // Advance SERIAL sequence past max(id)
      if (pgCols.has('id') && t.name !== 'site_settings') {
        await client.query(
          `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT MAX(id) FROM "${t.name}"), 1), true)`,
          [t.name]
        );
      }

      console.log(`  ✓ ${t.name.padEnd(20)} synced ${count} rows`);
    }

    // Populate bcrypt password hashes for migrated users that don't yet have a bcrypt hash
    for (const [citizenId, pw] of Object.entries(KNOWN_PASSWORDS)) {
      await client.query(
        `UPDATE users
            SET password_hash = extensions.crypt($1, extensions.gen_salt('bf'))
          WHERE th_human_number = $2
            AND (password_hash IS NULL OR password_hash NOT LIKE '$2%')`,
        [pw, citizenId]
      );
    }
    await client.query(
      `UPDATE users
          SET password_hash = extensions.crypt('password123', extensions.gen_salt('bf'))
        WHERE password_hash IS NULL OR password_hash NOT LIKE '$2%'`
    );

    await client.query('COMMIT');
    console.log('✅ Sync from Supabase to PostgreSQL completed cleanly!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Sync failed:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

sync();
