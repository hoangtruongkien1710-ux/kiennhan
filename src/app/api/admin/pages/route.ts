import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { createPage, deletePage, getPage, listPages, updatePage } from '@/lib/db';
import { makeSection } from '@/sections/registry';

export const dynamic = 'force-dynamic';
const RESERVED = new Set(['admin', 'api', 'media', '_next', 'favicon.ico', 'robots.txt', 'sitemap.xml']);
const deny = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

function slugify(t: string) {
  return t
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export async function GET() {
  if (!(await isAuthed())) return deny();
  return NextResponse.json({ pages: await listPages() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json().catch(() => ({}));
  const title = String(b.title || '').trim().slice(0, 80);
  if (!title) return NextResponse.json({ error: 'Vui lòng nhập tên trang' }, { status: 400 });
  const slug = slugify(String(b.slug || title));
  if (!slug) return NextResponse.json({ error: 'Đường dẫn không hợp lệ (chỉ dùng chữ, số, dấu gạch ngang)' }, { status: 400 });
  if (RESERVED.has(slug)) return NextResponse.json({ error: `Đường dẫn "${slug}" là tên hệ thống, hãy chọn tên khác` }, { status: 400 });
  if (await getPage(slug)) return NextResponse.json({ error: `Đã có trang /${slug}, hãy chọn tên khác` }, { status: 409 });
  const intro = makeSection('richtext', 'center');
  intro.data = { ...intro.data, eyebrow: '', title, text: 'Hãy bắt đầu viết nội dung cho trang này, hoặc thêm khối mới ở cột bên trái.' };
  await createPage(slug, title, [intro, makeSection('footer')]);
  return NextResponse.json({ ok: true, slug, pages: await listPages() });
}

export async function PATCH(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json().catch(() => ({}));
  const slug = String(b.slug ?? '');
  if (!(await getPage(slug))) return NextResponse.json({ error: 'Không tìm thấy trang' }, { status: 404 });
  await updatePage(slug, {
    title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 80) : undefined,
    in_menu: typeof b.in_menu === 'boolean' ? b.in_menu : undefined,
  });
  return NextResponse.json({ ok: true, pages: await listPages() });
}

export async function DELETE(req: Request) {
  if (!(await isAuthed())) return deny();
  const slug = new URL(req.url).searchParams.get('slug') || '';
  if (!slug) return NextResponse.json({ error: 'Không thể xoá trang chủ' }, { status: 400 });
  await deletePage(slug);
  return NextResponse.json({ ok: true, pages: await listPages() });
}
