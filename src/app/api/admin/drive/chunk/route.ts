import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { isUploadSession } from '@/lib/drive';

export const dynamic = 'force-dynamic';

// Nhận một khối (bội số 256KB, trừ khối cuối) từ trình duyệt và chuyển tiếp lên phiên tải của Google.
export async function PUT(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const u = new URL(req.url);
  const session = u.searchParams.get('session') || '';
  const start = Number(u.searchParams.get('start'));
  const total = Number(u.searchParams.get('total'));
  if (!isUploadSession(session) || !Number.isInteger(start) || !Number.isInteger(total) || start < 0 || total <= start) {
    return NextResponse.json({ error: 'Tham số không hợp lệ' }, { status: 400 });
  }
  const buf = Buffer.from(await req.arrayBuffer());
  if (!buf.length) return NextResponse.json({ error: 'Khối rỗng' }, { status: 400 });
  const end = start + buf.length - 1;
  const res = await fetch(session, {
    method: 'PUT',
    headers: { 'Content-Length': String(buf.length), 'Content-Range': `bytes ${start}-${end}/${total}` },
    body: new Uint8Array(buf),
    redirect: 'manual',
    signal: AbortSignal.timeout(120000),
  });
  if (res.status === 308) return NextResponse.json({ done: false, next: end + 1 });
  if (res.status === 200 || res.status === 201) {
    const j = await res.json().catch(() => ({}));
    return NextResponse.json({ done: true, id: j.id });
  }
  const t = await res.text().catch(() => '');
  return NextResponse.json({ error: `Drive từ chối (${res.status}) ${t.slice(0, 160)}` }, { status: 502 });
}
