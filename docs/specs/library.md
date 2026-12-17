# Đặc tả: Thư viện câu lạc bộ đọc sách

Người duyệt: Lê Trung Đông · Trạng thái: đã duyệt

## User story

Là thủ thư câu lạc bộ đọc sách, mình muốn quản lý mượn trả sách, theo dõi phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả (kể cả gõ không dấu, chữ thường), để trả lời nhanh bạn đọc mà không cần dò sổ tay.

## Tiêu chí chấp nhận

### Lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`)

1. Xem danh sách sách: `node scripts/try.js books` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` (đủ 8 đầu sách theo thứ tự `books.json`) → mã thoát 0.
2. Mượn sách hợp lệ: `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách chữ thường và cập nhật số bản còn: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách thiếu tham số: `node scripts/try.js borrow S03` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Mượn sách không tồn tại: `node scripts/try.js borrow S99 BD05` → `Không có sách S99` → mã thoát 1.
6. Mượn sách với bạn đọc không tồn tại: `node scripts/try.js borrow S03 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
7. Mượn sách khi bạn đọc đang có phiếu quá hạn: `node scripts/try.js borrow S03 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Mượn sách khi bạn đọc đang giữ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Mượn sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Trả sách đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
11. Trả sách quá hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. Trả phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
13. Trả phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
14. Xem phiếu quá hạn: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
15. Xem phiếu quá hạn khi đã trả hết: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.

### Lệnh mở (`search <từ khóa>`)

16. Tìm theo tên sách (không dấu, chữ thường): `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
17. Tìm theo tên tác giả (không dấu, chữ thường): `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
18. Tìm nhiều từ ghép và không có kết quả: `node scripts/try.js search blockchain` → `Không tìm thấy sách phù hợp với "blockchain"` → mã thoát 0.
19. Tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa đầu sách và bạn đọc (thủ thư tự cập nhật tệp JSON).
- Không làm phân trang, sắp xếp nâng cao hoặc giao diện web cho danh sách sách.
- Không gửi thông báo nhắc hạn qua email hay tin nhắn.
