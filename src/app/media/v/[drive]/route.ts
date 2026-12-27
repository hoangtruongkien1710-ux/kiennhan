import { ensureSchema, pool } from '@/lib/db';
import { driveEnabled, driveToken } from '@/lib/drive';

export const dynamic = 'force-dynamic';

// Phát "bản xem" (đã nén bằng FFmpeg) lưu trên Drive, chuyển tiếp qua VPS theo Range để tua được.
export async function GET(req: Request, { params }: { params: Promise<{ drive: string }> }) {
  const { drive } = await params;
  if (!/^[\w-]{10,}$/.test(drive) || !driveEnabled()) return new Response('Not found', { status: 404 });
  await ensureSchema();
  const r = await pool().query("SELECT preview_drive_id FROM media WHERE drive_id = $1 AND preview_status = 'ready'", [drive]);
  const pid = r.rows[0]?.preview_drive_id as string | undefined;
  if (!pid) return new Response('Bản xem chưa sẵn sàng', { status: 404 });

  let up: Response;
  try {
    const headers: Record<string, string> = { Authorization: `Bearer ${await driveToken()}` };
    const range = req.headers.get('range');
    if (range) headers.Range = range;
    up = await fetch(`https://www.googleapis.com/drive/v3/files/${pid}?alt=media&supportsAllDrives=true`, { headers, signal: req.signal });
  } catch {
    return new Response('Không đọc được Drive', { status: 502 });
  }
  if (up.status !== 200 && up.status !== 206) return new Response(up.status === 416 ? null : 'Drive lỗi', { status: up.status === 416 ? 416 : 502 });
  const h: Record<string, string> = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=3600' };
  for (const k of ['content-length', 'content-range']) { const v = up.headers.get(k); if (v) h[k] = v; }
  return new Response(up.body, { status: up.status, headers: h });
}
