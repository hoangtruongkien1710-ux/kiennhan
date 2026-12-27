'use client';
import { useCallback, useEffect, useState } from 'react';

// Bấm vào ảnh bất kỳ trên trang để phóng to (có ‹ › giữa các ảnh cùng section, phím ← → Esc).
// Bỏ qua ảnh đã có chức năng riêng (thư viện ảnh có lightbox riêng, game, thẻ lật, ảnh nền, nút, link...).
const SKIP = [
  'a', 'button', '[role="button"]', 'nav', '.site-nav',
  '.sec.gallery', '.sec.game', '.sec.flip', '.sec.video', '.sec.videos', '.lightbox',
  '.hero-bg', '.q-bg', '.bn-bg', '.ct-bg', '.fl-bgimg', '.pm-bg', '.pv-label', '.pl-cover',
  '.slc-card:not(.cur)', '.vd-facade', '[data-nozoom]',
].join(',');

const eligible = (el: EventTarget | null): HTMLImageElement | null => {
  if (!(el instanceof HTMLImageElement)) return null;
  if (!el.currentSrc && !el.src) return null;
  if (el.closest(SKIP)) return null;
  const r = el.getBoundingClientRect();
  return r.width >= 60 && r.height >= 60 ? el : null;
};

export default function ImageZoom({ disabled = false }: { disabled?: boolean }) {
  const [list, setList] = useState<{ src: string; alt: string }[]>([]);
  const [i, setI] = useState(0);
  const close = useCallback(() => setList([]), []);
  const move = useCallback((d: number) => setI((x) => (list.length ? (x + d + list.length) % list.length : 0)), [list.length]);

  useEffect(() => {
    if (disabled) return;
    const over = (e: MouseEvent) => { const im = eligible(e.target); if (im) im.style.cursor = 'zoom-in'; };
    const click = (e: MouseEvent) => {
      const im = eligible(e.target);
      if (!im || e.defaultPrevented) return;
      const sec = im.closest('.sec') || document.body;
      const imgs = Array.from(sec.querySelectorAll('img')).filter((x): x is HTMLImageElement => !!eligible(x));
      const uniq: { src: string; alt: string }[] = [];
      imgs.forEach((x) => { const s = x.currentSrc || x.src; if (!uniq.some((u) => u.src === s)) uniq.push({ src: s, alt: x.alt }); });
      const idx = Math.max(0, uniq.findIndex((u) => u.src === (im.currentSrc || im.src)));
      setList(uniq); setI(idx);
    };
    document.addEventListener('mouseover', over);
    document.addEventListener('click', click);
    return () => { document.removeEventListener('mouseover', over); document.removeEventListener('click', click); };
  }, [disabled]);

  useEffect(() => {
    if (!list.length) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1); };
    window.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [list.length, close, move]);

  if (!list.length) return null;
  const cur = list[i];
  return (
    <div className="lightbox" onClick={close} role="dialog" aria-modal aria-label="Xem ảnh phóng to">
      <button className="lb-btn lb-close" onClick={close} aria-label="Đóng">×</button>
      {list.length > 1 ? <button className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Ảnh trước">‹</button> : null}
      <figure onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.src} alt={cur.alt} />
      </figure>
      {list.length > 1 ? <button className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Ảnh sau">›</button> : null}
      {list.length > 1 ? <span className="lb-count">{i + 1} / {list.length}</span> : null}
    </div>
  );
}
