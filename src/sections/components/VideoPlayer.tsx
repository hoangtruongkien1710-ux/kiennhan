import type { Data } from '@/lib/types';
import DriveVideo from './DriveVideo';

export function ytId(url: string) {
  const m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(url || '');
  return m ? m[1] : '';
}

export type Orient = 'h' | 'v' | 's';
export const orientOf = (v: unknown, url?: string): Orient =>
  v === 'v' || v === 's' || v === 'h' ? v : /youtube\.com\/shorts\//.test(url || '') ? 'v' : 'h';

export const driveIdOf = (d: Data): string => (typeof d.file === 'string' && d.file.startsWith('drive:') ? d.file.slice(6) : '');

// Ảnh bìa mẫu (picsum) của khối mới thêm: bỏ qua khi video đã có nguồn thật để dùng ảnh bìa tự động
const SAMPLE_POSTER = /picsum\.photos\/seed\/kyniem-/;
export function realPoster(d: Data): string {
  const p = typeof d.poster === 'string' ? d.poster : '';
  if (!p) return '';
  const hasSource = !!(d.file || d.url);
  return hasSource && SAMPLE_POSTER.test(p) ? '' : p;
}

export function videoSource(d: Data) {
  const file = driveIdOf(d) ? '' : d.file || '';
  const id = file || driveIdOf(d) ? '' : ytId(d.url);
  const direct = file || (!id && /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(d.url || '') ? d.url : '');
  return { direct: direct as string, id };
}

export function thumbOf(d: Data) {
  const rp = realPoster(d);
  if (rp) return { img: rp, video: '' };
  const dr = driveIdOf(d);
  if (dr) return { img: `/media/vt/${dr}`, video: '' };
  const s = videoSource(d);
  if (s.id) return { img: `https://img.youtube.com/vi/${s.id}/hqdefault.jpg`, video: '' };
  return { img: '', video: s.direct };
}

export function Player({ data, autoplay = false }: { data: Data; autoplay?: boolean }) {
  const { direct, id } = videoSource(data);
  const drive = driveIdOf(data);
  if (drive) return <DriveVideo id={drive} title={data.title} poster={realPoster(data) || undefined} autoplay={autoplay} />;
  if (direct) {
    return <video src={direct} poster={realPoster(data) || undefined} controls playsInline preload="metadata" autoPlay={autoplay} />;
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
