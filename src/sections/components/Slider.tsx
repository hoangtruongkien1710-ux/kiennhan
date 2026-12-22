'use client';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, Img } from './common';

type Slide = { image?: string; title?: string; text?: string };

export default function Slider({ data, variant }: SectionProps) {
  const slides: Slide[] = (Array.isArray(data.slides) ? data.slides : []).filter((s: Slide) => s && s.image);
  const n = slides.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const secs = Number(data.seconds ?? 4);

  const go = useCallback((d: number) => setI((x) => (n ? (x + d + n) % n : 0)), [n]);
  useEffect(() => {
    if (!secs || paused || n < 2) return;
    const t = setInterval(() => go(1), Math.max(2, secs) * 1000);
    return () => clearInterval(t);
  }, [secs, paused, n, go]);
  useEffect(() => { if (i >= n) setI(0); }, [n, i]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { touch.current = e.touches[0].clientX; setPaused(true); },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touch.current !== null) {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }
      touch.current = null;
      setPaused(false);
    },
  };

  const controls = (
    <div className="sl-ctrl">
      <button type="button" className="sl-arrow prev" onClick={() => go(-1)} aria-label="Ảnh trước">‹</button>
      <div className="sl-dots">
        {slides.map((_, k) => (
          <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} />
        ))}
      </div>
      <button type="button" className="sl-arrow next" onClick={() => go(1)} aria-label="Ảnh sau">›</button>
    </div>
  );

  if (variant === 'cards') {
    return (
      <section className="sec slider sl-cards">
        <div className="wrap"><Heading title={data.title} subtitle={data.subtitle} /></div>
        <div className="slc-stage" tabIndex={0} onKeyDown={onKey} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} {...swipe}>
          {slides.map((s, k) => {
            let off = k - i;
            if (off > n / 2) off -= n;
            if (off < -n / 2) off += n;
            const abs = Math.abs(off);
            return (
              <figure
                key={k}
                className={`slc-card ${off === 0 ? 'cur' : ''}`}
                style={{ transform: `translateX(${off * 62}%) scale(${off === 0 ? 1 : 0.8})`, zIndex: 10 - abs, opacity: abs > 1 ? 0 : off === 0 ? 1 : 0.55 }}
                onClick={() => setI(k)}
                aria-hidden={off !== 0}
              >
                <Img src={s.image} />
                <figcaption>
                  {s.title ? <b className="script">{s.title}</b> : null}
                  {s.text ? <span>{s.text}</span> : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
        {controls}
      </section>
    );
  }

  return (
    <section className="sec slider sl-fade">
      <div className="wrap"><Heading title={data.title} subtitle={data.subtitle} /></div>
      <div className="slf-stage" tabIndex={0} onKeyDown={onKey} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} {...swipe}>
        {slides.map((s, k) => (
          <figure key={k} className={`slf-slide ${k === i ? 'on' : ''}`} aria-hidden={k !== i}>
            <Img src={s.image} />
            {(s.title || s.text) ? (
              <figcaption>
                {s.title ? <b className="script">{s.title}</b> : null}
                {s.text ? <span>{s.text}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        ))}
        {secs && n > 1 ? <div className="slf-bar"><span key={`${i}-${paused}`} style={{ animationDuration: `${secs}s`, animationPlayState: paused ? 'paused' : 'running' }} /></div> : null}
      </div>
      {controls}
    </section>
  );
}
