'use client';
import { useEffect, useRef, useState } from 'react';
import type { MediaItem } from '@/lib/types';

async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 2200;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, file.type === 'image/png' ? 'image/webp' : 'image/jpeg', 0.86));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

const CHUNK = 8 * 1024 * 1024; // bội số của 256KB theo yêu cầu của Google Drive

// Tải video thẳng lên Google Drive (qua Apps Script + máy chủ chuyển tiếp từng khối).
async function uploadToDrive(file: File, onProgress: (pct: number) => void): Promise<MediaItem> {
  const mime = file.type || 'video/mp4';
  const ini = await fetch('/api/admin/drive/init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: file.name, mime, size: file.size }),
  });
  const ij = await ini.json().catch(() => ({}));
  if (ini.status === 503 && ij.code === 'nodrive') throw new Error('Chưa nối Google Drive nên chưa tải video lên được.');
  if (!ini.ok) throw new Error(ij.error || 'Không bắt đầu được việc tải lên Drive');
  let id = '';
  for (let start = 0; start < file.size; start += CHUNK) {
    const part = file.slice(start, Math.min(start + CHUNK, file.size));
    let ok = false;
    let lastErr = '';
    for (let attempt = 0; attempt < 3 && !ok; attempt++) {
      const r = await fetch(`/api/admin/drive/chunk?session=${encodeURIComponent(ij.session)}&start=${start}&total=${file.size}`, { method: 'PUT', body: part }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (r && r.ok) { ok = true; if (j.done) id = j.id; } else lastErr = j.error || 'Mất kết nối';
    }
    if (!ok) throw new Error(lastErr);
    onProgress(Math.round((Math.min(start + CHUNK, file.size) / file.size) * 100));
  }
  if (!id) throw new Error('Drive chưa xác nhận đã nhận đủ tệp');
  const fin = await fetch('/api/admin/drive/finish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, name: file.name, mime, size: file.size }),
  });
  const fj = await fin.json().catch(() => ({}));
  if (!fin.ok) throw new Error(fj.error || 'Không hoàn tất được trên Drive');
  return fj as MediaItem;
}

