'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Data, SectionProps, SiteSettings } from '@/lib/types';
import { PREFIX, type CaroState, type MemoryView, type Move, type RoomGame, type RoomView, type WheelState } from '@/lib/rooms';
import { Heading, Img } from './common';
import { burstAt } from './Games';
import { SPIN_MS, WheelDisc, nextRot, wheelItems } from './Wheel';

/* ---------- Phòng chơi: hai máy hỏi máy chủ mỗi giây để thấy lượt của nhau ---------- */
const keyOf = (code: string) => `kb-room-${code}`;
const store = {
  get: (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn lưu: vẫn chơi được, chỉ không vào lại được sau khi tắt */ } },
};
const setUrl = (code: string) => {
  const u = new URL(window.location.href);
  if (code) u.searchParams.set('phong', code); else u.searchParams.delete('phong');
  window.history.replaceState(window.history.state, '', u);
};
const linkOf = (code: string) => `${window.location.origin}${window.location.pathname}?phong=${code}`;

function useRoom(game: RoomGame) {
  const [room, setRoom] = useState<RoomView | null>(null);
  const [invite, setInvite] = useState(''); // mã phòng trong link, chưa vào
  const [err, setErr] = useState('');
  const [lost, setLost] = useState(false);
  const [busy, setBusy] = useState(false);
  const token = useRef('');
  const ver = useRef(0);

  // Chỉ nhận bản mới hơn: câu trả lời của lần hỏi cũ có thể về sau nước vừa đi
  const take = useCallback((r: RoomView) => { if (r.v >= ver.current) { ver.current = r.v; setRoom(r); } }, []);
  const leave = useCallback((msg = '') => { ver.current = 0; token.current = ''; setRoom(null); setInvite(''); setLost(false); setErr(msg); setUrl(''); }, []);

  const post = useCallback(async (body: object) => {
    setBusy(true);
    try {
      const r = await fetch('/api/room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'Có lỗi, thử lại nhé'); return null; }
      setErr('');
      return j as { token?: string; room: RoomView };
    } catch { setErr('Mất kết nối, thử lại nhé'); return null; } finally { setBusy(false); }
  }, []);

  const enter = useCallback((j: { token?: string; room: RoomView } | null) => {
    if (!j) return;
    if (j.token) { token.current = j.token; store.set(keyOf(j.room.code), j.token); }
    ver.current = 0;
    take(j.room);
    setInvite('');
    setUrl(j.room.code);
  }, [take]);

  const create = async (name: string, opt: object) => enter(await post({ action: 'create', game, name, ...opt }));
  const join = useCallback(async (raw: string, name: string) => {
    const code = raw.toUpperCase().replace(/[^0-9A-Z]/g, '');
    token.current = store.get(keyOf(code));
    enter(await post({ action: 'join', game, code, name, token: token.current }));
  }, [enter, post, game]);
  const code = room?.code || '';
  const move = async (m: Move) => {
    if (busy) return;
    const j = await post({ action: 'move', code, token: token.current, move: m });
    if (j) take(j.room);
  };

  // Mở bằng link mời: máy đã từng vào phòng này thì vào thẳng, máy mới thì hỏi tên trước
  useEffect(() => {
    const c = (new URLSearchParams(window.location.search).get('phong') || '').toUpperCase();
    if (!c.startsWith(PREFIX[game]) || window.location.pathname.startsWith('/admin')) return;
    if (store.get(keyOf(c))) join(c, ''); else setInvite(c);
  }, [game, join]);

  useEffect(() => {
    if (!code) return;
    let stop = false;
    let t: ReturnType<typeof setTimeout>;
    let quiet = 0;
    const tick = async () => {
      try {
        const r = await fetch(`/api/room?code=${code}&v=${ver.current}`, { headers: { 'x-room-token': token.current }, cache: 'no-store' });
        if (stop) return;
        if (r.status === 404) return leave('Phòng này đã hết hạn, bạn tạo phòng mới nhé');
        if (!r.ok) throw new Error();
        const j = await r.json();
        if (stop) return;
        setLost(false);
        if (j.same) { quiet++; setRoom((x) => (x && x.online.join() !== j.online.join() ? { ...x, online: j.online } : x)); } else { quiet = 0; take(j); }
      } catch { if (!stop) setLost(true); }
      if (!stop) t = setTimeout(tick, document.hidden ? 5000 : quiet > 120 ? 3000 : 1000);
    };
    const wake = () => { if (!document.hidden) { clearTimeout(t); quiet = 0; tick(); } };
    t = setTimeout(tick, 1000);
    document.addEventListener('visibilitychange', wake);
    return () => { stop = true; clearTimeout(t); document.removeEventListener('visibilitychange', wake); };
  }, [code, take, leave]);

  return { room, invite, err, lost, busy, create, join, move, leave };
}
type Api = ReturnType<typeof useRoom>;

/* ---------- Phần chung: đặt tên, tạo phòng, mời, bảng tên ---------- */
function Lobby({ api, settings, opt, how }: { api: Api; settings: SiteSettings; opt: object; how: string }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [admin, setAdmin] = useState(false);
  useEffect(() => { setName(store.get('kb-room-name')); setAdmin(window.location.pathname.startsWith('/admin')); }, []);
  const remember = () => store.set('kb-room-name', name.trim());
  const chips = [settings.nameA, settings.nameB].map((x) => String(x || '').trim()).filter(Boolean);
  if (admin) return <div className="du-card"><p>{how}</p><p className="du-note">Đây là bản xem trước. Lưu lại rồi mở trang thật để tạo phòng và mời người kia.</p></div>;
  return (
    <div className="du-card">
      <p>{api.invite ? 'Bạn được mời vào chơi. Cho biết tên rồi vào phòng nhé!' : how}</p>
      <label className="du-label">Tên của bạn
        <input value={name} maxLength={20} placeholder="Nhập tên…" onChange={(e) => setName(e.target.value)} />
      </label>
      {chips.length ? <div className="du-chips">{chips.map((c) => <button key={c} type="button" className={name === c ? 'on' : ''} onClick={() => setName(c)}>Mình là {c}</button>)}</div> : null}
      {api.invite ? (
        <>
          <button type="button" className="btn" disabled={api.busy} onClick={() => { remember(); api.join(api.invite, name); }}>Vào phòng {api.invite}</button>
          <button type="button" className="du-link" onClick={() => api.leave()}>Tạo phòng khác</button>
        </>
      ) : (
        <>
          <button type="button" className="btn" disabled={api.busy} onClick={() => { remember(); api.create(name, opt); }}>Tạo phòng</button>
          <form className="du-code" onSubmit={(e) => { e.preventDefault(); if (code.trim()) { remember(); api.join(code, name); } }}>
            <input value={code} maxLength={8} placeholder="Hoặc nhập mã phòng" aria-label="Mã phòng" autoCapitalize="characters" onChange={(e) => setCode(e.target.value)} />
            <button type="submit" disabled={!code.trim() || api.busy}>Vào</button>
          </form>
        </>
      )}
      {api.err ? <p className="du-err" role="alert">{api.err}</p> : null}
    </div>
  );
}

function Invite({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const link = linkOf(code);
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setDone(true); } catch { field.current?.select(); }
  };
  const share = async () => {
    try { await navigator.share({ title: 'Vào chơi cùng mình nhé', url: link }); } catch { /* người dùng đóng bảng chia sẻ */ }
  };
  return (
    <div className="du-card du-invite">
      <p><b>Gửi link này cho người kia</b><br />Mã phòng: <b className="du-big">{code}</b></p>
      <input ref={field} readOnly value={link} aria-label="Link mời" onFocus={(e) => e.target.select()} />
      <div className="du-row">
        <button type="button" className="btn" onClick={copy}>{done ? 'Đã chép ✓' : 'Chép link'}</button>
        {typeof navigator.share === 'function' ? <button type="button" className="b-mini" onClick={share}>Gửi qua Zalo, Messenger…</button> : null}
      </div>
      <p className="du-note">Đang chờ người kia vào phòng…</p>
    </div>
  );
}

