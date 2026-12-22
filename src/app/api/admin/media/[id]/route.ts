import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { ensureSchema, pool } from '@/lib/db';

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await ensureSchema();
  const { id } = await params;
  await pool().query('DELETE FROM media WHERE id = $1', [Number(id)]);
  return NextResponse.json({ ok: true });
}
