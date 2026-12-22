import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPage, listPages, loadPage } from '@/lib/db';
import SiteShell from '@/components/SiteShell';
import { RenderSection } from '@/sections/SectionRenderer';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: 'Không tìm thấy trang' };
  const { settings } = await loadPage(false);
  return { title: `${page.title} · ${settings.siteTitle}`, description: settings.description };
}

export default async function SubPage({ params }: Props) {
  const { slug } = await params;
  const page = slug ? await getPage(slug) : null;
  if (!page) notFound();
  const [{ settings, sections }, pages] = await Promise.all([loadPage(false, slug), listPages()]);
  return (
    <SiteShell settings={settings} pages={pages.filter((p) => p.in_menu)} current={slug}>
      {sections.map((s) => (
        <div className="sw" key={s.id}>
          <RenderSection section={s} settings={settings} />
        </div>
      ))}
    </SiteShell>
  );
}
