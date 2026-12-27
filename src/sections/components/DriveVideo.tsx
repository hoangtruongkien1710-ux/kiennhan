'use client';
import { useEffect, useState } from 'react';

/**
 * Video lưu trên Google Drive.
 * - Ảnh bìa: ảnh tự chọn > ảnh FFmpeg cắt > ảnh Drive tự tạo.
 * - Phát: bản xem đã nén (qua VPS, tua được). Đang xử lý thì báo rõ; lỗi mới dùng trình phát Drive.
 */
type St = 'idle' | 'checking' | 'play' | 'wait' | 'drive';

export default function DriveVideo({ id, title, poster, autoplay }: { id: string; title?: string; poster?: string; autoplay?: boolean }) {
  const [st, setSt] = useState<St>(autoplay ? 'checking' : 'idle');
  const [pct, setPct] = useState(0);
  const [img, setImg] = useState(0); // 0: ảnh bìa, 1: ảnh Drive, 2: không ảnh
  const imgs = [poster || `/media/vt/${id}`, `https://drive.google.com/thumbnail?id=${id}&sz=w800`];

  const check = async () => {
    setSt('checking');
    try {
      const j = await (await fetch(`/media/vs/${id}`, { cache: 'no-store' })).json();
      setPct(Number(j.p) || 0);
      setSt(j.s === 'ready' ? 'play' : j.s === 'processing' || j.s === 'queued' ? 'wait' : 'drive');
    } catch {
      setSt('drive');
    }
  };
  useEffect(() => { if (autoplay) check(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  // Đang chờ: tự kiểm tra lại mỗi 15 giây, xong là phát luôn
  useEffect(() => {
    if (st !== 'wait') return;
    const t = setInterval(async () => {
      try { const j = await (await fetch(`/media/vs/${id}`, { cache: 'no-store' })).json(); setPct(Number(j.p) || 0); if (j.s === 'ready') setSt('play'); else if (j.s === 'error') setSt('drive'); } catch { /* thử lại lần sau */ }
    }, 6000);
    return () => clearInterval(t);
  }, [st, id]);

  const cover = img < 2 ? <img key={img} src={imgs[img]} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImg((x) => x + 1)} /> : null;

  if (st === 'play') {
    return <video src={`/media/v/${id}`} poster={img === 0 ? imgs[0] : undefined} controls playsInline autoPlay preload="metadata" onError={() => setSt('drive')} />;
  }
  if (st === 'drive') {
    return (
      <>
        <iframe src={`https://drive.google.com/file/d/${id}/preview`} title={title || 'Video'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        <a className="vd-drive-open" href={`https://drive.google.com/file/d/${id}/view`} target="_blank" rel="noopener noreferrer">Mở trên Drive ↗</a>
      </>
    );
  }
  if (st === 'wait') {
    return (
      <div className="vd-facade vd-wait" role="status">
        {cover}
        <div className="vd-wait-box">
          <span className="vd-spin" aria-hidden />
          <b>Video đang được chuẩn bị{pct > 0 ? ` · ${pct}%` : ''}</b>
          <span className="vd-bar"><i style={{ width: `${pct}%` }} /></span>
          <small>Thường mất vài phút. Bạn có thể quay lại sau, trang này sẽ tự phát khi xong.</small>
        </div>
      </div>
    );
  }
  return (
    <button type="button" className="vd-facade" onClick={check} disabled={st === 'checking'} aria-label={`Phát video${title ? `: ${title}` : ''}`}>
      {cover}
      <span className="vd-play" aria-hidden>{st === 'checking' ? '…' : '▶'}</span>
    </button>
  );
}
