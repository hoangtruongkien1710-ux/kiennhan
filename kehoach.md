# Kế hoạch – Website Kỷ Niệm Tình Yêu

## Mục tiêu
Một trang kỷ niệm tình yêu đẹp, nhiều hiệu ứng, nội dung chỉnh hoàn toàn qua trang admin kiểu page-builder (giống "building blocks" của Odoo): chọn mẫu section, đổi bố cục, sửa chữ, thay ảnh, sắp xếp, ẩn/hiện, lưu vào PostgreSQL. Không cần sửa code.

## Tham khảo bố cục (đối chiếu online)
Các template wedding/love-story (Framer "Vintage Romance", Colorlib "TwoHearts", Nicepage romantic, Astro wedding theme) đều có chung bộ khung:
hero giới thiệu cặp đôi → câu chuyện tình yêu → timeline các cột mốc (năm + mô tả + ảnh) → bộ đếm/đếm ngược → gallery (masonry + lightbox) → lời nhắn/thư → footer.
Phong cách: hồng phấn/dusty rose + trung tính ấm, font serif thanh lịch + chữ viết tay, nhiều khoảng trắng.

## Kiến trúc
- Next.js 15 App Router + TypeScript, CSS thuần (không phụ thuộc UI lib → nhẹ, ít lỗi).
- PostgreSQL qua `pg`; schema tự tạo khi khởi động; ảnh lưu `bytea` trong DB (backup chỉ cần pg_dump, không cần volume ảnh). Ảnh được thu nhỏ ở trình duyệt trước khi upload.
- Docker: Dockerfile multi-stage (output standalone) + docker-compose (app + postgres:16).

## Dữ liệu
- `settings` (1 dòng JSON): tiêu đề, tên cặp đôi, ngày bắt đầu, theme màu, hiệu ứng nền, nhạc nền.
- `sections`: id, position, type, variant, visible, data JSON.
- `media`: id, tên, mime, size, bytes.

## Thư viện section (mỗi loại nhiều bố cục)
| Loại | Bố cục |
|---|---|
| Hero (mở đầu) | Ảnh toàn màn hình · Chia đôi · Polaroid |
| Cặp đôi | Hai bên + tim · Thẻ |
| Bộ đếm ngày yêu | Thẻ số · Tối giản · Đếm ngược kỷ niệm |
| Câu chuyện | Ảnh trái · Ảnh phải · Căn giữa |
| Chặng đường (timeline) | Zigzag · Ngang cuộn · Danh sách thẻ |
| Thư viện ảnh | Masonry · Polaroid · Băng chuyền |
| Trích dẫn | Thanh lịch · Viết tay |
| Thư tình | Phong bì mở ra · Giấy thư |
| Kết | Lời kết |

## Hiệu ứng
Cánh hoa/trái tim rơi (canvas), reveal khi cuộn, Ken Burns ảnh hero, chữ ánh kim, timeline vẽ dần theo cuộn, tim đập, polaroid nghiêng, lightbox, phong bì mở, nút nhạc đĩa xoay, thanh tiến trình cuộn, bung tim khi click. Tôn trọng `prefers-reduced-motion`.

## Admin page-builder
3 cột: (trái) danh sách section kéo-thả, ẩn/hiện, nhân bản, xoá, cài đặt chung · (giữa) xem trước trực tiếp trong iframe, chuyển desktop/mobile, click section để chọn · (phải) bảng chỉnh: chọn bố cục bằng hình minh hoạ, form trường tự sinh từ schema (text, đoạn văn, ảnh, ngày, danh sách...). Modal "Thêm section" dạng lưới hình mẫu. Thư viện ảnh: upload kéo-thả hoặc dán URL. Nút Lưu (Ctrl+S), cảnh báo khi chưa lưu.

## Các bước
1. Tài liệu + khung dự án
2. DB/auth/API
3. Section components + CSS + hiệu ứng
4. Admin builder
5. Docker + build kiểm tra + chạy thử
