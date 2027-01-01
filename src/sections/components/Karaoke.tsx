'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Data, SectionProps } from '@/lib/types';
import { plain, youtubeOf } from '@/lib/text';
import { Heading } from './common';

type Song = { id: number; title: string; singer: string; author: string; lyrics: string; audio: string; yt: string; known: boolean; find: string };
type By = 'singer' | 'author' | 'title';
type Group = { key: string; name: string; songs: Song[] };

const vi = (a: string, b: string) => a.localeCompare(b, 'vi');
// "A, B", "A ft. B", "A & B" -> bài nằm ở cả hai người
const people = (s: string) => s.split(/\s*(?:[,;/&+]|\s(?:ft|feat)\.?\s)\s*/i).map((x) => x.trim()).filter(Boolean);

function groupBy(songs: Song[], by: 'singer' | 'author'): Group[] {
  const map = new Map<string, Group>();
  const none: Group = { key: '~', name: by === 'singer' ? 'Chưa ghi ca sĩ' : 'Chưa ghi tác giả', songs: [] };
  songs.forEach((s) => {
    const names = people(s[by]);
    if (!names.length) none.songs.push(s);
    names.forEach((n) => {
      const key = plain(n);
      const g = map.get(key) || { key, name: n, songs: [] };
      if (!g.songs.includes(s)) g.songs.push(s);
      map.set(key, g);
    });
  });
  const out = [...map.values()].sort((a, b) => vi(a.name, b.name));
  return none.songs.length ? [...out, none] : out;
}

const SPEEDS = [{ label: 'Chậm', px: 14 }, { label: 'Vừa', px: 26 }, { label: 'Nhanh', px: 42 }];

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

/* Nhạc của bài đang mở. Gắn key theo bài để đổi bài là dừng nhạc cũ và bắt đầu lại từ đầu. */
function SongAudio({ src, title }: { src: string; title: string }) {
  const el = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const [wait, setWait] = useState(false);
  const [bad, setBad] = useState(false);
  const [at, setAt] = useState(0);
  const [len, setLen] = useState(0);
  useEffect(() => { const a = el.current; return () => a?.pause(); }, []);
  const toggle = () => {
    const a = el.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    if (bad) { setBad(false); a.load(); }
    a.play().catch((e: Error) => { if (e.name !== 'AbortError') setBad(true); });
  };
  const seek = (t: number) => { if (el.current && len) { el.current.currentTime = t; setAt(t); } };
  return (
    <div className="kr-audio">
      <audio ref={el} src={src} preload="metadata" onPlay={() => setOn(true)} onPause={() => { setOn(false); setWait(false); }} onWaiting={() => setWait(true)} onPlaying={() => setWait(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)} onDurationChange={(e) => setLen(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)} onError={() => { setBad(true); setOn(false); }} />
      <button type="button" className="kr-play" onClick={toggle} aria-label={on ? 'Dừng nhạc' : `Phát nhạc bài ${title}`}>{on ? (wait ? '…' : '❚❚') : '▶'} <span>Nhạc</span></button>
      {bad ? <p role="alert">Không mở được file nhạc của bài này.</p> : (
        <>
          <input type="range" min={0} max={len || 1} step={0.1} value={Math.min(at, len || 1)} disabled={!len} aria-label="Tua nhạc" aria-valuetext={clock(at)} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => seek(Number(e.target.value))} />
          <small>{clock(at)} / {len ? clock(len) : '-:--'}</small>
        </>
      )}
    </div>
  );
}

