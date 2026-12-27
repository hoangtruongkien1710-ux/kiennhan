import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { ensureSchema, pool } from '@/lib/db';

export const dynamic = 'force-dynamic';
const MAX = 20 * 1024 * 1024;

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const r = await pool().query('SELECT id, name, mime, size, created_at, drive_id, preview_status, preview_progress FROM media ORDER BY id DESC');
  return NextResponse.json(r.rows.map(({ drive_id, preview_status, preview_progress, ...m }) => ({ ...m, progress: preview_status === 'processing' ? preview_progress || 0 : null, preview: drive_id ? preview_status || 'queued' : null, url: drive_id ? `drive:${drive_id}` : `/media/${m.id}` })));
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const form = await req.formData();
  const files = form.getAll('file').filter((f): f is File => typeof f !== 'string');
  if (!files.length) return NextResponse.json({ error: 'Không có tệp' }, { status: 400 });
  // Video chỉ lưu ở Google Drive (xem /api/admin/drive), VPS không lưu video
  if (files.some((f) => f.type.startsWith('video/'))) {
    return NextResponse.json({ error: 'Video được lưu ở Google Drive, không lưu trên máy chủ. Hãy tải lên từ Thư viện video.' }, { status: 400 });
  }
  const out = [];
  for (const f of files) {
    if (!/^(image|audio)\//.test(f.type)) continue;
    if (f.size > MAX) return NextResponse.json({ error: `${f.name} quá lớn (tối đa ${MAX / 1048576}MB).` }, { status: 413 });
    const buf = Buffer.from(await f.arrayBuffer());
    const r = await pool().query(
      'INSERT INTO media (name, mime, size, bytes) VALUES ($1,$2,$3,$4) RETURNING id, name, mime, size, created_at',
      [f.name, f.type, buf.length, buf],
    );
    out.push({ ...r.rows[0], url: `/media/${r.rows[0].id}` });
  }
  return NextResponse.json(out);
}
