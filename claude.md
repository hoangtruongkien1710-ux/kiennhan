# claude.md (ngắn gọn – đọc trước khi làm)

Website kỷ niệm tình yêu. Next.js 15 (App Router, TS) + PostgreSQL (`pg`, không ORM) + Docker.
Trả lời người dùng bằng tiếng Việt. Tiến độ ghi ở `tiendo.md`, kế hoạch ở `kehoach.md`.

## Cấu trúc chính
- `src/lib/db.ts` – pool pg, tự tạo bảng + seed (settings, sections, media).
- `src/lib/auth.ts` – đăng nhập admin bằng `ADMIN_PASSWORD`, cookie HMAC.
- `src/sections/registry.ts` – **định nghĩa mọi loại section** (variants, fields, default). Thêm section mới: thêm vào registry + component trong `src/sections/components/` + map trong `SectionRenderer.tsx` + thumb trong `thumbs.tsx`.
- `src/app/page.tsx` – trang công khai (đọc DB, force-dynamic).
- `src/app/admin/` – page-builder: `builder/*` (client), `preview/` (iframe nhận postMessage để xem trước trực tiếp).
- API: `/api/admin/page` (GET/PUT toàn bộ trang), `/api/admin/media` (upload ảnh lưu bytea), `/media/[id]` (phục vụ ảnh).
- CSS: `src/app/site.css` (scope `.site`), `src/app/admin/admin.css` (scope `.adm`).

## Lệnh
- Dev: `docker compose up -d db` rồi `npm run dev` (DATABASE_URL trong `.env.local`).
- Prod: `docker compose up -d --build` → http://localhost:3000, admin: /admin.