export default function MediaLibrary({
  multiple,
  kind = 'image',
  onClose,
  onPick,
}: {
  multiple?: boolean;
  kind?: 'image' | 'audio' | 'video';
  onClose: () => void;
  onPick: (urls: string[]) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () =>
    fetch('/api/admin/media')
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Đang xử lý video (FFmpeg trên VPS): tự cập nhật trạng thái mỗi 10 giây, không cần mở sẵn cửa sổ này để xử lý
  const pending = items.some((m) => m.mime.startsWith('video/') && m.preview && m.preview !== 'ready' && m.preview !== 'error');
  useEffect(() => {
    if (!pending) return;
    const t = setInterval(() => { fetch('/api/admin/media').then((r) => r.json()).then((d) => Array.isArray(d) && setItems(d)).catch(() => {}); }, 10000);
    return () => clearInterval(t);
  }, [pending]);
  const badge = (m: MediaItem) => (!m.preview ? null : m.preview === 'ready' ? '✓ Sẵn sàng' : m.preview === 'error' ? '⚠ Lỗi, dùng trình phát Drive' : m.preview === 'processing' ? `⏳ Đang xử lý ${m.progress ?? 0}%` : '⏳ Đang chờ xử lý…');

  const shown = items.filter((m) => m.mime.startsWith(kind + '/'));

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    const driveAdded: MediaItem[] = [];
    if (kind === 'video') {
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        try {
          setBusy(`Đang tải "${f.name}" lên Google Drive… 0%`);
          const m = await uploadToDrive(f, (p) => setBusy(`Đang tải "${f.name}" lên Google Drive… ${p}%`));
          driveAdded.push(m);
        } catch (e) {
          alert(`${f.name}: ${(e as Error).message}`);
        }
      }
      if (driveAdded.length) {
        setItems((x) => [...driveAdded, ...x]);
        const du = driveAdded.map((m) => m.url);
        setSel((s) => (multiple ? [...s, ...du] : du.slice(0, 1)));
      }
      return setBusy('');
    }
    if (kind === 'audio') {
      // Mỗi lần một bài: gửi chung nhiều file lớn sẽ tốn bộ nhớ máy chủ
      const added: MediaItem[] = [];
      const errs: string[] = [];
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        setBusy(`Đang tải lên ${i + 1}/${list.length}: ${f.name}`);
        if (f.size > 20 * 1024 * 1024) { errs.push(`${f.name}: quá lớn (tối đa 20MB)`); continue; }
        const one = new FormData();
        one.append('file', /\.mp3$/i.test(f.name) && !f.type.startsWith('audio/') ? new File([f], f.name, { type: 'audio/mpeg' }) : f);
        const r = await fetch('/api/admin/media', { method: 'POST', body: one }).catch(() => null);
        const d = r ? await r.json().catch(() => ({})) : {};
        if (r?.ok && Array.isArray(d) && d.length) added.push(d[0]);
        else errs.push(`${f.name}: ${d.error || (r?.ok ? 'không phải file nhạc' : 'tải lên thất bại')}`);
      }
      setBusy('');
      setItems((x) => [...added, ...x]);
      const urls = added.map((m) => m.url);
      if (urls.length) setSel((s) => (multiple ? [...s, ...urls] : urls.slice(0, 1)));
      if (fileRef.current) fileRef.current.value = '';
      if (errs.length) alert(errs.join('\n'));
      return;
    }
    const fd = new FormData();
    for (let i = 0; i < list.length; i++) {
      setBusy(`Đang xử lý ${i + 1}/${list.length}…`);
      const b = await shrink(list[i]);
      const name = b === list[i] ? list[i].name : list[i].name.replace(/\.\w+$/, '') + (b.type === 'image/webp' ? '.webp' : '.jpg');
      fd.append('file', new File([b], name, { type: b.type || list[i].type }));
    }
    setBusy('Đang tải lên…');
    const r = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    setBusy('');
    if (!r.ok) return alert(d.error || 'Tải lên thất bại');
    const added: MediaItem[] = d;
    setItems((x) => [...added, ...x]);
    const urls = added.map((m) => m.url);
    setSel((s) => (multiple ? [...s, ...urls] : urls.slice(0, 1)));
  };

  const del = async (m: MediaItem) => {
    if (!confirm(`Xoá "${m.name}" khỏi thư viện? Những chỗ đang dùng ${kind === 'audio' ? 'bản nhạc' : kind === 'video' ? 'video' : 'ảnh'} này sẽ bị trống.`)) return;
    await fetch(`/api/admin/media/${m.id}`, { method: 'DELETE' });
    setItems((x) => x.filter((i) => i.id !== m.id));
    setSel((s) => s.filter((u) => u !== m.url));
  };

  const toggle = (u: string) => setSel((s) => (multiple ? (s.includes(u) ? s.filter((x) => x !== u) : [...s, u]) : [u]));

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal media-modal">
        <div className="modal-head">
          <h3>{kind === 'audio' ? '🎵 Thư viện nhạc' : kind === 'video' ? '🎞️ Thư viện video' : '🖼️ Thư viện ảnh'}</h3>
          <button className="x" onClick={onClose}>×</button>
        </div>
        <div
          className={`drop ${drag ? 'over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" hidden multiple accept={kind === 'audio' ? 'audio/*,.mp3,.m4a' : kind + '/*'} onChange={(e) => e.target.files && upload(e.target.files)} />
          {busy ? <b>{busy}</b> : <><b>Kéo thả {kind === 'audio' ? 'file nhạc' : kind === 'video' ? 'video' : 'ảnh'} vào đây</b> hoặc bấm để chọn từ máy</>}
          {kind === 'audio' ? <small>File mp3 hoặc m4a, tối đa 20MB mỗi bài</small> : null}
          {kind === 'image' ? <small>Ảnh lớn sẽ tự động được thu nhỏ để trang tải nhanh hơn</small> : null}
        </div>
        <div className="url-row">
          <input value={url} placeholder="Hoặc dán link từ internet…" onChange={(e) => setUrl(e.target.value)} />
          <button className="b-sm" disabled={!url} onClick={() => { onPick([url]); onClose(); }}>Dùng link</button>
        </div>
        {kind === 'video' ? <p className="muted vid-note">Tải lên xong bạn có thể thoát ra: video đã nằm trên Google Drive và máy chủ tự xử lý nền (thường 2-10 phút, video dài lâu hơn). Trong lúc chờ, khách vẫn xem được bằng trình phát của Drive.</p> : null}
        <div className="media-grid">
          {loading ? <p className="muted">Đang tải…</p> : null}
          {!loading && !shown.length ? <p className="muted">Chưa có {kind === 'audio' ? 'bản nhạc' : kind === 'video' ? 'video' : 'ảnh'} nào. Hãy tải lên nhé!</p> : null}
          {shown.map((m) => {
            const i = sel.indexOf(m.url);
            return (
              <div key={m.id} className={`mg-item ${i >= 0 ? 'on' : ''}`} onClick={() => toggle(m.url)} onDoubleClick={() => { onPick([m.url]); onClose(); }}>
                {kind !== 'image' ? (
                  <div className="mg-audio">{kind === 'video' ? '🎞️' : '🎵'}<span>{m.name}</span>{kind === 'video' && badge(m) ? <small className={`mg-st ${m.preview}`}>{badge(m)}</small> : null}</div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.name} loading="lazy" />
                )}
                {i >= 0 ? <span className="mg-check">{multiple ? i + 1 : '✓'}</span> : null}
                <button className="mg-del" title="Xoá" onClick={(e) => { e.stopPropagation(); del(m); }}>🗑</button>
              </div>
            );
          })}
        </div>
        <div className="modal-foot">
          <span className="muted">{multiple ? `Đã chọn ${sel.length}` : 'Nhấp đúp để chọn nhanh'}</span>
          <button className="b-ghost" onClick={onClose}>Huỷ</button>
          <button className="b-primary" disabled={!sel.length} onClick={() => { onPick(sel); onClose(); }}>Chọn</button>
        </div>
      </div>
    </div>
  );
}
