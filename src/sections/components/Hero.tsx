import type { CSSProperties } from 'react';
import type { SectionProps } from '@/lib/types';
import { Img, d, Ornament } from './common';

function Names({ data, settings }: SectionProps) {
  if (data.title) return <>{data.title}</>;
  return (
    <>
      <span className="nm">{settings.nameA}</span>
      <span className="amp">&amp;</span>
      <span className="nm">{settings.nameB}</span>
    </>
  );
}

function Floaters({ n = 10 }: { n?: number }) {
  return (
    <div className="floaters" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ ['--i' as string]: i } as CSSProperties}>♥</span>
      ))}
    </div>
  );
}

export default function Hero(p: SectionProps) {
  const { data, variant, settings } = p;
  const year = (settings.startDate || '').slice(0, 4);
  const cta = data.buttonText ? (
    <a className="btn" href={data.buttonLink || '#'} data-reveal="up" style={d(500)}>
      {data.buttonText} <span aria-hidden>→</span>
    </a>
  ) : null;

  if (variant === 'split') {
    return (
      <section className="sec hero hero-split">
        <Floaters n={7} />
        <div className="wrap hero-split-grid">
          <div className="hero-text">
            {data.eyebrow ? <p className="eyebrow" data-reveal="up">{data.eyebrow}</p> : null}
            <h1 className="names script shimmer" data-reveal="up" style={d(120)}><Names {...p} /></h1>
            {data.dateText ? <p className="hero-date" data-reveal="up" style={d(240)}>{data.dateText}</p> : null}
            {data.subtitle ? <p className="hero-sub" data-reveal="up" style={d(360)}>{data.subtitle}</p> : null}
            {cta}
          </div>
          <div className="hero-arch" data-reveal="zoom" style={d(200)}>
            <div className="arch-outline" />
            <div className="arch"><Img src={data.image} alt="" /></div>
            <div className="badge-spin" aria-hidden>
              <svg viewBox="0 0 120 120">
                <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
                <text><textPath href="#circ">forever &amp; always · since {year} · forever &amp; always ·</textPath></text>
              </svg>
              <span>♥</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'polaroid') {
    const pics = [data.image2, data.image, data.image3];
    return (
      <section className="sec hero hero-polaroid">
        <Floaters n={8} />
        <div className="wrap center">
          {data.eyebrow ? <p className="eyebrow" data-reveal="up">{data.eyebrow}</p> : null}
          <h1 className="names script shimmer" data-reveal="zoom" style={d(100)}><Names {...p} /></h1>
          <Ornament />
          {data.dateText ? <p className="hero-date" data-reveal="up" style={d(200)}>{data.dateText}</p> : null}
          <div className="polaroid-row">
            {pics.map((src, i) => (
              <figure key={i} className={`polaroid pr-${i}`} data-reveal="up" style={d(300 + i * 150)}>
                <Img src={src} />
              </figure>
            ))}
          </div>
          {data.subtitle ? <p className="hero-sub" data-reveal="up" style={d(500)}>{data.subtitle}</p> : null}
          {cta}
        </div>
      </section>
    );
  }

  const pos = (v: unknown, def: number) => `${Math.min(100, Math.max(0, Number(v ?? def)))}%`;
  const whole = data.fit === 'whole';
  return (
    <section className={`sec hero hero-full ${whole ? 'hero-whole' : ''}`} style={{ ['--px' as string]: pos(data.posX, 50), ['--pyy' as string]: pos(data.posY, 30) } as CSSProperties}>
      <div className="hero-bg" data-parallax>
        {whole ? <div className="hero-blur" aria-hidden><Img src={data.image} alt="" /></div> : null}
        <Img src={data.image} />
      </div>
      <div className="hero-veil" />
      <Floaters />
      <div className="hero-content">
        {data.eyebrow ? <p className="eyebrow" data-reveal="up">{data.eyebrow}</p> : null}
        <h1 className="names script" data-reveal="zoom" style={d(150)}><Names {...p} /></h1>
        {data.dateText ? <p className="hero-date" data-reveal="up" style={d(350)}>{data.dateText}</p> : null}
        {data.subtitle ? <p className="hero-sub" data-reveal="up" style={d(450)}>{data.subtitle}</p> : null}
        {cta}
      </div>
      <div className="scroll-cue" aria-hidden><span /></div>
    </section>
  );
}
