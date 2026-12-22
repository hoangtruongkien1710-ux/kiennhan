'use client';
import { useEffect, useState } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, Img, d } from './common';

function parse(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(2020, 1, 14);
}
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}
const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');
const fmt = (n: number) => n.toLocaleString('vi-VN');

function breakdown(start: Date, now: Date) {
  let y = now.getFullYear() - start.getFullYear();
  let m = now.getMonth() - start.getMonth();
  let dd = now.getDate() - start.getDate();
  if (dd < 0) { m--; dd += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return {
    total: Math.floor((now.getTime() - start.getTime()) / 86400000),
    y, m, d: dd, h: now.getHours(), min: now.getMinutes(), s: now.getSeconds(),
  };
}

export default function Counter({ data, variant, settings }: SectionProps) {
  const start = parse(data.startDate || settings.startDate);
  const now = useNow();
  const bg = data.image ? (
    <>
      <div className="ct-bg"><Img src={data.image} /></div>
      <div className="ct-veil" />
    </>
  ) : null;
  const cls = `sec counter counter-${variant} ${data.image ? 'has-bg' : ''}`;

  if (variant === 'countdown') {
    let next = new Date(now ? now.getFullYear() : 2025, start.getMonth(), start.getDate());
    const today = now ? new Date(now.getFullYear(), now.getMonth(), now.getDate()) : next;
    const isToday = now && today.getTime() === next.getTime();
    if (now && next.getTime() < today.getTime()) next = new Date(now.getFullYear() + 1, start.getMonth(), start.getDate());
    const years = next.getFullYear() - start.getFullYear();
    const diff = now ? Math.max(0, next.getTime() - now.getTime()) : 0;
    const units = [
      { v: Math.floor(diff / 86400000), l: 'Ngày' },
      { v: Math.floor(diff / 3600000) % 24, l: 'Giờ' },
      { v: Math.floor(diff / 60000) % 60, l: 'Phút' },
      { v: Math.floor(diff / 1000) % 60, l: 'Giây' },
    ];
    return (
      <section className={cls}>
        {bg}
        <div className="wrap center">
          <Heading title={data.title || 'Đếm ngược ngày kỷ niệm'} light={!!data.image} />
          {isToday ? (
            <p className="ct-today script shimmer" data-reveal="zoom">Hôm nay là kỷ niệm {years} năm! 🎉</p>
          ) : (
            <>
              <div className="cd-row">
                {units.map((u, i) => (
                  <div key={u.l} className="cd-box" data-reveal="up" style={d(i * 100)}>
                    <b>{now ? pad(u.v) : '--'}</b>
                    <span>{u.l}</span>
                  </div>
                ))}
              </div>
              <p className="ct-cap" data-reveal="up">
                đến kỷ niệm <strong>{years} năm</strong> · {pad(next.getDate())}/{pad(next.getMonth() + 1)}/{next.getFullYear()}
              </p>
            </>
          )}
          {data.caption ? <p className="ct-cap soft">{data.caption}</p> : null}
        </div>
      </section>
    );
  }

  const b = now ? breakdown(start, now) : null;
  if (variant === 'minimal') {
    return (
      <section className={cls}>
        {bg}
        <div className="wrap center">
          {data.title ? <p className="eyebrow" data-reveal="up">{data.title}</p> : null}
          <div className="ct-big" data-reveal="zoom">
            <span className="grad-text">{b ? fmt(b.total) : '—'}</span>
          </div>
          <p className="ct-unit script" data-reveal="up">ngày yêu nhau</p>
          <p className="ct-clock" data-reveal="up" style={d(150)}>
            {b ? `${pad(b.h)} : ${pad(b.min)} : ${pad(b.s)}` : '-- : -- : --'}
          </p>
          {data.caption ? <p className="ct-cap soft">{data.caption}</p> : null}
        </div>
      </section>
    );
  }

  const cells = b
    ? [[b.y, 'Năm'], [b.m, 'Tháng'], [b.d, 'Ngày'], [b.h, 'Giờ'], [b.min, 'Phút'], [b.s, 'Giây']]
    : [[0, 'Năm'], [0, 'Tháng'], [0, 'Ngày'], [0, 'Giờ'], [0, 'Phút'], [0, 'Giây']];
  return (
    <section className={cls}>
      {bg}
      <div className="wrap center">
        <Heading title={data.title} light={!!data.image} />
        <p className="ct-total" data-reveal="zoom">
          <span className="beat" aria-hidden>♥</span>
          <b className="grad-text">{b ? fmt(b.total) : '—'}</b> ngày
        </p>
        <div className="ct-grid">
          {cells.map(([v, l], i) => (
            <div key={l} className="ct-cell" data-reveal="up" style={d(i * 80)}>
              <b>{b ? pad(v as number) : '--'}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>
        {data.caption ? <p className="ct-cap soft" data-reveal="up">{data.caption}</p> : null}
      </div>
    </section>
  );
}
