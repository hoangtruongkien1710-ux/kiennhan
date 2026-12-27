import { ensureSchema, pool } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Ảnh bìa (thumbnail) do FFmpeg cắt từ video, lưu trong database.
export async function GET(_req: Request, { params }: { params: Promise<{ drive: string }> }) {
  const { drive } = await params;
  if (!/^[\w-]{10,}$/.test(drive)) return new Response('Not found', { status: 404 });
  await ensureSchema();
  const r = await pool().query('SELECT thumb FROM media WHERE drive_id = $1 AND thumb IS NOT NULL', [drive]);
  const b = r.rows[0]?.thumb as Buffer | undefined;
  if (!b) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(b), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
}
