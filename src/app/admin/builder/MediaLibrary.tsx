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

  const shown = items.filter((m) => m.mime.startsWith(kind + '/'));

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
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
    if (!confirm(`Xoá "${m.name}" khỏi thư viện? Những chỗ đang dùng ảnh này sẽ bị trống.`)) return;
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
          <input ref={fileRef} type="file" hidden multiple accept={kind + '/*'} onChange={(e) => e.target.files && upload(e.target.files)} />
          {busy ? <b>{busy}</b> : <><b>Kéo thả {kind === 'audio' ? 'file nhạc' : kind === 'video' ? 'video' : 'ảnh'} vào đây</b> hoặc bấm để chọn từ máy</>}
          {kind === 'image' ? <small>Ảnh lớn sẽ tự động được thu nhỏ để trang tải nhanh hơn</small> : null}
        </div>
        <div className="url-row">
          <input value={url} placeholder="Hoặc dán link từ internet…" onChange={(e) => setUrl(e.target.value)} />
          <button className="b-sm" disabled={!url} onClick={() => { onPick([url]); onClose(); }}>Dùng link</button>
        </div>
        <div className="media-grid">
          {loading ? <p className="muted">Đang tải…</p> : null}
          {!loading && !shown.length ? <p className="muted">Chưa có {kind === 'audio' ? 'bản nhạc' : kind === 'video' ? 'video' : 'ảnh'} nào. Hãy tải lên nhé!</p> : null}
          {shown.map((m) => {
            const i = sel.indexOf(m.url);
            return (
              <div key={m.id} className={`mg-item ${i >= 0 ? 'on' : ''}`} onClick={() => toggle(m.url)} onDoubleClick={() => { onPick([m.url]); onClose(); }}>
                {kind !== 'image' ? (
                  <div className="mg-audio">{kind === 'video' ? '🎞️' : '🎵'}<span>{m.name}</span></div>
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
