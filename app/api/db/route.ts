import { NextResponse } from 'next/server';
import { getPgPool } from '@/lib/server/pg';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ALLOWED_TABLES = new Set([
  'users',
  'gender_list',
  'training',
  'apply_training',
  'histories_labor',
  'test_form',
  'exam_attempts',
  'practical_rounds',
  'practical_scores',
  'site_settings',
  'site_covers',
  'site_posts',
  'site_mou_partners',
  'site_documents',
]);

// Columns that hold JSONB values (must be JSON.stringify'd when sending JS arrays/objects via node-postgres)
const JSONB_COLUMNS = new Set([
  'questions',
  'practical_items',
  'question_snapshot',
  'answers',
  'manual_scores',
  'item_scores',
  'data',
]);

// Explicitly allowed RPC functions with ordered parameter definitions & casts
const RPC_SIGNATURES: Record<string, { name: string; cast: string; isJson?: boolean }[]> = {
  tmrda_login: [
    { name: 'p_identifier', cast: 'text' },
    { name: 'p_password', cast: 'text' },
  ],
  tmrda_register: [
    { name: 'p_data', cast: 'jsonb', isJson: true },
    { name: 'p_password', cast: 'text' },
  ],
  tmrda_session: [{ name: 'p_token', cast: 'uuid' }],
  tmrda_logout: [{ name: 'p_token', cast: 'uuid' }],
  tmrda_change_password: [
    { name: 'p_token', cast: 'uuid' },
    { name: 'p_old', cast: 'text' },
    { name: 'p_new', cast: 'text' },
  ],
  tmrda_admin_save_user: [
    { name: 'p_token', cast: 'uuid' },
    { name: 'p_user_id', cast: 'int' },
    { name: 'p_data', cast: 'jsonb', isJson: true },
    { name: 'p_password', cast: 'text' },
  ],
  tmrda_submit_results: [
    { name: 'p_token', cast: 'uuid' },
    { name: 'p_rows', cast: 'jsonb', isJson: true },
  ],
  tmrda_recall_results: [
    { name: 'p_token', cast: 'uuid' },
    { name: 'p_application_ids', cast: 'int[]' },
  ],
  tmrda_decide_results: [
    { name: 'p_token', cast: 'uuid' },
    { name: 'p_application_ids', cast: 'int[]' },
    { name: 'p_decision', cast: 'text' },
    { name: 'p_note', cast: 'text' },
  ],
  tmrda_increment_doc_download: [{ name: 'p_doc_id', cast: 'int' }],
};

const SAFE_IDENT = /^[a-z_][a-z0-9_]*$/i;

function assertIdent(col: string): string {
  const c = col.trim();
  if (!SAFE_IDENT.test(c)) throw new Error(`Invalid identifier: ${col}`);
  return `"${c}"`;
}

function buildSelectClause(table: string, select?: string): string {
  if (!select || select.trim() === '*') {
    if (table === 'users') {
      // Never expose password_hash even if select('*') is ever sent
      return [
        'id', 'th_human_number', 'title_th', 'first_name_th', 'last_name_th',
        'title_en', 'first_name_en', 'last_name_en', 'gender_id', 'sex_name',
        'nationality_name', 'birth_day', 'phone_number', 'email', 'house_number',
        'house_group', 'road_name', 'alley_name', 'province_name', 'district_name',
        'subdistrict_name', 'zip_code', 'education_level', 'branch_name',
        'physical_id', 'disability_types', 'id_photo_file_pathname',
        'identification_file_pathname', 'eq_file_pathname', 'is_allowed',
        'is_admin', 'role', 'position_title', 'created_at',
      ]
        .map((c) => `"${c}"`)
        .join(', ');
    }
    return '*';
  }
  const cols = select
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (table === 'users' && cols.some((c) => c.toLowerCase() === 'password_hash')) {
    throw new Error('Column password_hash is restricted');
  }
  return cols.map(assertIdent).join(', ');
}

