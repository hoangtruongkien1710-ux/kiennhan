import { ensureSchema, pool } from '@/lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) return new Response('Not found', { status: 404 });
  await ensureSchema();
  const r = await pool().query('SELECT mime, bytes FROM media WHERE id = $1', [n]);
  if (!r.rowCount) return new Response('Not found', { status: 404 });
  const { mime, bytes } = r.rows[0] as { mime: string; bytes: Buffer };
  const etag = `"m${n}-${bytes.length}"`;
  const base = {
    'Content-Type': mime,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
    ETag: etag,
  };
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: base });

  // Hỗ trợ Range để video/nhạc tua được và chạy trên iPhone/Safari
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (range && (range[1] || range[2])) {
    const size = bytes.length;
    let start = range[1] ? parseInt(range[1], 10) : size - parseInt(range[2], 10);
    let end = range[1] && range[2] ? parseInt(range[2], 10) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}` } });
    }
    const chunk = bytes.subarray(start, end + 1);
    return new Response(new Uint8Array(chunk), {
      status: 206,
      headers: { ...base, 'Content-Length': String(chunk.length), 'Content-Range': `bytes ${start}-${end}/${size}` },
    });
  }
  return new Response(new Uint8Array(bytes), { headers: { ...base, 'Content-Length': String(bytes.length) } });
}
