/**
 * ISLAND OF J370 — Google Apps Script Backend Bridge (Code.gs)
 * Spreadsheet ID: 1IYmMuAvt0JItSuyYkU1gHkAqxPUvssrznUNp06JBg38
 *
 * File ini KHUSUS untuk Google Apps Script (GAS) dan terpisah dari `index.html` (GitHub/Vercel).
 *
 * Pemetaan Sheet & Kolom:
 * 1. `LOGO` -> Nama island (`ISLAND OF J370`).
 * 2. `DATA AKUN`:
 *    - Kolom A = NIK (Password login)
 *    - Kolom B = NAMA SMT (Username login & nama 34 gedung)
 *    - Kolom G = FOTO AKUN 3D
 *    - Pencapaian Weekly SMT:
 *      * Week 1 : Kolom H–L
 *      * Week 2 : Kolom N–R
 *      * Week 3 : Kolom S–W
 *      * Week 4 : Kolom X–AB
 *      * Week 5 : Kolom AC–AG
 *      * Week 6 : Kolom AH–AL
 * 3. `API_MASTER`:
 *    - Kolom Q–R = Capaian Furnipro (Target 40) & Comser (Target 1.000.000)
 *    - Kolom S–T = Capaian Value Furniture & Accessoris
 *    - Kolom AA & AB baris 3–6 = Target Value SMT / Store
 *    - Kolom AA–AC baris 10–36 = Target Dept to SMT (26 Dept)
 * 4. `TARGET WEEKLY`:
 *    - Kolom C–H = Target Weekly Week 1–6
 * 5. `MASTER PENJUALAN SMT` (+ fallback `REGULER`, `APS`, `NEW COMER`, `RUPA-RUPA`):
 *    - Pencapaian sales SMT per departemen.
 */

var SPREADSHEET_ID = "1IYmMuAvt0JItSuyYkU1gHkAqxPUvssrznUNp06JBg38";

var SHEET_LOGO = "LOGO";
var SHEET_DATA_AKUN = "DATA AKUN";
var SHEET_API_MASTER = "API_MASTER";
var SHEET_TARGET_WEEKLY = "TARGET WEEKLY";
var SHEET_MASTER_PENJUALAN = "MASTER PENJUALAN SMT";
var DEPT_CONTRIB_SHEETS = ["REGULER", "APS", "NEW COMER", "RUPA-RUPA"];
var SHEET_AVATAR_CUSTOM = "AVATAR_CUSTOM";
var SHEET_INFORMASI_J370 = "INFORMASI_J370";
var SHEET_MANAGER = "MANAGER";
var DEFAULT_ISLAND_TITLE = "ISLAND OF J370";

var TARGET_FURNIPRO = 40;
var TARGET_COMMSER = 1000000;

