import { NextResponse } from 'next/server';
import { ensureSchema, pool } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Trạng thái bản xem của video Drive: ready | processing | queued | error | none
export async function GET(_req: Request, { params }: { params: Promise<{ drive: string }> }) {
  const { drive } = await params;
  if (!/^[\w-]{10,}$/.test(drive)) return NextResponse.json({ s: 'none' }, { status: 404 });
  await ensureSchema();
  const r = await pool().query('SELECT preview_status, preview_progress FROM media WHERE drive_id = $1', [drive]);
  if (!r.rowCount) return NextResponse.json({ s: 'none' });
  const st = r.rows[0].preview_status as string | null;
  return NextResponse.json({ s: st === 'ready' ? 'ready' : st === 'processing' ? 'processing' : st === 'error' ? 'error' : 'queued', p: st === 'processing' ? Number(r.rows[0].preview_progress) || 0 : st === 'ready' ? 100 : 0 }, { headers: { 'Cache-Control': 'no-store' } });
}
