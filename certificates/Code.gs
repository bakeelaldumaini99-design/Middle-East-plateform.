/**
 * منصة الشرق الأوسط التعليمية — سجل الشهادات
 * Middle East Educational Platform — certificates registry (Google Apps Script)
 *
 * يحفظ كل شهادة تصدر في Google Sheet، وصورتها وصورة الطالب في مجلد Google Drive.
 * Stores each issued certificate in this Google Sheet; images go to a Drive folder.
 *
 * الإعداد: راجع SETUP-AR.md — ضع كلمة سر المالك في Script properties باسم ADMIN_KEY.
 */
var SHEET_NAME = 'Certificates';
var FOLDER_NAME = 'MEP Certificates';
var HEADERS = ['certId', 'issuedAt', 'updatedAt', 'kind', 'subjectAr', 'subjectEn', 'subjectZh', 'nameAr', 'nameEn', 'nameZh',
  'nationality', 'dob', 'email', 'phone', 'questions', 'accuracy', 'account', 'accountEmail', 'certFileId', 'photoFileId'];

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.action !== 'issue' || !/^MEP-[A-Z]{3}-[0-9A-Z]{7}$/.test(String(d.certId || ''))) return json_({ ok: false, error: 'bad request' });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sheet_(), folder = folder_();
    var row = findRow_(sh, d.certId);
    var old = row ? sh.getRange(row, 1, 1, HEADERS.length).getValues()[0] : null;
    var certFile = saveImage_(folder, d.image, d.certId + '.jpg');
    var photoFile = saveImage_(folder, d.photo, d.certId + '-photo.jpg');
    if (old) { trash_(old[18]); trash_(old[19]); }
    var now = new Date();
    var vals = [d.certId, old ? old[1] : now, now, d.kind, d.subjectAr, d.subjectEn, d.subjectZh, s_(d.nameAr), s_(d.nameEn), s_(d.nameZh),
      s_(d.nationality), s_(d.dob), s_(d.email), s_(d.phone), Number(d.questions) || 0, Number(d.accuracy) || 0, s_(d.account), s_(d.accountEmail),
      certFile ? certFile.getId() : '', photoFile ? photoFile.getId() : ''];
    if (row) sh.getRange(row, 1, 1, vals.length).setValues([vals]); else sh.appendRow(vals);
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  var p = e.parameter || {};
  var sh = sheet_(), last = sh.getLastRow();
  var rows = last > 1 ? sh.getRange(2, 1, last - 1, HEADERS.length).getValues() : [];
  if (p.action === 'verify') {
    var id = String(p.id || '').toUpperCase();
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === id) {
      var r = rows[i];
      return json_({ ok: true, cert: { certId: r[0], issuedAt: r[1], kind: r[3], subjectAr: r[4], subjectEn: r[5], subjectZh: r[6], nameAr: r[7], nameEn: r[8], nameZh: r[9], accuracy: r[15], certFileId: r[18] } });
    }
    return json_({ ok: false, error: 'not found' });
  }
  if (p.action === 'list') {
    var key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
    if (!key || p.key !== key) return json_({ ok: false, error: 'unauthorized' });
    return json_({ ok: true, certs: rows.map(function (r) { var o = {}; HEADERS.forEach(function (h, k) { o[h] = r[k]; }); return o; }).reverse() });
  }
  return json_({ ok: true, service: 'MEP certificates' });
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}
function folder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}
function findRow_(sh, id) {
  var last = sh.getLastRow(); if (last < 2) return 0;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}
function saveImage_(folder, dataUrl, name) {
  if (!dataUrl || String(dataUrl).indexOf('data:image/') !== 0) return null;
  var m = String(dataUrl).match(/^data:(image\/(?:jpeg|png));base64,(.+)$/); if (!m) return null;
  var f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], name));
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) { /* sharing restricted on this account */ }
  return f;
}
function trash_(id) { if (!id) return; try { DriveApp.getFileById(id).setTrashed(true); } catch (err) { } }
function s_(v) { var x = String(v == null ? '' : v).slice(0, 200); return /^[=+\-@]/.test(x) ? "'" + x : x; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
