import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getUploadRoot } from '@/lib/server/pg';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const relRaw = String(form.get('path') || '').replace(/\\/g, '/').replace(/^\/+/, '');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: { message: 'Missing file' } }, { status: 400 });
    }
    if (!relRaw || relRaw.includes('..')) {
      return NextResponse.json({ error: { message: 'Invalid upload path' } }, { status: 400 });
    }

    const root = getUploadRoot();
    const fullPath = path.resolve(root, relRaw);
    if (!fullPath.startsWith(root + path.sep) && fullPath !== root) {
      return NextResponse.json({ error: { message: 'Forbidden path' } }, { status: 403 });
    }

    await mkdir(path.dirname(fullPath), { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(fullPath, bytes);

    return NextResponse.json({
      data: {
        path: relRaw,
        publicUrl: `/api/uploads/${relRaw.split('/').map(encodeURIComponent).join('/')}`,
      },
      error: null,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Upload failed';
    return NextResponse.json({ data: null, error: { message: msg } }, { status: 500 });
  }
}
