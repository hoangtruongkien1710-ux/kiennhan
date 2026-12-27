'use client';
import { useEffect, useRef, useState } from 'react';
import { SECTION_DEFS, SECTION_GROUPS } from '@/sections/registry';
import { plain } from '@/lib/text';
import { Thumb } from './thumbs';

const name = (label: string) => label.replace(/^(Game|Chơi từ xa): /, '');

export default function AddSection({ onClose, onAdd }: { onClose: () => void; onAdd: (type: string, variant: string) => void }) {
  const [group, setGroup] = useState(SECTION_GROUPS[0].id); // nhóm đang xem ở bên phải
  const [open, setOpen] = useState(true); // danh sách con của nhóm đó đang mở hay thu lại
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  useEffect(() => { listRef.current?.scrollTo({ top: 0 }); }, [group, type, q]);

  const words = plain(q).split(/\s+/).filter(Boolean);
  // Trùng cả từ trong tên khối đứng đầu, rồi tới tên có chứa, cuối cùng là khớp ở phần mô tả
  const rank = (label: string) => {
    const l = plain(label);
    return words.every((w) => l.split(/[^a-z0-9]+/).includes(w)) ? 0 : words.every((w) => l.includes(w)) ? 1 : 2;
  };
  const cur = SECTION_GROUPS.find((g) => g.id === group) || SECTION_GROUPS[0];
  const defs = words.length
    ? SECTION_DEFS.filter((d) => { const t = plain(`${d.label} ${d.description} ${d.variants.map((v) => v.label).join(' ')}`); return words.every((w) => t.includes(w)); }).sort((a, b) => rank(a.label) - rank(b.label))
    : type ? cur.defs.filter((d) => d.type === type) : cur.defs;

  const pickGroup = (id: string) => {
    setQ('');
    setType('');
    setOpen(id === group && !q ? !open : true);
    setGroup(id);
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal add-modal">
        <div className="modal-head">
          <h3>✨ Thêm khối nội dung</h3>
          <button className="x" onClick={onClose} aria-label="Đóng">×</button>
        </div>
        <div className="add-body">
          <nav className="add-cats">
            <input className="add-find" type="search" value={q} placeholder="🔎 Tìm khối…" aria-label="Tìm khối" onChange={(e) => setQ(e.target.value)} />
            {SECTION_GROUPS.map((g) => {
              const on = !words.length && g.id === group;
              return (
                <div key={g.id} className="add-cat">
                  <button className={`add-gh ${on ? 'on' : ''}`} aria-expanded={on && open} onClick={() => pickGroup(g.id)}>
                    <span>{g.icon}</span><b>{g.label}</b><small>{g.defs.length}</small><i aria-hidden>▾</i>
                  </button>
                  {on && open ? (
                    <div className="add-sub">
                      {g.defs.map((d) => (
                        <button key={d.type} className={type === d.type ? 'on' : ''} onClick={() => setType(type === d.type ? '' : d.type)}>
                          <span>{d.icon}</span> {name(d.label)}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
          <div className="add-list" ref={listRef}>
            {!defs.length ? <p className="muted">Không tìm thấy khối nào. Bạn thử từ khác nhé.</p> : null}
            {defs.map((d) => (
              <div key={d.type} className="add-group">
                <h4>{d.icon} {name(d.label)} <small>{d.description}</small></h4>
                <div className="add-grid">
                  {d.variants.map((v) => (
                    <button key={v.id} className="add-card" onClick={() => onAdd(d.type, v.id)}>
                      <Thumb type={d.type} variant={v.id} />
                      <span>{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
