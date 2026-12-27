import { randomInt, randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { ensureSchema, pool } from '@/lib/db';
import { PREFIX, applyMove, newState, viewState, type Move, type RoomGame, type RoomState } from '@/lib/rooms';

export const dynamic = 'force-dynamic';

// API công khai (khách không đăng nhập), nên giới hạn số phòng, số lần tạo và kích thước dữ liệu nhận vào.
const MAX_ROOMS = 300;
const CREATE_PER_HOUR = 30;
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

type Row = { code: string; game: RoomGame; state: RoomState; names: string[]; tokens: string[]; v: number };
const mem = globalThis as unknown as { __roomSeen?: Map<string, number>; __roomMade?: Map<string, number[]> };
const seen = (mem.__roomSeen ??= new Map());
const made = (mem.__roomMade ??= new Map());

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const cleanName = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 20);
const cleanCode = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8);
const seatOf = (r: Row, token: unknown): 0 | 1 | null => {
  const i = typeof token === 'string' && token ? r.tokens.indexOf(token) : -1;
  return i === 0 || i === 1 ? i : null;
};
const touch = (code: string, seat: 0 | 1 | null) => { if (seat !== null) seen.set(`${code}:${seat}`, Date.now()); };
const online = (code: string) => [0, 1].map((s) => Date.now() - (seen.get(`${code}:${s}`) || 0) < 12000);
const view = (r: Row, seat: 0 | 1 | null) => ({ code: r.code, game: r.game, v: r.v, seat, names: r.names, online: online(r.code), state: viewState(r.game, r.state) });

export async function GET(req: NextRequest) {
  await ensureSchema();
  const q = req.nextUrl.searchParams;
  const { rows } = await pool().query<Row>('SELECT code, game, state, names, tokens, v FROM rooms WHERE code = $1', [cleanCode(q.get('code'))]);
  if (!rows[0]) return fail('Phòng không còn nữa', 404);
  const seat = seatOf(rows[0], req.headers.get('x-room-token'));
  touch(rows[0].code, seat);
  if (Number(q.get('v')) === rows[0].v) return NextResponse.json({ same: true, online: online(rows[0].code) });
  return NextResponse.json(view(rows[0], seat));
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > 2000) return fail('Dữ liệu quá lớn', 413);
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return fail('Dữ liệu không hợp lệ'); }
  if (!b || typeof b !== 'object') return fail('Dữ liệu không hợp lệ');
  await ensureSchema();
  return b.action === 'create' ? create(req, b) : withRoom(b);
}

async function create(req: NextRequest, b: Record<string, unknown>) {
  const game = b.game as RoomGame;
  if (!Object.hasOwn(PREFIX, String(game))) return fail('Không có trò chơi này');
  const ip = (req.headers.get('x-forwarded-for') || '').split(',').pop()!.trim() || 'local';
  const recent = (made.get(ip) || []).filter((t: number) => Date.now() - t < 3600000);
  if (recent.length >= CREATE_PER_HOUR) return fail('Bạn tạo phòng hơi nhiều, thử lại sau ít phút nhé', 429);
  if (made.size > 5000) made.clear();
  made.set(ip, [...recent, Date.now()]);

  await pool().query("DELETE FROM rooms WHERE updated_at < now() - interval '3 days'");
  if (seen.size > 2000) seen.clear();
  const { rows: [{ n }] } = await pool().query('SELECT count(*)::int AS n FROM rooms');
  if (n >= MAX_ROOMS) return fail('Đang có quá nhiều phòng, thử lại sau nhé', 429);

  const token = randomUUID();
  const state = newState(game, { size: b.size, n: b.n });
  for (let k = 0; k < 5; k++) {
    const code = PREFIX[game] + Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    const r = await pool().query<Row>(
      'INSERT INTO rooms (code, game, state, names, tokens) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING code, game, state, names, tokens, v',
      [code, game, JSON.stringify(state), [cleanName(b.name) || 'Người chơi 1'], [token]],
    );
    if (r.rows[0]) { touch(code, 0); return NextResponse.json({ token, room: view(r.rows[0], 0) }); }
  }
  return fail('Chưa tạo được phòng, thử lại nhé', 500);
}

// Vào phòng và đi một nước: khoá dòng để hai người bấm cùng lúc không ghi đè nhau
async function withRoom(b: Record<string, unknown>) {
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const { rows: [room] } = await client.query<Row>('SELECT code, game, state, names, tokens, v FROM rooms WHERE code = $1 FOR UPDATE', [cleanCode(b.code)]);
    if (!room) { await client.query('ROLLBACK'); return fail('Không tìm thấy phòng này', 404); }
    let seat = seatOf(room, b.token);
    let token: string | undefined;
    let ok = true;

    if (b.action === 'join') {
      if (b.game !== room.game) { await client.query('ROLLBACK'); return fail('Mã này là của trò chơi khác'); }
      if (seat === null && room.tokens.length < 2) {
        token = randomUUID();
        seat = 1;
        room.tokens = [...room.tokens, token];
        room.names = [...room.names, cleanName(b.name) || 'Người chơi 2'];
        room.v += 1;
      }
    } else if (b.action === 'move' && seat !== null) {
      const next = room.tokens.length === 2 || room.game === 'wheel' ? applyMove(room.game, room.state, seat, (b.move || {}) as Move, Date.now()) : null;
      ok = !!next;
      if (next) { room.state = next; room.v += 1; }
    } else { await client.query('ROLLBACK'); return fail('Bạn không ở trong phòng này', 403); }

    await client.query('UPDATE rooms SET state=$2, names=$3, tokens=$4, v=$5, updated_at=now() WHERE code=$1', [room.code, JSON.stringify(room.state), room.names, room.tokens, room.v]);
    await client.query('COMMIT');
    touch(room.code, seat);
    return NextResponse.json({ ok, token, room: view(room, seat) });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => null);
    throw e;
  } finally {
    client.release();
  }
}
