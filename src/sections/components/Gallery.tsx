'use client';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, Img, d } from './common';

type Pic = { src?: string; caption?: string };

function Lightbox({ pics, index, onClose, onMove }: { pics: Pic[]; index: number; onClose: () => void; onMove: (n: number) => void }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose, onMove]);
  const p = pics[index];
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal>
      <button className="lb-btn lb-close" onClick={onClose} aria-label="Đóng">×</button>
      <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label="Trước">‹</button>
      <figure key={index} onClick={(e) => e.stopPropagation()}>
        <Img src={p?.src} />
        {p?.caption ? <figcaption className="script">{p.caption}</figcaption> : null}
      </figure>
      <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label="Sau">›</button>
      <span className="lb-count">{index + 1} / {pics.length}</span>
    </div>
  );
}

function Carousel({ pics, onOpen }: { pics: Pic[]; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const step = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const w = (el.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width || 300;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (dir > 0 && end) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && el.scrollLeft <= 8) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    else el.scrollBy({ left: dir * (w + 16), behavior: 'smooth' });
  };
  useEffect(() => {
    if (paused || pics.length < 2) return;
    const t = setInterval(() => step(1), 3500);
    return () => clearInterval(t);
  });
  return (
    <>
      <div className="mq-scroll" ref={ref} tabIndex={0} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
        {pics.map((p, i) => (
          <figure key={i} className="mq-item" onClick={() => onOpen(i)}>
            <Img src={p.src} />
            {p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      <div className="sl-ctrl">
        <button type="button" className="sl-arrow" onClick={() => step(-1)} aria-label="Ảnh trước">‹</button>
        <button type="button" className="sl-arrow" onClick={() => step(1)} aria-label="Ảnh sau">›</button>
      </div>
    </>
  );
}

export default function Gallery({ data, variant }: SectionProps) {
  const pics: Pic[] = (Array.isArray(data.images) ? data.images : []).filter((p: Pic) => p && p.src);
  const [open, setOpen] = useState<number | null>(null);
  const [cur, setCur] = useState(0);
  const move = useCallback((n: number) => setOpen((o) => (o === null ? o : (o + n + pics.length) % pics.length)), [pics.length]);
  const close = useCallback(() => setOpen(null), []);
  const lb = open !== null && pics.length ? <Lightbox pics={pics} index={open} onClose={close} onMove={move} /> : null;

  if (variant === 'grid' || variant === 'mosaic') {
    return (
      <section className={`sec gallery g-${variant}`}>
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className={variant === 'grid' ? 'gg-grid' : 'gb-grid'}>
            {pics.map((p, i) => (
              <figure key={i} className="gg-item" data-reveal="zoom" style={d((i % 5) * 80)} onClick={() => setOpen(i)}>
                <Img src={p.src} />
                {p.caption ? <figcaption>{p.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </div>
        {lb}
      </section>
    );
  }

  if (variant === 'scrapbook') {
    return (
      <section className="sec gallery g-scrap">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="gs-board">
            {pics.map((p, i) => (
              <figure key={i} className="gs-item" data-reveal="zoom" style={{ ...d((i % 4) * 90), ['--rot' as string]: `${[-4, 3, -2, 5, -5, 2, -3][i % 7]}deg` } as React.CSSProperties} onClick={() => setOpen(i)}>
                <span className="tape" aria-hidden />
                <Img src={p.src} />
                {p.caption ? <figcaption className="script">{p.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </div>
        {lb}
      </section>
    );
  }

  if (variant === 'filmstrip') {
    return (
      <section className="sec gallery g-film">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          {pics.length ? (
            <>
              <figure className="gf-main" key={cur} onClick={() => setOpen(cur)}>
                <Img src={pics[cur]?.src} />
                {pics[cur]?.caption ? <figcaption className="script">{pics[cur].caption}</figcaption> : null}
              </figure>
              <div className="sl-ctrl">
                <button type="button" className="sl-arrow" onClick={() => setCur((c) => (c - 1 + pics.length) % pics.length)} aria-label="Ảnh trước">‹</button>
                <span className="sl-count">{cur + 1} / {pics.length}</span>
                <button type="button" className="sl-arrow" onClick={() => setCur((c) => (c + 1) % pics.length)} aria-label="Ảnh sau">›</button>
              </div>
              <div className="gf-strip">
                {pics.map((p, i) => (
                  <button key={i} type="button" className={i === cur ? 'on' : ''} onClick={() => setCur(i)} aria-label={`Ảnh ${i + 1}`}>
                    <Img src={p.src} />
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
        {lb}
      </section>
    );
  }

  if (variant === 'carousel') {
    return (
      <section className="sec gallery g-carousel">
        <div className="wrap"><Heading title={data.title} subtitle={data.subtitle} /></div>
        <Carousel pics={pics} onOpen={setOpen} />
        {lb}
      </section>
    );
  }

  if (variant === 'polaroid') {
    return (
      <section className="sec gallery g-polaroid">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="gp-wall">
            {pics.map((p, i) => (
              <figure key={i} className="polaroid gp-item" style={{ ...d(i * 70), ['--rot' as string]: `${((i * 37) % 11) - 5}deg` } as React.CSSProperties} data-reveal="up" onClick={() => setOpen(i)}>
                <span className="tape" aria-hidden />
                <Img src={p.src} />
                <figcaption className="script">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        {lb}
      </section>
    );
  }

  return (
    <section className="sec gallery g-masonry">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-cols">
          {pics.map((p, i) => (
            <figure key={i} className="gm-item" data-reveal="up" style={d((i % 4) * 90)} onClick={() => setOpen(i)}>
              <Img src={p.src} />
              {p.caption ? <figcaption><span>{p.caption}</span></figcaption> : null}
            </figure>
          ))}
        </div>
      </div>
      {lb}
    </section>
  );
}
