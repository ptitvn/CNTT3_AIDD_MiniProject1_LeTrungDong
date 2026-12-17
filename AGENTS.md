# Quy ước repo Thư viện sách (`library`)

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Chạy thử trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js books`
- Chạy thử tìm kiếm sách: `node scripts/try.js search mang`
- Chạy thử nhiều lệnh nối tiếp: `node scripts/try.js borrow S03 BD05 + books`
- Cú pháp chạy trực tiếp: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và `USAGE`.
- `src/store.js`: `readData(name)`, `writeData(name, data)` đọc/ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: xử lý ngày UTC (`today()`, `addDays()`, `daysBetween()`, `formatDate()`).
- `data/`: dữ liệu thật (`books.json`, `readers.json`, `loans.json`).
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng công khai (18 ca).

## Quy ước code

- Node thuần CommonJS, không cài thêm gói npm.
- Đọc và ghi dữ liệu chỉ qua `readData` và `writeData` trong `src/store.js`.
- Lấy ngày hôm nay chỉ qua `today()` trong `src/dates.js`, không dùng `new Date()` trực tiếp để tính hạn.
- Câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát phải khớp đúng `docs/contract.md`.
- Thành công in qua `lines` (mã thoát 0); lỗi người dùng in qua `errors` (mã thoát 1), không sửa dữ liệu.
- Mã sách, mã bạn đọc, mã phiếu bỏ khoảng trắng hai đầu và không phân biệt hoa thường khi tra cứu.

## Không được làm

- Không sửa tay các tệp trong `data/`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài gói npm (`npm install`).
- Không tự ý `git commit` khi chưa kiểm tra diff và chạy lệnh kiểm.
