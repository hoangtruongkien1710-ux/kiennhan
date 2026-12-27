// Kết nối Google Drive thông qua Apps Script (web app) do chủ web tự triển khai.
// Biến môi trường: DRIVE_SCRIPT_URL (link /exec) và DRIVE_SCRIPT_TOKEN (mã bí mật trùng trong script).
export const driveEnabled = () => !!(process.env.DRIVE_SCRIPT_URL && process.env.DRIVE_SCRIPT_TOKEN);

export async function callScript<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T & { ok: boolean; error?: string }> {
  const res = await fetch(process.env.DRIVE_SCRIPT_URL as string, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, token: process.env.DRIVE_SCRIPT_TOKEN }),
    redirect: 'follow',
    signal: AbortSignal.timeout(60000),
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: false, error: `Apps Script trả về không hợp lệ (${res.status}). Kiểm tra lại quyền "Ai cũng truy cập" khi triển khai.` } as never;
  }
}

// Chỉ cho phép gửi dữ liệu tới địa chỉ tải lên của Google (tránh bị lợi dụng gọi địa chỉ khác)
export const isUploadSession = (u: string) => (process.env.DRIVE_UPLOAD_PREFIX ? u.startsWith(process.env.DRIVE_UPLOAD_PREFIX) : u.startsWith('https://www.googleapis.com/upload/drive/'));

// Lấy access token Drive từ Apps Script (hiệu lực ~1 giờ) để VPS đọc file qua Drive API
let tok: { v: string; exp: number } | null = null;
export async function driveToken(): Promise<string> {
  if (tok && tok.exp > Date.now()) return tok.v;
  const r = await callScript<{ token?: string }>({ action: 'token' });
  if (!r.ok || !r.token) throw new Error(r.error || 'Không lấy được token Drive');
  tok = { v: r.token, exp: Date.now() + 40 * 60 * 1000 };
  return r.token;
}
