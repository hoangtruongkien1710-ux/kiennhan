// Worker tạo "bản xem" cho video trên Drive: tải bản gốc -> FFmpeg nén (<=720p) + cắt ảnh bìa -> tải bản xem lên Drive.
// Chạy tuần tự từng video, ưu tiên thấp (nice) để không làm chậm các web khác trên VPS.
import pg from 'pg';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const { DATABASE_URL, DRIVE_SCRIPT_URL, DRIVE_SCRIPT_TOKEN } = process.env;
const WORK = process.env.WORK_DIR || '/work';
const MAX_BYTES = Number(process.env.MAX_SOURCE_MB || 3000) * 1048576;
const MAX_H = Number(process.env.PREVIEW_MAX_SIDE || 720);
const POLL_MS = 30000;
const log = (...a) => console.log(new Date().toISOString(), ...a);

if (!DATABASE_URL) { console.error('Thiếu DATABASE_URL'); process.exit(1); }
const db = new pg.Pool({ connectionString: DATABASE_URL, max: 2 });

let lastP = 0;
async function progress(id, step, pct, force) {
  const now = Date.now();
  if (!force && now - lastP < 2500) return;
  lastP = now;
  await db.query('UPDATE media SET preview_step=$2, preview_progress=$3 WHERE id=$1', [id, step, Math.max(0, Math.min(100, Math.round(pct)))]).catch(() => null);
}

async function script(payload) {
  const res = await fetch(DRIVE_SCRIPT_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, token: DRIVE_SCRIPT_TOKEN }), redirect: 'follow', signal: AbortSignal.timeout(60000),
  });
  const t = await res.text();
  try { return JSON.parse(t); } catch { return { ok: false, error: `Apps Script trả về không hợp lệ (${res.status})` }; }
}

async function token() {
  const r = await script({ action: 'token' });
  if (!r.ok || !r.token) { const e = new Error(r.error || 'Không lấy được token Drive'); e.retry = true; throw e; }
  return r.token;
}

function run(cmd, args, timeoutMs, onOut) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', onOut ? 'pipe' : 'ignore', 'pipe'] });
    let err = '';
    if (onOut) { let buf = ''; p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf(String.fromCharCode(10))) >= 0) { onOut(buf.slice(0, i)); buf = buf.slice(i + 1); } }); }
    p.stderr.on('data', (d) => { err = (err + d).slice(-1500); });
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('Quá thời gian xử lý')); }, timeoutMs);
    p.on('error', (e) => { clearTimeout(t); reject(e); });
    p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve() : reject(new Error(`${cmd} lỗi (${c}): ${err.split('\n').slice(-4).join(' ')}`)); });
  });
}

async function download(fileId, dest, tk, onP) {
  const meta = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=size,name&supportsAllDrives=true`, { headers: { Authorization: `Bearer ${tk}` } });
  if (!meta.ok) throw new Error(`Drive không trả thông tin file (${meta.status})`);
  const m = await meta.json();
  if (Number(m.size) > MAX_BYTES) throw new Error(`Video quá lớn (${Math.round(m.size / 1048576)}MB)`);
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&supportsAllDrives=true`, { headers: { Authorization: `Bearer ${tk}` } });
  if (!res.ok || !res.body) throw new Error(`Không tải được video gốc (${res.status})`);
  let got = 0;
  const src = Readable.fromWeb(res.body);
  src.on('data', (c) => { got += c.length; onP && onP(got / (Number(m.size) || got || 1)); });
  await pipeline(src, fs.createWriteStream(dest));
}

async function upload(file, name, onP) {
  const size = fs.statSync(file).size;
  const ini = await script({ action: 'init', name, mime: 'video/mp4', size });
  if (!ini.ok) throw new Error(ini.error || 'Không tạo được phiên tải lên');
  const CH = 8 * 1048576; // bội số của 256KB
  const fd = fs.openSync(file, 'r');
  let id = '';
  try {
    for (let start = 0; start < size; start += CH) {
      const len = Math.min(CH, size - start);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, start);
      let ok = false;
      for (let a = 0; a < 4 && !ok; a++) {
        const r = await fetch(ini.session, { method: 'PUT', headers: { 'Content-Range': `bytes ${start}-${start + len - 1}/${size}`, 'Content-Length': String(len) }, body: buf }).catch(() => null);
        if (r && (r.status === 308 || r.status === 200 || r.status === 201)) {
          ok = true;
          onP && onP(Math.min(1, (start + len) / size));
          if (r.status !== 308) id = (await r.json()).id;
        } else await new Promise((s) => setTimeout(s, 2000 * (a + 1)));
      }
      if (!ok) throw new Error('Tải bản xem lên Drive thất bại');
    }
  } finally { fs.closeSync(fd); }
  if (!id) throw new Error('Drive không trả id bản xem');
  const f = await script({ action: 'finish', id, name, mime: 'video/mp4', size });
  if (!f.ok) throw new Error(f.error || 'Không hoàn tất bản xem');
  return id;
}

