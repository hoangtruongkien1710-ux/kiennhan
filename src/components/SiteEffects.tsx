'use client';
import { useEffect, useRef, useState } from 'react';
import type { SiteSettings } from '@/lib/types';

/* ---------- Reveal khi cuộn (quan sát mọi [data-reveal], cả phần tử thêm sau) ---------- */
function useRevealObserver() {
  useEffect(() => {
    const root = document.querySelector('.site');
    if (!root) return;
    root.classList.add('js-ready');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    const scan = () => root.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

/* ---------- Parallax nhẹ cho ảnh nền ---------- */
function useParallax() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty('--py', `${(-p * 60).toFixed(1)}px`);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
}

/* ---------- Cánh hoa / tim / lấp lánh rơi ---------- */
function FallingCanvas({ effect }: { effect: SiteSettings['effect'] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (effect === 'none') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const css = getComputedStyle(cv);
    const colors = [css.getPropertyValue('--primary'), css.getPropertyValue('--primary2'), css.getPropertyValue('--accent')]
      .map((c) => c.trim() || '#f48fb1');
    const count = Math.round(Math.min(38, Math.max(14, w / 40)));
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const parts = Array.from({ length: count }, () => ({
      x: rnd(0, w), y: rnd(-h, h), s: rnd(6, 14), vy: rnd(0.4, 1.2), vx: rnd(-0.3, 0.3),
      r: rnd(0, Math.PI * 2), vr: rnd(-0.02, 0.02), sway: rnd(0, Math.PI * 2),
      c: colors[Math.floor(Math.random() * colors.length)], o: rnd(0.35, 0.8),
    }));
    const heart = (s: number) => {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(0, 0, -s * 0.5, 0, -s * 0.5, s * 0.3);
      ctx.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.8, 0, s);
      ctx.bezierCurveTo(0, s * 0.8, s * 0.5, s * 0.6, s * 0.5, s * 0.3);
      ctx.bezierCurveTo(s * 0.5, 0, 0, 0, 0, s * 0.3);
      ctx.fill();
    };
    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y += p.vy; p.x += p.vx + Math.sin(t / 1400 + p.sway) * 0.35; p.r += p.vr;
        if (p.y > h + 20) { p.y = -20; p.x = rnd(0, w); }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = p.o;
        ctx.fillStyle = p.c;
        if (effect === 'hearts') {
          ctx.translate(0, -p.s / 2);
          heart(p.s);
        } else if (effect === 'sparkles') {
          const tw = 0.5 + 0.5 * Math.sin(t / 300 + p.sway * 5);
          ctx.globalAlpha = p.o * tw;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.lineTo(0, p.s * 0.6);
            ctx.lineTo(p.s * 0.12, p.s * 0.12);
          }
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.s * 0.55, p.s * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = p.o * 0.4;
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.ellipse(-p.s * 0.12, -p.s * 0.06, p.s * 0.22, p.s * 0.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [effect]);
  if (effect === 'none') return null;
  return <canvas ref={ref} className="fx-canvas" aria-hidden />;
}

/* ---------- Thanh tiến trình cuộn ---------- */
function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty('--p', String(max > 0 ? window.scrollY / max : 0));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <div ref={ref} className="fx-progress" aria-hidden />;
}

/* ---------- Bung tim khi click ---------- */
function useClickHearts(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const on = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('a,button,input,textarea,.lightbox')) return;
      const n = 5;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('span');
        el.className = 'fx-burst';
        el.textContent = ['♥', '❤', '💕', '♡'][i % 4];
        el.style.left = e.clientX + 'px';
        el.style.top = e.clientY + 'px';
        const a = (Math.PI * 2 * i) / n - Math.PI / 2 + (Math.random() - 0.5);
        el.style.setProperty('--dx', Math.cos(a) * (40 + Math.random() * 40) + 'px');
        el.style.setProperty('--dy', Math.sin(a) * (40 + Math.random() * 40) - 30 + 'px');
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1100);
      }
    };
    window.addEventListener('pointerdown', on);
    return () => window.removeEventListener('pointerdown', on);
  }, [enabled]);
}

/* ---------- Nhạc nền ---------- */
function MusicPlayer({ url, title, autoplay }: { url: string; title: string; autoplay: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const held = useRef(false); // karaoke đang mở bài hát: không phát nhạc nền chồng lên
  useEffect(() => {
    let back = false;
    const hold = (e: Event) => {
      const a = audio.current;
      held.current = !!(e as CustomEvent).detail;
      if (!a) return;
      if (held.current) { back = !a.paused; a.pause(); } else if (back) { back = false; a.play().catch(() => {}); }
    };
    window.addEventListener('kb-hold-music', hold);
    return () => window.removeEventListener('kb-hold-music', hold);
  }, []);
  useEffect(() => {
    if (!autoplay) return;
    const start = () => {
      if (held.current) return;
      audio.current?.play().catch(() => {});
      window.removeEventListener('pointerdown', start);
    };
    window.addEventListener('pointerdown', start);
    return () => window.removeEventListener('pointerdown', start);
  }, [autoplay, url]);
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {}); else a.pause();
  };
  return (
    <div className={`music ${playing ? 'playing' : ''}`}>
      <audio ref={audio} src={url} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'}>
        <span className="vinyl"><span>♪</span></span>
      </button>
      <span className="music-title">{playing ? title || 'Đang phát' : 'Bật nhạc ♪'}</span>
    </div>
  );
}

export default function SiteEffects({ settings }: { settings: SiteSettings }) {
  useRevealObserver();
  useParallax();
  useClickHearts(settings.clickHearts);
  return (
    <>
      <ScrollProgress />
      <FallingCanvas effect={settings.effect} />
      {settings.musicUrl ? (
        <MusicPlayer url={settings.musicUrl} title={settings.musicTitle} autoplay={settings.musicAutoplay} />
      ) : null}
    </>
  );
}
