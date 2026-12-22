'use client';
import { useEffect, useRef, useState } from 'react';
import type { SectionProps } from '@/lib/types';
import { Img, d, Ornament } from './common';

const stanzasOf = (t?: string) =>
  String(t || '')
    .split(/\n\s*\n/)
    .map((s) => s.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((s) => s.length);

function Typewriter({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [text]);
  useEffect(() => {
    if (!go) return;
    const t = setInterval(() => setN((x) => (x >= text.length ? x : x + 1)), 42);
    return () => clearInterval(t);
  }, [go, text]);
  return (
    <div ref={ref} className="pm-type" aria-label={text}>
      <p className="pm-type-ghost" aria-hidden>{text}</p>
      <p className="pm-type-live" aria-hidden>{text.slice(0, n)}{n < text.length ? <i className="caret" /> : null}</p>
    </div>
  );
}

export default function Poem({ data, variant }: SectionProps) {
  const stanzas = stanzasOf(data.text);
  const head = (light?: boolean) => (
    <header className={`pm-head ${light ? 'light' : ''}`} data-reveal="up">
      <span className="pm-quill" aria-hidden>✒</span>
      {data.title ? <h2 className="pm-title script">{data.title}</h2> : null}
      <Ornament />
    </header>
  );
  const author = data.author ? <p className="pm-author" data-reveal="up">— {data.author} —</p> : null;

  if (variant === 'typewriter') {
    const full = stanzas.map((s) => s.join('\n')).join('\n\n');
    return (
      <section className="sec poem pm-typewriter">
        <div className="wrap narrow center">
          {head()}
          <Typewriter text={full} />
          {author}
        </div>
      </section>
    );
  }

  if (variant === 'photo') {
    return (
      <section className="sec poem pm-photo">
        <div className="pm-bg" data-parallax><Img src={data.image} /></div>
        <div className="pm-veil" />
        <div className="wrap narrow center pm-content">
          {head(true)}
          {stanzas.map((st, i) => (
            <p key={i} className="pm-stanza" data-reveal="up" style={d(i * 150)}>
              {st.map((l, j) => <span key={j}>{l}</span>)}
            </p>
          ))}
          {author}
        </div>
      </section>
    );
  }

  if (variant === 'acrostic') {
    return (
      <section className="sec poem pm-acrostic">
        <div className="wrap narrow">
          <div className="center">{head()}</div>
          {stanzas.map((st, i) => (
            <div key={i} className="pm-stanza pm-ac">
              {st.map((l, j) => {
                const chars = Array.from(l.normalize('NFC'));
                return (
                  <p key={j} className="pm-line" data-reveal="left" style={d(j * 110)}>
                    <b className="pm-drop script">{chars[0]}</b>
                    <span>{chars.slice(1).join('')}</span>
                  </p>
                );
              })}
            </div>
          ))}
          <div className="center">{author}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="sec poem pm-paper">
      <div className="wrap narrow center">
        <div className="pm-sheet">
          {head()}
          {stanzas.map((st, i) => (
            <p key={i} className="pm-stanza" data-reveal="up" style={d(i * 120)}>
              {st.map((l, j) => <span key={j}>{l}</span>)}
            </p>
          ))}
          {author}
        </div>
      </div>
    </section>
  );
}
