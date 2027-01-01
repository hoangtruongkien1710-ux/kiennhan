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
- Đã test tự động trên local: giải được cả hai kiểu (trượt ô 10 bước, đổi chỗ 6 lần), không tràn ngang. Đã lên VPS 27/12.

## 2026-12-26 – sao chép khối giữa các trang
- Danh sách khối: nút 📋 (sao chép) + nút "Dán khối" / "Dán mã…" dưới "Thêm khối mới". Cuối ô chỉnh sửa: chọn trang đích để sao chép thẳng (API `/api/admin/page/copy`, thêm vào cuối trang, trước Lời kết). Mã khối cũng chép vào clipboard để dán sang website khác (VPS).
- Đã test local: sao chép + dán giữa 2 trang, sao chép thẳng sang trang khác (nội dung giống, id mới). Chưa đưa lên VPS/GitHub.

## 2026-12-26 – bản xem video bằng FFmpeg
- Container `worker` (Dockerfile.worker, FFmpeg, ưu tiên thấp, giới hạn 350MB RAM / 0.6 CPU) lấy video Drive chưa có bản xem, tải về, nén ≤720p (H.264, faststart), cắt ảnh bìa, tải bản xem lên Drive, ghi vào DB (`media.preview_*`, `media.thumb`).
- `/media/v/<driveId>` phát bản xem qua VPS theo Range (tua được); `/media/vt/<driveId>` ảnh bìa. Chưa có bản xem thì tự dùng trình phát Drive.
- Cần Apps Script có lệnh `token` (trả `ScriptApp.getOAuthToken()`); worker tự thử lại mỗi 5 phút đến khi có.
- Đã test FFmpeg ngang/dọc trên local; chưa chạy trọn vòng với video Drive thật.

## 2026-12-27 – ảnh, khoảng cách, video, phóng to ảnh
- Cài đặt "Cách hiển thị ảnh trong khung" (hiện đủ / cắt giữ trên / cắt giữ giữa), mặc định hiện đủ.
- Laptop màn hình thấp (cao < 820px): ảnh/video co theo chiều cao để thấy nút. Khoảng cách giữa các section gọn hơn.
- Video: bỏ qua ảnh bìa mẫu khi đã có video thật; hiện trạng thái và % xử lý (`/media/vs/<driveId>`, `media.preview_progress`).
- Bấm ảnh để phóng to toàn trang (`src/components/ImageZoom.tsx`), có ‹ ›, phím mũi tên, Esc. Đã lên VPS 27/12.
- Điện thoại: thẻ timeline ngang thu nhỏ chữ/ảnh để nút ‹ › nằm trong cùng màn hình. Laptop thấp: bỏ giới hạn 4 dòng chữ (trước đó cắt mất đoạn dài), thay bằng chữ 15px. Đã lên VPS 27/12.
- Section mới "Câu nói ngắn" (`Sayings.tsx`): hiện lần lượt từng câu / dải chữ chạy ngang / thẻ nhỏ, có 6 câu mẫu. Tổng 32 loại section. Đã lên VPS 27/12.
- Sửa cửa sổ thư viện ảnh trong admin: nhiều ảnh thì các hàng bị ép, ảnh chồng lên nhau (`.media-grid` thêm `grid-auto-rows: max-content`). Đã lên VPS 27/12.
- Điện thoại: vuốt dọc trên ảnh ở dải cuộn ngang (chặng đường ngang, thư viện ảnh/video dạng dải) giờ cuộn được cả trang; trước đó dải bị dư 26px chiều dọc nên giữ mất cú vuốt. Đã lên VPS 27/12.
- Game Hái trái tim: máy tắt hiệu ứng chuyển động thì tim không rơi, kẹt ngoài khung nên không thấy gì. Giờ tim vẫn rơi (bỏ xoay). Đã lên VPS 27/12.
- Hái trái tim: thêm lựa chọn "Tốc độ" (nhanh = mặc định, rất nhanh, chậm như cũ), nhiều tim hơn khoảng 2 lần, tim không bị cắt ở mép.
- 3 game mới (`GamesMore.tsx`): Trái tim ú òa, Nhớ thứ tự, Tìm hình khác. Tổng 35 loại section. Đã thử local, Đã lên VPS và GitHub 27/12.
- Game Vòng quay tình yêu (`Wheel.tsx`): quay ngẫu nhiên nhận thử thách, 2-12 ô, có 8 thử thách mẫu. Tổng 36 loại section. Đã lên VPS và GitHub 27/12.
- Admin, cửa sổ "Thêm khối": gom 36 loại khối thành 6 nhóm thu gọn (`SECTION_GROUPS` trong registry), có ô tìm không cần gõ dấu. Đã lên VPS và GitHub 27/12.
- Khối Karaoke (`Karaoke.tsx`): bài hát kèm lời, tự xếp theo ca sĩ / tác giả / tên bài, tìm không dấu, màn hình lời chữ to có tự cuộn. Admin: dán nhiều bài một lần, gợi ý tên đã nhập, tìm trong danh sách dài. Tổng 37 loại section. Đã lên VPS và GitHub 27/12.
- 3 game chơi từ xa cho hai người (`Duo.tsx`, luật ở `src/lib/rooms.ts`, API công khai `/api/room`, bảng `rooms`): cờ caro trái tim, lật thẻ hai người, vòng quay chung. Tạo phòng, gửi link `?phong=MÃ`, hai máy hỏi máy chủ mỗi giây. Máy chủ giữ ván và kiểm tra lượt; phòng không dùng 3 ngày tự xoá, tối đa 300 phòng. Tổng 40 loại section, thêm nhóm "Chơi từ xa". Đã thử local bằng hai trình duyệt, Đã lên VPS và GitHub 27/12.
- Karaoke có nhạc: mỗi bài có ô "Nhạc (mp3)" (mp3/m4a, tối đa 20MB, lưu trong bảng media), màn hình lời có nút phát, thanh tua, thời gian; đổi bài hoặc đóng là dừng. Nhạc nền của trang tự tạm dừng khi mở bài hát (sự kiện `kb-hold-music`). Thư viện nhạc tải từng file một. Đã lên VPS và GitHub 27/12.
- Karaoke hát theo YouTube: ô "Link YouTube" cho từng bài (kiểm tra link ngay khi dán), video phát trong màn hình lời, điện thoại nằm trên lời, laptop nằm cạnh lời; bài không có lời thì video chiếm cả màn hình; có cả mp3 thì chọn được nguồn nhạc. Dán nhiều bài nhận thêm cột link. Đã lên VPS và GitHub 27/12.
- Hero "Ảnh toàn màn hình": thêm "Cách hiện ảnh" (phủ kín / gần trọn ảnh, hợp ảnh dọc) và hai thanh dịch ảnh ngang, dọc (kiểu field mới `range`). Gần trọn ảnh: laptop ảnh trái chữ phải, điện thoại ảnh trên chữ dưới. Đã lên VPS và GitHub 27/12.
- Karaoke: đánh dấu bài biết hát. Admin có nút ✓ ngay đầu mỗi dòng bài (field list có `tick`), trang hiện dấu tích xanh (không kèm chữ) dưới tên bài và nút "Chỉ xem bài biết hát". Đã lên VPS và GitHub 01/01/2027.
