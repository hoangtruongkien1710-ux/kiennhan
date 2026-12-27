// Luật chơi của các game từ xa. Máy chủ giữ trạng thái và kiểm tra từng nước đi; trình duyệt chỉ hiển thị.
export type RoomGame = 'caro' | 'memory' | 'wheel';
export const PREFIX: Record<RoomGame, string> = { caro: 'C', memory: 'L', wheel: 'V' };
export type Winner = 0 | 1 | 'draw' | null;

export interface CaroState { size: number; cells: string; turn: 0 | 1; winner: Winner; line: number[]; last: number; wins: [number, number]; round: number }
export interface MemoryState { n: number; deck: number[]; owner: number[]; open: number[]; turn: 0 | 1; winner: Winner; score: [number, number]; wins: [number, number]; round: number }
export interface Spin { id: number; pick: number; jit: number; by: number; at: number }
export interface WheelState { n: number; spins: Spin[] }
export type RoomState = CaroState | MemoryState | WheelState;

// Trạng thái gửi về trình duyệt của game lật thẻ: thẻ úp là -1 để không xem trộm được
export type MemoryView = Omit<MemoryState, 'deck'> & { cards: number[] };
export interface RoomView {
  code: string; game: RoomGame; v: number; seat: 0 | 1 | null; names: string[]; online: boolean[];
  state: CaroState | MemoryView | WheelState;
}
export type Move = { type: 'put' | 'flip'; i: number } | { type: 'spin' } | { type: 'new' };

export const WIN_LEN = 5;
export const SPIN_LOCK_MS = 4500;
const clamp = (v: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.floor(Number(v)) || lo));
const other = (s: 0 | 1): 0 | 1 => (s ? 0 : 1);

function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, p) => [p, p]).flat();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function newState(game: RoomGame, opt: { size?: unknown; n?: unknown }): RoomState {
  if (game === 'caro') {
    const size = Number(opt.size) === 11 ? 11 : 9;
    return { size, cells: '.'.repeat(size * size), turn: 0, winner: null, line: [], last: -1, wins: [0, 0], round: 0 };
  }
  if (game === 'memory') {
    const n = clamp(opt.n, 2, 10);
    return { n, deck: shuffled(n), owner: Array(n * 2).fill(-1), open: [], turn: 0, winner: null, score: [0, 0], wins: [0, 0], round: 0 };
  }
  return { n: clamp(opt.n, 2, 12), spins: [] };
}

function winLine(cells: string, size: number, at: number): number[] {
  const me = cells[at], r0 = Math.floor(at / size), c0 = at % size;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const line = [at];
    for (const s of [1, -1]) {
      for (let k = 1; ; k++) {
        const r = r0 + dr * k * s, c = c0 + dc * k * s;
        if (r < 0 || c < 0 || r >= size || c >= size || cells[r * size + c] !== me) break;
        line.push(r * size + c);
      }
    }
    if (line.length >= WIN_LEN) return line;
  }
  return [];
}

/** Trả về trạng thái mới, hoặc null nếu nước đi không hợp lệ (sai lượt, ô đã có quân, ván đã xong…). */
export function applyMove(game: RoomGame, state: RoomState, seat: 0 | 1, move: Move, now: number): RoomState | null {
  if (game === 'wheel') {
    const s = state as WheelState;
    const last = s.spins[0];
    if (move.type !== 'spin' || (last && now - last.at < SPIN_LOCK_MS)) return null;
    const spin: Spin = { id: (last?.id || 0) + 1, pick: Math.floor(Math.random() * s.n), jit: Math.random() - 0.5, by: seat, at: now };
    return { ...s, spins: [spin, ...s.spins].slice(0, 6) };
  }

  const cur = state as CaroState | MemoryState;
  if (move.type === 'new') {
    if (cur.winner === null) return null;
    const round = cur.round + 1;
    const fresh = newState(game, { size: (cur as CaroState).size, n: (cur as MemoryState).n }) as CaroState | MemoryState;
    return { ...fresh, wins: cur.wins, round, turn: (round % 2) as 0 | 1 }; // đổi người đi trước
  }
  if (cur.winner !== null || cur.turn !== seat) return null;
  const won = (w: Winner): [number, number] => [cur.wins[0] + (w === 0 ? 1 : 0), cur.wins[1] + (w === 1 ? 1 : 0)];

  if (game === 'caro' && move.type === 'put') {
    const s = state as CaroState, i = move.i;
    if (!Number.isInteger(i) || s.cells[i] !== '.') return null;
    const cells = s.cells.slice(0, i) + seat + s.cells.slice(i + 1);
    const line = winLine(cells, s.size, i);
    const winner: Winner = line.length ? seat : cells.includes('.') ? null : 'draw';
    return { ...s, cells, line, last: i, winner, turn: other(seat), wins: won(winner) };
  }

  if (game === 'memory' && move.type === 'flip') {
    const s = state as MemoryState, i = move.i;
    // Hai thẻ lật sai được giữ ngửa cho cả hai cùng nhìn, tới khi người kế tiếp lật thẻ mới
    const open = s.open.length === 2 ? [] : s.open;
    if (!Number.isInteger(i) || s.owner[i] !== -1 || open.includes(i)) return null;
    if (!open.length) return { ...s, open: [i] };
    const [a] = open;
    if (s.deck[a] !== s.deck[i]) return { ...s, open: [a, i], turn: other(seat) };
    const owner = s.owner.map((o, k) => (k === a || k === i ? seat : o));
    const score: [number, number] = [s.score[0] + (seat === 0 ? 1 : 0), s.score[1] + (seat === 1 ? 1 : 0)];
    const winner: Winner = owner.includes(-1) ? null : score[0] === score[1] ? 'draw' : score[0] > score[1] ? 0 : 1;
    return { ...s, owner, score, open: [], winner, wins: won(winner) };
  }
  return null;
}

export function viewState(game: RoomGame, state: RoomState): RoomView['state'] {
  if (game !== 'memory') return state as CaroState | WheelState;
  const { deck, ...rest } = state as MemoryState;
  return { ...rest, cards: deck.map((p, i) => (rest.owner[i] !== -1 || rest.open.includes(i) ? p : -1)) };
}
