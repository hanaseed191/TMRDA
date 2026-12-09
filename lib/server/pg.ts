import { Pool } from 'pg';
import path from 'path';

const globalForPg = globalThis as unknown as { __tmrdaPgPool?: Pool };

export function getPgPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured for PostgreSQL backend');
  }
  if (!globalForPg.__tmrdaPgPool) {
    globalForPg.__tmrdaPgPool = new Pool({
      connectionString,
      max: 15,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForPg.__tmrdaPgPool;
}

export function getUploadRoot(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
}
