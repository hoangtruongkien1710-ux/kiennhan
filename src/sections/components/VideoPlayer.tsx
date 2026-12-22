import type { Data } from '@/lib/types';

export function ytId(url: string) {
  const m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(url || '');
  return m ? m[1] : '';
}

export type Orient = 'h' | 'v' | 's';
export const orientOf = (v: unknown, url?: string): Orient =>
  v === 'v' || v === 's' || v === 'h' ? v : /youtube\.com\/shorts\//.test(url || '') ? 'v' : 'h';

export function videoSource(d: Data) {
  const file = d.file || '';
  const id = file ? '' : ytId(d.url);
  const direct = file || (!id && /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(d.url || '') ? d.url : '');
  return { direct: direct as string, id };
}

export function thumbOf(d: Data) {
  if (d.poster) return { img: d.poster as string, video: '' };
  const s = videoSource(d);
  if (s.id) return { img: `https://img.youtube.com/vi/${s.id}/hqdefault.jpg`, video: '' };
  return { img: '', video: s.direct };
}

export function Player({ data, autoplay = false }: { data: Data; autoplay?: boolean }) {
  const { direct, id } = videoSource(data);
  if (direct) {
    return <video src={direct} poster={data.poster || undefined} controls playsInline preload="metadata" autoPlay={autoplay} />;
  }
  if (id) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`}
        title={data.title || 'Video'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  return <div className="vd-empty">🎞️ Dán link YouTube hoặc tải video lên trong trang quản trị</div>;
}
