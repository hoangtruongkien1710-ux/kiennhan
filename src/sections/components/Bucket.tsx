import type { SectionProps } from '@/lib/types';
import { Heading, d } from './common';

type Item = { icon?: string; text?: string; done?: boolean };

export default function Bucket({ data, variant }: SectionProps) {
  const items: Item[] = Array.isArray(data.items) ? data.items : [];
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const bar = (
    <div className="bk-progress" data-reveal="up">
      <div className="bk-bar"><span style={{ width: `${pct}%` }} /></div>
      <p>Đã cùng nhau làm được <b>{done}/{items.length}</b> điều</p>
    </div>
  );
  if (variant === 'grid') {
    return (
      <section className="sec bucket bk-grid">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          {bar}
          <div className="bkg-grid">
            {items.map((it, i) => (
              <div key={i} className={`bkg-card ${it.done ? 'done' : ''}`} data-reveal="up" style={d(i * 70)}>
                <span className="bkg-icon">{it.icon || '✨'}</span>
                <p>{it.text}</p>
                <span className="bkg-badge">{it.done ? 'Đã làm ✓' : 'Sắp tới'}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="sec bucket bk-list">
      <div className="wrap narrow">
        <Heading title={data.title} subtitle={data.subtitle} />
        {bar}
        <ul className="bkl">
          {items.map((it, i) => (
            <li key={i} className={it.done ? 'done' : ''} data-reveal="left" style={d(i * 70)}>
              <span className="bkl-check" aria-hidden>{it.done ? '✓' : ''}</span>
              <span className="bkl-icon">{it.icon}</span>
              <span className="bkl-text">{it.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
