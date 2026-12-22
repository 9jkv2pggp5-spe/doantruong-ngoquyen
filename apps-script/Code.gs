/**
 * Nơi lưu dữ liệu cho website thi đua Đoàn trường THPT Ngô Quyền.
 * Dán toàn bộ tệp này vào Google Sheets: Tiện ích mở rộng > Apps Script.
 * Rồi: Triển khai > Tuỳ chọn triển khai mới > Ứng dụng web,
 *   Thực thi dưới dạng: Tôi;  Người có quyền truy cập: Bất kỳ ai.
 */

// 1) ĐỔI 2 MẬT KHẨU NÀY TRƯỚC KHI TRIỂN KHAI
const MAT_KHAU = 'DOI-MAT-KHAU-NAY';   // mật khẩu cán bộ: xem + thêm, sửa, xoá
const MAT_KHAU_XEM = '';               // (tuỳ chọn) mật khẩu chỉ xem; để trống nếu không dùng

const COLS = ['activities', 'clubacts', 'config'];

function role_(p) {
  if (MAT_KHAU === 'DOI-MAT-KHAU-NAY') return 'setup';
  if (p && p === MAT_KHAU) return 'edit';
  if (MAT_KHAU_XEM && p === MAT_KHAU_XEM) return 'view';
  return '';
}

function ss_() {
  let ss = null;
  try { ss = SpreadsheetApp.getActive(); } catch (e) {}
  if (ss) return ss;
  // Dự án Apps Script tạo riêng (không gắn với bảng tính): tự tạo một bảng tính để lưu
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('ss_id');
  if (id) return SpreadsheetApp.openById(id);
  ss = SpreadsheetApp.create('Dữ liệu thi đua Đoàn trường');
  p.setProperty('ss_id', ss.getId());
  return ss;
}

function sheet_(name) {
  const ss = ss_();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(['id', 'du_lieu', 'cap_nhat', 'nguoi_sua']); }
  return s;
}

function readAll_() {
  const out = {};
  COLS.forEach(function (c) {
    const v = sheet_(c).getDataRange().getValues();
    out[c] = v.slice(1).filter(function (r) { return r[0]; }).map(function (r) {
      try { const d = JSON.parse(r[1]); d.id = String(r[0]); return d; } catch (e) { return null; }
    }).filter(Boolean);
  });
  return out;
}

function findRow_(s, id) {
  const ids = s.getRange(1, 1, Math.max(1, s.getLastRow()), 1).getValues();
  for (let i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}

function put_(col, id, data, by) {
  const s = sheet_(col), row = [String(id), JSON.stringify(data), new Date(), by || ''];
  const r = findRow_(s, id);
  if (r) s.getRange(r, 1, 1, 4).setValues([row]); else s.appendRow(row);
}

function del_(col, id) {
  const s = sheet_(col), r = findRow_(s, id);
  if (r) s.deleteRow(r);
}

function seed_() {
  if (typeof DU_LIEU_BAN_DAU === 'undefined') return;
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('da_nap')) return;
  if (sheet_('activities').getLastRow() <= 1) {
    DU_LIEU_BAN_DAU.forEach(function (it) { put_(it.col, it.id, it.data, 'Chuyển từ trang cũ'); });
  }
  p.setProperty('da_nap', '1');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Mở đường dẫn /exec trên trình duyệt để tự kiểm tra
function doGet() {
  const L = ['Hệ thống dữ liệu Đoàn trường đang chạy.'];
  L.push('Mật khẩu cán bộ: ' + (MAT_KHAU === 'DOI-MAT-KHAU-NAY' ? 'CHƯA ĐẶT (hãy đổi MAT_KHAU)' : 'đã đặt'));
  L.push('Dữ liệu ban đầu trong mã: ' + (typeof DU_LIEU_BAN_DAU === 'undefined' ? 'KHÔNG CÓ (đang dùng bản Code.gs không kèm dữ liệu)' : DU_LIEU_BAN_DAU.length + ' hoạt động'));
  try {
    const ss = ss_();
    L.push('Bảng tính: ' + ss.getName() + ' — ' + ss.getUrl());
    const n = ss.getSheetByName('activities');
    L.push('Số hoạt động đã lưu: ' + (n ? Math.max(0, n.getLastRow() - 1) : 0) + ' (dữ liệu ban đầu được nạp ở lần đăng nhập đầu tiên)');
  } catch (e) { L.push('LỖI bảng tính: ' + e); }
  return ContentService.createTextOutput(L.join('\n'));
}

function doPost(e) {
  try { return handle_(e); } catch (er) { return json_({ ok: false, error: 'server', msg: 'Lỗi Apps Script: ' + er }); }
}

function handle_(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (er) { return json_({ ok: false, error: 'bad' }); }
  const r = role_(b.pass);
  if (r === 'setup') return json_({ ok: false, error: 'setup' });
  if (!r) return json_({ ok: false, error: 'pass' });
  if (b.op === 'check') return json_({ ok: true, role: r });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (b.op === 'read') { seed_(); return json_({ ok: true, role: r, data: readAll_() }); }
    if (r !== 'edit') return json_({ ok: false, error: 'role' });
    const parts = String(b.path || '').split('/');
    if (parts.length !== 2 || COLS.indexOf(parts[0]) < 0 || !parts[1]) return json_({ ok: false, error: 'path' });
    if (b.op === 'set') put_(parts[0], parts[1], b.data, b.by);
    else if (b.op === 'delete') del_(parts[0], parts[1]);
    else return json_({ ok: false, error: 'op' });
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