function getSpreadsheet_() {
  var active = null;
  try {
    active = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    active = null;
  }
  if (active) return active;
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function doGet(e) {
  return handleRequest_(e, "GET");
}

function doPost(e) {
  return handleRequest_(e, "POST");
}

function handleRequest_(e, method) {
  try {
    var params = parseRequestParams_(e);
    var route = String(params.route || params.path || "").toLowerCase().trim();
    var action = String(params.action || "").toLowerCase().trim();

    if (!action && route) {
      if (route.indexOf("world") !== -1 || route.indexOf("smt") !== -1) action = "api";
      else if (route.indexOf("login") !== -1) action = "login";
      else if (route.indexOf("avatar") !== -1) action = "save_avatar";
      else if (route.indexOf("manager/setup") !== -1) action = "manager_setup";
      else if (route.indexOf("manager") !== -1) action = "verify_manager";
      else if (route.indexOf("announcement") !== -1) action = "save_announcement";
    }

    if (!action) {
      action = "api";
    }

    if (action === "ping") {
      return jsonOut_({
        ok: true,
        status: "ok",
        method: method,
        timestamp: new Date().toISOString(),
        furniproTarget: TARGET_FURNIPRO,
        commserTarget: TARGET_COMMSER
      });
    }

    if (action === "api" || action === "world" || action === "dashboard") {
      return jsonOut_(getDashboardApiPayload_());
    }

    if (action === "login" || action === "smt_login") {
      var authOnly = verifySmtCredentials_(
        params.username || params.nama,
        params.password || params.nik
      );
      if (!authOnly.ok) {
        return jsonOut_({ ok: false, error: authOnly.error });
      }
      var avatarsMap = readAvatarOverrides_(getSpreadsheet_());
      return jsonOut_({
        ok: true,
        nik: authOnly.nik,
        name: authOnly.name,
        avatar: avatarsMap[authOnly.nik] || null
      });
    }

    if (action === "save_avatar" || action === "avatar") {
      var targetNik = normalizeNik_(params.nik || params.password);
      var targetName = String(params.name || params.username || "").trim();
      var ss = getSpreadsheet_();
      var acctMatch = findAccountByNikOrName_(ss, targetNik, targetName);
      if (!acctMatch) {
        return jsonOut_({ ok: false, error: "Akun SMT tidak ditemukan pada DATA AKUN." });
      }
      var cleanAvatar = sanitizeAvatar_(params.avatar || {});
      saveAvatarOverride_(acctMatch.nik, acctMatch.name, cleanAvatar);
      return jsonOut_({
        ok: true,
        nik: acctMatch.nik,
        name: acctMatch.name,
        avatar: cleanAvatar
      });
    }

    if (action === "manager_setup") {
      var props = PropertiesService.getScriptProperties();
      var existingProp = props.getProperty("MANAGER_PASSCODE");
      if (existingProp && String(existingProp).trim()) {
        return jsonOut_({ ok: false, error: "Passcode Manager sudah diatur." });
      }
      var newPass = String(params.passcode || "").trim();
      if (newPass.length < 6 || newPass.length > 64) {
        return jsonOut_({ ok: false, error: "Passcode Manager harus 6-64 karakter." });
      }
      var mgrName = String(params.username || "MANAGER J370").trim() || "MANAGER J370";
      props.setProperty("MANAGER_PASSCODE", newPass);
      props.setProperty("MANAGER_NAME", mgrName);
      return jsonOut_({ ok: true, name: mgrName });
    }

    if (action === "verify_manager" || action === "manager_login") {
      var mCheck = verifyManagerPasscode_(params.username, params.passcode);
      if (!mCheck.ok) {
        return jsonOut_({ ok: false, error: mCheck.error });
      }
      return jsonOut_({ ok: true, name: mCheck.name });
    }

    if (action === "announcement" && method === "GET") {
      return jsonOut_({ ok: true, announcement: readAnnouncement_(getSpreadsheet_()) });
    }

    if (action === "save_announcement" || action === "announcement") {
      var expectedSecret = PropertiesService.getScriptProperties().getProperty("MANAGER_PASSCODE");
      if (expectedSecret && String(params.passcode || "").trim() !== String(expectedSecret).trim()) {
        return jsonOut_({ ok: false, error: "Passcode Manager tidak sesuai." });
      }
      var annInput = params.announcement !== undefined ? params.announcement : (
        params.clear === true || String(params.mode || "") === "clear"
          ? null
          : {
              title: params.title,
              message: params.message,
              gatherRequired: params.gatherRequired !== false,
              updatedBy: params.updatedBy || "MANAGER J370",
              updatedAt: Date.now()
            }
      );
      var savedAnn = saveAnnouncement_(annInput);
      return jsonOut_({ ok: true, announcement: savedAnn });
    }

    return jsonOut_({ ok: false, error: "Action tidak dikenali: " + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function parseRequestParams_(e) {
  var out = {};
  if (e && e.parameter) {
    Object.keys(e.parameter).forEach(function (k) {
      out[k] = e.parameter[k];
    });
  }
  if (e && e.postData && e.postData.contents) {
    try {
      var body = JSON.parse(e.postData.contents);
      if (body && typeof body === "object") {
        Object.keys(body).forEach(function (k) {
          out[k] = body[k];
        });
      }
    } catch (err) {
      // Abaikan body non-JSON
    }
  }
  return out;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeNik_(val) {
  return String(val == null ? "" : val).replace(/[^0-9]/g, "").trim();
}

function normalizeSmtName_(val) {
  return String(val == null ? "" : val).trim().replace(/\s+/g, " ").toUpperCase();
}

function normalizeSmtLooseKey_(val) {
  var s = String(val == null ? "" : val).trim();
  s = s.replace(/^\d+\s*[·\-|:]\s*/, "");
  return s.replace(/[.,'"()]/g, " ").replace(/\s+/g, " ").trim().toUpperCase();
}

function parseIndoNumber_(val) {
  if (typeof val === "number" && !isNaN(val)) return Math.round(val);
  var s = String(val == null ? "" : val).trim();
  if (!s || s === "-" || s === "#N/A" || s.toUpperCase() === "NA" || s.indexOf("#") === 0) return 0;
  var neg = s.indexOf("-") === 0;
  var stripped = s.replace(/Rp/gi, "").replace(/\s+/g, "");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(stripped)) {
    stripped = stripped.replace(/\./g, "").replace(",", ".");
    var nDot = Number(stripped);
    return !isNaN(nDot) ? Math.round(nDot) : 0;
  }
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(stripped)) {
    stripped = stripped.replace(/,/g, "");
    var nComma = Number(stripped);
    return !isNaN(nComma) ? Math.round(nComma) : 0;
  }
  var digits = stripped.replace(/[^0-9]/g, "");
  if (!digits) return 0;
  var num = Number(digits);
  return neg ? -num : num;
}

function readCellNumeric_(rawVal, dispVal) {
  if (typeof rawVal === "number" && !isNaN(rawVal)) {
    return Math.round(rawVal);
  }
  return parseIndoNumber_(dispVal);
}

function hasCellNumeric_(rawVal, dispVal) {
  if (typeof rawVal === "number" && !isNaN(rawVal)) return true;
  var s = String(dispVal == null ? "" : dispVal).trim();
  if (!s || s === "-" || s === "#N/A" || s.toUpperCase() === "NA" || s.indexOf("#") === 0) return false;
  return /[0-9]/.test(s);
}

function sanitizePhotoUrl_(raw) {
  var s = String(raw == null ? "" : raw).trim();
  if (!s || !/^https?:\/\//i.test(s)) return null;
  return s.replace(/^https:\/\/lh3\.googleusercontent\.comd\//i, "https://lh3.googleusercontent.com/d/");
}

function findSheetFlexible_(ss, targetName) {
  var exact = ss.getSheetByName(targetName);
  if (exact) return exact;
  var normTarget = String(targetName || "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
  var all = ss.getSheets();
  for (var i = 0; i < all.length; i++) {
    var normName = String(all[i].getName() || "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (normName === normTarget) return all[i];
  }
  for (var j = 0; j < all.length; j++) {
    var partial = String(all[j].getName() || "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (partial.indexOf(normTarget) !== -1 || normTarget.indexOf(partial) !== -1) return all[j];
  }
  return null;
}

function readIslandTitle_(ss) {
  var sh = findSheetFlexible_(ss, SHEET_LOGO);
  if (!sh) return DEFAULT_ISLAND_TITLE;
  var vals = sh.getRange("A1:E6").getDisplayValues();
  for (var r = 0; r < vals.length; r++) {
    for (var c = 0; c < vals[r].length; c++) {
      var text = String(vals[r][c] || "").trim();
      if (text && text.toUpperCase().indexOf("ISLAND") !== -1) {
        return text;
      }
    }
  }
  var first = String(vals[0][0] || "").trim();
  if (first && !/^https?:\/\//i.test(first)) return first;
  return DEFAULT_ISLAND_TITLE;
}

/**
 * Membaca daftar akun dari `DATA AKUN` kolom A (NIK), B (NAMA SMT), G (FOTO AKUN 3D)
 * serta blok capaian mingguan:
 * Week 1: H–L (7..11), Week 2: N–R (13..17), Week 3: S–W (18..22),
 * Week 4: X–AB (23..27), Week 5: AC–AG (28..32), Week 6: AH–AL (33..37).
 */
function readDataAkunAndWeekly_(ss) {
  var sh = findSheetFlexible_(ss, SHEET_DATA_AKUN);
  if (!sh) return { list: [], weeklyByNik: {} };
  var lastRow = sh.getLastRow();
  var lastCol = Math.max(2, sh.getLastColumn());
  if (lastRow < 2) return { list: [], weeklyByNik: {} };

  var dispRows = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  var rawRows = sh.getRange(1, 1, lastRow, lastCol).getValues();

  var list = [];
  var byNik = {};
  var byNormName = {};

  for (var r = 1; r < dispRows.length; r++) {
    var rowD = dispRows[r];
    var rowR = rawRows[r];
    var nik = normalizeNik_(rowD[0]);
    var nameRaw = String(rowD[1] || "").trim();
    if (!nik || !nameRaw) continue;
    var normName = normalizeSmtName_(nameRaw);
    var entry = {
      nik: nik,
      name: nameRaw,
      normName: normName,
      aliases: [nameRaw],
      photoUrl: sanitizePhotoUrl_(rowD[6]),
      fallbackFurnipro: hasCellNumeric_(rowR[2], rowD[2]) ? readCellNumeric_(rowR[2], rowD[2]) : null,
      fallbackCommser: hasCellNumeric_(rowR[3], rowD[3]) ? readCellNumeric_(rowR[3], rowD[3]) : null,
      fallbackFurniture: hasCellNumeric_(rowR[4], rowD[4]) ? readCellNumeric_(rowR[4], rowD[4]) : null,
      fallbackAccessoris: hasCellNumeric_(rowR[5], rowD[5]) ? readCellNumeric_(rowR[5], rowD[5]) : null
    };
    list.push(entry);
    byNik[nik] = entry;
    byNormName[normName] = entry;
  }

  // Definisi 6 blok mingguan di DATA AKUN
  var weekRanges = [
    { week: 1, label: "Week 1", startCol: 7, endCol: 11 },   // H–L
    { week: 2, label: "Week 2", startCol: 13, endCol: 17 },  // N–R
    { week: 3, label: "Week 3", startCol: 18, endCol: 22 },  // S–W
    { week: 4, label: "Week 4", startCol: 23, endCol: 27 },  // X–AB
    { week: 5, label: "Week 5", startCol: 28, endCol: 32 },  // AC–AG
    { week: 6, label: "Week 6", startCol: 33, endCol: 37 }   // AH–AL
  ];

  var weeklyByNik = {};
  for (var a = 0; a < list.length; a++) {
    weeklyByNik[list[a].nik] = weekRanges.map(function (wr) {
      return { week: wr.week, label: wr.label, dept: "All Dept", sales: null };
    });
  }

  for (var wi = 0; wi < weekRanges.length; wi++) {
    var wr = weekRanges[wi];
    if (lastCol <= wr.startCol + 1) continue;

    // Deteksi kolom NIK / NAMA / DEPT / VALUE dalam blok 5 kolom (misal H-L bisa I,J,K,L atau H,I,J,K)
    var nikHits0 = 0;
    var nikHits1 = 0;
    var maxCheck = Math.min(dispRows.length, 20);
    for (var cr = 1; cr < maxCheck; cr++) {
      var n0 = normalizeNik_(dispRows[cr][wr.startCol]);
      var n1 = wr.startCol + 1 < lastCol ? normalizeNik_(dispRows[cr][wr.startCol + 1]) : "";
      if (n0 && byNik[n0]) nikHits0++;
      if (n1 && byNik[n1]) nikHits1++;
    }
    var useStartZero = nikHits0 > nikHits1 && wr.startCol + 3 <= wr.endCol;
    var nikCol = useStartZero ? wr.startCol : wr.startCol + 1;
    var nameCol = nikCol + 1;
    var deptCol = nikCol + 2;
    var valCol = nikCol + 3;
    if (valCol >= lastCol) continue;

    for (var rr = 1; rr < dispRows.length; rr++) {
      var dRow = dispRows[rr];
      var rRow = rawRows[rr];
      var wNik = normalizeNik_(dRow[nikCol]);
      var wNameRaw = String(dRow[nameCol] || "").trim();
      var wNameNorm = normalizeSmtName_(wNameRaw);
      var wDept = String(dRow[deptCol] || "All Dept").trim() || "All Dept";

      if (wNik && byNik[wNik] && wNameRaw && wNameNorm !== "NONAME" && wNameNorm !== "DEFAULT") {
        if (byNik[wNik].aliases.indexOf(wNameRaw) === -1) {
          byNik[wNik].aliases.push(wNameRaw);
        }
      }

      if (!hasCellNumeric_(rRow[valCol], dRow[valCol])) continue;
      var wVal = readCellNumeric_(rRow[valCol], dRow[valCol]);

      var matchedAcct = wNik && byNik[wNik] ? byNik[wNik] : null;
      if (!matchedAcct && wNameNorm && wNameNorm !== "NONAME" && wNameNorm !== "DEFAULT") {
        if (byNormName[wNameNorm]) {
          matchedAcct = byNormName[wNameNorm];
        } else {
          for (var k = 0; k < list.length; k++) {
            var cand = list[k];
            if (wNameNorm.indexOf(cand.normName) === 0 || cand.normName.indexOf(wNameNorm) === 0) {
              matchedAcct = cand;
              break;
            }
          }
        }
      }
      if (!matchedAcct) continue;

      var targetWeek = weeklyByNik[matchedAcct.nik][wi];
      targetWeek.dept = wDept;
      targetWeek.sales = (targetWeek.sales === null ? 0 : targetWeek.sales) + wVal;
    }
  }

  return {
    list: list,
    weeklyByNik: weeklyByNik
  };
}

function findAccountByNikOrName_(ss, nik, name) {
  var list = readDataAkunAndWeekly_(ss).list;
  var norm = normalizeSmtName_(name);
  var loose = normalizeSmtLooseKey_(name);
  for (var i = 0; i < list.length; i++) {
    if (nik && list[i].nik === nik) return list[i];
  }
  for (var j = 0; j < list.length; j++) {
    if (norm && list[j].normName === norm) return list[j];
    if (loose && normalizeSmtLooseKey_(list[j].name) === loose) return list[j];
  }
  return null;
}

/**
 * Membaca data utama dari `API_MASTER`:
 * - Kolom AA & AB baris 3..6: Target Value SMT (`smtMainTargets`)
 * - Kolom AA..AC baris 10..36: Target Dept (`deptTargets`)
 * - Baris SMT: Q = Furnipro, R = Commser, S = Furniture, T = Accessoris, U = Foto
 */
function readApiMasterData_(ss, akunList) {
  var sh = findSheetFlexible_(ss, SHEET_API_MASTER);
  if (!sh) {
    return { smtMainTargets: [], deptTargets: [], metricsByNik: {} };
  }

  // 1. AA3:AB8 Target Value SMT + TARGET_STORE
  var mainRange = sh.getRange("AA3:AB8");
  var mainDisp = mainRange.getDisplayValues();
  var mainRaw = mainRange.getValues();
  var smtMainTargets = [];
  var storeTargetFromApi = 0;
  for (var m = 0; m < mainDisp.length; m++) {
    var lbl = String(mainDisp[m][0] || "").trim();
    var hasNum = hasCellNumeric_(mainRaw[m][1], mainDisp[m][1]);
    var numVal = hasNum ? readCellNumeric_(mainRaw[m][1], mainDisp[m][1]) : 0;
    if (lbl.toUpperCase().indexOf("STORE") !== -1 && numVal > 0) {
      storeTargetFromApi = numVal;
    }
    if (m < 4 && (lbl || hasNum)) {
      smtMainTargets.push({
        label: lbl || ("Target " + (m + 1)),
        value: numVal
      });
    }
  }

  // 2. AA10:AC36 Target Dept to SMT (fallback ke DATA AKUN kolom AO:AQ jika AA10:AC36 kosong)
  var deptRange = sh.getRange("AA10:AC36");
  var deptDisp = deptRange.getDisplayValues();
  var deptRaw = deptRange.getValues();
  var deptTargets = [];
  for (var d = 0; d < deptDisp.length; d++) {
    var code = String(deptDisp[d][0] || "").trim().toUpperCase();
    if (!code || code === "KODE DEPT" || code === "TOTAL") continue;
    deptTargets.push({
      label: code,
      code: code,
      totalValue: readCellNumeric_(deptRaw[d][1], deptDisp[d][1]),
      targetPerSmt: readCellNumeric_(deptRaw[d][2], deptDisp[d][2])
    });
  }
  if (deptTargets.length === 0) {
    var shAkun = findSheetFlexible_(ss, SHEET_DATA_AKUN);
    if (shAkun && shAkun.getLastColumn() >= 43 && shAkun.getLastRow() >= 2) {
      var akRows = Math.min(40, shAkun.getLastRow());
      var akDisp = shAkun.getRange(1, 41, akRows, 3).getDisplayValues();
      var akRaw = shAkun.getRange(1, 41, akRows, 3).getValues();
      for (var ad = 1; ad < akDisp.length; ad++) {
        var akCode = String(akDisp[ad][0] || "").trim().toUpperCase();
        if (!akCode || akCode === "KODE DEPT" || akCode === "TOTAL") continue;
        deptTargets.push({
          label: akCode,
          code: akCode,
          totalValue: readCellNumeric_(akRaw[ad][1], akDisp[ad][1]),
          targetPerSmt: readCellNumeric_(akRaw[ad][2], akDisp[ad][2])
        });
      }
    }
  }

  // 3. Capaian SMT per baris (Q: Furnipro, R: Commser, S: Furniture, T: Accessoris, U: Foto)
  var lastRow = sh.getLastRow();
  var lastCol = Math.max(21, sh.getLastColumn());
  var metricsByNik = {};
  if (lastRow >= 2) {
    var disp = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    var raw = sh.getRange(1, 1, lastRow, lastCol).getValues();
    var akunByNik = {};
    for (var i = 0; i < akunList.length; i++) {
      akunByNik[akunList[i].nik] = akunList[i];
    }

    for (var r = 1; r < disp.length; r++) {
      var dRow = disp[r];
      var rRow = raw[r];
      var nik = normalizeNik_(dRow[0]);
      var rawName = String(dRow[1] || "").trim();
      if (!nik && !rawName) continue;

      var matched = nik && akunByNik[nik] ? akunByNik[nik] : null;
      if (!matched && rawName) {
        var norm = normalizeSmtName_(rawName);
        var loose = normalizeSmtLooseKey_(rawName);
        for (var a = 0; a < akunList.length; a++) {
          var acct = akunList[a];
          if (
            acct.normName === norm ||
            normalizeSmtLooseKey_(acct.name) === loose ||
            (norm && (acct.normName.indexOf(norm) === 0 || norm.indexOf(acct.normName) === 0))
          ) {
            matched = acct;
            break;
          }
        }
      }
      if (!matched) continue;

      metricsByNik[matched.nik] = {
        furnipro: hasCellNumeric_(rRow[16], dRow[16]) ? readCellNumeric_(rRow[16], dRow[16]) : null,
        commser: hasCellNumeric_(rRow[17], dRow[17]) ? readCellNumeric_(rRow[17], dRow[17]) : null,
        furniture: hasCellNumeric_(rRow[18], dRow[18]) ? readCellNumeric_(rRow[18], dRow[18]) : null,
        accessoris: hasCellNumeric_(rRow[19], dRow[19]) ? readCellNumeric_(rRow[19], dRow[19]) : null,
        photoUrl: sanitizePhotoUrl_(dRow[20])
      };
    }
  }

  return {
    smtMainTargets: smtMainTargets,
    storeTargetFromApi: storeTargetFromApi,
    deptTargets: deptTargets,
    metricsByNik: metricsByNik
  };
}

/**
 * Target Weekly dari sheet `TARGET WEEKLY` kolom C..H (index 2..7 = Week 1..Week 6).
 * Mendukung baris per-SMT (kolom A=NIP, B=NAMA, C..H=Week 1..6) maupun baris ringkasan Store.
 */
function readTargetWeekly_(ss, akunList) {
  var sh = findSheetFlexible_(ss, SHEET_TARGET_WEEKLY);
  if (!sh || sh.getLastRow() < 1) {
    return { weeklyTargets: [0, 0, 0, 0, 0, 0], weeklyStoreTargets: [0, 0, 0, 0, 0, 0], byNik: {} };
  }
  var maxRows = Math.min(80, sh.getLastRow());
  var colsToRead = Math.max(8, sh.getLastColumn());
  var disp = sh.getRange(1, 1, maxRows, colsToRead).getDisplayValues();
  var raw = sh.getRange(1, 1, maxRows, colsToRead).getValues();

  var smtSum = [0, 0, 0, 0, 0, 0];
  var smtRowCount = 0;
  var explicitStore = null;
  var byNik = {};
  var akunByNik = {};
  for (var i = 0; i < (akunList || []).length; i++) {
    akunByNik[akunList[i].nik] = akunList[i];
  }

  for (var r = 0; r < disp.length; r++) {
    var dRow = disp[r];
    var rRow = raw[r];
    var labelStr = (String(dRow[0] || "") + " " + String(dRow[1] || "")).toUpperCase().trim();
    var c2Text = String(dRow[2] || "").toUpperCase();
    if (c2Text.indexOf("WEEK") !== -1 || c2Text === "W1") continue;

    var arr = [];
    var nonZeroCount = 0;
    for (var c = 2; c <= 7; c++) {
      var isNum = hasCellNumeric_(rRow[c], dRow[c]);
      var num = isNum ? readCellNumeric_(rRow[c], dRow[c]) : 0;
      arr.push(num);
      if (num > 0) nonZeroCount++;
    }
    if (nonZeroCount === 0) continue;

    if (labelStr.indexOf("STORE") !== -1 || labelStr.indexOf("TOKO") !== -1) {
      explicitStore = arr;
      continue;
    }

    var rowNik = normalizeNik_(dRow[0]);
    if (rowNik) {
      byNik[rowNik] = arr;
    } else if (akunList && akunList.length) {
      var rNorm = normalizeSmtName_(dRow[1]);
      for (var k = 0; k < akunList.length; k++) {
        if (akunList[k].normName === rNorm) {
          byNik[akunList[k].nik] = arr;
          break;
        }
      }
    }

    for (var w = 0; w < 6; w++) {
      smtSum[w] += arr[w];
    }
    smtRowCount++;
  }

  var avgPerSmt = smtRowCount > 0
    ? smtSum.map(function (v) { return Math.round(v / smtRowCount); })
    : [0, 0, 0, 0, 0, 0];
  var finalStore = explicitStore || (smtRowCount > 0 ? smtSum : [0, 0, 0, 0, 0, 0]);
  return {
    weeklyTargets: avgPerSmt,
    weeklyStoreTargets: finalStore,
    byNik: byNik
  };
}

function buildSmtMatcher_(akunList, deptTargets) {
  var knownDeptMap = {};
  for (var d = 0; d < deptTargets.length; d++) {
    if (deptTargets[d] && deptTargets[d].code) {
      knownDeptMap[String(deptTargets[d].code).trim().toUpperCase()] = true;
    }
  }
  var akunByNik = {};
  for (var a = 0; a < akunList.length; a++) {
    akunByNik[akunList[a].nik] = akunList[a];
  }

  return {
    knownDeptMap: knownDeptMap,
    matchAccount: function (rawNik, rawName) {
      var nik = normalizeNik_(rawNik);
      if (nik && akunByNik[nik]) return akunByNik[nik];
      var norm = normalizeSmtName_(rawName);
      if (!norm || norm === "NONAME" || norm === "DEFAULT") return null;
      for (var i = 0; i < akunList.length; i++) {
        var acct = akunList[i];
        if (
          acct.normName === norm ||
          norm.indexOf(acct.normName) === 0 ||
          acct.normName.indexOf(norm) === 0
        ) {
          return acct;
        }
      }
      return null;
    },
    extractDeptCode: function (valText) {
      var up = String(valText || "").trim().toUpperCase();
      if (!up) return "";
      if (knownDeptMap[up]) return up;
      var token = up.split(/[\s\-_\/:|]+/)[0];
      if (token && knownDeptMap[token]) return token;
      return up;
    }
  };
}

function readFromMasterPenjualanSmt_(ss, matcher, akunList) {
  var sh = findSheetFlexible_(ss, SHEET_MASTER_PENJUALAN);
  var result = {};
  for (var i = 0; i < akunList.length; i++) {
    result[akunList[i].nik] = {};
  }
  if (!sh) return { synced: false, hasData: false, map: result };

  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow < 2 || lastCol < 2) {
    return { synced: true, hasData: false, map: result };
  }

  var dispRows = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  var rawRows = sh.getRange(1, 1, lastRow, lastCol).getValues();
  var entriesAdded = 0;

  function addEntry(acct, deptCode, valNum) {
    if (!acct || !deptCode) return;
    if (deptCode === "DEPT" || deptCode === "KODE DEPT" || deptCode === "TOTAL" || deptCode === "ALL DEPT") {
      return;
    }
    if (!result[acct.nik]) result[acct.nik] = {};
    result[acct.nik][deptCode] = (result[acct.nik][deptCode] || 0) + valNum;
    entriesAdded++;
  }

  var tupleList = [];
  var seenQtoT = false;
  var headerLimit = Math.min(8, dispRows.length);
  for (var r = 0; r < headerLimit; r++) {
    var hdr = dispRows[r];
    for (var c = 0; c <= lastCol - 4; c++) {
      var h0 = String(hdr[c] || "").trim().toUpperCase();
      var h1 = String(hdr[c + 1] || "").trim().toUpperCase();
      var h2 = String(hdr[c + 2] || "").trim().toUpperCase();
      var h3 = String(hdr[c + 3] || "").trim().toUpperCase();
      if (
        h0.indexOf("NIK") !== -1 &&
        (h1.indexOf("NAMA") !== -1 || h1.indexOf("SMT") !== -1) &&
        (h2.indexOf("DEPT") !== -1 || h2.indexOf("KODE") !== -1) &&
        (h3.indexOf("VAL") !== -1 || h3.indexOf("SALES") !== -1 || h3.indexOf("TOTAL") !== -1 || h3.indexOf("CAPAIAN") !== -1 || h3.indexOf("OMZET") !== -1 || h3.indexOf("RP") !== -1)
      ) {
        tupleList.push({ startRow: r + 1, nikCol: c, nameCol: c + 1, deptCol: c + 2, valCol: c + 3 });
        if (c === 16) seenQtoT = true;
      }
    }
  }

  if (lastCol >= 20 && !seenQtoT) {
    tupleList.unshift({ startRow: 1, nikCol: 16, nameCol: 17, deptCol: 18, valCol: 19 });
  }

  for (var t = 0; t < tupleList.length; t++) {
    var g = tupleList[t];
    for (var rr = g.startRow; rr < dispRows.length; rr++) {
      var dRow = dispRows[rr];
      var rRow = rawRows[rr];
      var cNik = String(dRow[g.nikCol] || "").trim().toUpperCase();
      var cDept = String(dRow[g.deptCol] || "").trim().toUpperCase();
      if (cNik === "NIK" || cDept === "DEPT" || cDept === "KODE DEPT" || cDept === "TOTAL") {
        continue;
      }
      var acct = matcher.matchAccount(dRow[g.nikCol], dRow[g.nameCol]);
      if (!acct) continue;
      var code = matcher.extractDeptCode(dRow[g.deptCol]);
      if (!code) continue;
      addEntry(acct, code, readCellNumeric_(rRow[g.valCol], dRow[g.valCol]));
    }
  }

  if (entriesAdded === 0) {
    for (var hr = 0; hr < headerLimit; hr++) {
      var hRow = dispRows[hr];
      var mNikCol = -1;
      var mNameCol = -1;
      var deptCols = [];
      for (var hc = 0; hc < lastCol; hc++) {
        var cell = String(hRow[hc] || "").trim().toUpperCase();
        if (!cell) continue;
        if (mNikCol === -1 && cell.indexOf("NIK") !== -1) mNikCol = hc;
        else if (mNameCol === -1 && (cell === "NAMA" || cell.indexOf("NAMA SMT") !== -1)) mNameCol = hc;
        else {
          var maybeCode = matcher.extractDeptCode(cell);
          if (matcher.knownDeptMap[maybeCode]) {
            deptCols.push({ col: hc, code: maybeCode });
          }
        }
      }
      if ((mNikCol >= 0 || mNameCol >= 0) && deptCols.length > 0) {
        for (var mr = hr + 1; mr < dispRows.length; mr++) {
          var md = dispRows[mr];
          var mRaw = rawRows[mr];
          var mAcct = matcher.matchAccount(mNikCol >= 0 ? md[mNikCol] : "", mNameCol >= 0 ? md[mNameCol] : "");
          if (!mAcct) continue;
          for (var dc = 0; dc < deptCols.length; dc++) {
            var info = deptCols[dc];
            var vNum = readCellNumeric_(mRaw[info.col], md[info.col]);
            if (vNum !== 0) addEntry(mAcct, info.code, vNum);
          }
        }
        if (entriesAdded > 0) break;
      }
    }
  }

  return { synced: true, hasData: entriesAdded > 0, map: result };
}

function readDeptContribFromFourSheets_(ss, matcher, akunList) {
  var result = {};
  for (var i = 0; i < akunList.length; i++) {
    result[akunList[i].nik] = {};
  }
  var anySheet = false;

  for (var s = 0; s < DEPT_CONTRIB_SHEETS.length; s++) {
    var sh = findSheetFlexible_(ss, DEPT_CONTRIB_SHEETS[s]);
    if (!sh) continue;
    anySheet = true;
    var lastRow = sh.getLastRow();
    if (lastRow < 2) continue;

    var range = sh.getRange(1, 1, lastRow, 4);
    var dispRows = range.getDisplayValues();
    var rawRows = range.getValues();

    for (var r = 0; r < dispRows.length; r++) {
      var dRow = dispRows[r];
      var rRow = rawRows[r];
      var colAStr = String(dRow[0] || "").trim().toUpperCase();
      var colBStr = String(dRow[1] || "").trim().toUpperCase();
      var colCStr = String(dRow[2] || "").trim().toUpperCase();
      if (
        colAStr === "NIK" ||
        colBStr === "NAMA" ||
        colBStr === "NAMA SMT" ||
        colCStr === "DEPT" ||
        colCStr === "KODE DEPT" ||
        colCStr === "TOTAL" ||
        colCStr === "ALL DEPT"
      ) {
        continue;
      }
      var matched = matcher.matchAccount(dRow[0], dRow[1]);
      if (!matched) continue;
      var code = matcher.extractDeptCode(dRow[2]);
      if (!code || code === "DEPT" || code === "KODE DEPT" || code === "TOTAL" || code === "ALL DEPT") continue;
      var numVal = readCellNumeric_(rRow[3], dRow[3]);
      if (!result[matched.nik]) result[matched.nik] = {};
      result[matched.nik][code] = (result[matched.nik][code] || 0) + numVal;
    }
  }

  return { synced: anySheet, map: result };
}

function readDeptSalesConsolidated_(ss, deptTargets, akunList) {
  var matcher = buildSmtMatcher_(akunList, deptTargets);
  var masterRes = readFromMasterPenjualanSmt_(ss, matcher, akunList);
  if (masterRes.hasData) {
    return { synced: true, map: masterRes.map };
  }
  var fallbackRes = readDeptContribFromFourSheets_(ss, matcher, akunList);
  return { synced: masterRes.synced || fallbackRes.synced, map: fallbackRes.map };
}

function verifySmtCredentials_(rawUsername, rawPasswordNik) {
  var targetName = normalizeSmtName_(rawUsername);
  var targetKey = normalizeSmtLooseKey_(rawUsername);
  var targetNik = normalizeNik_(rawPasswordNik);
  if (!targetName || !targetNik) {
    return { ok: false, error: "Username (NAMA SMT) dan Password (NIK) wajib diisi." };
  }
  var ss = getSpreadsheet_();
  var akunList = readDataAkunAndWeekly_(ss).list;
  if (akunList.length === 0) {
    return { ok: false, error: "Data akun SMT kosong atau sheet DATA AKUN tidak ditemukan." };
  }
  for (var i = 0; i < akunList.length; i++) {
    var acct = akunList[i];
    if (acct.nik !== targetNik) continue;
    var candidates = [acct.name].concat(acct.aliases || []);
    for (var c = 0; c < candidates.length; c++) {
      var cand = String(candidates[c] || "");
      var acctNorm = normalizeSmtName_(cand);
      var acctKey = normalizeSmtLooseKey_(cand);
      var acctBase = normalizeSmtLooseKey_(cand.split(",")[0]);
      if (acctNorm === targetName || acctKey === targetKey || (acctBase && acctBase === targetKey)) {
        return { ok: true, nik: acct.nik, name: acct.name };
      }
    }
  }
  return { ok: false, error: "Username (NAMA SMT) atau Password (NIK) tidak sesuai dengan sheet DATA AKUN." };
}

function verifyManagerPasscode_(rawUsername, rawPasscode) {
  var pass = String(rawPasscode || "").trim();
  if (!pass) {
    return { ok: false, error: "Passcode Manager wajib diisi." };
  }
  var propPass = PropertiesService.getScriptProperties().getProperty("MANAGER_PASSCODE");
  if (propPass && pass === String(propPass).trim()) {
    return {
      ok: true,
      name: String(rawUsername || "").trim() || PropertiesService.getScriptProperties().getProperty("MANAGER_NAME") || "MANAGER J370"
    };
  }
  var ss = getSpreadsheet_();
  var sh = findSheetFlexible_(ss, SHEET_MANAGER);
  if (sh && sh.getLastRow() >= 2) {
    var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues();
    var targetUser = normalizeSmtName_(rawUsername);
    for (var i = 0; i < rows.length; i++) {
      var uName = String(rows[i][0] || "").trim();
      var uPass = String(rows[i][1] || "").trim();
      if (!uPass) continue;
      if (pass === uPass && (!targetUser || !uName || normalizeSmtName_(uName) === targetUser)) {
        return { ok: true, name: uName || String(rawUsername || "").trim() || "MANAGER J370" };
      }
    }
  }
  return { ok: false, error: "Passcode Manager tidak sesuai." };
}

function readAnnouncement_(ss) {
  var sh = findSheetFlexible_(ss, SHEET_INFORMASI_J370);
  if (!sh || sh.getLastRow() < 2) return null;
  var row = sh.getRange(2, 1, 1, 6).getDisplayValues()[0];
  var title = String(row[1] || "").trim();
  var message = String(row[2] || "").trim();
  if (!title || !message) return null;
  var gatherStr = String(row[3] || "TRUE").trim().toUpperCase();
  var gatherRequired = gatherStr !== "FALSE" && gatherStr !== "0" && gatherStr !== "NO";
  var updatedAtNum = Number(row[5]);
  return {
    id: String(row[0] || "").trim() || "ann-sheet",
    title: title.slice(0, 80),
    message: message.slice(0, 600),
    gatherRequired: gatherRequired,
    updatedBy: String(row[4] || "").trim() || "MANAGER J370",
    updatedAt: !isNaN(updatedAtNum) && updatedAtNum > 0 ? updatedAtNum : Date.now()
  };
}

function saveAnnouncement_(rawAnn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getSpreadsheet_();
    var sh = findSheetFlexible_(ss, SHEET_INFORMASI_J370);
    if (!sh) {
      sh = ss.insertSheet(SHEET_INFORMASI_J370);
      sh.appendRow(["ID", "TITLE", "MESSAGE", "GATHER_REQUIRED", "UPDATED_BY", "UPDATED_AT"]);
    }
    if (!rawAnn || !rawAnn.title || !rawAnn.message) {
      if (sh.getLastRow() >= 2) {
        sh.getRange(2, 1, 1, 6).clearContent();
      }
      return null;
    }
    var clean = {
      id: String(rawAnn.id || ("ann-" + Date.now())).slice(0, 48),
      title: String(rawAnn.title || "").trim().slice(0, 80),
      message: String(rawAnn.message || "").trim().slice(0, 600),
      gatherRequired: rawAnn.gatherRequired !== false,
      updatedBy: String(rawAnn.updatedBy || "MANAGER J370").trim().slice(0, 40),
      updatedAt: Number(rawAnn.updatedAt) || Date.now()
    };
    sh.getRange(2, 1, 1, 6).setValues([[
      clean.id,
      clean.title,
      clean.message,
      clean.gatherRequired ? "TRUE" : "FALSE",
      clean.updatedBy,
      clean.updatedAt
    ]]);
    return clean;
  } finally {
    lock.releaseLock();
  }
}

function readAvatarOverrides_(ss) {
  var sh = ss.getSheetByName(SHEET_AVATAR_CUSTOM);
  if (!sh) return {};
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return {};
  var rows = sh.getRange(2, 1, lastRow - 1, 3).getValues();
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    var nik = normalizeNik_(rows[i][0]);
    var jsonStr = String(rows[i][2] || "").trim();
    if (!nik || !jsonStr) continue;
    try {
      map[nik] = sanitizeAvatar_(JSON.parse(jsonStr));
    } catch (e) {
      // Abaikan JSON rusak
    }
  }
  return map;
}

function saveAvatarOverride_(nik, name, cleanAvatar) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getSpreadsheet_();
    var sh = ss.getSheetByName(SHEET_AVATAR_CUSTOM);
    if (!sh) {
      sh = ss.insertSheet(SHEET_AVATAR_CUSTOM);
      sh.appendRow(["NIK", "NAMA_SMT", "AVATAR_JSON", "UPDATED_AT"]);
    }
    var lastRow = sh.getLastRow();
    var targetRow = -1;
    if (lastRow >= 2) {
      var niks = sh.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
      for (var i = 0; i < niks.length; i++) {
        if (normalizeNik_(niks[i][0]) === nik) {
          targetRow = i + 2;
          break;
        }
      }
    }
    var serialized = JSON.stringify(cleanAvatar);
    var nowIso = new Date().toISOString();
    if (targetRow > 0) {
      sh.getRange(targetRow, 1, 1, 4).setValues([[nik, name, serialized, nowIso]]);
    } else {
      sh.appendRow([nik, name, serialized, nowIso]);
    }
  } finally {
    lock.releaseLock();
  }
}

function sanitizeAvatar_(raw) {
  var src = raw && typeof raw === "object" ? raw : {};
  function pickStr(val, allowed, fallback) {
    return typeof val === "string" && allowed.indexOf(val) !== -1 ? val : fallback;
  }
  function pickHex(val, fallback) {
    var s = typeof val === "string" ? val.trim().toLowerCase() : "";
    return /^#[0-9a-f]{6}$/.test(s) ? s : fallback;
  }
  return {
    skin: pickHex(src.skin, "#eab586"),
    hairStyle: pickStr(src.hairStyle, ["short","spiky","anime_spiky","parted","long","hime_cut","mikey_hair","suneo_hair","inu_ears","moon_crest","ponytail","buns","odango","kitsune_ears","curly","mohawk","pompadour","bob","none"], "short"),
    hairColor: pickHex(src.hairColor, "#242024"),
    hatStyle: pickStr(src.hatStyle, ["none","straw_hat","white_bandana","pirate_tricorn","cowboy_ace","tophat_goggles","marine_cap","bear_hat","chopper_hat","perman_helmet","ninja_hood","shinobi_band","moon_tiara","copter_cap","cyber_helmet","cap","beanie","sunhat","wizard","crown","cowboy","headphones","hard_hat","sprout","party","beret"], "none"),
    hatColor: pickHex(src.hatColor, "#4c82d4"),
    eyeStyle: pickStr(src.eyeStyle, ["classic","happy","wink","scar_grin","white_stache","dragon_tattoo","shanks_scar","silver_beard","sukuna_marks","shinchan_face","hattori_face","kawaii","blindfold","sharingan","shades","glasses","visor","starry"], "classic"),
    accessory: pickStr(src.accessory, ["none","bisento","iron_pipe","flame_aura","axes","heart_aura","katana","magic_wand","kunai_pack","energy_aura","backpack","cape","wings","scarf","bowtie","guitar","jetpack"], "none"),
    accessoryColor: pickHex(src.accessoryColor, "#d9773b"),
    topStyle: pickStr(src.topStyle, ["tee","hoodie","jacket","pirate_vest","captain_coat","noble_coat","empress_gown","marine_coat","dragon_cloak","kuma_coat","beads_chest","toman_coat","inuyasha_haori","giant_tee","sailor_uniform","shinobi_cloak","sorcerer_coat","robo_pocket","overalls","striped","suit","tunic"], "hoodie"),
    topColor: pickHex(src.topColor, "#4c82d4"),
    bottomStyle: pickStr(src.bottomStyle, ["jeans","shorts","cuffed","skirt","cargo"], "jeans"),
    bottomColor: pickHex(src.bottomColor, "#364d73"),
    shoeColor: pickHex(src.shoeColor, "#262930")
  };
}

function buildManagerResumeAndTop3_(accountsStats, smtMainTargets, deptTargets, weeklyTargets, storeTargetFromApi) {
  var targetStore = Number(storeTargetFromApi || 0);
  var stdTargetPerSmt = 0;
  var explicitFurnTarget = 0;
  var explicitAccTarget = 0;

  for (var i = 0; i < smtMainTargets.length; i++) {
    var row = smtMainTargets[i];
    var lbl = String(row.label || "").toUpperCase();
    var val = Number(row.value || 0);
    if (lbl.indexOf("STORE") !== -1 || lbl.indexOf("TOKO") !== -1) {
      if (val > targetStore) targetStore = val;
    }
    if (lbl.indexOf("STD") !== -1 || lbl.indexOf("TARGET SMT") !== -1 || lbl.indexOf("STANDAR") !== -1) {
      if (val > 0) stdTargetPerSmt = val;
    }
    if (lbl.indexOf("FURN") !== -1 && lbl.indexOf("PRO") === -1 && val > 0) {
      explicitFurnTarget = val;
    }
    if (lbl.indexOf("ACC") !== -1 && val > 0) {
      explicitAccTarget = val;
    }
  }

  var deptTotalValueSum = 0;
  var deptPerSmtSum = 0;
  for (var d = 0; d < deptTargets.length; d++) {
    deptTotalValueSum += Number(deptTargets[d].totalValue || 0);
    deptPerSmtSum += Number(deptTargets[d].targetPerSmt || 0);
  }
  if (targetStore <= 0) {
    if (deptTotalValueSum > 0) {
      targetStore = deptTotalValueSum;
    } else {
      for (var m = 0; m < smtMainTargets.length; m++) {
        targetStore += Number(smtMainTargets[m].value || 0);
      }
    }
  }

  var weeklyTargetSum = 0;
  for (var w = 0; w < weeklyTargets.length; w++) {
    weeklyTargetSum += Number(weeklyTargets[w] || 0);
  }
  if (stdTargetPerSmt <= 0) {
    stdTargetPerSmt = deptPerSmtSum > 0 ? deptPerSmtSum : weeklyTargetSum;
  }

  var furnTarget80 = explicitFurnTarget > 0 ? explicitFurnTarget : Math.round(stdTargetPerSmt * 0.8);
  var accTarget20 = explicitAccTarget > 0 ? explicitAccTarget : Math.round(stdTargetPerSmt * 0.2);

  var mtdWeeklyTotal = 0;
  var mtdDeptTotal = 0;
  var mtdFurnAccTotal = 0;
  var stdCompliantList = [];
  var stdCompliantActualTotal = 0;
  var mixItems = [];
  var mixAchievedCount = 0;
  var mixAchievedActualTotal = 0;
  var rankedAll = [];

  for (var a = 0; a < accountsStats.length; a++) {
    var st = accountsStats[a];
    var wSum = Number(st.totalWeeklySales || 0);
    var dSum = 0;
    var dMap = st.deptSales || {};
    Object.keys(dMap).forEach(function (k) {
      dSum += Number(dMap[k] || 0);
    });
    var furn = Number(st.furniture || 0);
    var acc = Number(st.accessoris || 0);
    var furnAccSum = furn + acc;

    mtdWeeklyTotal += wSum;
    mtdDeptTotal += dSum;
    mtdFurnAccTotal += furnAccSum;

    var smtActual = Math.max(wSum, dSum);
    rankedAll.push({
      nik: st.nik,
      name: st.name,
      photoUrl: st.photoUrl || null,
      totalSales: smtActual,
      furnipro: st.furnipro,
      commser: st.commser
    });

    if (stdTargetPerSmt > 0 ? smtActual >= stdTargetPerSmt : smtActual > 0) {
      stdCompliantList.push({
        nik: st.nik,
        name: st.name,
        actual: smtActual
      });
      stdCompliantActualTotal += smtActual;
    }

    var mixMet = false;
    if (furnTarget80 > 0 && accTarget20 > 0) {
      mixMet = furn >= furnTarget80 && acc >= accTarget20;
    } else if (furn > 0 && acc > 0) {
      var mixTotal = furn + acc;
      mixMet = (furn / mixTotal) >= 0.8 || (acc / mixTotal) >= 0.2;
    }
    if (mixMet) {
      mixAchievedCount++;
      mixAchievedActualTotal += furnAccSum;
    }
    var posMix = Math.max(0, furn) + Math.max(0, acc);
    mixItems.push({
      nik: st.nik,
      name: st.name,
      furniture: furn,
      accessoris: acc,
      furnPct: posMix > 0 ? Math.round((Math.max(0, furn) / posMix) * 100) : 0,
      accPct: posMix > 0 ? Math.round((Math.max(0, acc) / posMix) * 100) : 0,
      status: mixMet ? "Tercapai" : "Belum Tercapai"
    });
  }

  stdCompliantList.sort(function (x, y) { return y.actual - x.actual; });
  rankedAll.sort(function (x, y) { return y.totalSales - x.totalSales; });
  var topPerformers = rankedAll.slice(0, 3).map(function (item, idx) {
    return {
      rank: idx + 1,
      nik: item.nik,
      name: item.name,
      photoUrl: item.photoUrl,
      totalSales: item.totalSales,
      furnipro: item.furnipro,
      commser: item.commser
    };
  });

  var weeklyRankings = [];
  for (var wi = 0; wi < 6; wi++) {
    var wTarget = Number(weeklyTargets[wi] || 0);
    var wTotalActual = 0;
    var wAchievers = 0;
    var wRows = [];
    for (var sIdx = 0; sIdx < accountsStats.length; sIdx++) {
      var sAcct = accountsStats[sIdx];
      var wEntry = sAcct.weeks && sAcct.weeks[wi] ? sAcct.weeks[wi] : null;
      var wSales = wEntry && wEntry.sales !== null ? Number(wEntry.sales) : 0;
      if (wSales > 0) wTotalActual += wSales;
      var acctWTarget = sAcct.weeklyTargets && sAcct.weeklyTargets[wi] ? Number(sAcct.weeklyTargets[wi]) : wTarget;
      var isHit = acctWTarget > 0 ? wSales >= acctWTarget : wSales > 0;
      if (isHit) wAchievers++;
      if (wSales > 0) {
        wRows.push({
          nik: sAcct.nik,
          name: sAcct.name,
          sales: wSales,
          achieved: isHit
        });
      }
    }
    wRows.sort(function (x, y) { return y.sales - x.sales; });
    weeklyRankings.push({
      week: wi + 1,
      label: "Week " + (wi + 1),
      target: wTarget,
      totalActual: wTotalActual,
      achieversCount: wAchievers,
      ranking: wRows
    });
  }
  weeklyRankings.sort(function (x, y) {
    if (y.totalActual !== x.totalActual) return y.totalActual - x.totalActual;
    return x.week - y.week;
  });

  var mtdStore = mtdDeptTotal > 0 ? mtdDeptTotal : (mtdWeeklyTotal > 0 ? mtdWeeklyTotal : mtdFurnAccTotal);

  return {
    topPerformers: topPerformers,
    managerResume: {
      targetStore: targetStore,
      mtdStore: mtdStore,
      stdTargetPerSmt: stdTargetPerSmt,
      stdCompliantCount: stdCompliantList.length,
      totalSmtCount: accountsStats.length,
      stdCompliantActualTotal: stdCompliantActualTotal,
      stdCompliantList: stdCompliantList,
      weeklyRankings: weeklyRankings,
      mix8020: {
        furnitureTarget80: furnTarget80,
        accessorisTarget20: accTarget20,
        achievedCount: mixAchievedCount,
        notAchievedCount: Math.max(0, accountsStats.length - mixAchievedCount),
        achievedActualTotal: mixAchievedActualTotal,
        items: mixItems
      }
    }
  };
}

function getDashboardApiPayload_() {
  var ss = getSpreadsheet_();
  var dataAkun = readDataAkunAndWeekly_(ss);
  var akunList = dataAkun.list;
  var weeklyByNik = dataAkun.weeklyByNik;
  var apiMaster = readApiMasterData_(ss, akunList);
  var weeklyTargetsRes = readTargetWeekly_(ss, akunList);
  var salesRes = readDeptSalesConsolidated_(ss, apiMaster.deptTargets, akunList);

  var propPass = PropertiesService.getScriptProperties().getProperty("MANAGER_PASSCODE");
  var mgrSheet = findSheetFlexible_(ss, SHEET_MANAGER);
  var managerConfigured = Boolean(
    (propPass && String(propPass).trim()) || (mgrSheet && mgrSheet.getLastRow() >= 2)
  );

  var smtStatsByNik = {};
  var accountsOut = [];

  for (var i = 0; i < akunList.length; i++) {
    var acct = akunList[i];
    var m = apiMaster.metricsByNik[acct.nik] || {};
    var weeks = weeklyByNik[acct.nik] || [];
    var totalWeeklySales = 0;
    var activeWeeksCount = 0;
    var bestWeekLabel = null;
    var bestWeekSales = 0;

    for (var w = 0; w < weeks.length; w++) {
      var wk = weeks[w];
      if (wk.sales !== null) {
        totalWeeklySales += wk.sales;
        activeWeeksCount++;
        if (wk.sales > bestWeekSales || bestWeekLabel === null) {
          bestWeekSales = wk.sales;
          bestWeekLabel = wk.label;
        }
      }
    }

    var furnipro = m.furnipro !== undefined && m.furnipro !== null ? m.furnipro : acct.fallbackFurnipro;
    var commser = m.commser !== undefined && m.commser !== null ? m.commser : acct.fallbackCommser;
    var furniture = m.furniture !== undefined && m.furniture !== null ? m.furniture : acct.fallbackFurniture;
    var accessoris = m.accessoris !== undefined && m.accessoris !== null ? m.accessoris : acct.fallbackAccessoris;
    var photoUrl = m.photoUrl || acct.photoUrl || null;
    var deptSales = salesRes.map[acct.nik] || {};
    var acctWeeklyTargets = weeklyTargetsRes.byNik[acct.nik] || weeklyTargetsRes.weeklyTargets;

    var statObj = {
      nik: acct.nik,
      name: acct.name,
      aliases: acct.aliases,
      furnipro: furnipro,
      commser: commser,
      furniture: furniture,
      accessoris: accessoris,
      photoUrl: photoUrl,
      weeks: weeks,
      weeklyTargets: acctWeeklyTargets,
      totalWeeklySales: totalWeeklySales,
      activeWeeksCount: activeWeeksCount,
      bestWeekLabel: bestWeekLabel,
      bestWeekSales: bestWeekLabel ? bestWeekSales : 0,
      deptSales: deptSales
    };

    smtStatsByNik[acct.nik] = statObj;
    accountsOut.push({
      nik: acct.nik,
      name: acct.name,
      aliases: acct.aliases,
      photoUrl: photoUrl
    });
  }

  var resumePkg = buildManagerResumeAndTop3_(
    Object.keys(smtStatsByNik).map(function (k) { return smtStatsByNik[k]; }),
    apiMaster.smtMainTargets,
    apiMaster.deptTargets,
    weeklyTargetsRes.weeklyTargets,
    apiMaster.storeTargetFromApi
  );

  return {
    ok: true,
    islandName: readIslandTitle_(ss),
    furniproTarget: TARGET_FURNIPRO,
    commserTarget: TARGET_COMMSER,
    masterPenjualanSynced: salesRes.synced,
    managerConfigured: managerConfigured,
    accounts: accountsOut,
    smtMainTargets: apiMaster.smtMainTargets,
    deptTargets: apiMaster.deptTargets,
    weeklyTargets: weeklyTargetsRes.weeklyTargets,
    weeklyStoreTargets: weeklyTargetsRes.weeklyStoreTargets,
    deptSalesByNik: salesRes.map,
    smtStatsByNik: smtStatsByNik,
    topPerformers: resumePkg.topPerformers,
    managerResume: resumePkg.managerResume,
    avatars: readAvatarOverrides_(ss),
    announcement: readAnnouncement_(ss),
    updatedAt: new Date().toISOString()
  };
}
