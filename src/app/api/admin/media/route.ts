import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { ensureSchema, pool } from '@/lib/db';

export const dynamic = 'force-dynamic';
const MAX = 20 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const r = await pool().query('SELECT id, name, mime, size, created_at FROM media ORDER BY id DESC');
  return NextResponse.json(r.rows.map((m) => ({ ...m, url: `/media/${m.id}` })));
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const form = await req.formData();
  const files = form.getAll('file').filter((f): f is File => typeof f !== 'string');
  if (!files.length) return NextResponse.json({ error: 'Không có tệp' }, { status: 400 });
  const out = [];
  for (const f of files) {
    if (!/^(image|audio|video)\//.test(f.type)) continue;
    const lim = f.type.startsWith('video/') ? MAX_VIDEO : MAX;
    if (f.size > lim) return NextResponse.json({ error: `${f.name} quá lớn (tối đa ${lim / 1048576}MB). Video dài hơn nên đăng lên YouTube rồi dán link.` }, { status: 413 });
    const buf = Buffer.from(await f.arrayBuffer());
    const r = await pool().query(
      'INSERT INTO media (name, mime, size, bytes) VALUES ($1,$2,$3,$4) RETURNING id, name, mime, size, created_at',
      [f.name, f.type, buf.length, buf],
    );
    out.push({ ...r.rows[0], url: `/media/${r.rows[0].id}` });
  }
  return NextResponse.json(out);
}