function Lyrics({ list, start, onClose }: { list: Song[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [size, setSize] = useState(() => (window.innerWidth < 700 ? 22 : 30)); // chỉ dựng ở trình duyệt, sau khi bấm chọn bài
  const [run, setRun] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [mp3, setMp3] = useState(false); // bài có cả YouTube lẫn mp3: đang chọn mp3
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const s = list[i];
  const both = !!s.yt && !!s.audio;
  const tube = !!s.yt && !(both && mp3);

  const go = useCallback((dir: number) => { setRun(false); setI((x) => (x + dir + list.length) % list.length); }, [list.length]);
  useEffect(() => { if (box.current) box.current.scrollTop = 0; }, [i]);

  useEffect(() => {
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [go, onClose]);

  // Tự cuộn: cộng dồn phần lẻ vì trình duyệt làm tròn scrollTop; vẫn cho vuốt tay trong lúc chạy
  useEffect(() => {
    const el = box.current;
    if (!run || !el) return;
    let raf = 0, last = performance.now(), acc = 0;
    const step = (t: number) => {
      acc += (Math.min(100, t - last) / 1000) * SPEEDS[speed].px * (size / 26);
      last = t;
      const n = Math.floor(acc);
      if (n) { el.scrollTop += n; acc -= n; }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) return setRun(false);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, speed, size, i]);

  // Nhạc nền của trang (SiteEffects) tạm dừng khi đang mở bài hát, đóng lại thì phát tiếp
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('kb-hold-music', { detail: true }));
    return () => { window.dispatchEvent(new CustomEvent('kb-hold-music', { detail: false })); };
  }, []);

  // Giữ màn hình điện thoại không tắt trong lúc hát (trình duyệt nào không hỗ trợ thì bỏ qua)
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    navigator.wakeLock?.request('screen').then((l) => { if (gone) l.release(); else lock = l; }).catch(() => {});
    return () => { gone = true; lock?.release().catch(() => {}); };
  }, []);

  return (
    <div className="kr-view" role="dialog" aria-modal aria-label={`Lời bài hát ${s.title}`} onClick={(e) => e.stopPropagation()}>
      <header className="kr-top">
        <div>
          <h3>{s.title}</h3>
          <p>{[s.singer && `Ca sĩ: ${s.singer}`, s.author && `Tác giả: ${s.author}`].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" ref={closeBtn} className="kr-x" onClick={onClose} aria-label="Đóng lời bài hát">×</button>
      </header>
      <div className={`kr-mid ${tube ? (s.lyrics ? 'duo' : 'solo') : ''}`}>
        {tube ? (
          <div className="kr-yt">
            <iframe key={s.id} src={`https://www.youtube-nocookie.com/embed/${s.yt}?rel=0&playsinline=1`} title={`Video YouTube bài ${s.title}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            <a href={`https://www.youtube.com/watch?v=${s.yt}`} target="_blank" rel="noreferrer">Video không phát được? Mở trên YouTube ↗</a>
          </div>
        ) : null}
        {tube && !s.lyrics ? null : (
          <div className="kr-lyr" ref={box} style={{ fontSize: size }} tabIndex={0}>
            {s.lyrics ? <p>{s.lyrics}</p> : <p className="kr-none">Bài này chưa có lời.</p>}
          </div>
        )}
      </div>
      <footer>
        {both ? (
          <div className="kr-src" role="group" aria-label="Nguồn nhạc">
            <button type="button" aria-pressed={tube} onClick={() => setMp3(false)}>YouTube</button>
            <button type="button" aria-pressed={!tube} onClick={() => setMp3(true)}>Nhạc mp3</button>
          </div>
        ) : null}
        {s.audio && !tube ? <SongAudio key={s.id} src={s.audio} title={s.title} /> : null}
        <div className="kr-bar">
        <button type="button" onClick={() => go(-1)} disabled={list.length < 2} aria-label="Bài trước">‹</button>
        <button type="button" onClick={() => setSize((x) => Math.max(18, x - 4))} aria-label="Chữ nhỏ hơn">A−</button>
        <button type="button" className="kr-run" onClick={() => setRun(!run)} disabled={!s.lyrics}>{run ? '❚❚ Tự cuộn' : '▶ Tự cuộn'}</button>
        <button type="button" onClick={() => setSpeed((x) => (x + 1) % SPEEDS.length)} aria-label={`Tốc độ cuộn: ${SPEEDS[speed].label}`}>{SPEEDS[speed].label}</button>
        <button type="button" onClick={() => setSize((x) => Math.min(50, x + 4))} aria-label="Chữ to hơn">A+</button>
        <button type="button" onClick={() => go(1)} disabled={list.length < 2} aria-label="Bài sau">›</button>
        </div>
      </footer>
    </div>
  );
}

export default function Karaoke({ data, variant }: SectionProps) {
  const songs = useMemo<Song[]>(
    () => (Array.isArray(data.items) ? (data.items as Data[]) : [])
      .map((x, id) => {
        const t = (k: string) => String(x?.[k] || '').trim();
        return { id, title: t('title'), singer: t('singer'), author: t('author'), lyrics: t('lyrics'), audio: t('audio'), yt: youtubeOf(t('youtube')), known: !!x?.known, find: plain(`${t('title')} ${t('singer')} ${t('author')}`) };
      })
      .filter((s) => s.title)
      .sort((a, b) => vi(a.title, b.title)),
    [data.items],
  );
  const [by, setBy] = useState<By>(variant === 'author' ? 'author' : 'singer');
  const [who, setWho] = useState('');
  const [q, setQ] = useState('');
  const [only, setOnly] = useState(false); // chỉ xem bài biết hát
  const [view, setView] = useState<{ list: Song[]; at: number } | null>(null);
  const close = useCallback(() => setView(null), []);
  const from = useRef<HTMLElement | null>(null);
  useEffect(() => { if (!view) from.current?.focus({ preventScroll: true }); }, [view]);

  const words = plain(q).split(' ').filter(Boolean);
  const knownCount = songs.filter((s) => s.known).length;
  const pool = only && knownCount ? songs.filter((s) => s.known) : songs;
  const hits = words.length ? pool.filter((s) => words.every((w) => s.find.includes(w))) : pool;
  const all = by === 'title' ? [] : groupBy(pool, by);
  const groups: Group[] = by === 'title' || words.length
    ? [{ key: 'all', name: words.length ? `Tìm thấy ${hits.length} bài` : 'Tất cả bài hát', songs: hits }]
    : who ? all.filter((g) => g.key === who) : all;
  const flat = groups.flatMap((g) => g.songs).filter((s, k, a) => a.indexOf(s) === k); // thứ tự bài trước / bài sau
  const pickBy = (b: By) => { setBy(b); setWho(''); setQ(''); };

  return (
    <section className="sec karaoke">
      <div className="wrap narrow">
        <Heading title={data.title} subtitle={data.subtitle} />
        <input className="kr-find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔎 Tìm tên bài, ca sĩ, tác giả…" aria-label="Tìm bài hát" />
        <div className="kr-tabs" role="group" aria-label="Xếp bài hát theo">
          {([['singer', '🎤 Ca sĩ'], ['author', '✍️ Tác giả'], ['title', '🔤 Tên bài']] as [By, string][]).map(([b, l]) => (
            <button key={b} type="button" className={by === b && !words.length ? 'on' : ''} aria-pressed={by === b} onClick={() => pickBy(b)}>{l}</button>
          ))}
        </div>
        {knownCount ? <button type="button" className={`kr-only ${only ? 'on' : ''}`} aria-pressed={only} onClick={() => { setOnly(!only); setWho(''); }}><i aria-hidden>✓</i> Chỉ xem bài biết hát <small>{knownCount}</small></button> : null}
        {by !== 'title' && !words.length && all.length > 1 ? (
          <div className="kr-who">
            <button type="button" className={who ? '' : 'on'} onClick={() => setWho('')}>Tất cả <small>{pool.length}</small></button>
            {all.map((g) => (
              <button key={g.key} type="button" className={who === g.key ? 'on' : ''} onClick={() => setWho(who === g.key ? '' : g.key)}>{g.name} <small>{g.songs.length}</small></button>
            ))}
          </div>
        ) : null}
        {groups.map((g) => (
          <div key={g.key} className="kr-group">
            <h3>{g.name} {words.length ? null : <small>{g.songs.length} bài</small>}</h3>
            <div className="kr-songs">
              {g.songs.map((s) => (
                <button key={s.id} type="button" onClick={(e) => { from.current = e.currentTarget; setView({ list: flat, at: flat.indexOf(s) }); }}>
                  <span aria-hidden>🎵</span>
                  <span><b>{s.title}</b><small>{(by === 'singer' && !words.length ? s.author : s.singer) || s.singer || s.author}</small>{s.known ? <span className="kr-known" role="img" aria-label="Biết hát" title="Biết hát"><i aria-hidden>✓</i></span> : null}</span>
                  {s.yt ? <em>▶ YouTube</em> : s.audio ? <em>♫ Có nhạc</em> : null}
                </button>
              ))}
            </div>
          </div>
        ))}
        {!hits.length ? <p className="kr-empty">{words.length ? 'Không có bài nào khớp, bạn thử từ khác nhé.' : 'Chưa có bài hát nào.'}</p> : null}
      </div>
      {view ? createPortal(<Lyrics list={view.list} start={view.at} onClose={close} />, document.querySelector('.site') || document.body) : null}
    </section>
  );
}
