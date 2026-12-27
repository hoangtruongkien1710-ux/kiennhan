import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { ensureSchema, pool } from '@/lib/db';
import { callScript, driveEnabled } from '@/lib/drive';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!driveEnabled()) return NextResponse.json({ error: 'Chưa nối Google Drive' }, { status: 503 });
  const { id, name, mime, size } = await req.json().catch(() => ({}));
  if (!/^[\w-]{10,}$/.test(String(id)) || !name) return NextResponse.json({ error: 'Thiếu thông tin' }, { status: 400 });
  // Đặt quyền "ai có link xem được" và ghi vào Google Sheet
  const r = await callScript({ action: 'finish', id: String(id), name: String(name), mime: String(mime), size: Number(size) });
  if (!r.ok) return NextResponse.json({ error: r.error || 'Không hoàn tất được trên Drive' }, { status: 502 });
  await ensureSchema();
  const row = await pool().query(
    "INSERT INTO media (name, mime, size, bytes, drive_id) VALUES ($1,$2,$3,'\\x'::bytea,$4) RETURNING id, name, mime, size, created_at, drive_id",
    [String(name), String(mime), Number(size) || 0, String(id)],
  );
  const m = row.rows[0];
  return NextResponse.json({ id: m.id, name: m.name, mime: m.mime, size: m.size, created_at: m.created_at, url: `drive:${m.drive_id}` });
}
