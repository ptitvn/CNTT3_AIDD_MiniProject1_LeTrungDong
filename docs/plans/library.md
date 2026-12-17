# Kế hoạch triển khai: Thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Hiển thị danh sách sách với lệnh books

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`, `USAGE` trong `src/app.js`
- Produces: `countAvailable(book, loans)`, `formatBookLine(book, loans)`, `handleBooks()`

Các bước:
1. Thêm hàm `countAvailable(book, loans)` tính số bản còn bằng `book.copies` trừ số phiếu chưa trả (`return_date === null`) của sách đó.
2. Thêm hàm `formatBookLine(book, loans)` trả chuỗi `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>`.
3. Thêm `handleBooks()` đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines }` và nối vào `run(params)` cho lệnh `books`.
4. Dừng để người dùng kiểm tra diff.

- Run: `node scripts/try.js books`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát `0`

### Task 2: Tạo phiếu mượn với lệnh borrow và kiểm tra quy định

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`countAvailable`), `readData` và `writeData` từ `src/store.js`, `today`, `addDays`, `formatDate` từ `src/dates.js`
- Produces: `findByCode(list, code)`, `nextLoanCode(loans)`, `handleBorrow(args)`

Các bước:
1. Thêm `findByCode(list, code)` tra cứu theo `code` bỏ khoảng trắng hai đầu, không phân biệt hoa thường.
2. Thêm `nextLoanCode(loans)` tạo mã phiếu `PM` + số lớn nhất cộng 1, đủ 3 chữ số.
3. Thêm `handleBorrow(args)` kiểm tra đủ 6 lỗi theo đúng thứ tự trong `docs/contract.md`: thiếu tham số, không có sách, không có bạn đọc, bạn đọc có phiếu quá hạn (`due_date < today()`), bạn đọc đang giữ 3 cuốn, sách hết bản; hợp lệ thì ghi `loans` và trả câu tạo phiếu với hạn trả `addDays(today(), 14)`.
4. Nối lệnh `borrow` vào `run(params)`, dừng để người dùng kiểm tra diff.

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát `0`
- Run: `node scripts/try.js borrow s03 bd05 + books`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát `0`
- Run: `node scripts/try.js borrow S03`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát `1`
- Run: `node scripts/try.js borrow S99 BD05`
- Expected: `Không có sách S99`, mã thoát `1`
- Run: `node scripts/try.js borrow S03 BD09`
- Expected: `Không có bạn đọc BD09`, mã thoát `1`
- Run: `node scripts/try.js borrow S03 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát `1`
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát `1`
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản`, mã thoát `1`

### Task 3: Ghi nhận trả sách với lệnh return

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 2 (`findByCode`), `readData` và `writeData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleReturn(args)`

Các bước:
1. Thêm `handleReturn(args)` kiểm tra lỗi theo thứ tự: thiếu mã phiếu, không có phiếu, phiếu đã trả (`return_date !== null`).
2. Nếu hợp lệ, cập nhật `return_date` bằng `today()`, ghi `loans` bằng `writeData`, tính số ngày trễ nếu `today() > due_date` bằng `daysBetween(loan.due_date, today())`.
3. Nối lệnh `return` vào `run(params)`, dừng để người dùng kiểm tra diff.

- Run: `node scripts/try.js return PM004`
- Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát `0`
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát `0`
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999`, mã thoát `1`
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát `1`

### Task 4: Liệt kê phiếu quá hạn với lệnh overdue

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 3 (`handleReturn`), `readData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleOverdue()`

Các bước:
1. Thêm `handleOverdue()` lọc các phiếu có `return_date === null` và `due_date < today()`.
2. Sắp xếp theo `due_date` tăng dần, cùng hạn thì theo `code` tăng dần.
3. Trả `Không có phiếu quá hạn` nếu rỗng; ngược lại định dạng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
4. Nối lệnh `overdue` vào `run(params)`, dừng để người dùng kiểm tra diff.

- Run: `node scripts/try.js overdue`
- Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát `0`
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: `Không có phiếu quá hạn`, mã thoát `0`
- Run: `npm test`
- Expected: `18/18` ca pass, mã thoát `0`

### Task 5: Tìm kiếm sách không dấu với lệnh search và cập nhật USAGE

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`formatBookLine`), `readData` từ `src/store.js`
- Produces: `normalizeKeyword(text)`, `handleSearch(args)`

Các bước:
1. Thêm `normalizeKeyword(text)` chuẩn hóa NFD, bỏ dấu tiếng Việt (kể cả `đ`/`Đ` thành `d`), viết thường, gộp khoảng trắng.
2. Thêm `handleSearch(args)`: thiếu từ khóa trả `Cách dùng: node src/app.js search <từ khóa>` với mã thoát 1; có từ khóa thì ghép `args.join(' ')`, lọc sách có `name` hoặc `author` chứa từ khóa đã chuẩn hóa, in bằng `formatBookLine` hoặc `Không tìm thấy sách phù hợp với "<từ khóa>"` với mã thoát 0.
3. Cập nhật `USAGE` trong `src/app.js` thêm dòng lệnh `search <từ khóa>` và bổ sung ví dụ `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
4. Dừng để người dùng kiểm tra diff.

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát `0`
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát `0`
- Run: `node scripts/try.js search blockchain`
- Expected: `Không tìm thấy sách phù hợp với "blockchain"`, mã thoát `0`
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>`, mã thoát `1`
- Run: `npm test`
- Expected: `18/18` ca pass, mã thoát `0`
