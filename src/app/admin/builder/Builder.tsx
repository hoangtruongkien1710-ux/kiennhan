'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PageState, Section } from '@/lib/types';
import { DEF_MAP, makeSection, newId } from '@/sections/registry';
import { FieldInput, SETTINGS_FIELDS, type PickMedia } from './Fields';
import MediaLibrary from './MediaLibrary';
import AddSection from './AddSection';
import { Thumb } from './thumbs';

type Picker = { multiple?: boolean; kind?: 'image' | 'audio' | 'video'; cb: (u: string[]) => void } | null;
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

type PageInfo = { slug: string; title: string; in_menu: boolean };

export default function Builder({ initial, initialPages }: { initial: PageState; initialPages: PageInfo[] }) {
  const [pages, setPages] = useState<PageInfo[]>(initialPages);
  const [slug, setSlug] = useState('');
  const [state, setStateRaw] = useState<PageState>(initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<'sections' | 'pages' | 'settings'>('sections');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [adding, setAdding] = useState<number | null>(null);
  const [picker, setPicker] = useState<Picker>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const past = useRef<PageState[]>([]);
  const future = useRef<PageState[]>([]);
  const lastPush = useRef(0);
  const actionRef = useRef<(action: string, id: string) => void>(() => {});
  const stateRef = useRef(state);
  stateRef.current = state;
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const slugRef = useRef(slug);
  slugRef.current = slug;

  /* ---------- cập nhật state + lịch sử undo ---------- */
  const setState = useCallback((fn: (s: PageState) => PageState) => {
    setStateRaw((prev) => {
      const next = fn(prev);
      const now = Date.now();
      if (now - lastPush.current > 700) {
        past.current.push(prev);
        if (past.current.length > 80) past.current.shift();
      }
      lastPush.current = now;
      future.current = [];
      return next;
    });
    setDirty(true);
    setSaving('idle');
  }, []);
  const undo = useCallback(() => {
    const p = past.current.pop();
    if (!p) return;
    future.current.push(stateRef.current);
    lastPush.current = 0;
    setStateRaw(p);
    setDirty(true);
  }, []);
  const redo = useCallback(() => {
    const f = future.current.pop();
    if (!f) return;
    past.current.push(stateRef.current);
    lastPush.current = 0;
    setStateRaw(f);
    setDirty(true);
  }, []);

  /* ---------- lưu ---------- */
  const save = useCallback(async () => {
    setSaving('saving');
    try {
      const r = await fetch('/api/admin/page', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...stateRef.current, slug: slugRef.current }) });
      if (r.status === 401) {
        alert('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại (nội dung chưa lưu sẽ mất nếu tải lại trang).');
        throw new Error('401');
      }
      if (!r.ok) throw new Error(String(r.status));
      setDirty(false);
      setSaving('saved');
      setTimeout(() => setSaving((s) => (s === 'saved' ? 'idle' : s)), 2500);
    } catch {
      setSaving('error');
    }
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
      const typing = (e.target as HTMLElement)?.closest?.('input,textarea,select');
      if (mod && !typing && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (mod && !typing && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    };
    const unload = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('keydown', key);
    window.addEventListener('beforeunload', unload);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('beforeunload', unload); };
  }, [save, undo, redo, dirty]);

  /* ---------- đồng bộ với iframe xem trước ---------- */
  const post = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ kb: 'state', state: stateRef.current, selected, slug, pages: pagesRef.current.filter((p) => p.in_menu) }, window.location.origin);
  }, [selected, slug]);
  useEffect(() => { post(); }, [state, selected, pages, post]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !e.data?.kb) return;
      if (e.data.kb === 'ready') post();
      if (e.data.kb === 'select') { setSelected(e.data.id); setTab('sections'); }
      if (e.data.kb === 'action') actionRef.current(e.data.action, e.data.id);
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [post]);

  /* ---------- thao tác section ---------- */
  const sections = state.sections;
  const sel = sections.find((s) => s.id === selected) || null;
  const updateSection = (id: string, patch: Partial<Section>) =>
    setState((s) => ({ ...s, sections: s.sections.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const updateData = (id: string, key: string, v: unknown) =>
    setState((s) => ({ ...s, sections: s.sections.map((x) => (x.id === id ? { ...x, data: { ...x.data, [key]: v } } : x)) }));
  const addSection = (type: string, variant: string) => {
    const sec = makeSection(type, variant);
    const at = adding ?? sections.length;
    setState((s) => ({ ...s, sections: [...s.sections.slice(0, at), sec, ...s.sections.slice(at)] }));
    setAdding(null);
    setSelected(sec.id);
  };
  const duplicate = (i: number) => {
    const copy = { ...clone(sections[i]), id: newId() };
    setState((s) => ({ ...s, sections: [...s.sections.slice(0, i + 1), copy, ...s.sections.slice(i + 1)] }));
    setSelected(copy.id);
  };
  const remove = (i: number) => {
    const s0 = sections[i];
    if (!confirm(`Xoá khối "${DEF_MAP[s0.type]?.label}"? (Có thể hoàn tác bằng Ctrl+Z)`)) return;
    setState((s) => ({ ...s, sections: s.sections.filter((_, j) => j !== i) }));
    if (selected === s0.id) setSelected(null);
  };
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to > sections.length) return;
    setState((s) => {
      const arr = [...s.sections];
      const [it] = arr.splice(from, 1);
      arr.splice(to > from ? to - 1 : to, 0, it);
      return { ...s, sections: arr };
    });
  };
  /* ---------- sao chép / dán khối (giữa các trang) ---------- */
  const CLIP = 'kn-section-clipboard';
  const [clip, setClip] = useState<Section | null>(null);
  const [toast, setToast] = useState('');
  const say = (m: string) => { setToast(m); setTimeout(() => setToast((t) => (t === m ? '' : t)), 3200); };
  useEffect(() => {
    try { const raw = localStorage.getItem(CLIP); if (raw) setClip(JSON.parse(raw)); } catch { /* bỏ qua */ }
  }, []);
  const copySection = (i: number) => {
    const sec = clone(sections[i]);
    setClip(sec);
    try { localStorage.setItem(CLIP, JSON.stringify(sec)); } catch { /* bỏ qua */ }
    navigator.clipboard?.writeText(JSON.stringify({ kn: 1, section: sec })).catch(() => {});
    say(`Đã sao chép "${DEF_MAP[sec.type]?.label}". Chuyển sang trang khác rồi bấm "Dán khối".`);
  };
  const insertAt = (arr: Section[]) => {
    const i = sections.findIndex((x) => x.id === selected);
    if (i >= 0) return i + 1;
    const last = arr[arr.length - 1];
    return last?.type === 'footer' ? arr.length - 1 : arr.length;
  };
  const pasteSection = (src: Section | null) => {
    if (!src || !DEF_MAP[src.type]) return say('Chưa có khối nào được sao chép.');
    const def = DEF_MAP[src.type];
    const copy: Section = { ...clone(src), id: newId(), visible: true, variant: def.variants.some((v) => v.id === src.variant) ? src.variant : def.variants[0].id };
    const at = insertAt(sections);
    setState((s) => ({ ...s, sections: [...s.sections.slice(0, at), copy, ...s.sections.slice(at)] }));
    setSelected(copy.id);
    say(`Đã dán "${def.label}" vào trang này.`);
  };
  const pasteFromCode = () => {
    const raw = prompt('Dán mã khối đã sao chép (từ máy/website khác):');
    if (!raw) return;
    try {
      const j = JSON.parse(raw);
      pasteSection(j.section ?? j);
    } catch { say('Mã không hợp lệ.'); }
  };
  const copyToPage = async (i: number, target: string) => {
    if (target === '__none') return;
    if (target === slug) return duplicate(i);
    const r = await fetch('/api/admin/page/copy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ toSlug: target, section: sections[i] }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return alert(j.error || 'Không sao chép được');
    const t = pages.find((p) => p.slug === target);
    say(`Đã sao chép sang trang "${t?.title}". Mở trang đó để chỉnh tiếp.`);
  };

  const pick: PickMedia = (opts, cb) => setPicker({ ...opts, cb });

  // hành động gửi từ thanh công cụ trong khung xem trước
  actionRef.current = (action: string, id: string) => {
    const i = sections.findIndex((s) => s.id === id);
    if (action === 'add') return setAdding(i < 0 ? sections.length : i + 1);
    if (i < 0) return;
    if (action === 'up') move(i, i - 1);
    if (action === 'down') move(i, i + 2);
    if (action === 'dup') duplicate(i);
    if (action === 'del') remove(i);
  };

  /* ---------- quản lý trang ---------- */
  const api = async (method: string, url: string, body?: object) => {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { alert(j.error || 'Có lỗi xảy ra, vui lòng thử lại'); return null; }
    return j;
  };
  const gotoPage = async (target: string) => {
    if (target === slug) return;
    if (dirty && !confirm('Bạn có thay đổi chưa lưu ở trang này. Bỏ thay đổi và chuyển trang?')) return;
    const r = await fetch('/api/admin/page?slug=' + encodeURIComponent(target));
    if (!r.ok) { alert('Không tải được trang'); return; }
    const j: PageState = await r.json();
    past.current = []; future.current = [];
    setSlug(target);
    setStateRaw({ settings: stateRef.current.settings, sections: j.sections });
    setSelected(null);
    setDirty(false);
    setSaving('idle');
  };
  const addPage = async () => {
    const title = prompt('Tên trang mới (ví dụ: Album Đà Lạt):');
    if (!title?.trim()) return;
    const custom = prompt('Đường dẫn của trang (chỉ chữ không dấu, số, gạch ngang). Để trống để tự tạo từ tên:', '');
    const j = await api('POST', '/api/admin/pages', { title, slug: custom || '' });
    if (!j) return;
    setPages(j.pages);
    await gotoPage(j.slug);
  };
  const renamePage = async (p: PageInfo) => {
    const title = prompt('Tên mới của trang:', p.title);
    if (!title?.trim() || title === p.title) return;
    const j = await api('PATCH', '/api/admin/pages', { slug: p.slug, title });
    if (j) setPages(j.pages);
  };
  const toggleMenu = async (p: PageInfo) => {
    const j = await api('PATCH', '/api/admin/pages', { slug: p.slug, in_menu: !p.in_menu });
    if (j) setPages(j.pages);
  };
  const removePage = async (p: PageInfo) => {
    if (!confirm(`Xoá trang "${p.title}" cùng toàn bộ nội dung? Không thể hoàn tác.`)) return;
    const j = await api('DELETE', '/api/admin/pages?slug=' + encodeURIComponent(p.slug));
    if (!j) return;
    setPages(j.pages);
    if (p.slug === slug) { setDirty(false); await gotoPage(''); }
  };
  const curPage = pages.find((p) => p.slug === slug);

  const logout = async () => {
    if (dirty && !confirm('Bạn có thay đổi chưa lưu. Vẫn đăng xuất?')) return;
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  const def = sel ? DEF_MAP[sel.type] : null;

  return (
    <div className="adm builder">
      {/* ---------- Thanh trên ---------- */}
      <header className="topbar">
        <div className="brand"><span className="logo">💗</span> Kỷ niệm <em>Builder</em></div>
        <div className="tb-page">
          <select value={slug} onChange={(e) => gotoPage(e.target.value)} aria-label="Chọn trang">
            {pages.map((p) => <option key={p.slug} value={p.slug}>{p.slug ? `📄 ${p.title}` : `🏠 ${p.title}`}</option>)}
          </select>
          <button className="ico" title="Thêm trang mới" onClick={addPage}>＋</button>
        </div>
        <div className="tb-mid">
          <button className="ico" title="Hoàn tác (Ctrl+Z)" onClick={undo} disabled={!past.current.length}>↶</button>
          <button className="ico" title="Làm lại (Ctrl+Y)" onClick={redo} disabled={!future.current.length}>↷</button>
          <div className="seg">
            {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
              <button key={d} className={device === d ? 'on' : ''} onClick={() => setDevice(d)} title={d}>
                {d === 'desktop' ? '🖥️' : d === 'tablet' ? '📱' : '📲'} <span>{d === 'desktop' ? 'Máy tính' : d === 'tablet' ? 'Máy tính bảng' : 'Điện thoại'}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="tb-right">
          <a className="b-ghost" href={slug ? `/${slug}` : '/'} target="_blank" rel="noreferrer">Xem trang ↗</a>
          <button className={`b-primary save ${saving}`} onClick={save} disabled={saving === 'saving'}>
            {saving === 'saving' ? 'Đang lưu…' : saving === 'saved' ? '✓ Đã lưu' : saving === 'error' ? '⚠ Lỗi – thử lại' : dirty ? '● Lưu thay đổi' : 'Lưu'}
          </button>
          <button className="ico" title="Đăng xuất" onClick={logout}>⎋</button>
        </div>
      </header>

      <div className="panes">
        {/* ---------- Cột trái ---------- */}
        <aside className="left">
          <div className="tabs">
            <button className={tab === 'sections' ? 'on' : ''} onClick={() => setTab('sections')}>🧩 Các khối</button>
            <button className={tab === 'pages' ? 'on' : ''} onClick={() => { setTab('pages'); setSelected(null); }}>📄 Trang</button>
            <button className={tab === 'settings' ? 'on' : ''} onClick={() => { setTab('settings'); setSelected(null); }}>⚙️ Cài đặt</button>
          </div>
          {tab === 'sections' ? (
            <div className="sec-list">
              {sections.map((s, i) => {
                const d = DEF_MAP[s.type];
                const v = d?.variants.find((x) => x.id === s.variant);
                return (
                  <div key={s.id}>
                    <div
                      className={`drop-line ${overIdx === i && dragIdx !== null ? 'show' : ''}`}
                      onDragOver={(e) => { e.preventDefault(); setOverIdx(i); }}
                      onDrop={() => { if (dragIdx !== null) move(dragIdx, i); setDragIdx(null); setOverIdx(null); }}
                    />
                    <div
                      className={`sl-item ${selected === s.id ? 'on' : ''} ${s.visible ? '' : 'off'} ${dragIdx === i ? 'dragging' : ''}`}
                      draggable
                      onDragStart={() => setDragIdx(i)}
                      onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                      onDragOver={(e) => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setOverIdx(e.clientY < r.top + r.height / 2 ? i : i + 1); }}
                      onDrop={() => { if (dragIdx !== null && overIdx !== null) move(dragIdx, overIdx); setDragIdx(null); setOverIdx(null); }}
                      onClick={() => setSelected(s.id)}
                    >
                      <span className="grip" title="Kéo để sắp xếp">⋮⋮</span>
                      <span className="sl-icon">{d?.icon}</span>
                      <span className="sl-text">
                        <b>{d?.label || s.type}</b>
                        <small>{v?.label}</small>
                      </span>
                      <span className="sl-tools" onClick={(e) => e.stopPropagation()}>
                        <button title={s.visible ? 'Ẩn' : 'Hiện'} onClick={() => updateSection(s.id, { visible: !s.visible })}>{s.visible ? '👁' : '🚫'}</button>
                        <button title="Nhân bản" onClick={() => duplicate(i)}>⧉</button>
                        <button title="Sao chép để dán sang trang khác" onClick={() => copySection(i)}>📋</button>
                        <button title="Xoá" className="danger" onClick={() => remove(i)}>🗑</button>
                      </span>
                    </div>
                  </div>
                );
              })}
              <div
                className={`drop-line ${overIdx === sections.length && dragIdx !== null ? 'show' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setOverIdx(sections.length); }}
                onDrop={() => { if (dragIdx !== null) move(dragIdx, sections.length); setDragIdx(null); setOverIdx(null); }}
              />
              <button className="b-add big" onClick={() => setAdding(sections.length)}>＋ Thêm khối mới</button>
              <div className="paste-row">
                <button className="b-ghost" disabled={!clip} onClick={() => pasteSection(clip)} title="Dán khối bạn đã sao chép (📋) từ trang khác">
                  📋 Dán khối{clip ? `: ${DEF_MAP[clip.type]?.label ?? ''}` : ''}
                </button>
                <button className="b-ghost" onClick={pasteFromCode} title="Dán mã khối sao chép từ website khác (ví dụ từ bản VPS)">📥 Dán mã…</button>
              </div>
              <p className="hint">Mẹo: kéo thả để đổi thứ tự · bấm vào khối trong khung xem trước để chỉnh sửa · Ctrl+S để lưu</p>
            </div>
          ) : tab === 'pages' ? (
            <div className="page-list">
              {pages.map((p) => (
                <div key={p.slug} className={`pg-item ${p.slug === slug ? 'on' : ''}`}>
                  <button className="pg-main" onClick={() => { gotoPage(p.slug).then(() => setTab('sections')); }}>
                    <b>{p.slug ? '📄' : '🏠'} {p.title}</b>
                    <small>/{p.slug}</small>
                  </button>
                  <span className="pg-tools">
                    <button title={p.in_menu ? 'Đang hiện trong menu — bấm để ẩn' : 'Đang ẩn khỏi menu — bấm để hiện'} onClick={() => toggleMenu(p)}>{p.in_menu ? '☰' : '🚫'}</button>
                    <button title="Đổi tên" onClick={() => renamePage(p)}>✎</button>
                    {p.slug ? <button title="Xoá trang" className="danger" onClick={() => removePage(p)}>🗑</button> : null}
                  </span>
                </div>
              ))}
              <button className="b-add big" onClick={addPage}>＋ Thêm trang mới</button>
              <p className="hint">Trang hiện trong menu (☰) sẽ có nút trên đầu website. Cần ít nhất 2 trang trong menu thì menu mới xuất hiện. Nhớ bấm Lưu trước khi chuyển trang.</p>
            </div>
          ) : (
            <div className="settings-form">
              {SETTINGS_FIELDS.map((f) => (
                <FieldInput
                  key={f.key}
                  field={f}
                  value={(state.settings as unknown as Record<string, unknown>)[f.key]}
                  onChange={(v) => setState((s) => ({ ...s, settings: { ...s.settings, [f.key]: v } }))}
                  pick={pick}
                />
              ))}
            </div>
          )}
        </aside>

        {/* ---------- Xem trước ---------- */}
        <main className="canvas">
          <div className={`device ${device}`}>
            <iframe ref={frame} src="/admin/preview" title="Xem trước" onLoad={post} />
          </div>
        </main>

        {/* ---------- Cột phải: chỉnh sửa ---------- */}
        <aside className={`right ${sel ? 'has' : ''}`}>
          {sel && def ? (
            <div className="editor" key={sel.id}>
              <div className="ed-head">
                <span className="ed-icon">{def.icon}</span>
                <div>
                  <h3>{def.label}</h3>
                  <small>{def.description}</small>
                </div>
                <button className="x" onClick={() => setSelected(null)} title="Đóng">×</button>
              </div>
              {def.variants.length > 1 ? (
                <div className="ed-block">
                  <p className="ed-label">Bố cục</p>
                  <div className="variant-grid">
                    {def.variants.map((v) => (
                      <button key={v.id} className={`variant ${sel.variant === v.id ? 'on' : ''}`} onClick={() => updateSection(sel.id, { variant: v.id })}>
                        <Thumb type={def.type} variant={v.id} />
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="ed-block">
                <p className="ed-label">Nội dung</p>
                {def.fields.map((f) => (
                  <FieldInput key={f.key} field={f} value={sel.data[f.key]} onChange={(v) => updateData(sel.id, f.key, v)} pick={pick} />
                ))}
              </div>
              <div className="ed-foot">
                <div className="copy-row">
                  <label className="f-label">Sao chép khối này sang trang khác</label>
                  <select value="__none" onChange={(e) => copyToPage(sections.findIndex((x) => x.id === sel.id), e.target.value)}>
                    <option value="__none">Chọn trang…</option>
                    {pages.map((p) => <option key={p.slug} value={p.slug}>{p.slug === slug ? `${p.title} (trang này)` : p.title}</option>)}
                  </select>
                  <button className="b-ghost" onClick={() => copySection(sections.findIndex((x) => x.id === sel.id))}>📋 Sao chép để dán (kể cả sang website khác)</button>
                </div>
                <label className="switch-row">
                  <span>Hiển thị khối này</span>
                  <label className="switch">
                    <input type="checkbox" checked={sel.visible} onChange={(e) => updateSection(sel.id, { visible: e.target.checked })} />
                    <span />
                  </label>
                </label>
                <button className="b-ghost" onClick={() => { if (confirm('Khôi phục nội dung mẫu cho khối này?')) updateSection(sel.id, { data: clone(def.defaults) }); }}>
                  ↺ Khôi phục nội dung mẫu
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-ed">
              <div className="ee-art">🖌️</div>
              <h3>Chọn một khối để chỉnh sửa</h3>
              <p>Bấm vào khối bất kỳ trong khung xem trước hoặc trong danh sách bên trái. Bạn có thể đổi bố cục, sửa chữ và thay ảnh — mọi thay đổi hiện ngay lập tức.</p>
              <button className="b-primary" onClick={() => setAdding(sections.length)}>＋ Thêm khối mới</button>
            </div>
          )}
        </aside>
      </div>

      {toast ? <div className="toast" role="status">{toast}</div> : null}
      {adding !== null ? <AddSection onClose={() => setAdding(null)} onAdd={addSection} /> : null}
      {picker ? (
        <MediaLibrary multiple={picker.multiple} kind={picker.kind} onClose={() => setPicker(null)} onPick={(u) => picker.cb(u)} />
      ) : null}
    </div>
  );
}
