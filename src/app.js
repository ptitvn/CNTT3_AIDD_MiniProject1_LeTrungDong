// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

function findByCode(list, rawCode) {
  const target = String(rawCode || '').trim().toUpperCase();
  return list.find(item => item.code.toUpperCase() === target) || null;
}

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const n = Number(String(loan.code).replace(/^PM/i, ''));
    if (Number.isFinite(n) && n > max) max = n;
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

function countAvailable(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${countAvailable(book, loans)}/${book.copies}`;
}

function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map(b => formatBookLine(b, loans)) };
}

function handleBorrow(args) {
  const rawBook = args[0] !== undefined ? String(args[0]).trim() : '';
  const rawReader = args[1] !== undefined ? String(args[1]).trim() : '';
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const book = findByCode(books, rawBook);
  if (!book) return { code: 1, errors: [`Không có sách ${rawBook}`] };
  const reader = findByCode(readers, rawReader);
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  const currentDate = today();
  const activeLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some(l => l.due_date < currentDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }
  const code = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function handleReturn(args) {
  const rawCode = args[0] !== undefined ? String(args[0]).trim() : '';
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = findByCode(loans, rawCode);
  if (!loan) return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, currentDate);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

function handleOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdueLoans = loans
    .filter(l => l.return_date === null && l.due_date < currentDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }
  const lines = overdueLoans.map(l => {
    const lateDays = daysBetween(l.due_date, currentDate);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function normalizeKeyword(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function handleSearch(args) {
  const rawQuery = args.join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const keyword = normalizeKeyword(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(b =>
    normalizeKeyword(b.name).includes(keyword) || normalizeKeyword(b.author).includes(keyword)
  );
  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }
  return { code: 0, lines: matched.map(b => formatBookLine(b, loans)) };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const [cmd, ...args] = params;
  if (cmd === 'books') return handleBooks();
  if (cmd === 'borrow') return handleBorrow(args);
  if (cmd === 'return') return handleReturn(args);
  if (cmd === 'overdue') return handleOverdue();
  if (cmd === 'search') return handleSearch(args);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
