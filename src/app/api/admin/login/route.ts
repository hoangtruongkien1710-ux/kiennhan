import { NextResponse } from 'next/server';
import { checkPassword, makeToken, COOKIE, cookieOptions } from '@/lib/auth';

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: '' }));
  if (!checkPassword(String(password || ''))) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Sai mật khẩu' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeToken(), cookieOptions);
  return res;
}
