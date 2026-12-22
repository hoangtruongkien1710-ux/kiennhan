import type { SectionProps } from '@/lib/types';
import { Img, d, paras, Ornament } from './common';

export default function Story({ data, variant }: SectionProps) {
  const text = (
    <div className="st-text">
      {data.eyebrow ? <p className="eyebrow" data-reveal="up">{data.eyebrow}</p> : null}
      {data.title ? <h2 className="sec-title" data-reveal="up" style={d(100)}>{data.title}</h2> : null}
      <Ornament />
      {paras(data.text).map((p, i) => (
        <p key={i} className={i === 0 ? 'dropcap' : ''} data-reveal="up" style={d(200 + i * 120)}>{p}</p>
      ))}
      {data.signature ? <p className="signature script" data-reveal="up" style={d(500)}>{data.signature}</p> : null}
    </div>
  );
  if (variant === 'center') {
    return (
      <section className="sec story story-center">
        <div className="wrap narrow center">
          {data.image ? (
            <div className="st-round" data-reveal="zoom"><Img src={data.image} /></div>
          ) : null}
          {text}
        </div>
      </section>
    );
  }
  return (
    <section className={`sec story story-${variant === 'right' ? 'right' : 'left'}`}>
      <div className="wrap st-grid">
        <div className="st-media" data-reveal={variant === 'right' ? 'right' : 'left'}>
          <div className="st-frame" />
          <Img src={data.image} />
        </div>
        {text}
      </div>
    </section>
  );
}
