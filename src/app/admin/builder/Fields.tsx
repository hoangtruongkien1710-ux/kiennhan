'use client';
import { useId, useState } from 'react';
import type { Field } from '@/sections/registry';
import type { Data } from '@/lib/types';
import { parseSongs, plain, youtubeOf } from '@/lib/text';

export type PickMedia = (opts: { multiple?: boolean; kind?: 'image' | 'audio' | 'video' }, cb: (urls: string[]) => void) => void;

const THEMES = [
  { value: 'rose', label: 'Hồng phấn', c: ['#fff8f6', '#e05a7a', '#c9a26b'] },
  { value: 'wine', label: 'Rượu vang', c: ['#fbf6f3', '#8c1c3a', '#b8925a'] },
  { value: 'lavender', label: 'Oải hương', c: ['#f8f6fc', '#8a6cc9', '#d8a7c7'] },
  { value: 'peach', label: 'Đào cam', c: ['#fff8f2', '#ee7f5d', '#d9a25b'] },
  { value: 'night', label: 'Đêm sao', c: ['#0f1023', '#ff7aa2', '#e8c27a'] },
];

export const SETTINGS_FIELDS: Field[] = [
  { key: 'siteTitle', label: 'Tiêu đề trang (tab trình duyệt)', type: 'text' },
  { key: 'description', label: 'Mô tả (chia sẻ mạng xã hội)', type: 'textarea' },
  { key: 'nameA', label: 'Tên người thứ nhất', type: 'text' },
  { key: 'nameB', label: 'Tên người thứ hai', type: 'text' },
  { key: 'startDate', label: 'Ngày bắt đầu yêu', type: 'date', help: 'Dùng cho bộ đếm ngày & đếm ngược kỷ niệm' },
  { key: 'theme', label: 'Bảng màu', type: 'select', options: THEMES.map((t) => ({ value: t.value, label: t.label })) },
  {
    key: 'effect',
    label: 'Hiệu ứng nền',
    type: 'select',
    options: [
      { value: 'petals', label: '🌸 Cánh hoa rơi' },
      { value: 'hearts', label: '💗 Trái tim rơi' },
      { value: 'sparkles', label: '✨ Lấp lánh' },
      { value: 'none', label: 'Không có' },
    ],
  },
  {
    key: 'imgFit',
    label: 'Cách hiển thị ảnh trong khung',
    type: 'select',
    options: [
      { value: 'contain', label: 'Hiện đủ cả ảnh (không bị cắt)' },
      { value: 'top', label: 'Cắt vừa khung, giữ phần trên (hợp ảnh chân dung)' },
      { value: 'center', label: 'Cắt vừa khung, giữ phần giữa' },
    ],
  },
  { key: 'grain', label: 'Hạt nhiễu phim cũ (phong cách vintage)', type: 'toggle' },
  { key: 'clickHearts', label: 'Bung tim khi chạm/click', type: 'toggle' },
  { key: 'musicUrl', label: 'Nhạc nền', type: 'audio', help: 'Tải lên file mp3 hoặc dán link' },
  { key: 'musicTitle', label: 'Tên bài hát', type: 'text' },
  { key: 'musicAutoplay', label: 'Tự phát nhạc khi khách chạm lần đầu', type: 'toggle' },
];

function ThemePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="theme-grid">
      {THEMES.map((t) => (
        <button key={t.value} type="button" className={`theme-sw ${value === t.value ? 'on' : ''}`} onClick={() => onChange(t.value)}>
          <span className="sw" style={{ background: `linear-gradient(135deg, ${t.c[0]} 0 40%, ${t.c[1]} 40% 75%, ${t.c[2]} 75%)` }} />
          {t.label}
        </button>
      ))}
    </div>
  );
}

