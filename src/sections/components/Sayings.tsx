'use client';
import { useEffect, useState } from 'react';
import type { Data, SectionProps } from '@/lib/types';
import { Heading, d } from './common';

// Câu nói ngắn: rotate (hiện từng câu), marquee (dải chữ chạy), cards (thẻ nhỏ)
export default function Sayings({ data, variant }: SectionProps) {
  const items = (Array.isArray(data.items) ? (data.items as Data[]) : []).filter((x) => x && String(x.text || '').trim());
  const n = items.length;
  const [i, setI] = useState(0);
  const cur = n ? i % n : 0;
  const secs = Math.min(30, Math.max(2, Number(data.seconds) || 5));
  const rotating = variant === 'rotate';

  // Phụ thuộc `cur` để đếm lại từ đầu mỗi khi khách tự bấm chuyển câu
  useEffect(() => {
    if (!rotating || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((cur + 1) % n), secs * 1000);
    return () => clearTimeout(t);
  }, [rotating, n, secs, cur]);

  if (!n) return null;

  if (variant === 'marquee') {
    const chars = items.reduce((s, x) => s + String(x.text).length + 6, 0);
    const reps = Math.max(1, Math.ceil(180 / chars)); // ít câu thì lặp thêm để dải luôn kín màn hình
    const group = Array.from({ length: reps }, () => items).flat();
    return (
      <section className="sec sayings sy-marquee">
        {data.title ? <div className="wrap center"><Heading title={data.title} subtitle={data.subtitle} /></div> : null}
        <div className="sy-band">
          <div className="sy-track" style={{ animationDuration: `${Math.round((chars * reps) / 6)}s` }}>
            {[0, 1].map((k) => (
              <div key={k} className="sy-group" aria-hidden={k === 1}>
                {group.map((x, j) => <span key={j} aria-hidden={j >= n || undefined}>{x.text}<i aria-hidden>♥</i></span>)}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'cards') {
    return (
      <section className="sec sayings sy-cards">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="sy-grid">
            {items.map((x, j) => (
              <blockquote key={j} data-reveal="up" style={d((j % 3) * 90)}>
                <p>{x.text}</p>
                {x.author ? <cite>{x.author}</cite> : null}
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="sec sayings sy-rotate">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="sy-stage">
          {items.map((x, j) => (
            <blockquote key={j} className={j === cur ? 'on' : ''} aria-hidden={j !== cur}>
              <p>{x.text}</p>
              {x.author ? <cite>{x.author}</cite> : null}
            </blockquote>
          ))}
        </div>
        {n > 1 ? (
          <div className="sl-ctrl">
            <button type="button" className="sl-arrow" onClick={() => setI((cur - 1 + n) % n)} aria-label="Câu trước">‹</button>
            <span className="sy-count">{cur + 1} / {n}</span>
            <button type="button" className="sl-arrow" onClick={() => setI((cur + 1) % n)} aria-label="Câu sau">›</button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
