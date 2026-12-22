# Tiến độ

- [x] 2026-12-19: Lập kehoach.md, claude.md, tiendo.md; khởi tạo package.json (Next 15.5, pg)
- [x] DB (pg, tự tạo bảng + seed), đăng nhập admin (cookie HMAC), API page/media
- [x] 11 loại section / 25 bố cục + hiệu ứng (cánh hoa/tim rơi, reveal, lightbox, phong bì, nhạc nền...)
- [x] Admin page-builder: kéo thả, xem trước trực tiếp (iframe), đổi bố cục bằng hình mẫu, thư viện ảnh (upload lưu DB), undo/redo, Ctrl+S
- [x] `tsc --noEmit` sạch, `npm run build` thành công
- [ ] **Chưa chạy thử thực tế**: `docker compose up -d --build` lỗi do Docker Desktop engine treo (ping 500 / EOF). Cần khởi động lại Docker Desktop rồi chạy lại lệnh. Chưa kiểm tra bằng mắt giao diện trên trình duyệt, chưa test upload/lưu với Postgres thật.

## Việc tiếp theo (gợi ý)
1. Restart Docker Desktop → `copy .env.example .env` (đổi mật khẩu) → `docker compose up -d --build`
2. Mở http://localhost:3000 và http://localhost:3000/admin (mật khẩu mặc định `admin123` nếu chưa đặt ADMIN_PASSWORD)
3. Rà lỗi giao diện thực tế, chỉnh CSS nếu cần

## 2026-12-19 – thêm nhiều bố cục section
- Timeline: +3 (Năm lớn bên trái, Từng bước đánh số, Thẻ xếp chồng khi cuộn) → tổng 6.
- Thư viện ảnh: +3 (Lưới vuông, Mosaic, Ảnh lớn + dải nhỏ) → tổng 6.
- Video: 3 bố cục (khung, rạp phim nền tối, video + lời kể), hỗ trợ YouTube, link mp4 và file tải lên (tối đa 20MB/file).
- Section mới "Slide ảnh": mờ dần toàn chiều rộng, thẻ giữa nổi bật; tự chạy, mũi tên, chấm, vuốt tay, phím ←/→.
- Tổng: 12 loại section, 36 bố cục. Build qua; chưa xem được bằng mắt vì Docker Desktop chưa chạy.

## 2026-12-19 – thêm 10 loại section
Số liệu đếm lên (2), Lý do yêu (2), Tin nhắn/lời nhắn (2), Nơi mình đã đi (2), Bài hát (2), Thẻ lật bí mật (1), Banner ảnh lớn (2), Đoạn văn (2), Hỏi đáp (2), Đường phân cách (4).
Tổng: 22 loại section, 59 bố cục. Build qua; vẫn chưa xem bằng mắt (Docker chưa chạy).

## 2026-12-19 – bổ sung sau khi tham khảo online (Framer Love Moments/Cinematic Romance, Wix, WedSites, Zola...)
- Timeline "Polaroid treo trên dây" (tổng 7), Gallery "Sổ lưu niệm" đen trắng → màu khi rê/chạm (tổng 7).
- Section mới "Nút gửi nụ hôn" (tim bay khắp màn hình). Tổng 23 loại.
- Parallax nhẹ cho ảnh nền hero/trích dẫn/banner; tuỳ chọn "Hạt nhiễu phim cũ" trong Cài đặt chung.

## 2026-12-19 – chạy thử Docker thành công
- Cổng 3000 đang bị dự án khác (`tbyt-sannhi`) dùng → đổi website này sang **http://localhost:3100** (docker-compose.yml: `3100:3000`).
- Đã kiểm tra: trang chủ 200, không tràn ngang, không ảnh hỏng, console không lỗi; admin đăng nhập, tải trang, mở thư viện hình mẫu OK.
- `.env` được copy từ `.env.example`, mật khẩu admin đang là giá trị mẫu → **cần đổi `ADMIN_PASSWORD` trong `.env`** rồi `docker compose up -d`.
- Chưa test: upload ảnh/video, kéo thả, lưu, và các section mới trên màn hình thật.

## 2026-12-22 – trang con + nút slide
- Admin quản lý nhiều trang: chọn trang ở thanh trên, tab "📄 Trang" (thêm/đổi tên/ẩn khỏi menu/xoá). Mỗi trang có builder riêng; "Cài đặt" (màu, nhạc, tên) dùng chung cho cả site.
- Trang công khai tại `/<đường-dẫn>`, menu dính trên đầu khi có ≥2 trang trong menu. Tên hệ thống (admin, api, media) bị chặn.
- DB: bảng `pages`, cột `sections.page_slug` (tự migrate, dữ liệu cũ thuộc trang chủ).
- Nút ‹ › nằm DƯỚI mọi slide: Slide ảnh (2 kiểu), Băng chuyền (nay là dải vuốt được, tự chạy), Ảnh lớn + dải nhỏ. Timeline ngang đã có sẵn nút dưới.
- Đã test API tạo/lưu/xoá trang, trùng tên (409), tên hệ thống (400), 404. Chưa test bằng chuột trong giao diện admin.

## 2026-12-22 – video ngang/dọc
- Section "Video" (1 video): thêm lựa chọn **Chiều video** (ngang 16:9 / dọc 9:16 / vuông) + kiểu mới "Khung điện thoại (video dọc)". Link YouTube Shorts tự nhận là video dọc.
- Section mới "Thư viện video" (nhiều video, mỗi video chọn chiều riêng): Lưới thẻ (trộn ngang + dọc), Dải Reels dọc có nút ‹ › dưới, Video lớn + danh sách.
- `/media/[id]` hỗ trợ HTTP Range (tua được, chạy trên iPhone/Safari). Giới hạn upload: ảnh/nhạc 20MB, video 80MB (video dài nên dùng link YouTube).
- Tổng: 24 loại section. Đã test Range, kích thước khung ngang/dọc, không tràn ngang; chưa test phát video thật (chỉ file giả).

## 2026-12-22 – Thơ + mini game
- Section **Thơ** (4 kiểu): trang giấy thơ, chữ hiện dần như đang gõ, thơ trên ảnh nền, thơ chữ cái đầu nổi bật. Nhập mỗi dòng một câu, cách dòng trống để sang khổ.
- 5 **game** (section riêng, tên bắt đầu bằng "Game:"): Lật thẻ ghép đôi, Câu đố về hai bạn (trắc nghiệm, tự đặt câu/đáp án), Hái trái tim, Thẻ cào bất ngờ, Nút "Không" chạy trốn. Thắng thì có tim bay.
- Footer "Lời kết": thêm ô "Dòng tên" + ẩn dòng tên (trước đó chỉ lấy từ tab Cài đặt).
- Tổng: 30 loại section. Đã test tự động trên bản local: chơi thắng được memory/quiz/catch, thẻ cào "Xem luôn", nút Không né + Có hiển thị lời. Chưa thử cào bằng chuột/ngón tay thật.
- **Chưa đưa lên VPS** (bản VPS vẫn là bản cũ, cần build + gửi ảnh lại).

## 2026-12-23 – game Ghép hình
- Section "Game: Ghép hình" (31 loại section): kiểu **Trượt ô** (có ô trống, luôn giải được) và **Đổi chỗ hai mảnh** (chạm 2 mảnh). Chọn ảnh bất kỳ, 3x3 / 4x4 / 5x5, có nút xem ảnh gốc và xáo lại, thắng thì tim bay.
- Đã test tự động trên local: giải được cả hai kiểu (trượt ô 10 bước, đổi chỗ 6 lần), không tràn ngang. Chưa đưa lên VPS.
