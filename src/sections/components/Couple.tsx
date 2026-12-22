import type { SectionProps } from '@/lib/types';
import { Heading, Img, d } from './common';

export default function Couple({ data, variant, settings }: SectionProps) {
  const people = [
    { name: data.nameA || settings.nameA, img: data.imageA, bio: data.bioA },
    { name: data.nameB || settings.nameB, img: data.imageB, bio: data.bioB },
  ];
  if (variant === 'cards') {
    return (
      <section className="sec couple couple-cards">
        <div className="wrap">
          <Heading title={data.title} subtitle={data.subtitle} />
          <div className="cc-grid">
            {people.map((pp, i) => (
              <article key={i} className={`cc-card ${i ? 'r' : 'l'}`} data-reveal={i ? 'right' : 'left'} style={d(i * 150)}>
                <div className="cc-img"><Img src={pp.img} alt={pp.name} /></div>
                <div className="cc-body">
                  <h3 className="script">{pp.name}</h3>
                  <p>{pp.bio}</p>
                </div>
              </article>
            ))}
            <div className="cc-heart beat" aria-hidden>♥</div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="sec couple couple-side">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="cs-row">
          {people.map((pp, i) => (
            <div key={i} className="cs-person" data-reveal={i ? 'right' : 'left'} style={d(i * 150)}>
              <div className="cs-avatar">
                <span className="ring" aria-hidden />
                <Img src={pp.img} alt={pp.name} />
              </div>
              <h3 className="script">{pp.name}</h3>
              <p>{pp.bio}</p>
            </div>
          ))}
          <div className="cs-mid" data-reveal="zoom" style={d(250)} aria-hidden>
            <span className="beat">♥</span>
          </div>
        </div>
      </div>
    </section>
  );
}
