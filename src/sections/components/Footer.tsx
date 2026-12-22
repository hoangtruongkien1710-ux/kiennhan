import type { SectionProps } from '@/lib/types';

export default function Footer({ data, settings }: SectionProps) {
  const year = (settings.startDate || '').slice(0, 4);
  return (
    <footer className="sec site-footer">
      <div className="wrap narrow center">
        <div className="ft-heart beat" aria-hidden data-reveal="zoom">♥</div>
        {data.title ? <h2 className="script shimmer ft-title" data-reveal="up">{data.title}</h2> : null}
        {data.text ? <p className="ft-text" data-reveal="up">{data.text}</p> : null}
        {data.hideNames ? null : data.names ? (
          <p className="ft-names">{data.names}</p>
        ) : (
          <p className="ft-names">
            {settings.nameA} <span>&amp;</span> {settings.nameB}
            {year ? <> · từ {year}</> : null}
          </p>
        )}
        {data.small ? <p className="ft-small">{data.small}</p> : null}
      </div>
    </footer>
  );
}
