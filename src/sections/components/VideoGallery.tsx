'use client';
import { useRef, useState } from 'react';
import type { Data, SectionProps } from '@/lib/types';
import { Heading, d } from './common';
import { Player, orientOf, thumbOf } from './VideoPlayer';

const list = (v: unknown): Data[] => (Array.isArray(v) ? (v as Data[]).filter(Boolean) : []);

function Thumb({ it }: { it: Data }) {
  const t = thumbOf(it);
  if (t.img) return <img src={t.img} alt={it.title || ''} loading="lazy" onError={(e) => { const im = e.currentTarget; const m = /^\/media\/vt\/([\w-]+)$/.exec(im.getAttribute('src') || ''); if (m) im.src = `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`; }} />; // eslint-disable-line @next/next/no-img-element
  if (t.video) return <video src={`${t.video}#t=0.1`} muted playsInline preload="metadata" />;
  return <div className="vd-empty">🎞️</div>;
}

function Card({ it, i, reel }: { it: Data; i: number; reel?: boolean }) {
  const [play, setPlay] = useState(false);
  const o = orientOf(it.orientation, it.url);
  return (
    <article className={`vg-card vd-${o} ${reel ? 'reel' : ''}`} data-reveal={reel ? undefined : 'up'} style={d((i % 3) * 90)}>
      <div className="vg-media">
        {play ? (
          <Player data={it} autoplay />
        ) : (
          <button type="button" className="vg-play" onClick={() => setPlay(true)} aria-label={`Phát video ${it.title || ''}`}>
            <Thumb it={it} />
            <span className="vg-btn" aria-hidden>▶</span>
          </button>
        )}
      </div>
      {it.title || it.text ? (
        <div className="vg-cap">
          {it.title ? <b>{it.title}</b> : null}
          {it.text ? <small>{it.text}</small> : null}
        </div>
      ) : null}
    </article>
  );
}

export default function VideoGallery({ data, variant }: SectionProps) {
  const items = list(data.items);
  const row = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const scroll = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const w = (el.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width || 240;
    el.scrollBy({ left: dir * (w + 16), behavior: 'smooth' });
  };

  if (variant === 'reels') {
    return (
      <section className="sec videos vg-reels">
        <div className="wrap"><Heading title={data.title} subtitle={data.subtitle} /></div>
        <div className="vg-row" ref={row} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight') scroll(1); if (e.key === 'ArrowLeft') scroll(-1); }}>
          {items.map((it, i) => <Card key={i} it={it} i={i} reel />)}
        </div>
        <div className="sl-ctrl">
          <button type="button" className="sl-arrow" onClick={() => scroll(-1)} aria-label="Video trước">‹</button>
          <button type="button" className="sl-arrow" onClick={() => scroll(1)} aria-label="Video sau">›</button>
        </div>
      </section>
    );
  }

  if (variant === 'playlist') {
    const it = items[Math.min(cur, items.length - 1)];
    const o = it ? orientOf(it.orientation, it.url) : 'h';
    return (
      <section className="sec videos vg-playlist">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          {it ? (
            <div className="vgp-grid">
              <div className="vgp-main">
                <div className={`vd-frame vd-${o}`} key={cur}><Player data={it} /></div>
                {it.title || it.text ? <div className="vg-cap"><b>{it.title}</b><small>{it.text}</small></div> : null}
              </div>
              <div className="vgp-list" role="list">
                {items.map((v, i) => (
                  <button key={i} type="button" role="listitem" className={`vgp-item ${i === cur ? 'on' : ''}`} onClick={() => setCur(i)}>
                    <span className={`vgp-thumb vd-${orientOf(v.orientation, v.url)}`}><Thumb it={v} /><i aria-hidden>▶</i></span>
                    <span className="vgp-t"><b>{v.title || `Video ${i + 1}`}</b><small>{v.text}</small></span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="sec videos vg-grid">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="vg-cols">
          {items.map((it, i) => <Card key={i} it={it} i={i} />)}
        </div>
      </div>
    </section>
  );
}
