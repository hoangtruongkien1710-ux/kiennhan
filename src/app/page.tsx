import type { Metadata } from 'next';
import { listPages, loadPage } from '@/lib/db';
import SiteShell from '@/components/SiteShell';
import { RenderSection } from '@/sections/SectionRenderer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { settings } = await loadPage(false);
    return { title: settings.siteTitle, description: settings.description };
  } catch {
    return { title: 'Kỷ niệm' };
  }
}

export default async function Home() {
  const [{ settings, sections }, pages] = await Promise.all([loadPage(false, ''), listPages()]);
  return (
    <SiteShell settings={settings} pages={pages.filter((p) => p.in_menu)} current="">
      {sections.map((s) => (
        <div className="sw" key={s.id}>
          <RenderSection section={s} settings={settings} />
        </div>
      ))}
    </SiteShell>
  );
}
