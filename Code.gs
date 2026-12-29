/**
 * MÁY CHỦ LƯU DỮ LIỆU CHO "LỚP HỌC SỐ - SINH HỌC TẾ BÀO VÀ SKSS"
 * Dán toàn bộ file này vào Google Apps Script gắn với một Google Sheets (Tiện ích mở rộng > Apps Script).
 * Mỗi loại dữ liệu được lưu vào một trang tính (sheet) riêng, tự tạo khi có dữ liệu đầu tiên.
 * Tài khoản học viên nằm trong trang tính "TaiKhoan" (cột: MaHV, MatKhau, HoTen, Lop).
 */

// ===== CẦN SỬA TRƯỚC KHI TRIỂN KHAI =====
// Tài khoản quản trị (giáo viên, cán bộ quản lí, cán bộ y tế...). Có thể thêm nhiều dòng.
const ADMINS = [
  { user: 'admin', pass: 'DOI_MAT_KHAU_NAY', ten: 'Giáo viên phụ trách' }
  // , { user: 'yte', pass: 'MAT_KHAU_KHAC', ten: 'Cán bộ y tế' }
];
// Chuỗi bí mật để tạo mã phiên đăng nhập: gõ một chuỗi dài bất kì, không chia sẻ.
// Đổi chuỗi này sẽ làm mọi người (học viên và quản trị) phải đăng nhập lại.
const SECRET = 'DOI_CHUOI_BI_MAT_NAY_THANH_CHUOI_DAI_BAT_KI';

