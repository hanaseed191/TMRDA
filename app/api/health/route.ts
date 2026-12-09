import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Lightweight health check for Render / uptime pingers (e.g. every 10 minutes).
 * Intentionally does NOT query Supabase so frequent pings never consume DB quota.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: 'tmrda-web',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
