// =====================================================================
// Switchable Data Backend Adapter: Supabase (default) <-> Local PostgreSQL
//
// Switch via environment variable:
//   NEXT_PUBLIC_DATA_BACKEND=supabase   (default — current live production)
//   NEXT_PUBLIC_DATA_BACKEND=postgres   (uses /api/db + /api/upload -> local PG)
// =====================================================================

import { supabase } from './supabase/client';

export type DataBackend = 'supabase' | 'postgres';

export const DATA_BACKEND: DataBackend =
  process.env.NEXT_PUBLIC_DATA_BACKEND === 'postgres' ? 'postgres' : 'supabase';

export const isPostgresBackend = DATA_BACKEND === 'postgres';

type Result<T = unknown> = Promise<{ data: T | null; error: { code?: string; message: string } | null }>;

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

class PgQueryBuilder implements PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }> {
  private table: string;
  private action: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private selectCols?: string;
  private returning = false;
  private values?: unknown;
  private onConflict?: string;
  private filters: Filter[] = [];
  private orders: OrderSpec[] = [];
  private limitCount?: number;
  private singleMode?: 'single' | 'maybeSingle';

  constructor(table: string) {
    this.table = table;
  }

  select(columns = '*') {
    if (this.action === 'select') {
      this.selectCols = columns;
    } else {
      this.returning = true;
      this.selectCols = columns;
    }
    return this;
  }

  insert(values: unknown) {
    this.action = 'insert';
    this.values = values;
    return this;
  }

  update(values: unknown) {
    this.action = 'update';
    this.values = values;
    return this;
  }

  upsert(values: unknown, opts?: { onConflict?: string }) {
    this.action = 'upsert';
    this.values = values;
    this.onConflict = opts?.onConflict;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push({ op: 'eq', col, val });
    return this;
  }

  neq(col: string, val: unknown) {
    this.filters.push({ op: 'neq', col, val });
    return this;
  }

  is(col: string, val: unknown) {
    this.filters.push({ op: 'is', col, val });
    return this;
  }

  in(col: string, val: unknown[]) {
    this.filters.push({ op: 'in', col, val });
    return this;
  }

  contains(col: string, val: unknown) {
    this.filters.push({ op: 'contains', col, val });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      col,
      ascending: opts?.ascending ?? true,
      nullsFirst: opts?.nullsFirst,
    });
    return this;
  }

  limit(n: number) {
    this.limitCount = n;
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle() {
    this.singleMode = 'maybeSingle';
    return this;
  }

  private async execute(): Result<unknown> {
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'query',
          table: this.table,
          action: this.action,
          select: this.selectCols,
          returning: this.returning,
          values: this.values,
          onConflict: this.onConflict,
          filters: this.filters,
          orders: this.orders,
          limit: this.limitCount,
          single: this.singleMode,
        }),
      });
      return await res.json();
    } catch (err: unknown) {
      return { data: null, error: { message: err instanceof Error ? err.message : 'Network error' } };
    }
  }

  then<TResult1 = { data: unknown; error: { code?: string; message: string } | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { code?: string; message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

const pgClient = {
  from(table: string) {
    return new PgQueryBuilder(table);
  },

  async rpc(fn: string, args: Record<string, unknown> = {}): Result<unknown> {
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'rpc', fn, args }),
      });
      return await res.json();
    } catch (err: unknown) {
      return { data: null, error: { message: err instanceof Error ? err.message : 'Network error' } };
    }
  },

  storage: {
    from(_bucket: string) {
      return {
        async upload(filePath: string, file: File) {
          try {
            const fd = new FormData();
            fd.append('path', filePath);
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            return await res.json();
          } catch (err: unknown) {
            return { data: null, error: { message: err instanceof Error ? err.message : 'Upload failed' } };
          }
        },
        getPublicUrl(filePath: string) {
          const clean = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
          return {
            data: {
              publicUrl: `/api/uploads/${clean.split('/').map(encodeURIComponent).join('/')}`,
            },
          };
        },
      };
    },
  },
};

// Export unified client compatible with both Supabase and Local PostgreSQL
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db: typeof supabase = isPostgresBackend ? (pgClient as any) : supabase;