// Loại dữ liệu học viên được ghi
const ALLOWED = ['HocVien', 'ChanDoan', 'KiemTra', 'KhaoSat', 'Quiz', 'NhiemVu', 'NhatKy', 'HoiDap', 'HoatDong'];
// Loại dữ liệu được đọc (thêm DanhGia: nhận xét của giáo viên, chỉ quản trị được ghi)
const READ_TYPES = ALLOWED.concat(['DanhGia']);
const ACC_SHEET = 'TaiKhoan';
const ACC_HEADERS = ['MaHV', 'MatKhau', 'HoTen', 'Lop', 'CapNhat'];
const MAX_CELL = 5000; // giới hạn độ dài mỗi ô

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const type = body.type;

    // ----- Đăng nhập học viên -----
    if (type === 'login') {
      const ma = norm(body.ma);
      const acc = findAccount(ma);
      if (!acc || String(acc.MatKhau).trim() !== String(body.mk || '').trim()) {
        Utilities.sleep(800); // làm chậm việc dò mật khẩu
        return out({ ok: false, error: 'Sai mã học viên hoặc mật khẩu' });
      }
      return out({ ok: true, profile: { MaHV: ma, HoTen: acc.HoTen, Lop: acc.Lop }, token: makeToken(ma), data: studentData(ma) });
    }

    // ----- Học viên tải lại dữ liệu của mình (ví dụ nhận xét mới của giáo viên) -----
    if (type === 'myData') {
      const ma = norm(body.ma);
      if (!ma || body.token !== makeToken(ma) || !findAccount(ma)) return out({ ok: false, error: 'Phiên đăng nhập không hợp lệ' });
      return out({ ok: true, data: studentData(ma) });
    }

    // ----- Đăng nhập quản trị -----
    if (type === 'adminLogin') {
      const ad = ADMINS.filter(a => a.user === String(body.user || '').trim())[0];
      if (!ad || ad.pass !== String(body.pass || '')) { Utilities.sleep(800); return out({ ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu' }); }
      return out({ ok: true, user: ad.user, ten: ad.ten, token: adminToken(ad) });
    }

    // ----- Chức năng quản trị -----
    if (['TraLoi', 'accounts', 'saveAccounts', 'deleteAccount', 'saveContent', 'deleteContent', 'review'].indexOf(type) >= 0) {
      if (!isAdmin(body.user, body.token)) return out({ ok: false, error: 'Phiên quản trị không hợp lệ, hãy đăng nhập lại' });
      if (type === 'TraLoi') return out(answerQuestion(String(body.id || ''), String(body.text || '')));
      if (type === 'accounts') return out({ ok: true, data: readAccounts() });
      if (type === 'saveAccounts') { saveAccounts(body.rows || []); return out({ ok: true, data: readAccounts() }); }
      if (type === 'deleteAccount') { deleteAccount(norm(body.ma)); return out({ ok: true, data: readAccounts() }); }
      const ad = ADMINS.filter(a => a.user === String(body.user))[0];
      if (type === 'saveContent') return out(saveContent(String(body.key || ''), body.value, ad ? ad.ten : body.user));
      if (type === 'deleteContent') return out(deleteContent(String(body.key || '')));
      if (type === 'review') {
        const d = body.data || {};
        if (!d.NhiemVuId || !d.MaHV) return out({ ok: false, error: 'Thiếu thông tin sản phẩm' });
        d.NguoiDanhGia = ad ? ad.ten : String(body.user);
        appendRow('DanhGia', d);
        return out({ ok: true });
      }
    }

    // ----- Ghi dữ liệu học tập (cần đăng nhập) -----
    if (ALLOWED.indexOf(type) < 0) return out({ ok: false, error: 'Loại dữ liệu không hợp lệ' });
    const ma = norm(body.ma);
    if (!ma || body.token !== makeToken(ma)) return out({ ok: false, error: 'Phiên đăng nhập không hợp lệ' });
    const acc = findAccount(ma);
    if (!acc) return out({ ok: false, error: 'Phiên đăng nhập không hợp lệ (tài khoản không còn)' });
    const data = body.data || {};
    if (type === 'HoiDap') { // câu hỏi ẩn danh: không lưu thông tin học viên
      appendRow('HoiDap', { Id: data.Id, ThoiGian: data.ThoiGian, ChuDe: data.ChuDe, CauHoi: data.CauHoi, TraLoi: '', ThoiGianTraLoi: '' });
    } else {
      data.MaHV = ma; data.HoTen = acc.HoTen; data.Lop = acc.Lop; // lấy theo tài khoản, không tin dữ liệu gửi lên
      appendRow(type, data);
    }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'ping') return out({ ok: true });
    if (p.action === 'qa') {
      const rows = readSheet('HoiDap').filter(r => String(r.TraLoi || '').trim() !== '')
        .map(r => ({ ChuDe: r.ChuDe, CauHoi: r.CauHoi, TraLoi: r.TraLoi, ThoiGianTraLoi: r.ThoiGianTraLoi }));
      return out({ ok: true, data: rows });
    }
    if (p.action === 'content') return out({ ok: true, data: readContent() });
    if (p.action === 'all') {
      if (!isAdmin(p.user, p.token)) return out({ ok: false, error: 'Phiên quản trị không hợp lệ, hãy đăng nhập lại' });
      const data = {};
      READ_TYPES.forEach(t => { data[t] = readSheet(t); });
      return out({ ok: true, data: data });
    }
    return out({ ok: false, error: 'Thiếu tham số action' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

/* ---------- Tài khoản ---------- */
function norm(s) { return String(s || '').trim().toUpperCase(); }
function makeToken(ma) {
  return hmac('hv:' + norm(ma));
}
function hmac(text) {
  const sig = Utilities.computeHmacSha256Signature(text, SECRET);
  return Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
}
// Mã phiên quản trị gắn với mật khẩu: đổi mật khẩu trong ADMINS thì phiên cũ hết hiệu lực
function adminToken(ad) { return hmac('gv:' + ad.user + ':' + ad.pass); }
function isAdmin(user, token) {
  const ad = ADMINS.filter(a => a.user === String(user || ''))[0];
  return !!ad && !!token && token === adminToken(ad);
}
function accSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ACC_SHEET);
  if (!sh) {
    sh = ss.insertSheet(ACC_SHEET);
    sh.getRange(1, 1, 1, ACC_HEADERS.length).setValues([ACC_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:E').setNumberFormat('@');
  }
  return sh;
}
function readAccounts() {
  const sh = accSheet();
  if (sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues();
  const h = v[0].map(String);
  const iMa = h.indexOf('MaHV'), iPw = h.indexOf('MatKhau'), iTen = h.indexOf('HoTen'), iLop = h.indexOf('Lop');
  return v.slice(1).filter(r => String(r[iMa]).trim() !== '').map(r => ({
    MaHV: norm(r[iMa]), MatKhau: String(r[iPw]).trim(), HoTen: String(r[iTen]).trim(), Lop: String(r[iLop]).trim()
  }));
}
function findAccount(ma) {
  ma = norm(ma);
  if (!ma) return null;
  return readAccounts().filter(a => a.MaHV === ma)[0] || null;
}
function writeAccounts(list) {
  const sh = accSheet();
  const now = new Date().toISOString();
  const rows = list.map(a => [a.MaHV, a.MatKhau, a.HoTen, a.Lop, a.CapNhat || now]);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, ACC_HEADERS.length).clearContent();
  sh.getRange(1, 1, 1, ACC_HEADERS.length).setValues([ACC_HEADERS]).setFontWeight('bold');
  if (rows.length) {
    const rng = sh.getRange(2, 1, rows.length, ACC_HEADERS.length);
    rng.setNumberFormat('@');
    rng.setValues(rows);
  }
}
function saveAccounts(rows) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const list = readAccounts();
    rows.forEach(r => {
      const a = { MaHV: norm(r.MaHV), MatKhau: String(r.MatKhau || '').trim(), HoTen: String(r.HoTen || '').trim().slice(0, 200), Lop: String(r.Lop || '').trim().slice(0, 50), CapNhat: new Date().toISOString() };
      if (!a.MaHV || !a.MatKhau) return;
      const i = list.findIndex(x => x.MaHV === a.MaHV);
      if (i >= 0) list[i] = a; else list.push(a);
    });
    writeAccounts(list);
  } finally { lock.releaseLock(); }
}
function deleteAccount(ma) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { writeAccounts(readAccounts().filter(a => a.MaHV !== ma)); }
  finally { lock.releaseLock(); }
}
function studentData(ma) {
  const data = {};
  READ_TYPES.filter(t => t !== 'HoiDap').forEach(t => {
    data[t] = readSheet(t).filter(r => norm(r.MaHV) === ma);
  });
  return data;
}

/* ---------- Nội dung đăng tải (ngân hàng câu hỏi, bài học) ---------- */
const CONTENT_SHEET = 'NoiDung';
const CONTENT_KEY = /^(SETTINGS|SURVEY_HT|SURVEY_TH|TEST|QUIZ_[1-9]|LESSON_[1-9])$/;
function contentSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONTENT_SHEET);
  if (!sh) {
    sh = ss.insertSheet(CONTENT_SHEET);
    sh.getRange(1, 1, 1, 4).setValues([['Khoa', 'GiaTri', 'CapNhat', 'NguoiSua']]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:D').setNumberFormat('@');
  }
  return sh;
}
function readContent() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONTENT_SHEET);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(r => {
    const k = String(r[0]).trim(); if (!CONTENT_KEY.test(k)) return;
    try { out[k] = { value: JSON.parse(String(r[1])), CapNhat: String(r[2]), NguoiSua: String(r[3]) }; } catch (e) { }
  });
  return out;
}
function saveContent(key, value, who) {
  if (!CONTENT_KEY.test(key)) return { ok: false, error: 'Mục nội dung không hợp lệ' };
  const str = JSON.stringify(value);
  if (!str || str.length > 48000) return { ok: false, error: 'Nội dung quá dài (tối đa khoảng 48.000 kí tự cho một mục). Hãy rút gọn hoặc tách bớt.' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = contentSheet();
    const n = sh.getLastRow() - 1;
    const keys = n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0]).trim()) : [];
    const i = keys.indexOf(key);
    const row = i >= 0 ? i + 2 : sh.getLastRow() + 1;
    const rng = sh.getRange(row, 1, 1, 4);
    rng.setNumberFormat('@');
    rng.setValues([[key, str, new Date().toISOString(), String(who || '')]]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function deleteContent(key) {
  if (!CONTENT_KEY.test(key)) return { ok: false, error: 'Mục nội dung không hợp lệ' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = contentSheet();
    const n = sh.getLastRow() - 1;
    if (n > 0) {
      const keys = sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0]).trim());
      for (let i = keys.length - 1; i >= 0; i--) if (keys[i] === key) sh.deleteRow(i + 2);
    }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