async function processOne(row) {
  const dir = `${WORK}/${row.id}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = `${dir}/in`, out = `${dir}/preview.mp4`, jpg = `${dir}/thumb.jpg`;
  try {
    const tk = await token();
    log(`#${row.id} tải bản gốc`);
    await progress(row.id, 'download', 0, true);
    await download(row.drive_id, src, tk, (f) => progress(row.id, 'download', f * 10));
    log(`#${row.id} cắt ảnh bìa`);
    const base = ['-hide_banner', '-loglevel', 'error', '-y', '-threads', '1'];
    const cap = (n) => `scale='if(gt(iw,ih),-2,min(${n},iw))':'if(gt(iw,ih),min(${n},ih),-2)'`;
    const scaleCap = cap(MAX_H);
    try { await run('nice', ['-n', '19', 'ffmpeg', ...base, '-ss', '1', '-i', src, '-frames:v', '1', '-vf', cap(640), '-q:v', '4', jpg], 120000); } catch { /* video ngắn hơn 1s */ }
    if (!fs.existsSync(jpg)) await run('nice', ['-n', '19', 'ffmpeg', ...base, '-i', src, '-frames:v', '1', '-vf', scaleCap, '-q:v', '4', jpg], 120000);
    log(`#${row.id} nén bản xem (≤${MAX_H}p)`);
    let dur = 0;
    await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], 60000, (l) => { const v = parseFloat(l); if (v > 0) dur = v; }).catch(() => null);
    await progress(row.id, 'encode', 10, true);
    await run('nice', ['-n', '19', 'ffmpeg', ...base, '-i', src, '-vf', scaleCap + ',format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-maxrate', '2500k', '-bufsize', '5000k',
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', '-progress', 'pipe:1', '-nostats', out], 3 * 3600 * 1000, (l) => {
      const m = /^out_time_(?:us|ms)=(\d+)/.exec(l);
      if (m && dur > 0) progress(row.id, 'encode', 10 + Math.min(1, Number(m[1]) / 1e6 / dur) * 75);
    });
    fs.rmSync(src, { force: true });
    log(`#${row.id} tải bản xem lên Drive (${Math.round(fs.statSync(out).size / 1048576)}MB)`);
    await progress(row.id, 'upload', 85, true);
    const pid = await upload(out, `preview-${row.id}.mp4`, (f) => progress(row.id, 'upload', 85 + f * 15, true));
    const thumb = fs.existsSync(jpg) ? fs.readFileSync(jpg) : null;
    await db.query("UPDATE media SET preview_status='ready', preview_progress=100, preview_step='done', preview_drive_id=$2, preview_error=NULL, preview_at=now(), thumb=$3 WHERE id=$1", [row.id, pid, thumb]);
    log(`#${row.id} xong`);
  } catch (e) {
    if (e.retry) { // lỗi tạm (chưa cấu hình/Apps Script chưa có lệnh token): trả video về hàng chờ, thử lại sau
      await db.query("UPDATE media SET preview_status=NULL, preview_progress=NULL, preview_step=NULL WHERE id=$1", [row.id]);
      log(`#${row.id} chưa xử lý được: ${e.message}. Thử lại sau 5 phút`);
      await new Promise((s) => setTimeout(s, 5 * 60000));
      return;
    }
    log(`#${row.id} LỖI: ${e.message}`);
    await db.query("UPDATE media SET preview_status='error', preview_error=$2, preview_at=now() WHERE id=$1", [row.id, String(e.message).slice(0, 400)]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function loop() {
  await db.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_progress INT; ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_step TEXT').catch(() => null);
  log('Worker bản xem khởi động');
  for (;;) {
    try {
      if (!DRIVE_SCRIPT_URL || !DRIVE_SCRIPT_TOKEN) { log('Chưa cấu hình Drive, chờ...'); await new Promise((s) => setTimeout(s, 5 * 60000)); continue; }
      // video xử lý dở quá 3 giờ -> thử lại
      await db.query("UPDATE media SET preview_status=NULL WHERE preview_status='processing' AND preview_at < now() - interval '3 hours'").catch(() => null);
      const r = await db.query("UPDATE media SET preview_status='processing', preview_at=now() WHERE id = (SELECT id FROM media WHERE drive_id IS NOT NULL AND mime LIKE 'video/%' AND preview_status IS NULL ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id, drive_id");
      if (r.rowCount) await processOne(r.rows[0]);
      else await new Promise((s) => setTimeout(s, POLL_MS));
    } catch (e) {
      log('Lỗi vòng lặp:', e.message);
      await new Promise((s) => setTimeout(s, POLL_MS));
    }
  }
}
loop();
