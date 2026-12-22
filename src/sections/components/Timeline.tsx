'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, Img, d } from './common';

type Item = { date?: string; title?: string; text?: string; image?: string; icon?: string };

export default function Timeline({ data, variant }: SectionProps) {
  const items: Item[] = Array.isArray(data.items) ? data.items : [];
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== 'zigzag' && variant !== 'cards') return;
    const el = track.current;
    if (!el) return;
    const on = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.65 - r.top) / r.height));
      el.style.setProperty('--tl', String(p));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [variant, items.length]);

  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  const anchor = data.anchor ? String(data.anchor).replace(/^#/, '') : undefined;

  if (variant === 'polaroid') {
    return (
      <section className="sec timeline tl-pol" id={anchor}>
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="tlp-wall">
            {items.map((it, i) => (
              <article key={i} className="tlp-item" data-reveal="up" style={{ ...d((i % 4) * 100), ['--rot' as string]: `${[-5, 3, -2, 5, -4, 2][i % 6]}deg` } as CSSProperties}>
                <span className="tlp-pin" aria-hidden />
                <div className="polaroid">
                  <Img src={it.image} />
                  <p className="script tlp-cap">{it.title}</p>
                </div>
                <span className="chip">{it.date}</span>
                {it.text ? <p className="tlp-text">{it.text}</p> : null}
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'years') {
    return (
      <section className="sec timeline tl-years" id={anchor}>
        <div className="wrap narrow">
          <Heading title={data.title} subtitle={data.subtitle} />
          {items.map((it, i) => (
            <article key={i} className="tly-row" data-reveal="up">
              <div className="tly-year">{it.date}</div>
              <div className="tly-body">
                {it.image ? <div className="tly-img"><Img src={it.image} /></div> : null}
                <h3>{it.icon ? `${it.icon} ` : ''}{it.title}</h3>
                {it.text ? <p>{it.text}</p> : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (variant === 'steps') {
    return (
      <section className="sec timeline tl-steps" id={anchor}>
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="tls-grid">
            {items.map((it, i) => (
              <article key={i} className="tls-item" data-reveal="up" style={d((i % 3) * 100)}>
                <span className="tls-num">{String(i + 1).padStart(2, '0')}</span>
                {it.image ? <div className="tls-img"><Img src={it.image} /></div> : null}
                <span className="chip">{it.date}</span>
                <h3>{it.icon ? `${it.icon} ` : ''}{it.title}</h3>
                {it.text ? <p>{it.text}</p> : null}
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'stack') {
    return (
      <section className="sec timeline tl-stack" id={anchor}>
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="tlk-wrap">
            {items.map((it, i) => (
              <article key={i} className="tlk-card" style={{ ['--k' as string]: i } as CSSProperties}>
                <div className="tlk-img">{it.image ? <Img src={it.image} /> : <div className="tlk-emoji">{it.icon || '♥'}</div>}</div>
                <div className="tlk-body">
                  <span className="chip">{it.date}</span>
                  <h3>{it.title}</h3>
                  {it.text ? <p>{it.text}</p> : null}
                  <span className="tlk-n">{String(i + 1).padStart(2, '0')}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'horizontal') {
    return (
      <section className="sec timeline tl-h" id={anchor}>
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
        </div>
        <div className="tlh-outer">
          <div className="tlh-track" ref={track}>
            {items.map((it, i) => (
              <article key={i} className="tlh-item" data-reveal="up" style={d(i * 90)}>
                <div className="tlh-dot">{it.icon || '♥'}</div>
                <div className="tlh-card">
                  {it.image ? <div className="tlh-img"><Img src={it.image} /></div> : null}
                  <span className="chip">{it.date}</span>
                  <h3>{it.title}</h3>
                  {it.text ? <p>{it.text}</p> : null}
                </div>
              </article>
            ))}
          </div>
          <div className="tlh-nav">
            <button type="button" onClick={() => scroll(-1)} aria-label="Trước">‹</button>
            <button type="button" onClick={() => scroll(1)} aria-label="Sau">›</button>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'cards') {
    return (
      <section className="sec timeline tl-cards" id={anchor}>
        <div className="wrap narrow">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="tlc-track" ref={track}>
            <div className="tl-line"><span /></div>
            {items.map((it, i) => (
              <article key={i} className="tlc-item" data-reveal="left" style={d(i * 60)}>
                <div className="tl-dot">{it.icon || '♥'}</div>
                <div className="tlc-card">
                  {it.image ? <div className="tlc-img"><Img src={it.image} /></div> : null}
                  <div className="tlc-body">
                    <span className="chip">{it.date}</span>
                    <h3>{it.title}</h3>
                    {it.text ? <p>{it.text}</p> : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="sec timeline tl-zz" id={anchor}>
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="tlz-track" ref={track}>
          <div className="tl-line"><span /></div>
          {items.map((it, i) => (
            <article key={i} className={`tlz-item ${i % 2 ? 'r' : 'l'}`}>
              <div className="tl-dot" data-reveal="zoom">{it.icon || '♥'}</div>
              <div className="tlz-card" data-reveal={i % 2 ? 'right' : 'left'}>
                {it.image ? <div className="tlz-img"><Img src={it.image} /></div> : null}
                <div className="tlz-body">
                  <span className="chip">{it.date}</span>
                  <h3>{it.title}</h3>
                  {it.text ? <p>{it.text}</p> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
