'use client';
import { useEffect, useRef, useState } from 'react';
import type { Data, SectionProps } from '@/lib/types';
import { Heading } from './common';
import { burstAt } from './Games';

export const SPIN_MS = 4200; // khớp với transition của .wh-disc trong site.css
const FILLS = ['wa', 'wb', 'wc', 'wd'];
const pt = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
};
const short = (s: string) => (s.length > 14 ? s.slice(0, 13).trimEnd() + '…' : s);

export const wheelItems = (v: unknown) => (Array.isArray(v) ? (v as Data[]) : []).filter((x) => x && (x.label || x.text)).slice(0, 12);

/** Góc quay kế tiếp để kim chỉ vào ô `pick`: quay thêm 5 vòng, dừng lệch tâm ô một chút (jit từ -0.5 đến 0.5), không chạm vạch. */
export function nextRot(from: number, pick: number, n: number, jit: number) {
  const seg = 360 / n;
  const target = (((360 - (pick + 0.5) * seg + jit * seg * 0.7) % 360) + 360) % 360;
  return from + 5 * 360 + ((target - (from % 360) + 360) % 360);
}

export function WheelDisc({ items, rot, won }: { items: Data[]; rot: number; won: number }) {
  const n = items.length;
  const seg = 360 / n;
  return (
    <svg className="wh-disc" viewBox="0 0 200 200" style={{ transform: `rotate(${rot}deg)` }} role="img" aria-label={`Vòng quay có ${n} thử thách`}>
      {items.map((x, i) => (
        <g key={i}>
          <path className={`wh-seg ${n % 4 === 1 && i === n - 1 ? 'wc' : FILLS[i % 4]} ${won === i ? 'on' : ''}`} d={`M100 100 L${pt(i * seg, 97)} A97 97 0 0 1 ${pt((i + 1) * seg, 97)} Z`} />
          <g transform={`rotate(${(i + 0.5) * seg - 90} 100 100)`}>
            <text className="wh-emo" x="185" y="100" textAnchor="middle" dominantBaseline="central">{String(x.emoji || '💗')}</text>
            <text className="wh-lab" x="174" y="100" textAnchor="end" dominantBaseline="central">{short(String(x.label || x.text))}</text>
          </g>
        </g>
      ))}
      <circle className="wh-rim" cx="100" cy="100" r="97" />
    </svg>
  );
}

/* Vòng quay tình yêu: ô thứ i nằm từ i*seg đến (i+1)*seg độ, tính theo chiều kim đồng hồ từ đỉnh (chỗ kim chỉ) */
export default function Wheel({ data }: SectionProps) {
  const items = wheelItems(data.items);
  const n = items.length;
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (won < 0) return;
    card.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); // điện thoại: kéo vừa đủ để thấy trọn thử thách
    burstAt(card.current);
  }, [won]);

  if (n < 2) return null;

  const spin = () => {
    if (spinning) return;
    const pick = Math.floor(Math.random() * n);
    setWon(-1);
    setSpinning(true);
    setRot((r) => nextRot(r, pick, n, Math.random() - 0.5));
    timer.current = setTimeout(() => { setSpinning(false); setWon(pick); }, SPIN_MS + 100);
  };
  const w = won >= 0 ? items[won] : null;

  return (
    <section className="sec game game-wheel">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="wh-box">
          <div className="wh-stage">
            <span className="wh-pin" aria-hidden />
            <WheelDisc items={items} rot={rot} won={won} />
            <button type="button" className="wh-go" onClick={spin} disabled={spinning} aria-label="Quay vòng quay">{spinning ? '💞' : 'Quay'}</button>
          </div>
          <div className={`wh-card ${w ? 'on' : ''}`} ref={card} role="status">
            {w ? (
              <>
                <span className="wh-big" aria-hidden>{String(w.emoji || '💗')}</span>
                <b>{w.label || 'Thử thách của bạn'}</b>
                {w.text ? <p>{w.text}</p> : null}
              </>
            ) : <p>{spinning ? 'Đang quay…' : (data.hint || 'Bấm Quay để nhận thử thách của hai bạn.')}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