function encodeValue(col: string, val: unknown): unknown {
  if (val === undefined) return null;
  if (val === null) return null;
  if (JSONB_COLUMNS.has(col)) return JSON.stringify(val);
  return val;
}

interface Filter {
  op: 'eq' | 'neq' | 'in' | 'contains' | 'is';
  col: string;
  val: unknown;
}

interface OrderSpec {
  col: string;
  ascending: boolean;
  nullsFirst?: boolean;
}

interface DbPayload {
  kind: 'query' | 'rpc';
  // RPC
  fn?: string;
  args?: Record<string, unknown>;
  // Query
  table?: string;
  action?: 'select' | 'insert' | 'update' | 'upsert' | 'delete';
  select?: string;
  returning?: boolean;
  values?: unknown;
  onConflict?: string;
  filters?: Filter[];
  orders?: OrderSpec[];
  limit?: number;
  single?: 'single' | 'maybeSingle';
}

function buildWhere(filters: Filter[] | undefined, params: unknown[]): string {
  if (!filters || filters.length === 0) return '';
  const parts: string[] = [];
  for (const f of filters) {
    const col = assertIdent(f.col);
    if (f.op === 'eq') {
      if (f.val === null) {
        parts.push(`${col} IS NULL`);
      } else {
        params.push(f.val);
        parts.push(`${col} = $${params.length}`);
      }
    } else if (f.op === 'neq') {
      if (f.val === null) {
        parts.push(`${col} IS NOT NULL`);
      } else {
        params.push(f.val);
        parts.push(`${col} IS DISTINCT FROM $${params.length}`);
      }
    } else if (f.op === 'is') {
      if (f.val === null) parts.push(`${col} IS NULL`);
      else {
        params.push(f.val);
        parts.push(`${col} IS $${params.length}`);
      }
    } else if (f.op === 'in') {
      const arr = Array.isArray(f.val) ? f.val : [];
      if (arr.length === 0) {
        parts.push('FALSE');
      } else {
        const placeholders = arr.map((v) => {
          params.push(v);
          return `$${params.length}`;
        });
        parts.push(`${col} IN (${placeholders.join(', ')})`);
      }
    } else if (f.op === 'contains') {
      params.push(f.val);
      parts.push(`${col} @> $${params.length}`);
    }
  }
  return parts.length ? ` WHERE ${parts.join(' AND ')}` : '';
}

