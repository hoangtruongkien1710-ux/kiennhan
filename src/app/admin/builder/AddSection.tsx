'use client';
import { useEffect, useState } from 'react';
import { SECTION_DEFS } from '@/sections/registry';
import { Thumb } from './thumbs';

export default function AddSection({ onClose, onAdd }: { onClose: () => void; onAdd: (type: string, variant: string) => void }) {
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  const defs = filter === 'all' ? SECTION_DEFS : SECTION_DEFS.filter((d) => d.type === filter);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal add-modal">
        <div className="modal-head">
          <h3>✨ Thêm khối nội dung</h3>
          <button className="x" onClick={onClose}>×</button>
        </div>
        <div className="add-body">
          <nav className="add-cats">
            <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>🌈 Tất cả</button>
            {SECTION_DEFS.map((d) => (
              <button key={d.type} className={filter === d.type ? 'on' : ''} onClick={() => setFilter(d.type)}>
                <span>{d.icon}</span> {d.label}
              </button>
            ))}
          </nav>
          <div className="add-list">
            {defs.map((d) => (
              <div key={d.type} className="add-group">
                <h4>{d.icon} {d.label} <small>{d.description}</small></h4>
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
