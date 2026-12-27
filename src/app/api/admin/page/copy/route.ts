import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { appendSection, getPage } from '@/lib/db';
import { DEF_MAP, newId } from '@/sections/registry';

export const dynamic = 'force-dynamic';

/** Sao chép một section (gửi từ trình soạn thảo, gồm cả phần chưa lưu) sang trang khác. */
export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => null);
  const toSlug = String(b?.toSlug ?? '');
  const s = b?.section;
  if (!s || typeof s !== 'object' || !DEF_MAP[s.type]) return NextResponse.json({ error: 'Khối không hợp lệ' }, { status: 400 });
  if (!(await getPage(toSlug))) return NextResponse.json({ error: 'Không tìm thấy trang đích' }, { status: 404 });
  const def = DEF_MAP[s.type];
  const variant = def.variants.some((v) => v.id === s.variant) ? s.variant : def.variants[0].id;
  await appendSection(toSlug, {
    id: newId(),
    type: s.type,
    variant,
    visible: s.visible !== false,
    data: s.data && typeof s.data === 'object' ? s.data : {},
  });
  return NextResponse.json({ ok: true });
}
