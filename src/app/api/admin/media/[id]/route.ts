import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { ensureSchema, pool } from '@/lib/db';
import { callScript, driveEnabled } from '@/lib/drive';

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const { id } = await params;
  const r = await pool().query('DELETE FROM media WHERE id = $1 RETURNING drive_id, preview_drive_id', [Number(id)]);
  const drive = r.rows[0]?.drive_id as string | null | undefined;
  const prev = r.rows[0]?.preview_drive_id as string | null | undefined;
  if (drive && driveEnabled()) await callScript({ action: 'trash', id: drive }).catch(() => null);
  if (prev && driveEnabled()) await callScript({ action: 'trash', id: prev }).catch(() => null);
  return NextResponse.json({ ok: true });
}
