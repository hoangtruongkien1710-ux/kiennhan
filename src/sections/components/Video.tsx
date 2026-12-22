import type { SectionProps } from '@/lib/types';
import { Heading, paras } from './common';
import { Player, orientOf } from './VideoPlayer';

export default function Video({ data, variant }: SectionProps) {
  const o = orientOf(data.orientation, data.url);

  if (variant === 'phone') {
    return (
      <section className="sec video vd-phone">
        <div className="wrap st-grid">
          <div className="vd-phonewrap" data-reveal="up">
            <div className="vd-phone-body"><div className={`vd-frame vd-${o}`}><Player data={data} /></div></div>
          </div>
          <div className="st-text">
            {data.title ? <h2 className="sec-title" data-reveal="up">{data.title}</h2> : null}
            {paras(data.text).map((p, i) => <p key={i} data-reveal="up">{p}</p>)}
            {data.caption ? <p className="ct-cap soft">{data.caption}</p> : null}
          </div>
        </div>
      </section>
    );
  }
  if (variant === 'split') {
    return (
      <section className="sec video vd-split">
        <div className="wrap st-grid">
          <div className={`vd-frame vd-${o}`} data-reveal="left"><Player data={data} /></div>
          <div className="st-text">
            {data.title ? <h2 className="sec-title" data-reveal="up">{data.title}</h2> : null}
            {paras(data.text).map((p, i) => <p key={i} data-reveal="up">{p}</p>)}
            {data.caption ? <p className="ct-cap soft">{data.caption}</p> : null}
          </div>
        </div>
      </section>
    );
  }
  const cinema = variant === 'cinema';
  return (
    <section className={`sec video ${cinema ? 'vd-cinema' : ''}`}>
      <div className={`wrap center ${o === 'h' ? 'narrow' : ''}`}>
        <Heading title={data.title} light={cinema} />
        <div className={`vd-frame vd-${o}`} data-reveal="zoom"><Player data={data} /></div>
        {data.caption ? <p className="ct-cap soft">{data.caption}</p> : null}
      </div>
    </section>
  );
}
