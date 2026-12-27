'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type React from 'react';
import type { Data, SectionProps } from '@/lib/types';
import { Heading, Img, d } from './common';

const list = (v: unknown): Data[] => (Array.isArray(v) ? (v as Data[]).filter(Boolean) : []);
const lines = (v: unknown) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean);

export function burst(x: number, y: number, n = 16) {
  if (typeof document === 'undefined') return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.className = 'fx-burst';
    el.textContent = ['💗', '❤', '💕', '✨', '🌸'][i % 5];
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    const a = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 140;
    el.style.setProperty('--dx', Math.cos(a) * dist + 'px');
    el.style.setProperty('--dy', Math.sin(a) * dist - 50 + 'px');
    el.style.fontSize = 16 + Math.random() * 20 + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}
export const burstAt = (el: Element | null) => {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 22);
};

/* ============ 1. Lật thẻ ghép đôi ============ */
export function Memory({ data }: SectionProps) {
  const pairs = list(data.pairs).slice(0, 10);
  const [cards, setCards] = useState<{ k: number; p: number }[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const count = pairs.length;

  const reset = useCallback(() => {
    const arr = Array.from({ length: count }, (_, p) => p).flatMap((p) => [{ k: p * 2, p }, { k: p * 2 + 1, p }]);
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    setCards(arr); setOpen([]); setDone(new Set()); setMoves(0); lock.current = false;
  }, [count]);
  useEffect(() => { reset(); }, [reset]);

  const flip = (i: number) => {
    if (lock.current || open.includes(i) || done.has(cards[i].p)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      lock.current = true;
      const [a, b] = next;
      if (cards[a].p === cards[b].p) {
        setTimeout(() => {
          setDone((s) => { const n = new Set(s); n.add(cards[a].p); if (n.size === count) setTimeout(() => burstAt(box.current), 200); return n; });
          setOpen([]); lock.current = false;
        }, 450);
      } else {
        setTimeout(() => { setOpen([]); lock.current = false; }, 900);
      }
    }
  };
  const won = count > 0 && done.size === count;
  const cols = cards.length <= 12 ? 4 : 5;

  return (
    <section className="sec game game-memory">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar"><span>Lượt lật: <b>{moves}</b></span><span>Đã ghép: <b>{done.size}/{count}</b></span><button type="button" className="b-mini" onClick={reset}>↻ Chơi lại</button></div>
        <div className="mm-grid" ref={box} style={{ ['--cols' as string]: cols } as CSSProperties}>
          {cards.map((c, i) => {
            const it = pairs[c.p];
            const faceUp = open.includes(i) || done.has(c.p);
            return (
              <button key={c.k} type="button" className={`mm-card ${faceUp ? 'up' : ''} ${done.has(c.p) ? 'ok' : ''}`} onClick={() => flip(i)} aria-label={faceUp ? String(it.emoji || 'Thẻ đã lật') : 'Thẻ úp'}>
                <span className="mm-in">
                  <span className="mm-face mm-back">♥</span>
                  <span className="mm-face mm-front">{it.image ? <Img src={String(it.image)} /> : <em>{it.emoji || '💗'}</em>}</span>
                </span>
              </button>
            );
          })}
        </div>
        {won ? <p className="gm-win" role="status">🎉 {data.winText || 'Bạn ghép được tất cả rồi!'} ({moves} lượt)</p> : <p className="gm-win">&nbsp;</p>}
      </div>
    </section>
  );
}

/* ============ 2. Câu đố về hai bạn ============ */
export function Quiz({ data }: SectionProps) {
  const qs = list(data.items).filter((q) => q.q);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const q = qs[i];
  const opts = q ? lines(q.options) : [];
  const correct = q ? Number(q.answer || 1) - 1 : 0;

  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === correct) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 >= qs.length) { setFinished(true); setTimeout(() => burstAt(box.current), 150); return; }
    setI(i + 1); setPicked(null);
  };
  const again = () => { setI(0); setPicked(null); setScore(0); setFinished(false); };
  const msg = score === qs.length ? data.resultAll : score >= qs.length / 2 ? data.resultMid : data.resultLow;

  return (
    <section className="sec game game-quiz">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="qz-card" ref={box}>
          {!qs.length ? <p>Hãy thêm câu hỏi trong trang quản trị.</p> : finished ? (
            <div className="qz-end">
              <div className="qz-score">{score}<small>/{qs.length}</small></div>
              <p className="qz-msg">{msg}</p>
              <button type="button" className="btn" onClick={again}>Chơi lại</button>
            </div>
          ) : (
            <>
              <div className="qz-prog"><span style={{ width: `${(i / qs.length) * 100}%` }} /></div>
              <p className="qz-count">Câu {i + 1}/{qs.length}</p>
              <h3 className="qz-q">{q.q}</h3>
              <div className="qz-opts">
                {opts.map((o, k) => (
                  <button key={k} type="button" className={`qz-opt ${picked !== null ? (k === correct ? 'right' : k === picked ? 'wrong' : 'dim') : ''}`} onClick={() => pick(k)} disabled={picked !== null}>
                    <b>{String.fromCharCode(65 + k)}</b>{o}
                  </button>
                ))}
              </div>
              {picked !== null ? (
                <div className="qz-after" role="status">
                  <p>{picked === correct ? '✅ Chính xác!' : '💭 Chưa đúng rồi.'} {q.explain}</p>
                  <button type="button" className="btn" onClick={next}>{i + 1 >= qs.length ? 'Xem kết quả' : 'Câu tiếp theo →'}</button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* ============ 3. Hái trái tim ============ */
// gap: mấy mili giây rơi thêm một tim; dur + vary: số giây một tim rơi hết quãng đường
const CATCH_LEVEL: Record<string, { gap: number; dur: number; vary: number }> = {
  easy: { gap: 520, dur: 2.6, vary: 2 },
  fast: { gap: 250, dur: 1.7, vary: 1.2 },
  crazy: { gap: 160, dur: 1.2, vary: 0.8 },
};
export function Catch({ data }: SectionProps) {
  const secs = Math.max(5, Number(data.seconds) || 20);
  const goal = Math.max(1, Number(data.goal) || 15);
  const [state, setState] = useState<'idle' | 'play' | 'end'>('idle');
  const [left, setLeft] = useState(secs);
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<{ id: number; x: number; dur: number; size: number }[]>([]);
  const id = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const emoji = String(data.emoji || '💗');
  const lv = CATCH_LEVEL[String(data.level)] || CATCH_LEVEL.fast;

  const start = () => { setScore(0); setLeft(secs); setItems([]); setState('play'); };
  useEffect(() => {
    if (state !== 'play') return;
    const spawn = setInterval(() => {
      setItems((a) => [...a.slice(-39), { id: ++id.current, x: Math.random(), dur: lv.dur + Math.random() * lv.vary, size: 34 + Math.random() * 22 }]);
    }, lv.gap);
    const tick = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => { clearInterval(spawn); clearInterval(tick); };
  }, [state, lv]);
  useEffect(() => {
    if (state === 'play' && left <= 0) { setState('end'); setItems([]); }
  }, [left, state]);
  useEffect(() => { if (state === 'end' && score >= goal) setTimeout(() => burstAt(box.current), 150); }, [state, score, goal]);

  const hit = (hid: number, e: React.PointerEvent) => {
    e.preventDefault();
    setItems((a) => a.filter((x) => x.id !== hid));
    setScore((s) => s + 1);
    burst(e.clientX, e.clientY, 5);
  };

  return (
    <section className="sec game game-catch">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar"><span>Điểm: <b>{score}</b>/{goal}</span><span>⏱ <b>{Math.max(0, left)}s</b></span></div>
        <div className="ct-field" ref={box}>
          {state === 'play' ? items.map((h) => (
            <button key={h.id} type="button" className="ct-heart" aria-label="Hái tim" style={{ left: `calc((100% - 92px) * ${h.x.toFixed(3)})`, fontSize: h.size, ['--dur' as string]: `${h.dur}s` }}
              onPointerDown={(e) => hit(h.id, e)} onAnimationEnd={() => setItems((a) => a.filter((x) => x.id !== h.id))}>{emoji}</button>
          )) : (
            <div className="ct-overlay">
              {state === 'end' ? <p className="gm-win">{score >= goal ? `🎉 ${data.winText || 'Bạn thật giỏi!'}` : `Bạn hái được ${score} trái tim. Thử lại nhé!`}</p> : <p>Chạm vào những trái tim rơi xuống trước khi chúng biến mất.</p>}
              <button type="button" className="btn" onClick={start}>{state === 'end' ? 'Chơi lại' : 'Bắt đầu'}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ============ 4. Thẻ cào ============ */
function ScratchCard({ text, cover, hint }: { text: string; cover: string; hint: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);
  const moves = useRef(0);

  useEffect(() => {
    const c = cv.current, w = wrap.current;
    if (!c || !w) return;
    const r = w.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * ratio); c.height = Math.round(r.height * ratio);
    const g = c.getContext('2d');
    if (!g) return;
    const grad = g.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#d9c3cb'); grad.addColorStop(0.5, '#f3e4e9'); grad.addColorStop(1, '#c9aab5');
    g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = 'rgba(90,40,60,.55)'; g.font = `600 ${16 * ratio}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(cover, c.width / 2, c.height / 2);
  }, [cover]);

  const scratch = (e: React.PointerEvent) => {
    if (!drawing.current || revealed) return;
    const c = cv.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    const r = c.getBoundingClientRect();
    const k = c.width / r.width;
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc((e.clientX - r.left) * k, (e.clientY - r.top) * k, 22 * k, 0, Math.PI * 2); g.fill();
    if (++moves.current % 8 === 0) {
      const s = g.getImageData(0, 0, c.width, c.height).data;
      let clear = 0, tot = 0;
      for (let i = 3; i < s.length; i += 4 * 40) { tot++; if (s[i] < 40) clear++; }
      if (clear / tot > 0.5) { setRevealed(true); burstAt(wrap.current); }
    }
  };
  return (
    <div className={`sc-card ${revealed ? 'done' : ''}`} ref={wrap}>
      <div className="sc-prize">{text}</div>
      <canvas ref={cv} className="sc-cover" aria-label={hint}
        onPointerDown={(e) => { drawing.current = true; (e.target as Element).setPointerCapture(e.pointerId); scratch(e); }}
        onPointerMove={scratch} onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }} />
      {!revealed ? <button type="button" className="sc-skip" onClick={() => setRevealed(true)}>Xem luôn</button> : null}
    </div>
  );
}

export function Scratch({ data }: SectionProps) {
  const items = list(data.items);
  return (
    <section className="sec game game-scratch">
      <div className="wrap">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="sc-grid">
          {items.map((it, i) => (
            <div key={i} data-reveal="up" style={d(i * 100)}><ScratchCard text={String(it.text || '')} cover={String(data.coverText || 'Cào để mở 💗')} hint="Dùng ngón tay hoặc chuột để cào" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============ 5. Nút "Không" chạy trốn ============ */
export function Ask({ data }: SectionProps) {
  const noTexts = lines(data.noReplies);
  const [tries, setTries] = useState(0);
  const [yes, setYes] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const noBtn = useRef<HTMLButtonElement>(null);

  const dodge = () => {
    const f = field.current, b = noBtn.current;
    if (!f || !b) return;
    const fr = f.getBoundingClientRect(), br = b.getBoundingClientRect();
    setPos({ x: Math.random() * Math.max(0, fr.width - br.width), y: Math.random() * Math.max(0, fr.height - br.height) });
    setTries((t) => t + 1);
  };
  const label = tries === 0 ? (data.noText || 'Không') : noTexts.length ? noTexts[Math.min(tries - 1, noTexts.length - 1)] : (data.noText || 'Không');

  return (
    <section className="sec game game-ask">
      <div className="wrap narrow center">
        {yes ? (
          <div className="ask-yes" data-reveal="zoom">
            {data.image ? <div className="ask-img"><Img src={String(data.image)} /></div> : <div className="ask-big beat">💖</div>}
            <h2 className="script">{data.yesMessage || 'Anh biết mà! Yêu em nhiều lắm 💗'}</h2>
          </div>
        ) : (
          <>
            {data.title ? <h2 className="sec-title" data-reveal="up">{data.title}</h2> : null}
            {data.subtitle ? <p className="sec-sub">{data.subtitle}</p> : null}
            <div className="ask-field" ref={field}>
              <button type="button" className="btn ask-yesbtn" style={{ transform: `scale(${Math.min(1 + tries * 0.12, 2.1)})` }}
                onClick={(e) => { setYes(true); burst(e.clientX, e.clientY, 26); }}>{data.yesText || 'Có'}</button>
              <button ref={noBtn} type="button" className="ask-nobtn" style={pos ? { position: 'absolute', left: pos.x, top: pos.y } : undefined}
                onPointerEnter={dodge} onTouchStart={(e) => { e.preventDefault(); dodge(); }} onClick={dodge} onFocus={dodge}>{label}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ============ 6. Ghép hình (trượt ô / đổi chỗ) ============ */
export function Puzzle({ data, variant }: SectionProps) {
  const n = Math.min(5, Math.max(3, Number(data.size) || 3));
  const total = n * n;
  const slide = variant !== 'swap';
  const [order, setOrder] = useState<number[]>([]); // order[vị trí] = mã mảnh
  const [moves, setMoves] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const [won, setWon] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const img = String(data.image || '');
  const solved = (o: number[]) => o.every((t, i) => t === i);

  const shuffle = useCallback(() => {
    let o = Array.from({ length: total }, (_, i) => i);
    if (slide) {
      let blank = total - 1, prev = -1;
      for (let k = 0; k < 60 * n; k++) {
        const r = Math.floor(blank / n), c = blank % n;
        const nb = [r > 0 ? blank - n : -1, r < n - 1 ? blank + n : -1, c > 0 ? blank - 1 : -1, c < n - 1 ? blank + 1 : -1].filter((x) => x >= 0 && x !== prev);
        const to = nb[Math.floor(Math.random() * nb.length)];
        [o[blank], o[to]] = [o[to], o[blank]];
        prev = blank; blank = to;
      }
    } else {
      do {
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      } while (solved(o));
    }
    if (solved(o)) o = [...o.slice(1), o[0]];
    setOrder(o); setMoves(0); setSel(null); setWon(false);
  }, [total, n, slide]);
  useEffect(() => { shuffle(); }, [shuffle]);

  const finish = (o: number[]) => { if (solved(o)) { setWon(true); setTimeout(() => burstAt(box.current), 250); } };
  const tap = (pos: number) => {
    if (won) return;
    if (slide) {
      const blank = order.indexOf(total - 1);
      const near = (Math.abs(pos - blank) === n) || (Math.abs(pos - blank) === 1 && Math.floor(pos / n) === Math.floor(blank / n));
      if (!near) return;
      const o = [...order]; [o[pos], o[blank]] = [o[blank], o[pos]];
      setOrder(o); setMoves((m) => m + 1); finish(o);
    } else {
      if (sel === null) return setSel(pos);
      if (sel === pos) return setSel(null);
      const o = [...order]; [o[pos], o[sel]] = [o[sel], o[pos]];
      setOrder(o); setSel(null); setMoves((m) => m + 1); finish(o);
    }
  };

  const tiles = Array.from({ length: total }, (_, t) => t).filter((t) => !(slide && t === total - 1 && !won));
  const size = 100 / n;
  return (
    <section className="sec game game-puzzle">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar">
          <span>Số lần đi: <b>{moves}</b></span>
          <button type="button" className="b-mini" onClick={() => setPeek((p) => !p)}>{peek ? 'Ẩn ảnh gốc' : '👁 Xem ảnh gốc'}</button>
          <button type="button" className="b-mini" onClick={shuffle}>↻ Xáo lại</button>
        </div>
        <div className="pz-board" ref={box}>
          {order.length ? tiles.map((t) => {
            const pos = order.indexOf(t);
            const home = { r: Math.floor(t / n), c: t % n };
            return (
              <button key={t} type="button" className={`pz-tile ${sel === pos ? 'sel' : ''} ${pos === t ? 'ok' : ''}`}
                style={{ left: `${(pos % n) * size}%`, top: `${Math.floor(pos / n) * size}%`, width: `${size}%`, height: `${size}%`,
                  backgroundImage: img ? `url("${img}")` : undefined,
                  backgroundSize: `${n * 100}% ${n * 100}%`,
                  backgroundPosition: `${n > 1 ? (home.c / (n - 1)) * 100 : 0}% ${n > 1 ? (home.r / (n - 1)) * 100 : 0}%` }}
                onClick={() => tap(pos)} aria-label={`Mảnh ${t + 1}`}>
                {!img ? <span className="pz-num">{t + 1}</span> : null}
              </button>
            );
          }) : null}
          {peek ? <div className="pz-peek" style={img ? { backgroundImage: `url("${img}")` } : undefined} onClick={() => setPeek(false)} /> : null}
        </div>
        <p className="gm-win" role="status">{won ? `🎉 ${data.winText || 'Hoàn thành rồi!'} (${moves} lần đi)` : slide ? 'Chạm vào mảnh cạnh ô trống để trượt.' : 'Chạm vào hai mảnh để đổi chỗ cho nhau.'}</p>
      </div>
    </section>
  );
}
