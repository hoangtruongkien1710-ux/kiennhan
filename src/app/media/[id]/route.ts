import { ensureSchema, pool } from '@/lib/db';

// Video/ảnh nằm trong Postgres (bytea). KHÔNG nạp cả file vào RAM:
// chỉ đọc đúng đoạn trình duyệt xin (substring theo từng khối 1MB) và phát dần (stream).
const CHUNK = 1024 * 1024;
const WHOLE_MAX = 4 * CHUNK; // file nhỏ (ảnh...) đọc một lần

function streamRange(n: number, start: number, end: number) {
  let pos = start;
  return new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      if (pos > end) return ctrl.close();
      const len = Math.min(CHUNK, end - pos + 1);
      const r = await pool().query('SELECT substring(bytes FROM $2::int FOR $3::int) AS c FROM media WHERE id = $1', [n, pos + 1, len]);
      const c = r.rows[0]?.c as Buffer | undefined;
      if (!c || !c.length) return ctrl.close();
      ctrl.enqueue(new Uint8Array(c.buffer, c.byteOffset, c.length));
      pos += c.length;
    },
  });
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) return new Response('Not found', { status: 404 });
  await ensureSchema();
  const meta = await pool().query('SELECT mime, octet_length(bytes) AS size FROM media WHERE id = $1', [n]);
  if (!meta.rowCount) return new Response('Not found', { status: 404 });
  const mime = meta.rows[0].mime as string;
  const size = Number(meta.rows[0].size);
  const etag = `"m${n}-${size}"`;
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
    let start = range[1] ? parseInt(range[1], 10) : size - parseInt(range[2], 10);
    let end = range[1] && range[2] ? parseInt(range[2], 10) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}` } });
    }
    return new Response(streamRange(n, start, end), {
      status: 206,
      headers: { ...base, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}` },
    });
  }

  if (size <= WHOLE_MAX) {
    const r = await pool().query('SELECT bytes FROM media WHERE id = $1', [n]);
    const bytes = r.rows[0].bytes as Buffer;
    return new Response(new Uint8Array(bytes), { headers: { ...base, 'Content-Length': String(bytes.length) } });
  }
  return new Response(streamRange(n, 0, size - 1), { headers: { ...base, 'Content-Length': String(size) } });
}
