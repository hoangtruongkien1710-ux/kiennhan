import crypto from 'crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'kyniem_admin';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 ngày

function secret() {
  return process.env.SESSION_SECRET || 'dev-secret-change-me';
}

function sign(payload: string) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

export function makeToken() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token?: string | null) {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = sign(payload);
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(parts[1]) > Date.now() / 1000;
}

export function checkPassword(pw: string) {
  const real = process.env.ADMIN_PASSWORD || 'admin123';
  const a = crypto.createHash('sha256').update(pw).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function isAuthed() {
  const c = await cookies();
  return verifyToken(c.get(COOKIE)?.value);
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE,
  secure: process.env.COOKIE_SECURE === 'true',
};
