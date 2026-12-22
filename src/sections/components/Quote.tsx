import type { SectionProps } from '@/lib/types';
import { Img, Ornament } from './common';

export default function Quote({ data, variant }: SectionProps) {
  if (variant === 'handwritten') {
    return (
      <section className="sec quote q-hand">
        <div className="q-bg" data-parallax><Img src={data.image} /></div>
        <div className="q-veil" />
        <div className="wrap narrow center">
          <blockquote data-reveal="zoom">
            <p className="script">{data.text}</p>
            {data.author ? <cite>— {data.author}</cite> : null}
          </blockquote>
        </div>
      </section>
    );
  }
  return (
    <section className="sec quote q-elegant">
      <div className="wrap narrow center">
        <span className="q-mark" aria-hidden data-reveal="zoom">“</span>
        <blockquote data-reveal="up">
          <p>{data.text}</p>
          <Ornament />
          {data.author ? <cite>{data.author}</cite> : null}
        </blockquote>
      </div>
    </section>
  );
}
