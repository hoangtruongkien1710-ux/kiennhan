'use client';
import type React from 'react';
import { useState } from 'react';

export default function Login() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (r.ok) window.location.href = '/admin';
    else { setErr('Mật khẩu chưa đúng, thử lại nhé 💔'); setBusy(false); }
  };
  return (
    <div className="adm login-page">
      <div className="login-hearts" aria-hidden>{Array.from({ length: 12 }, (_, i) => <span key={i} style={{ ['--i' as string]: i } as React.CSSProperties}>♥</span>)}</div>
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo">💗</div>
        <h1>Trang quản trị</h1>
        <p>Nơi bạn chăm chút từng kỷ niệm</p>
        <input type="password" autoFocus placeholder="Mật khẩu" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err ? <div className="login-err">{err}</div> : null}
        <button className="b-primary" disabled={busy || !pw}>{busy ? 'Đang vào…' : 'Đăng nhập'}</button>
        <a href="/" className="login-back">← Về trang kỷ niệm</a>
      </form>
    </div>
  );
}
