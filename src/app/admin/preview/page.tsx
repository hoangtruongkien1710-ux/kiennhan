'use client';
import { useEffect, useRef, useState } from 'react';
import type { PageState } from '@/lib/types';
import SiteShell from '@/components/SiteShell';
import { RenderSection } from '@/sections/SectionRenderer';
import { DEF_MAP } from '@/sections/registry';

export default function Preview() {
  const [state, setState] = useState<PageState | null>(null);
  const [pages, setPages] = useState<{ slug: string; title: string }[]>([]);
  const [slug, setSlug] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const lastSel = useRef<string | null>(null);

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.kb !== 'state') return;
      setState(e.data.state);
      setSelected(e.data.selected);
      setPages(e.data.pages || []);
      setSlug(e.data.slug || '');
    };
    window.addEventListener('message', on);
    window.parent.postMessage({ kb: 'ready' }, window.location.origin);
    return () => window.removeEventListener('message', on);
  }, []);

  useEffect(() => {
    if (selected && selected !== lastSel.current) {
      document.querySelector(`[data-pb="${selected}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    lastSel.current = selected;
  }, [selected]);

  if (!state) return <div className="adm pv-loading">Đang tải bản xem trước…</div>;
  const send = (msg: object) => window.parent.postMessage(msg, window.location.origin);
  const settings = { ...state.settings, clickHearts: false, musicAutoplay: false };

  return (
    <SiteShell settings={settings} pages={pages} current={slug} preview>
      {state.sections.map((s, i) => (
        <div
          key={s.id}
          data-pb={s.id}
          className={`sw pb-sec ${selected === s.id ? 'pb-on' : ''} ${s.visible ? '' : 'pb-hidden'}`}
          onClick={() => send({ kb: 'select', id: s.id })}
        >
          <div className="pb-bar" onClick={(e) => e.stopPropagation()}>
            <span className="pb-name">{DEF_MAP[s.type]?.icon} {DEF_MAP[s.type]?.label}{s.visible ? '' : ' · đang ẩn'}</span>
            <button title="Chỉnh sửa" onClick={() => send({ kb: 'select', id: s.id })}>✎</button>
            <button title="Lên" disabled={i === 0} onClick={() => send({ kb: 'action', action: 'up', id: s.id })}>↑</button>
            <button title="Xuống" disabled={i === state.sections.length - 1} onClick={() => send({ kb: 'action', action: 'down', id: s.id })}>↓</button>
            <button title="Nhân bản" onClick={() => send({ kb: 'action', action: 'dup', id: s.id })}>⧉</button>
            <button title="Xoá" onClick={() => send({ kb: 'action', action: 'del', id: s.id })}>🗑</button>
          </div>
          <RenderSection section={s} settings={settings} />
          <button className="pb-add" title="Thêm khối ở đây" onClick={(e) => { e.stopPropagation(); send({ kb: 'action', action: 'add', id: s.id }); }}>＋</button>
        </div>
      ))}
      {!state.sections.length ? (
        <div className="pb-empty" onClick={() => send({ kb: 'action', action: 'add', id: '' })}>＋ Trang đang trống — bấm để thêm khối đầu tiên</div>
      ) : null}
    </SiteShell>
  );
}
