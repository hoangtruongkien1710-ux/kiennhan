import type { ReactNode } from 'react';
import type { SiteSettings } from '@/lib/types';
import SiteEffects from './SiteEffects';
import ImageZoom from './ImageZoom';

export interface NavPage { slug: string; title: string }

export default function SiteShell({
  settings, children, pages = [], current = '', preview = false,
}: { settings: SiteSettings; children: ReactNode; pages?: NavPage[]; current?: string; preview?: boolean }) {
  return (
    <div className={`site ${settings.grain ? 'has-grain' : ''}`} data-theme={settings.theme || 'rose'} data-imgfit={settings.imgFit || 'contain'}>
      <SiteEffects settings={settings} />
      {pages.length > 1 ? (
        <nav className="site-nav" aria-label="Menu chính">
          <div className="sn-inner">
            {pages.map((p) => (
              <a
                key={p.slug}
                href={p.slug ? `/${p.slug}` : '/'}
                aria-current={p.slug === current ? 'page' : undefined}
                onClick={preview ? (e) => e.preventDefault() : undefined}
              >
                {p.title}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
      <main>{children}</main>
      <ImageZoom disabled={preview} />
    </div>
  );
}
