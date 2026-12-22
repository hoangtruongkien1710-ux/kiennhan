'use client';
import { useState } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading, paras, d } from './common';

function Paper({ data, animate }: { data: SectionProps['data']; animate?: boolean }) {
  return (
    <div className={`paper ${animate ? 'paper-in' : ''}`} data-reveal={animate ? undefined : 'up'}>
      {data.greeting ? <p className="lt-greet script">{data.greeting}</p> : null}
      {paras(data.body).map((p, i) => (
        <p key={i} className="lt-p" style={d(300 + i * 250)}>{p}</p>
      ))}
      {data.signature ? <p className="lt-sign script">{data.signature} ♥</p> : null}
    </div>
  );
}

export default function Letter({ data, variant }: SectionProps) {
  const [open, setOpen] = useState(false);
  if (variant === 'paper') {
    return (
      <section className="sec letter lt-paper">
        <div className="wrap narrow">
          <Heading title={data.title} />
          <Paper data={data} />
        </div>
      </section>
    );
  }
  return (
    <section className="sec letter lt-env">
      <div className="wrap narrow center">
        <Heading title={data.title} />
        {!open ? (
          <button type="button" className="envelope" onClick={() => setOpen(true)} data-reveal="zoom" aria-label={data.buttonText || 'Mở thư'}>
            <span className="env-back" />
            <span className="env-letter" />
            <span className="env-front" />
            <span className="env-flap" />
            <span className="env-seal">♥</span>
          </button>
        ) : (
          <Paper data={data} animate />
        )}
        {!open && data.buttonText ? <p className="lt-hint">{data.buttonText}</p> : null}
      </div>
    </section>
  );
}
