import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { callScript, driveEnabled } from '@/lib/drive';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!driveEnabled()) return NextResponse.json({ error: 'Chưa nối Google Drive', code: 'nodrive' }, { status: 503 });
  const { name, mime, size } = await req.json().catch(() => ({}));
  if (!name || !/^video\//.test(String(mime)) || !(Number(size) > 0)) return NextResponse.json({ error: 'Tệp không hợp lệ' }, { status: 400 });
  const r = await callScript<{ session?: string }>({ action: 'init', name: String(name), mime: String(mime), size: Number(size) });
  if (!r.ok || !r.session) return NextResponse.json({ error: r.error || 'Không tạo được phiên tải lên Drive' }, { status: 502 });
  return NextResponse.json({ session: r.session });
}