/* ---------- Ghi / đọc dữ liệu ---------- */
function appendRow(name, data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    let headers = sh.getLastColumn() > 0 ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    let changed = false;
    Object.keys(data).forEach(k => { if (headers.indexOf(k) < 0) { headers.push(k); changed = true; } });
    if (changed) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    const vals = headers.map(h => {
      let v = data[h];
      if (v === undefined || v === null) return '';
      if (typeof v === 'object') v = JSON.stringify(v);
      if (typeof v === 'string') {
        v = v.slice(0, MAX_CELL);
        if (/^[=+\-@]/.test(v)) v = "'" + v; // chặn công thức chèn từ bên ngoài
      }
      return v;
    });
    const fmts = vals.map(v => (typeof v === 'number' ? '0.00' : '@'));
    const rng = sh.getRange(sh.getLastRow() + 1, 1, 1, headers.length);
    rng.setNumberFormats([fmts]);
    rng.setValues([vals]);
  } finally {
    lock.releaseLock();
  }
}

function readSheet(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues();
  const h = v[0].map(String);
  return v.slice(1).map(r => {
    const o = {};
    h.forEach((k, i) => {
      let x = r[i];
      if (x instanceof Date) x = x.toISOString();
      if (typeof x === 'string' && x.charAt(0) === "'") x = x.slice(1);
      o[k] = x;
    });
    return o;
  });
}

function answerQuestion(id, text) {
  if (!id) return { ok: false, error: 'Thiếu mã câu hỏi' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('HoiDap');
    if (!sh) return { ok: false, error: 'Chưa có câu hỏi' };
    const v = sh.getDataRange().getValues();
    const h = v[0].map(String);
    let cId = h.indexOf('Id'), cAns = h.indexOf('TraLoi'), cTime = h.indexOf('ThoiGianTraLoi');
    if (cAns < 0) { h.push('TraLoi'); cAns = h.length - 1; }
    if (cTime < 0) { h.push('ThoiGianTraLoi'); cTime = h.length - 1; }
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    for (let i = 1; i < v.length; i++) {
      if (String(v[i][cId]) === id) {
        sh.getRange(i + 1, cAns + 1).setNumberFormat('@').setValue(text.slice(0, MAX_CELL));
        sh.getRange(i + 1, cTime + 1).setNumberFormat('@').setValue(new Date().toISOString());
        return { ok: true };
      }
    }
    return { ok: false, error: 'Không tìm thấy câu hỏi' };
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