function buildOrder(orders?: OrderSpec[]): string {
  if (!orders || orders.length === 0) return '';
  const clauses = orders.map((o) => {
    const dir = o.ascending ? 'ASC' : 'DESC';
    const nulls = o.nullsFirst === true ? ' NULLS FIRST' : o.nullsFirst === false ? ' NULLS LAST' : '';
    return `${assertIdent(o.col)} ${dir}${nulls}`;
  });
  return ` ORDER BY ${clauses.join(', ')}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as DbPayload;
    const pool = getPgPool();

    // -----------------------------------------------------------------
    // RPC execution
    // -----------------------------------------------------------------
    if (body.kind === 'rpc') {
      const fn = body.fn || '';
      const sig = RPC_SIGNATURES[fn];
      if (!sig) {
        return NextResponse.json({ data: null, error: { message: `RPC not allowed: ${fn}` } }, { status: 400 });
      }
      const args = body.args || {};
      const params: unknown[] = [];
      const placeholders = sig.map((p) => {
        const raw = args[p.name];
        const val = raw === undefined ? null : p.isJson && raw !== null ? JSON.stringify(raw) : raw;
        params.push(val);
        return `$${params.length}::${p.cast}`;
      });
      const sql = `SELECT "${fn}"(${placeholders.join(', ')}) AS result`;
      const res = await pool.query(sql, params);
      const result = res.rows[0]?.result ?? null;
      return NextResponse.json({ data: result, error: null });
    }

    // -----------------------------------------------------------------
    // Table query execution
    // -----------------------------------------------------------------
    const table = body.table || '';
    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json({ data: null, error: { message: `Table not allowed: ${table}` } }, { status: 400 });
    }
    const qTable = assertIdent(table);
    const params: unknown[] = [];
    let sql = '';

    if (body.action === 'select') {
      const sel = buildSelectClause(table, body.select);
      sql = `SELECT ${sel} FROM ${qTable}${buildWhere(body.filters, params)}${buildOrder(body.orders)}`;
      if (typeof body.limit === 'number' && body.limit > 0) {
        params.push(body.limit);
        sql += ` LIMIT $${params.length}`;
      }
    } else if (body.action === 'insert' || body.action === 'upsert') {
      const rows = (Array.isArray(body.values) ? body.values : [body.values]).filter(Boolean) as Record<
        string,
        unknown
      >[];
      if (rows.length === 0) {
        return NextResponse.json({ data: [], error: null });
      }
      const colNames = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      if (table === 'users' && colNames.includes('password_hash')) {
        throw new Error('Direct password_hash write is restricted');
      }
      const qCols = colNames.map(assertIdent).join(', ');
      const rowPlaceholders = rows.map((row) => {
        const ph = colNames.map((c) => {
          params.push(encodeValue(c, row[c]));
          return JSONB_COLUMNS.has(c) ? `$${params.length}::jsonb` : `$${params.length}`;
        });
        return `(${ph.join(', ')})`;
      });
      sql = `INSERT INTO ${qTable} (${qCols}) VALUES ${rowPlaceholders.join(', ')}`;

      if (body.action === 'upsert') {
        const conflictCols = (body.onConflict || 'id')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const conflictSet = new Set(conflictCols);
        const updateCols = colNames.filter((c) => !conflictSet.has(c));
        const qConflict = conflictCols.map(assertIdent).join(', ');
        if (updateCols.length > 0) {
          const setClause = updateCols.map((c) => `${assertIdent(c)} = EXCLUDED.${assertIdent(c)}`).join(', ');
          sql += ` ON CONFLICT (${qConflict}) DO UPDATE SET ${setClause}`;
        } else {
          sql += ` ON CONFLICT (${qConflict}) DO NOTHING`;
        }
      }
      if (body.returning) {
        sql += ` RETURNING ${buildSelectClause(table, body.select)}`;
      }
    } else if (body.action === 'update') {
      const patch = (body.values || {}) as Record<string, unknown>;
      const colNames = Object.keys(patch).filter((k) => patch[k] !== undefined);
      if (table === 'users' && colNames.includes('password_hash')) {
        throw new Error('Direct password_hash update is restricted');
      }
      if (colNames.length === 0) {
        return NextResponse.json({ data: body.single ? null : [], error: null });
      }
      const setClause = colNames
        .map((c) => {
          params.push(encodeValue(c, patch[c]));
          return `${assertIdent(c)} = ${JSONB_COLUMNS.has(c) ? `$${params.length}::jsonb` : `$${params.length}`}`;
        })
        .join(', ');
      sql = `UPDATE ${qTable} SET ${setClause}${buildWhere(body.filters, params)}`;
      if (body.returning) {
        sql += ` RETURNING ${buildSelectClause(table, body.select)}`;
      }
    } else if (body.action === 'delete') {
      sql = `DELETE FROM ${qTable}${buildWhere(body.filters, params)}`;
      if (body.returning) {
        sql += ` RETURNING ${buildSelectClause(table, body.select)}`;
      }
    } else {
      return NextResponse.json({ data: null, error: { message: 'Unsupported action' } }, { status: 400 });
    }

    const res = await pool.query(sql, params);

    if (body.single === 'single') {
      if (res.rows.length === 0) {
        return NextResponse.json({
          data: null,
          error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
        });
      }
      return NextResponse.json({ data: res.rows[0], error: null });
    }
    if (body.single === 'maybeSingle') {
      return NextResponse.json({ data: res.rows[0] ?? null, error: null });
    }

    return NextResponse.json({ data: res.rows, error: null });
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    return NextResponse.json({
      data: null,
      error: { code: e?.code || 'PG_ERROR', message: e?.message || 'Database error' },
    });
  }
}