function Players({ room, marks, turn, points }: { room: RoomView; marks: string[]; turn?: 0 | 1 | null; points?: number[] }) {
  return (
    <div className="du-players">
      {[0, 1].map((s) => (
        <div key={s} className={`du-p ${turn === s ? 'turn' : ''}`}>
          <span aria-hidden>{marks[s]}</span>
          <span className="du-n">
            <b>{room.names[s] || 'Đang chờ…'}{room.seat === s ? ' (bạn)' : ''}</b>
            <small className={room.online[s] ? 'on' : ''}>{room.names[s] ? (room.online[s] ? 'Đang ở đây' : 'Tạm rời đi') : ' '}</small>
          </span>
          {points ? <em>{points[s]}</em> : null}
        </div>
      ))}
    </div>
  );
}

function Shell({ data, settings, api, opt, how, children }: { data: Data; settings: SiteSettings; api: Api; opt: object; how: string; children: (r: RoomView) => ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const { room, invite } = api;
  const inside = !!room || !!invite;
  // Mở bằng link mời thì kéo thẳng tới trò chơi
  useEffect(() => {
    if (!inside) return;
    const t = setTimeout(() => box.current?.scrollIntoView({ block: 'start', behavior: 'instant' }), 60);
    return () => clearTimeout(t);
  }, [inside]);
  return (
    <section className="sec game game-duo" ref={box}>
      <div className="wrap narrow center">
        <Heading title={data.title} subtitle={room ? undefined : data.subtitle} />
        {room ? (
          <>
            {room.seat === null ? <p className="du-note">Phòng đã đủ hai người, bạn đang xem.</p> : null}
            {children(room)}
            {api.lost ? <p className="du-err" role="status">Mất kết nối, đang thử lại…</p> : api.err ? <p className="du-err" role="alert">{api.err}</p> : null}
            <button type="button" className="du-link" onClick={() => api.leave()}>Rời phòng {room.code}</button>
          </>
        ) : <Lobby api={api} settings={settings} opt={opt} how={how} />}
      </div>
    </section>
  );
}

const nameOf = (r: RoomView, s: number) => r.names[s] || `Người chơi ${s + 1}`;

function Result({ room, winner, winText, busy, onNew, wins }: { room: RoomView; winner: 0 | 1 | 'draw'; winText?: string; busy: boolean; onNew: () => void; wins: number[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    if (winner !== 'draw') burstAt(ref.current);
  }, [winner]);
  return (
    <div className="du-result" ref={ref} role="status">
      <p className="gm-win">{winner === 'draw' ? '🤝 Hoà rồi, hai mình ngang tài!' : `🎉 ${nameOf(room, winner)} thắng! ${winText || ''}`}</p>
      <p className="du-note">Tỉ số chung: {nameOf(room, 0)} {wins[0]} - {wins[1]} {nameOf(room, 1)}</p>
      {room.seat !== null ? <button type="button" className="btn" disabled={busy} onClick={onNew}>Chơi ván mới</button> : null}
    </div>
  );
}

const turnText = (r: RoomView, turn: 0 | 1) => (r.seat === turn ? '👉 Đến lượt bạn' : `Đang chờ ${nameOf(r, turn)}…`);

/* ---------- Cờ caro trái tim ---------- */
export function DuoCaro({ data, settings }: SectionProps) {
  const api = useRoom('caro');
  const marks = [String(data.markA || '💗'), String(data.markB || '🌸')];
  return (
    <Shell data={data} settings={settings} api={api} opt={{ size: Number(data.size) || 9 }} how={`Hai người lần lượt đặt ${marks[0]} và ${marks[1]}. Ai có 5 quân thẳng hàng trước thì thắng.`}>
      {(room) => {
        const s = room.state as CaroState;
        const full = room.names.length === 2;
        const mine = full && s.winner === null && room.seat === s.turn;
        return (
          <>
            {full ? <Players room={room} marks={marks} turn={s.winner === null ? s.turn : null} points={s.wins} /> : <Invite code={room.code} />}
            {full ? (
              <>
                {s.winner === null ? <p className="du-turn" role="status">{turnText(room, s.turn)}</p> : null}
                <div className={`cr-grid ${mine ? 'mine' : ''}`} style={{ ['--n' as string]: s.size } as CSSProperties}>
                  {[...s.cells].map((c, i) => (
                    <button key={i} type="button" disabled={!mine || c !== '.' || api.busy} className={`${s.line.includes(i) ? 'win' : ''} ${s.last === i ? 'last' : ''}`} onClick={() => api.move({ type: 'put', i })}
                      aria-label={`Hàng ${Math.floor(i / s.size) + 1}, cột ${(i % s.size) + 1}${c === '.' ? '' : `: ${nameOf(room, Number(c))}`}`}>{c === '.' ? '' : marks[Number(c)]}</button>
                  ))}
                </div>
                {s.winner !== null ? <Result key={s.round} room={room} winner={s.winner} winText={data.winText} wins={s.wins} busy={api.busy} onNew={() => api.move({ type: 'new' })} /> : null}
              </>
            ) : null}
          </>
        );
      }}
    </Shell>
  );
}

/* ---------- Lật thẻ ghép đôi hai người ---------- */
export function DuoMemory({ data, settings }: SectionProps) {
  const api = useRoom('memory');
  const pairs = (Array.isArray(data.pairs) ? (data.pairs as Data[]) : []).filter(Boolean).slice(0, 10);
  if (pairs.length < 2) return null;
  return (
    <Shell data={data} settings={settings} api={api} opt={{ n: pairs.length }} how="Hai người thay phiên lật hai thẻ. Ghép đúng một cặp thì được điểm và lật tiếp. Ai nhiều cặp hơn thì thắng.">
      {(room) => {
        const s = room.state as MemoryView;
        const full = room.names.length === 2;
        const mine = full && s.winner === null && room.seat === s.turn;
        return (
          <>
            {full ? <Players room={room} marks={['💗', '🌸']} turn={s.winner === null ? s.turn : null} points={s.score} /> : <Invite code={room.code} />}
            {full ? (
              <>
                {s.winner === null ? <p className="du-turn" role="status">{turnText(room, s.turn)}{mine && s.open.length === 1 ? ', lật thêm một thẻ' : ''}</p> : null}
                <div className="mm-grid du-mem" style={{ ['--cols' as string]: s.cards.length <= 12 ? 4 : 5 } as CSSProperties}>
                  {s.cards.map((p, i) => {
                    const up = p >= 0;
                    const it: Data = (up && pairs[p]) || {};
                    const own = s.owner[i];
                    return (
                      <button key={`${s.round}-${i}`} type="button" className={`mm-card ${up ? 'up' : ''} ${own >= 0 ? `ok o${own}` : ''}`} disabled={!mine || own >= 0 || api.busy} onClick={() => api.move({ type: 'flip', i })}
                        aria-label={up ? String(it.emoji || 'Thẻ đã lật') : 'Thẻ úp'}>
                        <span className="mm-in">
                          <span className="mm-face mm-back">♥</span>
                          <span className="mm-face mm-front">{up ? (it.image ? <Img src={String(it.image)} /> : <em>{it.emoji || '💗'}</em>) : null}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {s.winner !== null ? <Result key={s.round} room={room} winner={s.winner} winText={data.winText} wins={s.wins} busy={api.busy} onNew={() => api.move({ type: 'new' })} /> : null}
              </>
            ) : null}
          </>
        );
      }}
    </Shell>
  );
}

/* ---------- Vòng quay chung ---------- */
function SharedWheel({ room, all, api, hint }: { room: RoomView; all: Data[]; api: Api; hint?: string }) {
  const s = room.state as WheelState;
  const items = Array.from({ length: s.n }, (_, i) => all[i] || { label: `Ô ${i + 1}` }); // số ô chốt lúc tạo phòng
  const last = s.spins[0];
  const first = useRef(last); // vào phòng khi đã có kết quả: hiện luôn, không quay lại
  const shown = useRef(first.current?.id || 0);
  const [rot, setRot] = useState(() => (first.current ? nextRot(0, first.current.pick, s.n, first.current.jit) : 0));
  const [won, setWon] = useState(first.current ? first.current.pick : -1);
  const [spinning, setSpinning] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const id = last?.id || 0;

  useEffect(() => {
    if (!last || id === shown.current) return;
    shown.current = id;
    setWon(-1);
    setSpinning(true);
    setRot((r) => nextRot(r, last.pick, s.n, last.jit));
    const t = setTimeout(() => {
      setSpinning(false);
      setWon(last.pick);
      requestAnimationFrame(() => { card.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); burstAt(card.current); });
    }, SPIN_MS + 100);
    return () => clearTimeout(t);
    // chỉ chạy khi có lượt quay mới; `last` đổi địa chỉ sau mỗi lần nhận dữ liệu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const w = won >= 0 ? items[won] : null;
  const old = spinning ? s.spins.slice(1) : s.spins;
  return (
    <>
      {room.names.length === 2 ? <Players room={room} marks={['💗', '🌸']} /> : <Invite code={room.code} />}
      <div className="wh-box">
        <div className="wh-stage">
          <span className="wh-pin" aria-hidden />
          <WheelDisc items={items} rot={rot} won={won} />
          <button type="button" className="wh-go" onClick={() => api.move({ type: 'spin' })} disabled={spinning || api.busy || room.seat === null} aria-label="Quay vòng quay">{spinning ? '💞' : 'Quay'}</button>
        </div>
        <div className={`wh-card ${w ? 'on' : ''}`} ref={card} role="status">
          {w && last ? (
            <>
              <span className="wh-big" aria-hidden>{String(w.emoji || '💗')}</span>
              <small>{nameOf(room, last.by)} quay trúng</small>
              <b>{w.label || 'Thử thách của bạn'}</b>
              {w.text ? <p>{w.text}</p> : null}
            </>
          ) : <p>{spinning && last ? `${nameOf(room, last.by)} đang quay…` : (hint || 'Ai bấm Quay cũng được, cả hai máy cùng thấy kết quả.')}</p>}
        </div>
      </div>
      {old.length > 1 ? <p className="du-note">Trước đó: {old.slice(1).map((x) => `${nameOf(room, x.by)}: ${items[x.pick]?.label || `Ô ${x.pick + 1}`}`).join(' · ')}</p> : null}
    </>
  );
}

export function DuoWheel({ data, settings }: SectionProps) {
  const api = useRoom('wheel');
  const all = wheelItems(data.items);
  if (all.length < 2) return null;
  return (
    <Shell data={data} settings={settings} api={api} opt={{ n: all.length }} how="Tạo phòng rồi gửi link cho người kia. Một người quay, cả hai máy cùng thấy vòng quay chạy và thử thách trúng.">
      {(room) => <SharedWheel key={room.code} room={room} all={all} api={api} hint={data.hint} />}
    </Shell>
  );
}
