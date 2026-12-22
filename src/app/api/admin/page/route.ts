import { NextResponse } from 'next/server';
import { isAuthed } from '@/lib/auth';
import { getPage, loadPage, savePage } from '@/lib/db';
import type { PageState } from '@/lib/types';
import { DEF_MAP } from '@/sections/registry';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const slug = new URL(req.url).searchParams.get('slug') || '';
  if (!(await getPage(slug))) return NextResponse.json({ error: 'Không tìm thấy trang' }, { status: 404 });
  return NextResponse.json(await loadPage(true, slug));
}

export async function PUT(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = (await req.json()) as PageState & { slug?: string };
  if (!body || typeof body.settings !== 'object' || !Array.isArray(body.sections)) {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  }
  const slug = String(body.slug || '');
  if (!(await getPage(slug))) return NextResponse.json({ error: 'Không tìm thấy trang' }, { status: 404 });
  const sections = body.sections.filter((s) => s && DEF_MAP[s.type]);
  await savePage({ settings: body.settings, sections }, slug);
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}
