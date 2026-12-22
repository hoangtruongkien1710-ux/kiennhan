'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type React from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, Img, d, paras, Ornament } from './common';

type Item = Record<string, string | number | boolean | undefined>;
const list = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]) : []);

/* ---------- Số liệu (đếm lên khi cuộn tới) ---------- */
function CountUp({ to, suffix }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduce) return setV(to);
      const t0 = performance.now();
      const run = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v.toLocaleString('vi-VN')}{suffix}</span>;
}

export function Stats({ data, variant }: SectionProps) {
  const items = list(data.items);
  return (
    <section className={`sec stats stats-${variant}`}>
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="stats-grid">
          {items.map((it, i) => (
            <div key={i} className="stat" data-reveal="up" style={d(i * 100)}>
              {variant === 'cards' && it.icon ? <span className="stat-icon">{it.icon}</span> : null}
              <b className="grad-text"><CountUp to={Number(it.value) || 0} suffix={String(it.suffix || '')} /></b>
              <span>{it.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Lý do yêu ---------- */
export function Reasons({ data, variant }: SectionProps) {
  const items = list(data.items);
  return (
    <section className={`sec reasons reasons-${variant}`}>
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="rs-grid">
          {items.map((it, i) => (
            <article key={i} className="rs-item" data-reveal="up" style={{ ...d((i % 3) * 100), ['--rot' as string]: `${((i * 53) % 7) - 3}deg`, ['--hue' as string]: (i * 47) % 360 } as CSSProperties}>
              <span className="rs-n">{variant === 'cards' ? String(i + 1).padStart(2, '0') : '♥'}</span>
              <p>{it.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Khung chat / tường lời nhắn ---------- */
export function Chat({ data, variant, settings }: SectionProps) {
  const items = list(data.items);
  const name = (f: unknown) => (f === 'b' ? settings.nameB : settings.nameA);
  if (variant === 'wall') {
    return (
      <section className="sec chat chat-wall">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="cw-cols">
            {items.map((it, i) => (
              <figure key={i} className={`cw-card ${it.from === 'b' ? 'b' : 'a'}`} data-reveal="up" style={d((i % 3) * 90)}>
                <blockquote>{it.text}</blockquote>
                <figcaption><b>{name(it.from)}</b>{it.time ? <span> · {it.time}</span> : null}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="sec chat chat-bubbles">
      <div className="wrap narrow">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="cb-phone">
          <div className="cb-top"><span className="cb-ava">{settings.nameB?.[0]}</span><b>{settings.nameB}</b><small>đang hoạt động</small></div>
          <div className="cb-body">
            {items.map((it, i) => (
              <div key={i} className={`cb-msg ${it.from === 'b' ? 'in' : 'out'}`} data-reveal="up" style={d(i * 120)}>
                <p>{it.text}</p>
                {it.time ? <small>{it.time}</small> : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Nơi đã đi ---------- */
export function Places({ data, variant }: SectionProps) {
  const items = list(data.items);
  if (variant === 'ticket') {
    return (
      <section className="sec places places-ticket">
        <div className="wrap narrow">
          <Heading title={data.title} subtitle={data.subtitle} />
          {items.map((it, i) => (
            <article key={i} className="pt-ticket" data-reveal="up" style={d(i * 80)}>
              <div className="pt-main">
                <small>CHUYẾN ĐI #{String(i + 1).padStart(2, '0')}</small>
                <h3>{it.place}</h3>
                <p>{it.text}</p>
              </div>
              <div className="pt-stub">
                {it.image ? <div className="pt-img"><Img src={String(it.image)} /></div> : <span className="pt-plane">✈</span>}
                <b>{it.date}</b>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className="sec places places-cards">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="pc-grid">
          {items.map((it, i) => (
            <article key={i} className="pc-card" data-reveal="up" style={d((i % 3) * 100)}>
              <div className="pc-img"><Img src={String(it.image || '')} /><span className="pc-pin">📍</span></div>
              <div className="pc-body">
                <span className="chip">{it.date}</span>
                <h3>{it.place}</h3>
                <p>{it.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Bài hát ---------- */
export function Playlist({ data, variant }: SectionProps) {
  const items = list(data.items);
  const link = (it: Item, children: ReactNode, cls: string, i: number) =>
    it.url ? (
      <a key={i} className={cls} href={String(it.url)} target="_blank" rel="noreferrer" data-reveal="up" style={d((i % 4) * 90)}>{children}</a>
    ) : (
      <div key={i} className={cls} data-reveal="up" style={d((i % 4) * 90)}>{children}</div>
    );
  if (variant === 'list') {
    return (
      <section className="sec playlist playlist-list">
        <div className="wrap narrow">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="pl-rows">
            {items.map((it, i) =>
              link(it, <>
                <span className="pl-n">{i + 1}</span>
                <span className="pl-cover"><Img src={String(it.image || '')} /></span>
                <span className="pl-info"><b>{it.title}</b><small>{it.artist}</small></span>
                <span className="pl-note">{it.note}</span>
                <span className="pl-play" aria-hidden>▶</span>
              </>, 'pl-row', i))}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="sec playlist playlist-vinyl">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="pv-grid">
          {items.map((it, i) =>
            link(it, <>
              <span className="pv-disc"><span className="pv-label"><Img src={String(it.image || '')} /></span></span>
              <b>{it.title}</b>
              <small>{it.artist}</small>
              {it.note ? <em>{it.note}</em> : null}
            </>, 'pv-item', i))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Thẻ lật ---------- */
export function Flip({ data }: SectionProps) {
  const items = list(data.items);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <section className="sec flip">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="fl-grid">
          {items.map((it, i) => (
            <button key={i} type="button" className={`fl-card ${open[i] ? 'open' : ''}`} onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))} aria-pressed={!!open[i]} data-reveal="up" style={d(i * 100)}>
              <span className="fl-inner">
                <span className="fl-face fl-front"><span className="fl-heart beat">♥</span><b>{it.front}</b><small>Chạm để lật</small></span>
                <span className="fl-face fl-back">
                  {it.image ? <span className="fl-bgimg"><Img src={String(it.image)} /></span> : null}
                  <span className="fl-text">{it.back}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Banner ---------- */
export function Banner({ data, variant }: SectionProps) {
  const cta = data.buttonText ? <a className="btn" href={data.buttonLink || '#'}>{data.buttonText} <span aria-hidden>→</span></a> : null;
  if (variant === 'card') {
    return (
      <section className="sec banner banner-card">
        <div className="bn-bg"><Img src={data.image} /></div>
        <div className="wrap">
          <div className="bn-card" data-reveal="up">
            {data.title ? <h2 className="sec-title">{data.title}</h2> : null}
            <Ornament />
            {paras(data.text).map((p, i) => <p key={i}>{p}</p>)}
            {cta}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="sec banner banner-cover">
      <div className="bn-bg" data-parallax><Img src={data.image} /></div>
      <div className="bn-veil" />
      <div className="wrap narrow center bn-content">
        {data.title ? <h2 className="script" data-reveal="zoom">{data.title}</h2> : null}
        {data.text ? <p data-reveal="up">{data.text}</p> : null}
        {cta}
      </div>
    </section>
  );
}

/* ---------- Đoạn văn ---------- */
export function RichText({ data, variant }: SectionProps) {
  return (
    <section className={`sec richtext rt-${variant}`}>
      <div className={`wrap ${variant === 'center' ? 'narrow center' : 'narrow'}`}>
        {data.eyebrow ? <p className="eyebrow" data-reveal="up">{data.eyebrow}</p> : null}
        {data.title ? <h2 className="sec-title" data-reveal="up">{data.title}</h2> : null}
        <Ornament />
        <div className="rt-body">
          {paras(data.text).map((p, i) => <p key={i} data-reveal="up" style={d(i * 100)}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Hỏi đáp ---------- */
export function Faq({ data, variant }: SectionProps) {
  const items = list(data.items);
  return (
    <section className={`sec faq faq-${variant}`}>
      <div className={`wrap ${variant === 'accordion' ? 'narrow' : ''}`}>
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="faq-list">
          {items.map((it, i) =>
            variant === 'cards' ? (
              <article key={i} className="faq-card" data-reveal="up" style={d((i % 2) * 100)}>
                <h3>{it.q}</h3>
                <p>{it.a}</p>
              </article>
            ) : (
              <details key={i} className="faq-item" data-reveal="up" style={d(i * 60)}>
                <summary>{it.q}<span aria-hidden>＋</span></summary>
                <p>{it.a}</p>
              </details>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Phân cách ---------- */
export function Divider({ data, variant }: SectionProps) {
  if (variant === 'space') return <div className="sec divider div-space" aria-hidden />;
  if (variant === 'wave') {
    return (
      <div className="sec divider div-wave" aria-hidden>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 30 Q150 0 300 30 T600 30 T900 30 T1200 30 V60 H0Z" /></svg>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w2"><path d="M0 30 Q150 60 300 30 T600 30 T900 30 T1200 30 V60 H0Z" /></svg>
      </div>
    );
  }
  return (
    <div className={`sec divider div-${variant}`}>
      <span className="dv-line" />
      <span className="dv-mid">{data.text ? <em className="script">{data.text}</em> : variant === 'hearts' ? <><i className="beat">♥</i><i className="beat" style={d(200)}>♥</i><i className="beat" style={d(400)}>♥</i></> : <i className="beat">♥</i>}</span>
      <span className="dv-line" />
    </div>
  );
}

/* ---------- Nút gửi nụ hôn ---------- */
export function Kiss({ data }: SectionProps) {
  const [n, setN] = useState(0);
  const send = (e: React.MouseEvent) => {
    setN((x) => x + 1);
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('span');
      el.className = 'fx-burst';
      el.textContent = ['💋', '❤', '💕', '💗'][i % 4];
      el.style.left = r.left + r.width / 2 + 'px';
      el.style.top = r.top + r.height / 2 + 'px';
      const a = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 110;
      el.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      el.style.setProperty('--dy', Math.sin(a) * dist - 40 + 'px');
      el.style.fontSize = 16 + Math.random() * 18 + 'px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  };
  return (
    <section className="sec kiss">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <button type="button" className="kiss-btn" onClick={send} data-reveal="zoom">
          <span className="kiss-heart beat" aria-hidden>♥</span>
          <span>{data.buttonText || 'Gửi nụ hôn'}</span>
        </button>
        <p className="kiss-thanks" aria-live="polite">{n > 0 ? `${data.thanks || ''} (${n})` : '\u00a0'}</p>
      </div>
    </section>
  );
}
