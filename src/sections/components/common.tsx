import type { ReactNode, CSSProperties } from 'react';

export function paras(text?: string) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 120 20" aria-hidden>
      <path d="M2 10 H46" />
      <path d="M74 10 H118" />
      <path className="orn-heart" d="M60 16 C52 10 50 6 54 4 C57 2.6 59.4 4.4 60 6 C60.6 4.4 63 2.6 66 4 C70 6 68 10 60 16Z" />
    </svg>
  );
}

export function Heading({ eyebrow, title, subtitle, light }: { eyebrow?: string; title?: string; subtitle?: string; light?: boolean }) {
  if (!eyebrow && !title && !subtitle) return null;
  return (
    <header className={`sec-head ${light ? 'light' : ''}`} data-reveal="up">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      {title ? <h2 className="sec-title">{title}</h2> : null}
      <Ornament />
      {subtitle ? <p className="sec-sub">{subtitle}</p> : null}
    </header>
  );
}

export function d(ms: number): CSSProperties {
  return { ['--d' as string]: `${ms}ms` } as CSSProperties;
}

export function Img({ src, alt = '', className }: { src?: string; alt?: string; className?: string }) {
  if (!src) {
    return (
      <div className={`img-ph ${className || ''}`} aria-hidden>
        <span>♡</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" />;
}

export function Section({ className, children, id }: { className: string; children: ReactNode; id?: string }) {
  return (
    <section className={`sec ${className}`} id={id || undefined}>
      {children}
    </section>
  );
}
