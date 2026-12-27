'use client';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { SectionProps } from '@/lib/types';
import { Heading } from './common';
import { burst, burstAt } from './Games';

type Phase = 'idle' | 'play' | 'end';

// Đồng hồ đếm ngược dùng chung: gọi start() để chạy, hết giờ thì chuyển sang 'end'
function useRound(secs: number) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [left, setLeft] = useState(secs);
  useEffect(() => {
    if (phase !== 'play') return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === 'play' && left <= 0) setPhase('end'); }, [phase, left]);
  const start = () => { setLeft(secs); setPhase('play'); };
  return { phase, setPhase, left: Math.max(0, left), setLeft, start };
}

/* ============ Trái tim ú òa ============ */
type Pop = { id: number; cell: number; bad: boolean };
export function Whack({ data }: SectionProps) {
  const secs = Math.max(5, Number(data.seconds) || 25);
  const goal = Math.max(1, Number(data.goal) || 20);
  const { phase, left, start } = useRound(secs);
  const [score, setScore] = useState(0);
  const [pops, setPops] = useState<Pop[]>([]);
  const [hurt, setHurt] = useState(-1);
  const id = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const good = String(data.emoji || '💗');
  const bad = String(data.badEmoji || '🌵');

  useEffect(() => {
    if (phase !== 'play') { setPops([]); return; }
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const spawn = () => {
      const pid = ++id.current;
      setPops((a) => {
        const free = Array.from({ length: 9 }, (_, i) => i).filter((i) => !a.some((p) => p.cell === i));
        if (a.length >= 4 || !free.length) return a;
        return [...a, { id: pid, cell: free[(pid * 7 + Math.floor(Math.random() * free.length)) % free.length], bad: Math.random() < 0.22 }];
      });
      const t = setTimeout(() => { timers.delete(t); setPops((a) => a.filter((p) => p.id !== pid)); }, 950 + Math.random() * 450);
      timers.add(t);
    };
    spawn();
    const iv = setInterval(spawn, 480);
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  }, [phase]);
  useEffect(() => { if (phase === 'end' && score >= goal) burstAt(box.current); }, [phase, score, goal]);

  const hit = (p: Pop | undefined, e: PointerEvent) => {
    if (!p) return;
    e.preventDefault();
    setPops((a) => a.filter((x) => x.id !== p.id));
    if (p.bad) {
      setScore((s) => Math.max(0, s - 1));
      setHurt(p.cell);
      setTimeout(() => setHurt(-1), 300);
    } else {
      setScore((s) => s + 1);
      burst(e.clientX, e.clientY, 4);
    }
  };

  return (
    <section className="sec game game-whack">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar"><span>Điểm: <b>{score}</b>/{goal}</span><span>⏱ <b>{left}s</b></span></div>
        <div className="wk-field" ref={box}>
          <div className="wk-grid">
            {Array.from({ length: 9 }, (_, i) => {
              const p = pops.find((x) => x.cell === i);
              return (
                <button key={i} type="button" className={`wk-hole ${hurt === i ? 'hurt' : ''}`} disabled={phase !== 'play'} onPointerDown={(e) => hit(p, e)}
                  aria-label={p ? (p.bad ? 'Đừng chạm ô này' : 'Trái tim, chạm vào') : 'Ô trống'}>
                  <span className={p ? 'up' : ''}>{p ? (p.bad ? bad : good) : ''}</span>
                </button>
              );
            })}
          </div>
          {phase !== 'play' ? (
            <div className="ct-overlay gm-veil">
              {phase === 'end'
                ? <p className="gm-win">{score >= goal ? `🎉 ${data.winText || 'Bạn thật nhanh tay!'}` : `Bạn được ${score} điểm. Thử lại nhé!`}</p>
                : <p>Chạm {good} để ghi điểm, tránh {bad} kẻo bị trừ điểm.</p>}
              <button type="button" className="btn" onClick={() => { setScore(0); start(); }}>{phase === 'end' ? 'Chơi lại' : 'Bắt đầu'}</button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ============ Nhớ thứ tự ============ */
export function Sequence({ data }: SectionProps) {
  const goal = Math.min(20, Math.max(2, Number(data.goal) || 6));
  const pads = [data.e1 || '💗', data.e2 || '🌸', data.e3 || '⭐', data.e4 || '🍀'].map(String);
  const [seq, setSeq] = useState<number[]>([]);
  const [mode, setMode] = useState<'idle' | 'show' | 'input' | 'win' | 'lose'>('idle');
  const [lit, setLit] = useState(-1);
  const [pos, setPos] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const flash = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const rand = () => Math.floor(Math.random() * 4);

  // Chiếu lại cả chuỗi, càng về sau càng nhanh
  useEffect(() => {
    if (mode !== 'show') return;
    const step = Math.max(380, 720 - seq.length * 45);
    const ts = seq.flatMap((p, i) => [
      setTimeout(() => setLit(p), 600 + i * step),
      setTimeout(() => setLit(-1), 600 + i * step + step * 0.65),
    ]);
    ts.push(setTimeout(() => { setPos(0); setMode('input'); }, 600 + seq.length * step));
    return () => ts.forEach(clearTimeout);
  }, [mode, seq]);
  useEffect(() => () => clearTimeout(flash.current), []);

  const start = () => { clearTimeout(flash.current); setLit(-1); setPos(0); setSeq([rand()]); setMode('show'); };
  const tap = (p: number) => {
    if (mode !== 'input') return;
    clearTimeout(flash.current);
    setLit(p);
    flash.current = setTimeout(() => setLit(-1), 220);
    if (p !== seq[pos]) return setMode('lose');
    if (pos + 1 < seq.length) return setPos(pos + 1);
    if (seq.length >= goal) { setMode('win'); burstAt(box.current); return; }
    clearTimeout(flash.current);
    flash.current = setTimeout(() => { setLit(-1); setSeq((s) => [...s, rand()]); setMode('show'); }, 450);
    setPos(seq.length); // khoá các lần bấm thừa trong lúc chờ lượt mới
  };
  const waiting = mode === 'input' && pos >= seq.length;
  const passed = mode === 'win' ? goal : Math.max(0, seq.length - 1 + (waiting ? 1 : 0));
  const msg = mode === 'idle' ? 'Nhìn các ô sáng lên rồi bấm lại đúng thứ tự.'
    : mode === 'show' ? '👀 Nhìn kỹ nhé…'
    : mode === 'input' ? (waiting ? '✅ Đúng rồi!' : `👉 Đến lượt bạn (${pos}/${seq.length})`)
    : mode === 'win' ? `🎉 ${data.winText || 'Trí nhớ tuyệt vời!'}` : `Nhầm mất rồi! Bạn nhớ được ${passed} lượt.`;

  return (
    <section className="sec game game-seq">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar"><span>Lượt đã qua: <b>{passed}</b>/{goal}</span></div>
        <div className="sq-grid" ref={box}>
          {pads.map((e, i) => (
            <button key={i} type="button" className={`sq-pad p${i} ${lit === i ? 'lit' : ''}`} disabled={mode !== 'input' || waiting} onClick={() => tap(i)} aria-label={`Ô ${i + 1} ${e}`}>{e}</button>
          ))}
        </div>
        <p className="gm-win" role="status">{msg}</p>
        {mode === 'idle' || mode === 'win' || mode === 'lose' ? <button type="button" className="btn" onClick={start}>{mode === 'idle' ? 'Bắt đầu' : 'Chơi lại'}</button> : null}
      </div>
    </section>
  );
}

/* ============ Tìm hình khác ============ */
const PAIRS = ['💗 💖', '🌸 🌺', '🐶 🐻', '🍓 🍒', '😊 😄', '🐱 🦊', '🌷 🌹', '🍰 🧁'];
export function Odd({ data }: SectionProps) {
  const secs = Math.max(5, Number(data.seconds) || 30);
  const goal = Math.max(1, Number(data.goal) || 12);
  const own = String(data.pairs || '').split('\n').map((s) => s.trim().split(/\s+/)).filter((p) => p.length >= 2 && p[0] !== p[1]);
  const pairs = own.length ? own : PAIRS.map((p) => p.split(' '));
  const { phase, left, setLeft, start } = useRound(secs);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState({ n: 2, odd: 0, a: '💗', b: '💖' });
  const [wrong, setWrong] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  const deal = (s: number) => {
    const n = Math.min(6, 2 + Math.floor((s + 1) / 2)); // 2x2 rồi lớn dần tới 6x6
    const p = pairs[Math.floor(Math.random() * pairs.length)];
    const swap = Math.random() < 0.5;
    setWrong(-1);
    setRound({ n, odd: Math.floor(Math.random() * n * n), a: swap ? p[1] : p[0], b: swap ? p[0] : p[1] });
  };
  useEffect(() => { if (phase === 'end' && score >= goal) burstAt(box.current); }, [phase, score, goal]);

  const pick = (i: number) => {
    if (phase !== 'play') return;
    if (i === round.odd) { setScore(score + 1); deal(score + 1); } else { setWrong(i); setLeft((t) => t - 2); }
  };

  return (
    <section className="sec game game-odd">
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={data.subtitle} />
        <div className="gm-bar"><span>Tìm được: <b>{score}</b>/{goal}</span><span>⏱ <b>{left}s</b></span></div>
        <div className="od-field" ref={box}>
          {phase === 'play' ? (
            <div className="od-grid" style={{ ['--n' as string]: round.n } as CSSProperties}>
              {Array.from({ length: round.n * round.n }, (_, i) => (
                <button key={`${score}-${i}`} type="button" className={wrong === i ? 'no' : ''} onClick={() => pick(i)}>{i === round.odd ? round.b : round.a}</button>
              ))}
            </div>
          ) : (
            <div className="ct-overlay">
              {phase === 'end'
                ? <p className="gm-win">{score >= goal ? `🎉 ${data.winText || 'Mắt tinh quá!'}` : `Bạn tìm được ${score} hình. Thử lại nhé!`}</p>
                : <p>Chạm vào hình khác với các hình còn lại. Chạm nhầm bị trừ 2 giây.</p>}
              <button type="button" className="btn" onClick={() => { setScore(0); deal(0); start(); }}>{phase === 'end' ? 'Chơi lại' : 'Bắt đầu'}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