function MediaField({ field, value, onChange, pick }: { field: Field; value: string; onChange: (v: string) => void; pick: PickMedia }) {
  const kind = field.type === 'audio' ? 'audio' : field.type === 'video' ? 'video' : 'image';
  const choose = () => pick({ kind }, (u) => u[0] && onChange(u[0]));
  return (
    <div className="media-field">
      {value ? (
        kind === 'audio' ? (
          <audio src={value} controls className="mf-audio" />
        ) : kind === 'video' ? (
          <video src={value} controls className="mf-thumb" preload="metadata" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="mf-thumb" onClick={choose} />
        )
      ) : (
        <button type="button" className="mf-empty" onClick={choose}>
          <span>{kind === 'audio' ? '🎵' : kind === 'video' ? '🎞️' : '🖼️'}</span>
          {kind === 'audio' ? 'Chọn nhạc' : kind === 'video' ? 'Chọn video' : 'Chọn ảnh'}
        </button>
      )}
      <div className="mf-actions">
        <button type="button" className="b-sm" onClick={choose}>{value ? 'Đổi' : 'Thư viện'}</button>
        {value ? <button type="button" className="b-sm danger" onClick={() => onChange('')}>Xoá</button> : null}
      </div>
      <input className="mf-url" value={value || ''} placeholder="hoặc dán đường link…" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function ListField({ field, value, onChange, pick }: { field: Field; value: Data[]; onChange: (v: Data[]) => void; pick: PickMedia }) {
  const items = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState<number | null>(null);
  const [find, setFind] = useState('');
  const [paste, setPaste] = useState<string | null>(null);
  const subs = field.fields || [];
  const imgKey = subs.find((f) => f.type === 'image')?.key;
  const set = (i: number, item: Data) => onChange(items.map((it, j) => (j === i ? item : it)));
  const move = (i: number, dir: number) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(j);
  };
  return (
    <div className="list-field">
      {items.length > 8 ? <input className="lf-find" type="search" value={find} placeholder={`🔎 Tìm trong ${items.length} mục…`} aria-label="Tìm trong danh sách" onChange={(e) => setFind(e.target.value)} /> : null}
      {items.map((it, i) => {
        const hay = plain(`${(field.itemTitleKey && it[field.itemTitleKey]) || ''} ${(field.itemSubKey && it[field.itemSubKey]) || ''}`);
        if (items.length > 8 && open !== i && !hay.includes(plain(find))) return null;
        const title = (field.itemTitleKey && it[field.itemTitleKey]) || `${field.itemLabel || 'Mục'} ${i + 1}`;
        const thumb = imgKey ? it[imgKey] : '';
        return (
          <div key={i} className={`lf-item ${open === i ? 'open' : ''}`}>
            <div className="lf-head" onClick={() => setOpen(open === i ? null : i)}>
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" />
              ) : (
                <span className="lf-num">{it.icon || i + 1}</span>
              )}
              {field.tick ? (
                <button type="button" className={`lf-tick ${it[field.tick.key] ? 'on' : ''}`} aria-pressed={!!it[field.tick.key]} title={field.tick.label} aria-label={`${field.tick.label}: ${title}`}
                  onClick={(e) => { e.stopPropagation(); set(i, { ...it, [field.tick!.key]: !it[field.tick!.key] }); }}>✓</button>
              ) : null}
              <span className="lf-title">{String(title)}{field.itemSubKey && it[field.itemSubKey] ? <small> · {String(it[field.itemSubKey])}</small> : null}</span>
              <span className="lf-tools" onClick={(e) => e.stopPropagation()}>
                <button type="button" title="Lên" onClick={() => move(i, -1)}>↑</button>
                <button type="button" title="Xuống" onClick={() => move(i, 1)}>↓</button>
                <button type="button" title="Nhân bản" onClick={() => onChange([...items.slice(0, i + 1), JSON.parse(JSON.stringify(it)), ...items.slice(i + 1)])}>⧉</button>
                <button type="button" title="Xoá" className="danger" onClick={() => { if (confirm('Xoá mục này?')) onChange(items.filter((_, j) => j !== i)); }}>✕</button>
              </span>
            </div>
            {open === i ? (
              <div className="lf-body">
                {subs.map((f) => (
                  <FieldInput key={f.key} field={f} value={it[f.key]} onChange={(v) => set(i, { ...it, [f.key]: v })} pick={pick}
                    suggest={f.suggest ? [...new Set(items.map((x) => String(x[f.key] || '').trim()).filter(Boolean))] : undefined} />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
      <div className="lf-add">
        <button type="button" className="b-add" onClick={() => { onChange([...items, { ...(field.newItem || {}) }]); setOpen(items.length); }}>
          + Thêm {field.itemLabel?.toLowerCase() || 'mục'}
        </button>
        {field.bulk === 'songs' && paste === null ? <button type="button" className="b-add alt" onClick={() => setPaste('')}>+ Dán nhiều bài</button> : null}
        {imgKey ? (
          <button
            type="button"
            className="b-add alt"
            onClick={() =>
              pick({ multiple: true, kind: 'image' }, (urls) =>
                onChange([...items, ...urls.map((u) => ({ ...(field.newItem || {}), [imgKey]: u }))]),
              )
            }
          >
            + Thêm nhiều ảnh
          </button>
        ) : null}
      </div>
      {paste !== null ? (
        <div className="lf-paste">
          <p>Dòng đầu của mỗi bài ghi <b>Tên bài | Ca sĩ | Tác giả | Link YouTube</b> (link có thể bỏ), bên dưới là lời. Giữa hai bài để một dòng <b>---</b></p>
          <textarea rows={10} value={paste} aria-label="Dán nhiều bài hát" placeholder={'Tên bài 1 | Ca sĩ | Tác giả\nLời bài hát…\n---\nTên bài 2 | Ca sĩ | Tác giả\nLời bài hát…'} onChange={(e) => setPaste(e.target.value)} />
          <div>
            <button type="button" className="b-sm" disabled={!parseSongs(paste).length} onClick={() => { onChange([...items, ...parseSongs(paste)]); setPaste(null); }}>Thêm {parseSongs(paste).length} bài</button>
            <button type="button" className="b-sm" onClick={() => setPaste(null)}>Huỷ</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function FieldInput({ field, value, onChange, pick, suggest }: { field: Field; value: unknown; onChange: (v: unknown) => void; pick: PickMedia; suggest?: string[] }) {
  const listId = useId();
  const v = value as string;
  let input;
  switch (field.type) {
    case 'textarea':
      input = <textarea value={v || ''} placeholder={field.placeholder} rows={Math.min(12, Math.max(3, String(v || '').split('\n').length + 1))} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'date':
      input = <input type="date" value={v || ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'number':
      input = <input type="number" value={v ?? ''} onChange={(e) => onChange(Number(e.target.value))} />;
      break;
    case 'range': {
      const n = Number(value ?? field.fallback ?? 50);
      input = <input type="range" min={0} max={100} step={1} value={n} onChange={(e) => onChange(Number(e.target.value))} />;
      break;
    }
    case 'toggle':
      input = (
        <label className="switch">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span />
        </label>
      );
      break;
    case 'select':
      input =
        field.key === 'theme' ? (
          <ThemePicker value={v} onChange={onChange} />
        ) : (
          <select value={v || ''} onChange={(e) => onChange(e.target.value)}>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        );
      break;
    case 'image':
    case 'audio':
    case 'video':
      input = <MediaField field={field} value={v} onChange={onChange} pick={pick} />;
      break;
    case 'list':
      input = <ListField field={field} value={value as Data[]} onChange={onChange} pick={pick} />;
      break;
    default:
      input = (
        <>
          <input type="text" value={v || ''} placeholder={field.placeholder} list={suggest ? listId : undefined} onChange={(e) => onChange(e.target.value)} />
          {suggest ? <datalist id={listId}>{suggest.map((x) => <option key={x} value={x} />)}</datalist> : null}
        </>
      );
  }
  return (
    <div className={`field f-${field.type}`}>
      <label className="f-label">{field.label}</label>
      {input}
      {field.check === 'youtube' && v?.trim() ? (
        youtubeOf(v) ? <small className="f-help ok">✓ Đã nhận link YouTube</small> : <small className="f-help bad">Link này không phải link một video YouTube, bạn chép lại giúp nhé.</small>
      ) : field.help ? <small className="f-help">{field.help}</small> : null}
    </div>
  );
}
