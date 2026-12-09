import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { isPostgresBackend } from '@/lib/db';
import { getPgPool } from '@/lib/server/pg';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const startTime = Date.now();

    if (isPostgresBackend) {
      const pool = getPgPool();
      await pool.query('SELECT 1');
      return NextResponse.json({
        success: true,
        backend: 'postgres',
        message: 'Local PostgreSQL is alive!',
        timestamp: new Date().toISOString(),
        responseTimeMs: Date.now() - startTime,
      });
    }

    // ทำการ query ตารางขนาดเล็กเพื่อกระตุ้น Supabase Database ให้ active อยู่เสมอ
    const { data, error } = await supabase
      .from('training')
      .select('id')
      .limit(1);

    const duration = Date.now() - startTime;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          backend: 'supabase',
          error: error.message,
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      backend: 'supabase',
      message: 'Supabase is kept alive successfully!',
      timestamp: new Date().toISOString(),
      responseTimeMs: duration,
      dataSample: data,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error occurred';
    return NextResponse.json(
      {
        success: false,
        error: msg,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
