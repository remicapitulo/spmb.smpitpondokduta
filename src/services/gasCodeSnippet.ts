export const DEFAULT_SPREADSHEET_ID = "1sKTeUlnxa9aquB8rBZfULrx7ZUaP1v-7pFBzu5EW3m8";
export const DEFAULT_GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycby09NHcW7jTdpBWP048-F0drORorN3LSEfXy-vrF2wT4YVKaZATCJUVi6m2IV8ImxOK/exec";
export const DEFAULT_DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/16x-Gn6sgR9J6fqfx7Z64yw1pTUXgQzjw";

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * GOOGLE APPS SCRIPT (GAS) API - SPMB SMPIT PONDOK DUTA
 * Terhubung ke Google Spreadsheet ID: 1sKTeUlnxa9aquB8rBZfULrx7ZUaP1v-7pFBzu5EW3m8
 * Backend Database 9 Sheet (Termasuk Sheet "Setting", "Data Induk Sekolah" & Upload Drive)
 * =========================================================================
 */

const SPREADSHEET_ID = "1sKTeUlnxa9aquB8rBZfULrx7ZUaP1v-7pFBzu5EW3m8";
const DEFAULT_FOLDER_ID = "16x-Gn6sgR9J6fqfx7Z64yw1pTUXgQzjw";
const LEGACY_FOLDER_ID = "1jAcyugqheVYkOG-RnuuqQgeUMvfwrVEo";

const SHEET_SETTING = "Setting";
const SHEET_USERS = "Users";
const SHEET_SISWA = "Siswa";
const SHEET_DATA_INDUK = "Data Induk Sekolah";
const SHEET_OTM_NAME = "OTM";
const SHEET_DB_NAME = "Hasil_Wawancara";
const SHEET_SISWA_OBS = "Observasi_Siswa";
const SHEET_WAWANCARA_SISWA = "Wawancara_Siswa";
const SHEET_KELULUSAN = "Kelulusan";
const SHEET_PEMBIAYAAN = "Pembiayaan";

// Header Kolom Database Sheet "Kelulusan" (13 Kolom Resmi termasuk 3 Kolom Status Pengumuman per Baris Siswa)
const KELULUSAN_HEADERS = [
  "No Pendaftaran",
  "NISN",
  "Nama Lengkap",
  "Asal Sekolah",
  "Jalur",
  "Status Kelulusan",
  "Skor Akhir",
  "Pesan Pengumuman",
  "Jadwal Daftar Ulang",
  "Updated At",
  "Status Kirim Pesan",
  "Status Cek Seleksi",
  "Status Unduh SKHS"
];

// Header Kolom Database Sheet "Pembiayaan" (16 Kolom Resmi Rincian Daftar Ulang)
const PEMBIAYAAN_HEADERS = [
  "Kategori",
  "Ring",
  "Gelombang",
  "Gedung",
  "BPP",
  "Seragam",
  "Subtotal I",
  "Buku",
  "Outing Perkemahan",
  "KBM",
  "Komite",
  "OSIS",
  "Subtotal II",
  "SPP",
  "Total Biaya",
  "Catatan"
];

// Header Kolom Lengkap Biodata Siswa (Sesuai Struktur Form Biodata Lengkap & Data Induk - 65 Kolom)
const SISWA_HEADERS = [
  "No Pendaftaran",
  "Nama Lengkap",
  "Nama Panggilan",
  "NISN",
  "Jenis Kelamin",
  "Tempat Lahir",
  "Tanggal Lahir",
  "Agama",
  "Asal Sekolah",
  "Alamat",
  "Kelurahan",
  "Kecamatan",
  "Kota/Kabupaten",
  "No HP Ortu",
  "Nama Ayah",
  "Pekerjaan Ayah",
  "Penghasilan Ayah",
  "No HP Ayah",
  "Nama Ibu",
  "Pekerjaan Ibu",
  "Penghasilan Ibu",
  "No HP Ibu",
  "NIK Siswa",
  "Kewarganegaraan",
  "Anak Ke",
  "Jml Sdr Kandung",
  "Jml Sdr Tiri",
  "Jml Sdr Angkat",
  "Bahasa Sehari-hari",
  "Berat Badan (kg)",
  "Tinggi Badan (cm)",
  "Golongan Darah",
  "Penyakit Berat",
  "Kelainan Jasmani",
  "Bertempat Tinggal Pada",
  "Jarak ke Sekolah (km)",
  "Sarana Berangkat",
  "Masuk Sebagai",
  "Nomor Ijazah SD",
  "Kesenian",
  "Olahraga",
  "Organisasi",
  "Menerima Beasiswa",
  "Prestasi",
  "TTL Ayah",
  "Agama Ayah",
  "Pendidikan Ayah",
  "Alamat Ayah",
  "Email Ayah",
  "TTL Ibu",
  "Agama Ibu",
  "Pendidikan Ibu",
  "Alamat Ibu",
  "Email Ibu",
  "Nama Wali",
  "TTL Wali",
  "Agama Wali",
  "Pendidikan Wali",
  "Pekerjaan Wali",
  "Penghasilan Wali",
  "Alamat Wali",
  "No HP Wali",
  "Hubungan Wali",
  "JSON Biodata Lengkap",
  "Updated At"
];

// Header Kolom Lengkap Buku Induk Siswa (Standar Resmi Buku Induk Dikdasmen & Dapodik - TANPA JSON)
const DATA_INDUK_HEADERS = [
  "No Urut",
  "NIS / NISS",
  "NISN",
  "NIK Siswa",
  "No Pendaftaran",
  "Nama Lengkap Siswa",
  "Nama Panggilan",
  "Jenis Kelamin",
  "Tempat Lahir",
  "Tanggal Lahir",
  "Agama",
  "Kewarganegaraan",
  "Anak Ke",
  "Jml Saudara Kandung",
  "Jml Saudara Tiri",
  "Jml Saudara Angkat",
  "Bahasa Sehari-hari",
  "Berat Badan (kg)",
  "Tinggi Badan (cm)",
  "Golongan Darah",
  "Penyakit Berat Pernah Diderita",
  "Kelainan Jasmani",
  "Alamat Tempat Tinggal",
  "Kelurahan",
  "Kecamatan",
  "Kota / Kabupaten",
  "No Telepon / Handphone",
  "Bertempat Tinggal Pada",
  "Jarak ke Sekolah (km)",
  "Sarana Berangkat Sekolah",
  "Masuk Sebagai",
  "Asal Sekolah (SD/MI)",
  "Nomor Ijazah SD",
  "Kesenian",
  "Olahraga",
  "Organisasi",
  "Menerima Beasiswa",
  "Prestasi / Kejuaraan",
  "Nama Lengkap Ayah",
  "TTL Ayah",
  "Agama Ayah",
  "Pendidikan Terakhir Ayah",
  "Pekerjaan Ayah",
  "Penghasilan Ayah",
  "Alamat Ayah",
  "No HP / WhatsApp Ayah",
  "Email Ayah",
  "Status Perkawinan Ayah",
  "Nama Lengkap Ibu",
  "TTL Ibu",
  "Agama Ibu",
  "Pendidikan Terakhir Ibu",
  "Pekerjaan Ibu",
  "Penghasilan Ibu",
  "Alamat Ibu",
  "No HP / WhatsApp Ibu",
  "Email Ibu",
  "Status Perkawinan Ibu",
  "Nama Wali",
  "TTL Wali",
  "Agama Wali",
  "Pendidikan Wali",
  "Pekerjaan Wali",
  "Penghasilan Wali",
  "Alamat Wali",
  "No HP Wali",
  "Status Hubungan Wali",
  "Status Kelulusan",
  "Tahun Pelajaran",
  "Tanggal Diterima",
  "Catatan Khusus",
  "Updated At",
  "Link PDF Buku Induk"
];

function getSpreadsheet() {
  try {
    if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== "") {
      return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
    }
  } catch (e) {}
  return SpreadsheetApp.getActiveSpreadsheet();
}

function normalizeDriveFolderUrl(input) {
  var fallback = "https://drive.google.com/drive/folders/" + DEFAULT_FOLDER_ID;
  if (!input) return fallback;
  var str = String(input).trim();
  if (!str) return fallback;
  if (str.indexOf(LEGACY_FOLDER_ID) !== -1) return fallback;
  return str;
}

function extractDriveFolderId(input) {
  if (!input) return DEFAULT_FOLDER_ID;
  var str = String(input).trim();
  if (!str) return DEFAULT_FOLDER_ID;

  var extracted = str;
  if (str.indexOf("/folders/") !== -1) {
    var parts = str.split("/folders/");
    if (parts.length > 1) {
      var idPart = parts[1].split("/")[0].split("?")[0].split("&")[0].trim();
      if (idPart) extracted = idPart;
    }
  } else if (str.indexOf("id=") !== -1) {
    var idParts = str.split("id=");
    if (idParts.length > 1) {
      var cleanId = idParts[1].split("&")[0].split("/")[0].trim();
      if (cleanId) extracted = cleanId;
    }
  }

  if (!extracted || extracted === LEGACY_FOLDER_ID) {
    return DEFAULT_FOLDER_ID;
  }
  return extracted;
}

/**
 * Menghitung Tahun Pelajaran & Kode Folder 4 Digit SPMB secara otomatis (WIB / Asia/Jakarta).
 * Aturan pergantian bulan Agustus:
 * - Bulan Agustus s.d. Desember tahun Y -> SPMB Tahun Ajaran (Y+1)/(Y+2), kode folder misal Agustus 2026 -> "2728".
 * - Bulan Januari s.d. Juli tahun Y -> SPMB Tahun Ajaran Y/(Y+1), kode folder misal Jan-Jul 2027 -> "2728".
 */
function getSpmbAcademicYearInfo(dateObj) {
  var now = dateObj instanceof Date ? dateObj : new Date();
  var yearNum = Number(Utilities.formatDate(now, "Asia/Jakarta", "yyyy"));
  var monthNum = Number(Utilities.formatDate(now, "Asia/Jakarta", "MM"));
  var startYear = monthNum >= 8 ? (yearNum + 1) : yearNum;
  var endYear = startYear + 1;
  var folderCode = String(startYear).slice(-2) + String(endYear).slice(-2);
  return {
    academicYear: startYear + "/" + endYear,
    folderCode: folderCode,
    startYear: startYear,
    endYear: endYear
  };
}

/**
 * Mencari atau membuat subfolder di dalam parentFolder (pencarian case-insensitive agar tidak duplikat).
 */
function getOrCreateChildFolder(parentFolder, folderName) {
  var cleanName = String(folderName || "").trim();
  if (!cleanName) return parentFolder;

  // 1. Cek exact match (paling cepat)
  var exactIter = parentFolder.getFoldersByName(cleanName);
  if (exactIter.hasNext()) {
    return exactIter.next();
  }

  // 2. Cek case-insensitive agar folder seperti "2728" atau "Data Induk" tidak pernah terduplikasi
  var targetLower = cleanName.toLowerCase();
  var allFolders = parentFolder.getFolders();
  while (allFolders.hasNext()) {
    var f = allFolders.next();
    if (String(f.getName() || "").trim().toLowerCase() === targetLower) {
      return f;
    }
  }

  // 3. Buat folder baru secara otomatis jika belum ada
  return parentFolder.createFolder(cleanName);
}

/**
 * Menentukan nama subfolder menu secara otomatis berdasarkan menu asal atau prefix nama file.
 */
function inferMenuSubfolderInfo(menuFolder, filePrefix) {
  var explicitMenu = String(menuFolder || "").trim();
  var prefixUpper = String(filePrefix || "").trim().toUpperCase();

  if (
    !explicitMenu &&
    (prefixUpper.indexOf("LOGO_SEKOLAH") === 0 || prefixUpper.indexOf("FOTO_BADGE") === 0)
  ) {
    return { isSchoolAsset: true, subFolderName: "Header & Logo" };
  }

  if (explicitMenu) {
    var cleanMenu = explicitMenu.replace(/[\\\\/:*?"<>|]/g, " ").replace(/\\s+/g, " ").trim();
    if (cleanMenu.toLowerCase() === "header & logo" || cleanMenu.toLowerCase() === "aset sekolah") {
      return { isSchoolAsset: true, subFolderName: "Header & Logo" };
    }
    return { isSchoolAsset: false, subFolderName: cleanMenu };
  }

  if (prefixUpper.indexOf("BUKU_INDUK") === 0 || prefixUpper.indexOf("COVER_RAPOR") === 0) {
    return { isSchoolAsset: false, subFolderName: "Data Induk" };
  }
  if (prefixUpper.indexOf("HASIL_WAWANCARA") === 0) {
    return { isSchoolAsset: false, subFolderName: "Wawancara Orang Tua" };
  }
  if (prefixUpper.indexOf("LEMBAR_OBSERVASI") === 0) {
    return { isSchoolAsset: false, subFolderName: "Observasi & Penilaian Murid" };
  }
  if (prefixUpper.indexOf("TES_POTENSI") === 0 || prefixUpper.indexOf("TPA_") === 0) {
    return { isSchoolAsset: false, subFolderName: "Tes Potensi Murid" };
  }
  if (prefixUpper.indexOf("SURAT_KETERANGAN") === 0 || prefixUpper.indexOf("SKHS_") === 0) {
    return { isSchoolAsset: false, subFolderName: "Kelulusan" };
  }
  if (prefixUpper.indexOf("KARTU_PESERTA") === 0) {
    return { isSchoolAsset: false, subFolderName: "Kartu Peserta" };
  }
  return { isSchoolAsset: false, subFolderName: "Dokumen SPMB" };
}

/**
 * Mengarahkan penyimpanan file ke struktur otomatis:
 * - Dokumen PDF SPMB: [Folder Utama] / [Tahun Ajaran mis. 2728] / [Subfolder Menu mis. Data Induk]
 * - Aset Sekolah (Logo/Badge): [Folder Utama] / Header & Logo
 */
function resolveTargetDriveFolder(rootFolderLinkOrId, menuFolder, filePrefix) {
  var rootFolderId = extractDriveFolderId(rootFolderLinkOrId || DEFAULT_FOLDER_ID);
  var rootFolder = DriveApp.getFolderById(rootFolderId);
  var tpInfo = getSpmbAcademicYearInfo();
  var subInfo = inferMenuSubfolderInfo(menuFolder, filePrefix);

  if (subInfo.isSchoolAsset) {
    var assetFolder = getOrCreateChildFolder(rootFolder, subInfo.subFolderName);
    return {
      folder: assetFolder,
      rootFolderId: rootFolderId,
      yearCode: tpInfo.folderCode,
      academicYear: tpInfo.academicYear,
      subFolderName: subInfo.subFolderName,
      folderPath: subInfo.subFolderName
    };
  }

  var yearFolder = getOrCreateChildFolder(rootFolder, tpInfo.folderCode);
  var menuSubFolder = getOrCreateChildFolder(yearFolder, subInfo.subFolderName);
  return {
    folder: menuSubFolder,
    rootFolderId: rootFolderId,
    yearCode: tpInfo.folderCode,
    academicYear: tpInfo.academicYear,
    subFolderName: subInfo.subFolderName,
    folderPath: tpInfo.folderCode + "/" + subInfo.subFolderName
  };
}

/**
 * Mengunggah gambar atau PDF Base64 langsung ke dalam Folder Google Drive
 * dengan struktur otomatis [Folder Utama] / [Tahun Ajaran] / [Subfolder Menu].
 */
function uploadImageToDriveFolder(base64DataUrl, filePrefix, folderLinkOrId, menuFolder) {
  if (!base64DataUrl || typeof base64DataUrl !== "string" || (!base64DataUrl.startsWith("data:image/") && !base64DataUrl.startsWith("data:application/pdf"))) {
    return null;
  }
  try {
    const targetInfo = resolveTargetDriveFolder(folderLinkOrId || DEFAULT_FOLDER_ID, menuFolder, filePrefix);
    const folder = targetInfo.folder;

    const parts = base64DataUrl.split(",");
    if (parts.length < 2) return null;
    const header = parts[0];
    const base64Str = parts[1];

    let mimeType = "image/jpeg";
    let ext = "jpg";
    if (header.indexOf("application/pdf") !== -1) {
      mimeType = "application/pdf";
      ext = "pdf";
    } else if (header.indexOf("image/png") !== -1) {
      mimeType = "image/png";
      ext = "png";
    } else if (header.indexOf("image/webp") !== -1) {
      mimeType = "image/webp";
      ext = "webp";
    }

    const fileName = filePrefix.indexOf("." + ext) !== -1
      ? filePrefix
      : ((filePrefix.indexOf("Hasil_Wawancara") === 0 || filePrefix.indexOf("Surat_Keterangan") === 0 || filePrefix.indexOf("Lembar_") === 0 || filePrefix.indexOf("Kartu_Peserta") === 0 || filePrefix.indexOf("Buku_Induk") === 0 || filePrefix.indexOf("Cover_Rapor") === 0)
          ? (filePrefix + "." + ext)
          : (filePrefix + "_SMPIT_Pondok_Duta." + ext));

    try {
      const existingFiles = folder.getFilesByName(fileName);
      while (existingFiles.hasNext()) {
        existingFiles.next().setTrashed(true);
      }
    } catch (cleanupErr) {}

    const decoded = Utilities.base64Decode(base64Str);
    const blob = Utilities.newBlob(decoded, mimeType, fileName);
    const file = folder.createFile(blob);
    const fileId = file.getId();
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (shareErr) {}

    return {
      fileId: fileId,
      fileName: fileName,
      folderPath: targetInfo.folderPath,
      imageUrl: "https://lh3.googleusercontent.com/d/" + fileId,
      thumbnailUrl: "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1200",
      driveViewUrl: "https://drive.google.com/file/d/" + fileId + "/view"
    };
  } catch (err) {
    return null;
  }
}

function safeCellString(val) {
  const str = String(val === undefined || val === null ? "" : val);
  if (str.length > 48500) {
    return str.substring(0, 48500);
  }
  return str;
}

function parseToValidDate(val) {
  if (val === undefined || val === null || val === "") return null;
  if (Object.prototype.toString.call(val) === "[object Date]") {
    return isNaN(val.getTime()) ? null : val;
  }
  if (typeof val === "number") {
    var dNum = new Date(val);
    return isNaN(dNum.getTime()) ? null : dNum;
  }
  var str = String(val).trim();
  if (!str || str === "-") return null;

  // 1. Format Indonesia: dd/MM/yyyy HH:mm:ss atau dd-MM-yyyy HH:mm:ss (mendukung pemisah : atau .)
  var mDmyTime = str.match(/^(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{4})(?:[\\s,]+(\\d{1,2})[:\\.](\\d{1,2})(?:[:\\.](\\d{1,2}))?)?/);
  if (mDmyTime) {
    var day = parseInt(mDmyTime[1], 10);
    var month = parseInt(mDmyTime[2], 10);
    var year = parseInt(mDmyTime[3], 10);
    var hr = mDmyTime[4] !== undefined ? parseInt(mDmyTime[4], 10) : 0;
    var min = mDmyTime[5] !== undefined ? parseInt(mDmyTime[5], 10) : 0;
    var sec = mDmyTime[6] !== undefined ? parseInt(mDmyTime[6], 10) : 0;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      var isoWib = year + "-" +
        (month < 10 ? "0" + month : month) + "-" +
        (day < 10 ? "0" + day : day) + "T" +
        (hr < 10 ? "0" + hr : hr) + ":" +
        (min < 10 ? "0" + min : min) + ":" +
        (sec < 10 ? "0" + sec : sec) + "+07:00";
      var dWib = new Date(isoWib);
      if (!isNaN(dWib.getTime())) return dWib;
    }
  }

  // 2. Format YYYY-MM-DD tanpa jam
  var mYmdOnly = str.match(/^(\\d{4})[\\/\\-](\\d{1,2})[\\/\\-](\\d{1,2})$/);
  if (mYmdOnly) {
    var y = parseInt(mYmdOnly[1], 10);
    var m = parseInt(mYmdOnly[2], 10);
    var d = parseInt(mYmdOnly[3], 10);
    var dYmd = new Date(y + "-" + (m < 10 ? "0" + m : m) + "-" + (d < 10 ? "0" + d : d) + "T00:00:00+07:00");
    if (!isNaN(dYmd.getTime())) return dYmd;
  }

  // 3. Format ISO 8601 (2026-11-07T21:18:19.035Z) atau JS Date String (GMT+0700...)
  var parsed = new Date(str);
  if (!isNaN(parsed.getTime())) return parsed;

  return null;
}

function formatDateTimeWib(val) {
  var d = parseToValidDate(val) || new Date();
  return Utilities.formatDate(d, "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss");
}

function formatDateOnlyWib(val) {
  if (val === undefined || val === null || val === "") return "";
  var str = String(val).trim();
  if (!str || str === "-") return str;
  var d = parseToValidDate(val);
  if (d) {
    return Utilities.formatDate(d, "Asia/Jakarta", "dd/MM/yyyy");
  }
  return str;
}

function sanitizeCellDateOrString(v) {
  if (v === undefined || v === null) return "";
  if (Object.prototype.toString.call(v) === "[object Date]") {
    var h = v.getHours();
    var m = v.getMinutes();
    var s = v.getSeconds();
    if (h === 0 && m === 0 && s === 0 && v.getFullYear() < 2024) {
      return formatDateOnlyWib(v);
    }
    return formatDateTimeWib(v);
  }
  if (typeof v === "string") {
    var trimmed = v.trim();
    if (/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}/.test(trimmed)) {
      return formatDateTimeWib(trimmed);
    }
    if (/^\\d{4}-\\d{2}-\\d{2}$/.test(trimmed)) {
      return formatDateOnlyWib(trimmed);
    }
    if (trimmed.indexOf("GMT+") !== -1 || trimmed.indexOf("GMT-") !== -1 || trimmed.indexOf("Western Indonesia Time") !== -1) {
      if (trimmed.indexOf("00:00:00") !== -1) {
        return formatDateOnlyWib(trimmed);
      }
      return formatDateTimeWib(trimmed);
    }
    return safeCellString(v);
  }
  return v;
}

function safeJsonRecordString(rec) {
  if (!rec || typeof rec !== "object") return "";
  var copy = Object.assign({}, rec);
  if (copy.createdAt) copy.createdAt = formatDateTimeWib(copy.createdAt);
  if (copy.updatedAt) copy.updatedAt = formatDateTimeWib(copy.updatedAt);
  if (copy.signedFromHpAt) copy.signedFromHpAt = formatDateTimeWib(copy.signedFromHpAt);
  if (copy.tanggalLahir) copy.tanggalLahir = formatDateOnlyWib(copy.tanggalLahir);
  var str = JSON.stringify(copy);
  if (str.length <= 48000) return str;
  if (copy.ttdPewawancaraBase64 && copy.ttdPewawancaraBase64.length > 5000) {
    copy.ttdPewawancaraBase64 = "";
    str = JSON.stringify(copy);
    if (str.length <= 48000) return str;
  }
  if (copy.ttdOrtuBase64 && copy.ttdOrtuBase64.length > 25000) {
    copy.ttdOrtuBase64 = "";
    str = JSON.stringify(copy);
  }
  return str;
}

/**
 * Memperbaiki dan menormalisasi format tanggal & jam di SELURUH Sheet Database tanpa terkecuali.
 */
function normalizeAllSheetsDateTime(ss) {
  var targetSs = ss || getSpreadsheet();
  var allSheets = targetSs.getSheets();
  var updatedSheets = [];

  for (var sIdx = 0; sIdx < allSheets.length; sIdx++) {
    var sheet = allSheets[sIdx];
    var sheetName = sheet.getName();
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    var startRow = sheetName === SHEET_OTM_NAME ? 3 : 2;
    if (lastRow < startRow || lastCol < 1) continue;

    var range = sheet.getRange(1, 1, lastRow, lastCol);
    var values = range.getValues();
    var headers = values[sheetName === SHEET_OTM_NAME ? 1 : 0] || [];
    var sheetChanged = false;

    for (var r = startRow - 1; r < values.length; r++) {
      var row = values[r];
      for (var c = 0; c < row.length; c++) {
        var cellVal = row[c];
        if (cellVal === undefined || cellVal === null || cellVal === "") continue;

        var headerName = String(headers[c] || "").trim().toLowerCase();
        var isDateOnlyCol =
          headerName === "tanggal lahir" ||
          headerName === "tanggal diterima";
        var isDateTimeCol =
          headerName === "timestamp" ||
          headerName === "created at" ||
          headerName === "updated at";
        var isStatusPengumumanCol =
          headerName === "status kirim pesan" ||
          headerName === "status cek seleksi" ||
          headerName === "status unduh skhs";

        if (typeof cellVal === "string") {
          var trimmed = cellVal.trim();
          if (trimmed.indexOf("{") === 0) {
            try {
              var parsedJson = JSON.parse(trimmed);
              var jsonModified = false;
              if (parsedJson && typeof parsedJson === "object") {
                if (parsedJson.createdAt && (/^\\d{4}-\\d{2}-\\d{2}T/.test(String(parsedJson.createdAt)) || String(parsedJson.createdAt).indexOf("GMT") !== -1)) {
                  parsedJson.createdAt = formatDateTimeWib(parsedJson.createdAt);
                  jsonModified = true;
                }
                if (parsedJson.updatedAt && (/^\\d{4}-\\d{2}-\\d{2}T/.test(String(parsedJson.updatedAt)) || String(parsedJson.updatedAt).indexOf("GMT") !== -1)) {
                  parsedJson.updatedAt = formatDateTimeWib(parsedJson.updatedAt);
                  jsonModified = true;
                }
                if (parsedJson.signedFromHpAt && (/^\\d{4}-\\d{2}-\\d{2}T/.test(String(parsedJson.signedFromHpAt)) || String(parsedJson.signedFromHpAt).indexOf("GMT") !== -1)) {
                  parsedJson.signedFromHpAt = formatDateTimeWib(parsedJson.signedFromHpAt);
                  jsonModified = true;
                }
                if (parsedJson.tanggalLahir && (String(parsedJson.tanggalLahir).indexOf("GMT") !== -1 || /^\\d{4}-\\d{2}-\\d{2}/.test(String(parsedJson.tanggalLahir)))) {
                  parsedJson.tanggalLahir = formatDateOnlyWib(parsedJson.tanggalLahir);
                  jsonModified = true;
                }
                if (jsonModified) {
                  values[r][c] = safeJsonRecordString(parsedJson);
                  sheetChanged = true;
                }
              }
            } catch (e) {}
            continue;
          }

          if (isStatusPengumumanCol && trimmed.toUpperCase().indexOf("SUDAH") === 0) {
            var normStatus = formatStatusPengumumanCell(trimmed);
            if (normStatus !== trimmed) {
              values[r][c] = normStatus;
              sheetChanged = true;
            }
            continue;
          }

          var isIsoDateTime = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}/.test(trimmed);
          var isIsoDateOnly = /^\\d{4}-\\d{2}-\\d{2}$/.test(trimmed);
          var isGmtDateStr = trimmed.indexOf("GMT+") !== -1 || trimmed.indexOf("GMT-") !== -1 || trimmed.indexOf("Western Indonesia Time") !== -1;

          if (isDateOnlyCol && (isIsoDateTime || isIsoDateOnly || isGmtDateStr || /^\\d{1,2}-\\d{1,2}-\\d{4}$/.test(trimmed))) {
            var formattedD = formatDateOnlyWib(trimmed);
            if (formattedD && formattedD !== trimmed) {
              values[r][c] = "'" + formattedD;
              sheetChanged = true;
            }
          } else if (isDateTimeCol || isIsoDateTime || isGmtDateStr) {
            if (isGmtDateStr && trimmed.indexOf("00:00:00") !== -1 && !isDateTimeCol) {
              var formattedBirth = formatDateOnlyWib(trimmed);
              if (formattedBirth && formattedBirth !== trimmed) {
                values[r][c] = "'" + formattedBirth;
                sheetChanged = true;
              }
            } else {
              var formattedDt = formatDateTimeWib(trimmed);
              if (formattedDt && formattedDt !== trimmed) {
                values[r][c] = "'" + formattedDt;
                sheetChanged = true;
              }
            }
          }
        } else if (Object.prototype.toString.call(cellVal) === "[object Date]") {
          if (isDateOnlyCol || (cellVal.getHours() === 0 && cellVal.getMinutes() === 0 && cellVal.getSeconds() === 0 && !isDateTimeCol)) {
            values[r][c] = "'" + formatDateOnlyWib(cellVal);
            sheetChanged = true;
          } else {
            values[r][c] = "'" + formatDateTimeWib(cellVal);
            sheetChanged = true;
          }
        }
      }
    }

    if (sheetChanged) {
      range.setValues(values);
      updatedSheets.push(sheetName);
    }
  }

  return {
    success: true,
    updatedSheets: updatedSheets,
    message: "Format tanggal dan jam pada seluruh sheet berhasil diperbaiki (dd/MM/yyyy HH:mm:ss WIB)."
  };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// =========================================================================
// HIGH-PERFORMANCE ENGINE CACHING (CacheService RAM Server Google)
// Mempercepat pembacaan data hingga 10x - 20x lipat (< 200 milidetik!)
// =========================================================================
const CACHE_KEY_PREFIX = "SPMB_PD_V2_";
const CACHE_TTL_SECONDS = 1800; // 30 Menit di RAM Cache Google

function getAppCache(key) {
  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get(CACHE_KEY_PREFIX + key);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {}
  return null;
}

function setAppCache(key, dataObj) {
  try {
    const cache = CacheService.getScriptCache();
    const str = JSON.stringify(dataObj);
    // Limit CacheService per key adalah 100 KB
    if (str && str.length < 95000) {
      cache.put(CACHE_KEY_PREFIX + key, str, CACHE_TTL_SECONDS);
    }
  } catch (e) {}
}

function clearAppCache() {
  try {
    const cache = CacheService.getScriptCache();
    cache.removeAll([
      CACHE_KEY_PREFIX + "ALL_DATA",
      CACHE_KEY_PREFIX + "STUDENT_LIST",
      CACHE_KEY_PREFIX + "DATA_INDUK",
      CACHE_KEY_PREFIX + "SETTINGS"
    ]);
  } catch (e) {}
}

/**
 * Membuat dan memastikan seluruh 9 Sheet Database beserta header kolom lengkap.
 */
function setupSheets(customHeadersMap) {
  const ss = getSpreadsheet();
  const createdSheets = [];
  const updatedHeaders = [];

  function ensureSheet(name, headers, headerRowIndex) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      createdSheets.push(name);
    }
    const hRow = headerRowIndex || 1;
    if (!headers || headers.length === 0) return sheet;

    const lastCol = sheet.getLastColumn();
    const lastRow = sheet.getLastRow();

    if (lastRow < hRow) {
      // Sheet baru atau belum ada baris header
      sheet.getRange(hRow, 1, 1, headers.length).setValues([headers]);
      const headerRange = sheet.getRange(hRow, 1, 1, headers.length);
      headerRange.setBackground("#065f46");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
      sheet.setFrozenRows(hRow);
      updatedHeaders.push(name);
      return sheet;
    }

    // Sheet sudah ada: periksa apakah header baris hRow berbeda dengan target headers
    const colsToRead = Math.max(lastCol, headers.length);
    let existingHeaders = [];
    if (colsToRead > 0) {
      existingHeaders = sheet.getRange(hRow, 1, 1, colsToRead).getValues()[0] || [];
    }

    let needsUpdate = false;
    if (existingHeaders.length < headers.length) {
      needsUpdate = true;
    } else {
      for (let i = 0; i < headers.length; i++) {
        const cur = String(existingHeaders[i] || "").trim();
        const tgt = String(headers[i] || "").trim();
        if (cur !== tgt) {
          needsUpdate = true;
          break;
        }
      }
    }

    if (needsUpdate) {
      // Jika kolom lama lebih banyak dari target baru, bersihkan sel header yang tidak terpakai
      if (lastCol > headers.length) {
        sheet.getRange(hRow, headers.length + 1, 1, lastCol - headers.length).clearContent().setBackground("#ffffff");
      }
      sheet.getRange(hRow, 1, 1, headers.length).setValues([headers]);
      const headerRange = sheet.getRange(hRow, 1, 1, headers.length);
      headerRange.setBackground("#065f46");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
      sheet.setFrozenRows(hRow);
      updatedHeaders.push(name);
    }

    return sheet;
  }

  // 1. Sheet Setting
  const settingSheet = ensureSheet(SHEET_SETTING, [
    "Key Pengaturan", "Nilai / Link / Data", "Keterangan", "Updated At"
  ]);
  if (settingSheet.getLastRow() === 1) {
    const nowIso = formatDateTimeWib(new Date());
    settingSheet.appendRow([
      "DRIVE_FOLDER_LINK",
      "https://drive.google.com/drive/folders/" + DEFAULT_FOLDER_ID,
      "Link Folder Google Drive untuk menyimpan PDF hasil wawancara, Logo & Foto Badge",
      nowIso
    ]);
    settingSheet.appendRow([
      "LOGO_URL",
      "",
      "Link Google Drive / Data Gambar Logo Sekolah SMPIT Pondok Duta",
      nowIso
    ]);
    settingSheet.appendRow([
      "HERO_PHOTO_URL",
      "",
      "Link Google Drive / Data Gambar Foto Badge di Halaman Beranda",
      nowIso
    ]);
    settingSheet.appendRow([
      "HERO_CROP_MODE",
      "cutout",
      "Mode tampilan foto badge di Beranda (cutout / full)",
      nowIso
    ]);
    settingSheet.appendRow([
      "KEPALA_SEKOLAH_NAMA",
      "ABU HARIPIN, M.Pd",
      "Nama Lengkap & Gelar Kepala Sekolah (Acuan seluruh unduhan PDF)",
      nowIso
    ]);
    settingSheet.appendRow([
      "KEPALA_SEKOLAH_NIK",
      "03.13.01.13",
      "NIK (Nomor Induk Karyawan) Kepala Sekolah",
      nowIso
    ]);
    settingSheet.appendRow([
      "TANGGAL_PENGESAHAN",
      "22 Desember 2027",
      "Tanggal Pengesahan (Acuan cetak Cover Rapor & Dokumen Resmi)",
      nowIso
    ]);
  } else {
    // Pastikan baris DRIVE_FOLDER_LINK terbaru, KEPALA_SEKOLAH_NAMA, KEPALA_SEKOLAH_NIK, dan TANGGAL_PENGESAHAN selalu sinkron di Sheet Setting
    const existingSettingRows = settingSheet.getDataRange().getValues();
    let hasKepsekNama = false;
    let hasKepsekNik = false;
    let hasTglPengesahan = false;
    const nowIso = formatDateTimeWib(new Date());
    for (let r = 1; r < existingSettingRows.length; r++) {
      const k = String(existingSettingRows[r][0] || "").trim();
      const v = String(existingSettingRows[r][1] || "").trim();
      if (k === "DRIVE_FOLDER_LINK" && (!v || v.indexOf(LEGACY_FOLDER_ID) !== -1)) {
        settingSheet.getRange(r + 1, 2).setValue("https://drive.google.com/drive/folders/" + DEFAULT_FOLDER_ID);
        settingSheet.getRange(r + 1, 4).setValue(nowIso);
      }
      if (k === "KEPALA_SEKOLAH_NAMA") hasKepsekNama = true;
      if (k === "KEPALA_SEKOLAH_NIK") hasKepsekNik = true;
      if (k === "TANGGAL_PENGESAHAN") hasTglPengesahan = true;
    }
    if (!hasKepsekNama) {
      settingSheet.appendRow([
        "KEPALA_SEKOLAH_NAMA",
        "ABU HARIPIN, M.Pd",
        "Nama Lengkap & Gelar Kepala Sekolah (Acuan seluruh unduhan PDF)",
        nowIso
      ]);
    }
    if (!hasKepsekNik) {
      settingSheet.appendRow([
        "KEPALA_SEKOLAH_NIK",
        "03.13.01.13",
        "NIK (Nomor Induk Karyawan) Kepala Sekolah",
        nowIso
      ]);
    }
    if (!hasTglPengesahan) {
      settingSheet.appendRow([
        "TANGGAL_PENGESAHAN",
        "22 Desember 2027",
        "Tanggal Pengesahan (Acuan cetak Cover Rapor & Dokumen Resmi)",
        nowIso
      ]);
    }
  }

  // 2. Sheet Users
  ensureSheet(SHEET_USERS, [
    "ID User", "Kode Pendaftaran", "Nama Siswa / Pengguna", "Nama Orang Tua / Ket",
    "Sekolah Asal", "Nomor HP", "Email", "Role", "Jabatan", "Created At"
  ]);

  // 3. Sheet Siswa (Gunakan SISWA_HEADERS 65 kolom lengkap atau custom headers dari web app)
  const activeSiswaHeaders = (customHeadersMap && customHeadersMap.Siswa) || SISWA_HEADERS;
  ensureSheet(SHEET_SISWA, activeSiswaHeaders);

  // 4. Sheet Data Induk Sekolah (RESMI - SELURUH KOLOM LENGKAP TANPA JSON)
  const activeDataIndukHeaders = (customHeadersMap && customHeadersMap.DataInduk) || DATA_INDUK_HEADERS;
  ensureSheet(SHEET_DATA_INDUK, activeDataIndukHeaders);

  // 5. Sheet OTM
  let otmSheet = ss.getSheetByName(SHEET_OTM_NAME);
  if (!otmSheet) {
    otmSheet = ss.insertSheet(SHEET_OTM_NAME);
    createdSheets.push(SHEET_OTM_NAME);
  }
  const otmHeaders = [
    "No Pendaftaran", "Nama Lengkap Siswa", "Nama Panggilan", "Jenis Kelamin",
    "Asal Sekolah", "NISN", "Nama Ayah", "Nama Ibu", "No HP WhatsApp", "Timestamp"
  ];
  for (let q = 1; q <= 35; q++) {
    otmHeaders.push("Q" + q + " (Ref Index " + (q + 9) + ")");
  }
  if (otmSheet.getLastRow() === 0) {
    otmSheet.appendRow(["DATABASE KUESIONER WAWANCARA ORANG TUA (OTM) - SPMB SMPIT PONDOK DUTA"]);
    otmSheet.appendRow(otmHeaders);
    const hRange = otmSheet.getRange(2, 1, 1, otmHeaders.length);
    hRange.setBackground("#065f46");
    hRange.setFontColor("#ffffff");
    hRange.setFontWeight("bold");
    otmSheet.setFrozenRows(2);
    updatedHeaders.push(SHEET_OTM_NAME);
  } else {
    // Selalu pastikan baris 2 OTM sinkron dengan otmHeaders
    otmSheet.getRange(2, 1, 1, otmHeaders.length).setValues([otmHeaders]);
    const hRange = otmSheet.getRange(2, 1, 1, otmHeaders.length);
    hRange.setBackground("#065f46");
    hRange.setFontColor("#ffffff");
    hRange.setFontWeight("bold");
    otmSheet.setFrozenRows(2);
  }

  // 6. Sheet Hasil_Wawancara
  ensureSheet(SHEET_DB_NAME, [
    "Timestamp", "ID Siswa", "Nama Siswa", "Nama Panggilan",
    "Kesimpulan / Catatan Khusus", "Pewawancara", "Link PDF",
    "Status Wawancara", "TTD Ortu Signed", "JSON Detail Hasil"
  ]);

  // 7. Sheet Observasi_Siswa (Kolom T-Y ditambahkan di akhir agar 100% kompatibel dengan baris data lama A-S)
  ensureSheet(SHEET_SISWA_OBS, [
    "Timestamp", "ID Siswa", "Nama Siswa", "Nama Penguji",
    "Nilai Tahsin", "Catatan Tahsin",
    "Nilai Tahfidz", "Juz Diuji", "Catatan Tahfidz",
    "Nilai Karakter", "Catatan Karakter",
    "Nilai Akademik", "Catatan Akademik",
    "Total Skor", "Rata-Rata", "Rekomendasi", "Catatan Penguji", "Link PDF", "JSON Detail Observasi",
    "Nilai Matematika", "Nilai IPA", "Nilai Bahasa Indonesia", "Nilai Bahasa Inggris",
    "Nilai Psikotes", "Catatan Psikotes"
  ]);

  // 8. Sheet Wawancara_Siswa
  ensureSheet(SHEET_WAWANCARA_SISWA, [
    "Timestamp", "No Pendaftaran", "Nama Lengkap", "Asal Sekolah",
    "Motivasi Masuk", "Target Hafalan", "JSON Detail Asesmen",
    "Status Jadwal TPA", "Waktu Buka TPA", "Waktu Tutup TPA"
  ]);

  // 9. Sheet Kelulusan (13 Kolom Resmi termasuk 3 Kolom Status Pengumuman per Baris Siswa)
  const activeKelulusanHeaders = (customHeadersMap && customHeadersMap.Kelulusan) || KELULUSAN_HEADERS;
  const lulusSheet = ensureSheet(SHEET_KELULUSAN, activeKelulusanHeaders);

  // Migrasi & pembersihan otomatis jika ada sisa baris __TRACKING_PENGUMUMAN__ lama di Sheet Wawancara_Siswa
  let legacyTrackingMap = {};
  try {
    const wsSheet = ss.getSheetByName(SHEET_WAWANCARA_SISWA);
    if (wsSheet && wsSheet.getLastRow() >= 2) {
      const wsRows = wsSheet.getDataRange().getValues();
      for (let r = wsRows.length - 1; r >= 1; r--) {
        if (String(wsRows[r][1] || "").trim() === "__TRACKING_PENGUMUMAN__") {
          const jsonStr = String(wsRows[r][6] || "");
          if (jsonStr) {
            try {
              const parsedWs = JSON.parse(jsonStr);
              if (parsedWs && parsedWs.kegiatanWaktuLuang) {
                legacyTrackingMap = JSON.parse(parsedWs.kegiatanWaktuLuang) || {};
              }
            } catch (e) {}
          }
          wsSheet.deleteRow(r + 1);
        }
      }
    }
  } catch (cleanErr) {}

  // Pastikan setiap baris siswa di Sheet Kelulusan memiliki nilai default "BELUM" pada 3 kolom status jika masih kosong
  try {
    if (lulusSheet && lulusSheet.getLastRow() >= 2) {
      const lRows = lulusSheet.getDataRange().getValues();
      for (let r = 1; r < lRows.length; r++) {
        const noPend = String(lRows[r][0] || "").trim().toUpperCase();
        if (!noPend) continue;
        const leg = legacyTrackingMap[noPend] || {};
        let colK = String(lRows[r][10] || "").trim();
        let colL = String(lRows[r][11] || "").trim();
        let colM = String(lRows[r][12] || "").trim();
        let changed = false;
        if (!colK) {
          colK = leg.sentAt ? formatStatusPengumumanCell(leg.sentAt) : "BELUM";
          changed = true;
        }
        if (!colL) {
          colL = leg.cekSeleksiAt ? formatStatusPengumumanCell(leg.cekSeleksiAt) : "BELUM";
          changed = true;
        }
        if (!colM) {
          colM = leg.unduhSkhsAt ? formatStatusPengumumanCell(leg.unduhSkhsAt) : "BELUM";
          changed = true;
        }
        if (changed) {
          lulusSheet.getRange(r + 1, 11, 1, 3).setValues([[colK, colL, colM]]);
        }
      }
    }
  } catch (lulusMigErr) {}

  // 10. Sheet Pembiayaan (Rincian Biaya Daftar Ulang Resmi - 16 Kolom)
  const activePembiayaanHeaders = (customHeadersMap && customHeadersMap.Pembiayaan) || PEMBIAYAAN_HEADERS;
  ensureSheet(SHEET_PEMBIAYAAN, activePembiayaanHeaders);

  // Migrasi otomatis baris di Sheet Siswa jika ada baris yang belum terurai lengkap 65 kolom
  try {
    const sSheet = ss.getSheetByName(SHEET_SISWA);
    if (sSheet && sSheet.getLastRow() >= 2) {
      const allRows = sSheet.getDataRange().getValues();
      for (let r = 1; r < allRows.length; r++) {
        const rowVals = allRows[r];
        if (rowVals.length < activeSiswaHeaders.length) {
          let jsonObj = null;
          for (let c = rowVals.length - 1; c >= 20; c--) {
            const cellVal = rowVals[c];
            if (typeof cellVal === "string" && cellVal.indexOf("{") !== -1 && cellVal.indexOf("noPendaftaran") !== -1) {
              try {
                jsonObj = JSON.parse(cellVal);
                break;
              } catch (e) {}
            }
          }
          if (jsonObj) {
            const expRow = buildFullSiswaRow(jsonObj);
            sSheet.getRange(r + 1, 1, 1, expRow.length).setValues([expRow]);
          }
        }
      }
    }
  } catch (migErr) {}

  try {
    normalizeAllSheetsDateTime(ss);
  } catch (normErr) {}

  return {
    success: true,
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    createdSheets: createdSheets,
    updatedHeaders: updatedHeaders,
    allSheets: ss.getSheets().map(function(s) { return s.getName(); }),
    message: updatedHeaders.length > 0
      ? "Header kolom Sheet (" + updatedHeaders.join(", ") + ") berhasil diperbarui dan disinkronkan sesuai kode terbaru!"
      : "Seluruh 9 Sheet Database SPMB SMPIT Pondok Duta siap digunakan."
  };
}

function getSettingsFromSheet() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_SETTING);
  const settings = {
    driveFolderUrl: "https://drive.google.com/drive/folders/" + DEFAULT_FOLDER_ID,
    logoUrl: "",
    logoDriveUrl: "",
    heroPhotoUrl: "",
    heroDriveUrl: "",
    heroCropMode: "cutout",
    kepalaSekolahNama: "ABU HARIPIN, M.Pd",
    kepalaSekolahNik: "03.13.01.13",
    tanggalPengesahan: "22 Desember 2027"
  };
  if (!sheet || sheet.getLastRow() < 2) return settings;
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const key = String(rows[i][0] || "").trim();
    const val = String(rows[i][1] || "");
    if (key === "DRIVE_FOLDER_LINK" && val) settings.driveFolderUrl = normalizeDriveFolderUrl(val);
    if (key === "LOGO_URL") settings.logoUrl = val;
    if (key === "LOGO_DRIVE_LINK") settings.logoDriveUrl = val;
    if (key === "HERO_PHOTO_URL") settings.heroPhotoUrl = val;
    if (key === "HERO_DRIVE_LINK") settings.heroDriveUrl = val;
    if (key === "HERO_CROP_MODE" && val) settings.heroCropMode = val;
    if (key === "KEPALA_SEKOLAH_NAMA" && val.trim()) settings.kepalaSekolahNama = val.trim();
    if (key === "KEPALA_SEKOLAH_NIK" && val.trim()) settings.kepalaSekolahNik = val.trim();
    if (key === "TANGGAL_PENGESAHAN" && val.trim()) settings.tanggalPengesahan = val.trim();
  }
  return settings;
}

function saveSettingsToSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_SETTING);
  const settings = payload.settings || payload;
  const nowIso = formatDateTimeWib(new Date());

  const currentSettings = getSettingsFromSheet();
  const targetFolderUrl = normalizeDriveFolderUrl(settings.driveFolderUrl || currentSettings.driveFolderUrl);

  if (settings.driveFolderUrl !== undefined) {
    upsertRowByKey(sheet, 0, "DRIVE_FOLDER_LINK", [
      "DRIVE_FOLDER_LINK",
      safeCellString(normalizeDriveFolderUrl(settings.driveFolderUrl)),
      "Link Folder Utama Google Drive (otomatis membuat folder Tahun Ajaran & subfolder per menu)",
      nowIso
    ], 2);
  }

  if (settings.logoUrl !== undefined) {
    let logoVal = settings.logoUrl;
    const logoUpload = uploadImageToDriveFolder(logoVal, "Logo_Sekolah", targetFolderUrl);
    if (logoUpload && logoUpload.imageUrl) {
      upsertRowByKey(sheet, 0, "LOGO_DRIVE_LINK", [
        "LOGO_DRIVE_LINK",
        logoUpload.driveViewUrl,
        "Link File Logo di dalam Folder Google Drive",
        nowIso
      ], 2);
    }
    upsertRowByKey(sheet, 0, "LOGO_URL", [
      "LOGO_URL",
      safeCellString(logoVal),
      logoUpload ? ("Terupload di Drive (" + logoUpload.driveViewUrl + ")") : "Link atau Data Gambar Logo Sekolah SMPIT Pondok Duta",
      nowIso
    ], 2);
  }

  if (settings.heroPhotoUrl !== undefined) {
    let heroVal = settings.heroPhotoUrl;
    const heroUpload = uploadImageToDriveFolder(heroVal, "Foto_Badge_Beranda", targetFolderUrl);
    if (heroUpload && heroUpload.imageUrl) {
      upsertRowByKey(sheet, 0, "HERO_DRIVE_LINK", [
        "HERO_DRIVE_LINK",
        heroUpload.driveViewUrl,
        "Link File Foto Badge Beranda di dalam Folder Google Drive",
        nowIso
      ], 2);
    } else if (settings.heroDriveUrl) {
      upsertRowByKey(sheet, 0, "HERO_DRIVE_LINK", [
        "HERO_DRIVE_LINK",
        safeCellString(settings.heroDriveUrl),
        "Link File Foto Badge Beranda Asli Google Drive",
        nowIso
      ], 2);
    } else if (heroVal && (heroVal.indexOf("drive.google.com") !== -1 || heroVal.indexOf("lh3.googleusercontent.com") !== -1)) {
      upsertRowByKey(sheet, 0, "HERO_DRIVE_LINK", [
        "HERO_DRIVE_LINK",
        safeCellString(heroVal),
        "Link File Foto Badge Beranda Asli Google Drive",
        nowIso
      ], 2);
    }

    upsertRowByKey(sheet, 0, "HERO_PHOTO_URL", [
      "HERO_PHOTO_URL",
      safeCellString(heroVal),
      heroUpload ? ("Terupload di Drive (" + heroUpload.driveViewUrl + ")") : "Link atau Data Gambar Foto Badge di Halaman Beranda",
      nowIso
    ], 2);
  }

  if (settings.heroCropMode !== undefined) {
    upsertRowByKey(sheet, 0, "HERO_CROP_MODE", [
      "HERO_CROP_MODE",
      safeCellString(settings.heroCropMode),
      "Mode tampilan foto badge di Beranda (cutout / full)",
      nowIso
    ], 2);
  }

  if (settings.kepalaSekolahNama !== undefined) {
    upsertRowByKey(sheet, 0, "KEPALA_SEKOLAH_NAMA", [
      "KEPALA_SEKOLAH_NAMA",
      safeCellString(settings.kepalaSekolahNama),
      "Nama Lengkap & Gelar Kepala Sekolah (Acuan seluruh unduhan PDF)",
      nowIso
    ], 2);
  }

  if (settings.kepalaSekolahNik !== undefined) {
    upsertRowByKey(sheet, 0, "KEPALA_SEKOLAH_NIK", [
      "KEPALA_SEKOLAH_NIK",
      safeCellString(settings.kepalaSekolahNik),
      "NIK (Nomor Induk Karyawan) Kepala Sekolah",
      nowIso
    ], 2);
  }

  if (settings.tanggalPengesahan !== undefined) {
    upsertRowByKey(sheet, 0, "TANGGAL_PENGESAHAN", [
      "TANGGAL_PENGESAHAN",
      safeCellString(settings.tanggalPengesahan),
      "Tanggal Pengesahan (Acuan cetak Cover Rapor & Dokumen Resmi)",
      nowIso
    ], 2);
  }

  return {
    success: true,
    settings: getSettingsFromSheet(),
    message: "Pengaturan Super Admin berhasil disimpan ke Sheet 'Setting' & Folder Google Drive!"
  };
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action) {
    const action = e.parameter.action;
    let result = { success: false, action: action };

    try {
      const isForceOrNoCache = e.parameter.nocache === "true" || e.parameter.refresh === "true" || e.parameter.force === "true";
      if (isForceOrNoCache) {
        clearAppCache();
      }

      const ss = getSpreadsheet();
      if (action === "ping") {
        try { normalizeAllSheetsDateTime(ss); } catch (e) {}
        result.success = true;
        result.spreadsheetId = ss.getId();
        result.spreadsheetName = ss.getName();
        result.spreadsheetUrl = ss.getUrl();
        result.sheets = ss.getSheets().map(function(s) { return s.getName(); });
        result.settings = getSettingsFromSheet();
        result.message = "Terhubung ke Google Spreadsheet: " + ss.getName();
      } else if (action === "setupSheets" || action === "syncHeaders") {
        clearAppCache();
        result = setupSheets();
      } else if (action === "normalizeDates") {
        clearAppCache();
        result = normalizeAllSheetsDateTime(ss);
      } else if (action === "clearCache") {
        clearAppCache();
        try { normalizeAllSheetsDateTime(ss); } catch (e) {}
        result.success = true;
        result.message = "Cache Google Apps Script berhasil dibersihkan & format tanggal seluruh sheet dinormalisasi!";
      } else if (action === "getSettings") {
        const cached = isForceOrNoCache ? null : getAppCache("SETTINGS");
        if (cached) {
          return jsonResponse({ success: true, settings: cached, fromCache: true });
        }
        result.settings = getSettingsFromSheet();
        if (!isForceOrNoCache) setAppCache("SETTINGS", result.settings);
        result.success = true;
      } else if (action === "getStudentList" || action === "getSiswaList") {
        const cached = isForceOrNoCache ? null : getAppCache("STUDENT_LIST");
        if (cached) {
          return jsonResponse({ success: true, data: cached, fromCache: true });
        }
        result.data = getStudentList();
        if (!isForceOrNoCache) setAppCache("STUDENT_LIST", result.data);
        result.success = true;
      } else if (action === "getAllData") {
        const cached = isForceOrNoCache ? null : getAppCache("ALL_DATA");
        if (cached) {
          return jsonResponse({ success: true, data: cached, fromCache: true });
        }
        result.data = getAllDatabaseData();
        if (!isForceOrNoCache) setAppCache("ALL_DATA", result.data);
        result.success = true;
      } else if (action === "getDataInduk") {
        const cached = getAppCache("DATA_INDUK");
        if (cached) {
          return jsonResponse({ success: true, data: cached, fromCache: true });
        }
        result.data = getDataIndukFromSheet();
        setAppCache("DATA_INDUK", result.data);
        result.success = true;
      } else if (action === "getPembiayaanList" || action === "getPembiayaan") {
        const cached = getAppCache("PEMBIAYAAN_LIST");
        if (cached) {
          return jsonResponse({ success: true, data: cached, fromCache: true });
        }
        result.data = getPembiayaanFromSheet();
        setAppCache("PEMBIAYAAN_LIST", result.data);
        result.success = true;
      }
    } catch (err) {
      result.error = err.toString();
      result.message = "Error GAS: " + err.toString();
    }

    return jsonResponse(result);
  }

  return jsonResponse({
    success: true,
    message: "Web App API SPMB SMPIT Pondok Duta Aktif (High Performance Engine)",
    spreadsheetId: SPREADSHEET_ID
  });
}

function doPost(e) {
  let result = { success: false };
  try {
    let postData = {};
    if (e && e.postData && e.postData.contents) {
      postData = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      postData = e.parameter;
    }

    const action = postData.action;

    // Bersihkan cache jika ada operasi simpan/tulis agar request baca berikutnya selalu fresh
    clearAppCache();

    if (action === "setupSheets" || action === "syncHeaders") {
      result = setupSheets(postData.headers);
    } else if (action === "normalizeDates") {
      result = normalizeAllSheetsDateTime(getSpreadsheet());
    } else if (action === "saveSettings") {
      result = saveSettingsToSheet(postData);
    } else if (action === "uploadAssetToDrive") {
      const currentSettings = getSettingsFromSheet();
      const folderUrl = normalizeDriveFolderUrl(postData.driveFolderUrl || currentSettings.driveFolderUrl);
      const uploaded = uploadImageToDriveFolder(
        postData.base64Data,
        postData.filePrefix || "Asset_SPMB",
        folderUrl,
        postData.menuFolder || postData.subFolder || ""
      );
      if (uploaded) {
        result = {
          success: true,
          fileId: uploaded.fileId,
          imageUrl: uploaded.imageUrl,
          driveViewUrl: uploaded.driveViewUrl,
          folderPath: uploaded.folderPath || "",
          message: "File berhasil diunggah ke Folder Google Drive (" + (uploaded.folderPath || "Drive") + ")!"
        };
      } else {
        result = {
          success: false,
          message: "Gagal mengunggah ke Google Drive, menggunakan penyimpanan Sheet Setting."
        };
      }
    } else if (action === "processForm" || action === "saveWawancaraOrtu") {
      const proc = processForm(postData);
      result = {
        success: true,
        message: proc.message,
        pdfUrl: proc.pdfUrl,
        fileId: proc.fileId || "",
        folderPath: proc.folderPath || "",
        fromClientPdf: Boolean(proc.fromClientPdf)
      };
    } else if (action === "saveDraftWawancaraOrtu" || action === "saveTtdOrtuFromHp") {
      result = saveDraftOrTtdOrtu(postData);
    } else if (action === "saveObservasiSiswa") {
      result = processObservasiSiswa(postData);
    } else if (action === "registerUser") {
      result = saveUserAndStudentToSheet(postData);
    } else if (action === "saveDataSiswa") {
      result = upsertSiswaToSheet(postData.siswa || postData);
    } else if (action === "saveFormIsianOrtu") {
      result = upsertOtmAnswersToSheet(postData);
    } else if (action === "saveWawancaraSiswa") {
      result = upsertWawancaraSiswaToSheet(postData.data || postData);
    } else if (action === "updateStatusPengumuman" || action === "saveWaSentLog" || action === "saveStatusPengumuman") {
      result = updateStatusPengumumanInSheet(postData);
    } else if (action === "saveDataInduk" || action === "saveBatchDataInduk" || action === "syncDataInduk") {
      result = saveBatchDataIndukToSheet(postData);
    } else if (action === "saveBukuIndukPdf" || action === "generateBukuIndukPdf") {
      result = generateAndSaveBukuIndukPdf(postData.item || postData.data || postData, {
        driveFolderUrl: postData.driveFolderUrl || "",
        menuFolder: postData.menuFolder || "Data Induk",
        pdfBase64: postData.pdfBase64 || ""
      });
    } else if (action === "deleteDataInduk" || action === "removeDataInduk") {
      result = deleteDataIndukFromSheet(postData.noPendaftaran || postData.id || "");
    } else if (action === "updateNis") {
      result = updateStudentNisInSheet(postData.noPendaftaran, postData.nis, postData.driveFolderUrl || "", postData.pdfBase64 || "");
    } else if (action === "savePembiayaanList") {
      result = savePembiayaanListToSheet(postData);
    } else if (action === "syncAllToSheet") {
      result = syncAllLocalToSheet(postData);
    } else {
      result = { success: false, message: "Action tidak dikenali: " + action };
    }
  } catch (err) {
    result = { success: false, error: err.toString(), message: err.toString() };
  }

  return jsonResponse(result);
}

function upsertRowByKey(sheet, keyColIndex, keyValue, rowValues, startRow) {
  const minRow = startRow || 2;
  const lastRow = sheet.getLastRow();
  const safeValues = rowValues.map(function(v) {
    return sanitizeCellDateOrString(v);
  });
  if (lastRow >= minRow) {
    const data = sheet.getRange(minRow, 1, lastRow - minRow + 1, sheet.getLastColumn()).getValues();
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][keyColIndex]).trim().toUpperCase() === String(keyValue).trim().toUpperCase()) {
        const targetRow = minRow + i;
        sheet.getRange(targetRow, 1, 1, safeValues.length).setValues([safeValues]);
        return { updated: true, row: targetRow };
      }
    }
  }
  sheet.appendRow(safeValues);
  return { updated: false, row: sheet.getLastRow() };
}

function normalizePhone62(val) {
  if (val === undefined || val === null) return "";
  var raw = String(val).trim();
  if (!raw || raw === "-" || raw === "0") return "";
  var clean = raw.replace(/[^0-9]/g, "");
  if (!clean || clean.length < 7) return raw;
  if (clean.indexOf("00") === 0) {
    clean = clean.substring(2);
  }
  if (clean.indexOf("620") === 0) {
    clean = "62" + clean.substring(3);
  } else if (clean.indexOf("0") === 0) {
    clean = "62" + clean.substring(1);
  } else if (clean.indexOf("8") === 0 && clean.length >= 8 && clean.length <= 11) {
    clean = "62" + clean;
  }
  return clean;
}

function saveUserAndStudentToSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const user = payload.user;
  const siswa = payload.siswa;

  if (user) {
    const userSheet = ss.getSheetByName(SHEET_USERS);
    upsertRowByKey(userSheet, 1, user.kodePendaftaran, [
      user.id || "",
      user.kodePendaftaran || "",
      user.namaSiswa || "",
      user.namaOrangTua || "",
      user.sekolahAsal || "",
      normalizePhone62(user.nomorHp || ""),
      user.emailOrangTua || "",
      user.role || "siswa",
      user.jabatan || "",
      formatDateTimeWib(user.createdAt)
    ], 2);
  }

  if (siswa) {
    upsertSiswaToSheet(siswa);
  }

  return {
    success: true,
    message: "Akun & data awal siswa berhasil disimpan ke Spreadsheet."
  };
}

function buildFullSiswaRow(siswa) {
  if (!siswa) return [];
  return [
    siswa.noPendaftaran || "",
    siswa.namaLengkap || "",
    siswa.namaPanggilan || "",
    siswa.nisn || "",
    siswa.jenisKelamin || "",
    siswa.tempatLahir || "",
    formatDateOnlyWib(siswa.tanggalLahir),
    siswa.agama || "Islam",
    siswa.asalSekolah || "",
    siswa.alamat || "",
    siswa.kelurahan || "",
    siswa.kecamatan || "",
    siswa.kotaKabupaten || "",
    siswa.nomorHandphone || "",
    siswa.namaAyah || "",
    siswa.pekerjaanAyah || "",
    siswa.penghasilanAyah || "",
    siswa.noHpAyah || "",
    siswa.namaIbu || "",
    siswa.pekerjaanIbu || "",
    siswa.penghasilanIbu || "",
    siswa.noHpIbu || "",
    siswa.nik || "",
    siswa.kewarganegaraan || "Indonesia",
    siswa.anakNomorKe !== undefined ? siswa.anakNomorKe : (siswa.anakKe || ""),
    siswa.jumlahSaudaraKandung !== undefined ? siswa.jumlahSaudaraKandung : (siswa.jumlahSaudara || ""),
    siswa.jumlahSaudaraTiri || "0",
    siswa.jumlahSaudaraAngkat || "0",
    siswa.bahasaSehariHari || "Bahasa Indonesia",
    siswa.beratBadanKg || "",
    siswa.tinggiBadanCm || "",
    siswa.golonganDarah || "-",
    siswa.penyakitBerat || (siswa.riwayatPenyakit || "-"),
    siswa.kelainanJasmani || "-",
    siswa.bertempatTinggalPada || "Orang Tua",
    siswa.jarakKeSekolahKm || "",
    siswa.saranaBerangkatSekolah || "",
    siswa.masukSebagai || "Siswa Baru",
    siswa.nomorIjazah || "-",
    siswa.kegemaranKesenian || "-",
    siswa.kegemaranOlahraga || "-",
    siswa.kegemaranOrganisasi || "-",
    siswa.menerimaBeasiswa || "-",
    siswa.memenangkanKejuaraan || (siswa.prestasi || "-"),
    siswa.tempatTanggalLahirAyah || "",
    siswa.agamaAyah || "Islam",
    siswa.pendidikanAyah || "",
    siswa.alamatAyah || "",
    siswa.emailAyah || "",
    siswa.tempatTanggalLahirIbu || "",
    siswa.agamaIbu || "Islam",
    siswa.pendidikanIbu || "",
    siswa.alamatIbu || "",
    siswa.emailIbu || "",
    siswa.namaWali || "-",
    siswa.tempatTanggalLahirWali || "-",
    siswa.agamaWali || "-",
    siswa.pendidikanWali || "-",
    siswa.pekerjaanWali || "-",
    siswa.penghasilanWali || "-",
    siswa.alamatWali || "-",
    siswa.noHpWali || "-",
    siswa.statusHubunganWali || "-",
    safeJsonRecordString(siswa),
    formatDateTimeWib(siswa.updatedAt || siswa.createdAt)
  ];
}

function mapRowToSiswaObject(row) {
  if (!row || !row[0]) return null;
  let baseObj = {};
  // Cari apakah ada cell JSON di baris ini sebagai fallback atribut tambahan
  for (let c = row.length - 1; c >= 20; c--) {
    const val = row[c];
    if (typeof val === "string" && val.indexOf("{") !== -1 && val.indexOf("noPendaftaran") !== -1) {
      try {
        const parsed = JSON.parse(val);
        if (parsed && typeof parsed === "object") {
          baseObj = parsed;
          break;
        }
      } catch (e) {}
    }
  }

  // Kolom eksplisit di Spreadsheet (row[0] s/d row[21]) SELALU menjadi sumber kebenaran utama (mengalahkan JSON lama jika diedit manual di Sheet)
  return Object.assign({}, baseObj, {
    noPendaftaran: String(row[0] || baseObj.noPendaftaran || "").trim(),
    namaLengkap: String(row[1] || baseObj.namaLengkap || "").trim(),
    namaPanggilan: String(row[2] || baseObj.namaPanggilan || "").trim(),
    nisn: String(row[3] !== undefined && row[3] !== "" ? row[3] : (baseObj.nisn || "")).trim(),
    jenisKelamin: String(row[4] || baseObj.jenisKelamin || "Laki-laki"),
    tempatLahir: String(row[5] || baseObj.tempatLahir || ""),
    tanggalLahir: formatDateOnlyWib(row[6] || baseObj.tanggalLahir || ""),
    agama: String(row[7] || baseObj.agama || "Islam"),
    asalSekolah: String(row[8] || baseObj.asalSekolah || "").trim(),
    alamat: String(row[9] || baseObj.alamat || ""),
    kelurahan: String(row[10] || baseObj.kelurahan || ""),
    kecamatan: String(row[11] || baseObj.kecamatan || ""),
    kotaKabupaten: String(row[12] || baseObj.kotaKabupaten || ""),
    nomorHandphone: String(row[13] || baseObj.nomorHandphone || ""),
    namaAyah: String(row[14] || baseObj.namaAyah || ""),
    pekerjaanAyah: String(row[15] || baseObj.pekerjaanAyah || ""),
    penghasilanAyah: String(row[16] || baseObj.penghasilanAyah || ""),
    noHpAyah: String(row[17] || baseObj.noHpAyah || ""),
    namaIbu: String(row[18] || baseObj.namaIbu || ""),
    pekerjaanIbu: String(row[19] || baseObj.pekerjaanIbu || ""),
    penghasilanIbu: String(row[20] || baseObj.penghasilanIbu || ""),
    noHpIbu: String(row[21] || baseObj.noHpIbu || ""),
    nik: String(row[22] || ""),
    kewarganegaraan: String(row[23] || "Indonesia"),
    anakNomorKe: row[24] !== undefined && row[24] !== "" ? row[24] : 1,
    jumlahSaudaraKandung: row[25] !== undefined && row[25] !== "" ? row[25] : 0,
    jumlahSaudaraTiri: row[26] !== undefined && row[26] !== "" ? row[26] : 0,
    jumlahSaudaraAngkat: row[27] !== undefined && row[27] !== "" ? row[27] : 0,
    bahasaSehariHari: String(row[28] || "Bahasa Indonesia"),
    beratBadanKg: row[29] !== undefined && row[29] !== "" ? row[29] : "",
    tinggiBadanCm: row[30] !== undefined && row[30] !== "" ? row[30] : "",
    golonganDarah: String(row[31] || "-"),
    penyakitBerat: String(row[32] || "-"),
    kelainanJasmani: String(row[33] || "-"),
    bertempatTinggalPada: String(row[34] || "Orang Tua"),
    jarakKeSekolahKm: row[35] !== undefined && row[35] !== "" ? row[35] : 1,
    saranaBerangkatSekolah: String(row[36] || "Motor"),
    masukSebagai: String(row[37] || "Siswa Baru"),
    nomorIjazah: String(row[38] || "-"),
    kegemaranKesenian: String(row[39] || "-"),
    kegemaranOlahraga: String(row[40] || "-"),
    kegemaranOrganisasi: String(row[41] || "-"),
    menerimaBeasiswa: String(row[42] || "-"),
    memenangkanKejuaraan: String(row[43] || "-"),
    tempatTanggalLahirAyah: String(row[44] || ""),
    agamaAyah: String(row[45] || "Islam"),
    pendidikanAyah: String(row[46] || ""),
    alamatAyah: String(row[47] || ""),
    emailAyah: String(row[48] || ""),
    tempatTanggalLahirIbu: String(row[49] || ""),
    agamaIbu: String(row[50] || "Islam"),
    pendidikanIbu: String(row[51] || ""),
    alamatIbu: String(row[52] || ""),
    emailIbu: String(row[53] || ""),
    namaWali: String(row[54] || "-"),
    tempatTanggalLahirWali: String(row[55] || "-"),
    agamaWali: String(row[56] || "-"),
    pendidikanWali: String(row[57] || "-"),
    pekerjaanWali: String(row[58] || "-"),
    penghasilanWali: String(row[59] || "-"),
    alamatWali: String(row[60] || "-"),
    noHpWali: String(row[61] || "-"),
    statusHubunganWali: String(row[62] || "-"),
    createdAt: formatDateTimeWib(baseObj.createdAt || row[64]),
    updatedAt: formatDateTimeWib(row[64] || baseObj.updatedAt)
  });
}

/**
 * Menyimpan data siswa ke Sheet "Siswa" dengan memetakan seluruh rincian biodata ke kolom masing-masing
 * sehingga tabel di database terisi lengkap tanpa harus mengurai JSON.
 */
function upsertSiswaToSheet(siswa) {
  setupSheets();
  const ss = getSpreadsheet();
  const siswaSheet = ss.getSheetByName(SHEET_SISWA);

  const fullRow = buildFullSiswaRow(siswa);
  upsertRowByKey(siswaSheet, 0, siswa.noPendaftaran, fullRow, 2);

  const otmSheet = ss.getSheetByName(SHEET_OTM_NAME);
  const lastRow = otmSheet.getLastRow();
  let existsInOtm = false;
  if (lastRow >= 3) {
    const ids = otmSheet.getRange(3, 1, lastRow - 2, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim().toUpperCase() === String(siswa.noPendaftaran).trim().toUpperCase()) {
        existsInOtm = true;
        otmSheet.getRange(3 + i, 2, 1, 8).setValues([[
          siswa.namaLengkap || "",
          siswa.namaPanggilan || "",
          siswa.jenisKelamin || "",
          siswa.asalSekolah || "",
          siswa.nisn || "",
          siswa.namaAyah || "",
          siswa.namaIbu || "",
          siswa.nomorHandphone || ""
        ]]);
        break;
      }
    }
  }
  if (!existsInOtm) {
    const newOtmRow = [
      siswa.noPendaftaran || "",
      siswa.namaLengkap || "",
      siswa.namaPanggilan || "",
      siswa.jenisKelamin || "",
      siswa.asalSekolah || "",
      siswa.nisn || "",
      siswa.namaAyah || "",
      siswa.namaIbu || "",
      siswa.nomorHandphone || "",
      formatDateTimeWib(siswa.updatedAt || siswa.createdAt)
    ];
    for (let k = 10; k <= 44; k++) newOtmRow.push("");
    otmSheet.appendRow(newOtmRow);
  }

  return { success: true, message: "Biodata lengkap siswa berhasil disimpan di database (seluruh kolom terisi tanpa JSON)." };
}

function escapeHtmlVal(v) {
  return String(v === undefined || v === null || v === "" ? "-" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function findWawancaraOrtuRecordForStudent(noPendaftaran, namaLengkap) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_DB_NAME);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var targetNo = String(noPendaftaran || "").trim().toUpperCase();
  var targetName = String(namaLengkap || "").trim().toUpperCase();
  var rows = sheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    var rowNo = String(rows[i][1] || "").trim().toUpperCase();
    var rowName = String(rows[i][2] || "").trim().toUpperCase();
    if ((targetNo && rowNo === targetNo) || (targetName && rowName === targetName)) {
      if (rows[i][9]) {
        try {
          return JSON.parse(String(rows[i][9]));
        } catch (e) {}
      }
      return {
        idSiswa: rows[i][1] || noPendaftaran,
        namaSiswa: rows[i][2] || namaLengkap,
        namaPanggilan: rows[i][3] || "-",
        catatanKhusus: rows[i][4] || "-",
        namaPewawancara: rows[i][5] || "-",
        pdfUrl: rows[i][6] || "",
        jsonAnswers: []
      };
    }
  }
  return null;
}

function findObservasiSiswaRecordForStudent(noPendaftaran, namaLengkap) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SISWA_OBS);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var targetNo = String(noPendaftaran || "").trim().toUpperCase();
  var targetName = String(namaLengkap || "").trim().toUpperCase();
  var rows = sheet.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    var rowNo = String(rows[i][1] || "").trim().toUpperCase();
    var rowName = String(rows[i][2] || "").trim().toUpperCase();
    if ((targetNo && rowNo === targetNo) || (targetName && rowName === targetName)) {
      var parsed = null;
      if (rows[i][18]) {
        try {
          parsed = JSON.parse(String(rows[i][18]));
        } catch (e) {}
      }
      var rec = parsed || {};
      rec.noPendaftaran = rec.noPendaftaran || String(rows[i][1] || noPendaftaran || "");
      rec.namaSiswa = rec.namaSiswa || String(rows[i][2] || namaLengkap || "");
      rec.namaPenguji = rec.namaPenguji || String(rows[i][3] || "-");
      rec.nilaiTahsin = rec.nilaiTahsin !== undefined ? rec.nilaiTahsin : (rows[i][4] || 0);
      rec.catatanTahsin = rec.catatanTahsin || String(rows[i][5] || "-");
      rec.nilaiTahfidz = rec.nilaiTahfidz !== undefined ? rec.nilaiTahfidz : (rows[i][6] || 0);
      rec.juzDiuji = rec.juzDiuji || String(rows[i][7] || "Juz 30");
      rec.catatanTahfidz = rec.catatanTahfidz || String(rows[i][8] || "-");
      rec.nilaiKarakterAdab = rec.nilaiKarakterAdab !== undefined ? rec.nilaiKarakterAdab : (rows[i][9] || 0);
      rec.catatanKarakterAdab = rec.catatanKarakterAdab || String(rows[i][10] || "-");
      rec.nilaiAkademikDasar = rec.nilaiAkademikDasar !== undefined ? rec.nilaiAkademikDasar : (rows[i][11] || 0);
      rec.catatanAkademikDasar = rec.catatanAkademikDasar || String(rows[i][12] || "-");
      rec.totalSkor = rec.totalSkor !== undefined ? rec.totalSkor : (rows[i][13] || 0);
      rec.rataRata = rec.rataRata !== undefined ? rec.rataRata : (rows[i][14] || 0);
      rec.rekomendasi = rec.rekomendasi || String(rows[i][15] || "Diterima");
      rec.catatanPenguji = rec.catatanPenguji || String(rows[i][16] || "-");
      if (rows[i].length > 19 && rows[i][19] !== "") rec.nilaiMatematika = rows[i][19];
      if (rows[i].length > 20 && rows[i][20] !== "") rec.nilaiIpa = rows[i][20];
      if (rows[i].length > 21 && rows[i][21] !== "") rec.nilaiBahasaIndonesia = rows[i][21];
      if (rows[i].length > 22 && rows[i][22] !== "") rec.nilaiBahasaInggris = rows[i][22];
      if (rows[i].length > 23 && rows[i][23] !== "") rec.nilaiPsikotes = rows[i][23];
      if (rows[i].length > 24 && rows[i][24] !== "") rec.catatanPsikotes = String(rows[i][24] || "-");
      return rec;
    }
  }
  return null;
}

function createBukuIndukPDFTemplate(item, wawancaraOrtu, observasiSiswa, settings, dateStr) {
  var tpInfo = getSpmbAcademicYearInfo();
  var tahunPelajaran = item.tahunPelajaran || tpInfo.academicYear;
  var kepsekNama = (settings && settings.kepalaSekolahNama) || "ABU HARIPIN, M.Pd";
  var kepsekNik = String((settings && settings.kepalaSekolahNik) || "03.13.01.13").replace(/^NIK[.:\\s]*/i, "").trim();

  function valStr(v, fallback) {
    if (v === 0 || v === "0") return "0";
    if (v !== undefined && v !== null) {
      var s = String(v).trim();
      if (s !== "" && s !== "-") return s;
    }
    return fallback !== undefined ? fallback : "-";
  }

  function valUnit(v, unit) {
    var s = valStr(v, "-");
    if (s === "-") return "-";
    if (s.toLowerCase().indexOf(unit.toLowerCase()) !== -1) return s;
    return s + " " + unit;
  }

  function numRow(no, label, value, isBold, isMono) {
    var st = "padding:3.5px 4px;border-bottom:1px solid #f1f5f9;vertical-align:top;color:#0f172a;";
    if (isBold) st += "font-weight:bold;";
    if (isMono) st += "font-family:monospace;";
    return '<tr>' +
      '<td style="width:26px;padding:3.5px 2px;border-bottom:1px solid #f1f5f9;color:#64748b;font-weight:bold;vertical-align:top;">' + no + '.</td>' +
      '<td style="width:235px;padding:3.5px 4px;border-bottom:1px solid #f1f5f9;color:#334155;font-weight:bold;vertical-align:top;">' + label + '</td>' +
      '<td style="width:12px;padding:3.5px 2px;border-bottom:1px solid #f1f5f9;color:#94a3b8;font-weight:bold;vertical-align:top;">:</td>' +
      '<td style="' + st + '">' + escapeHtmlVal(value) + '</td>' +
      '</tr>';
  }

  function compactRow(no, label, value, isBold) {
    var st = "padding:3px 3px;border-bottom:1px solid #f1f5f9;vertical-align:top;color:#1e293b;font-size:9.5px;";
    if (isBold) st += "font-weight:bold;color:#0f172a;";
    return '<tr>' +
      '<td style="width:20px;padding:3px 2px;border-bottom:1px solid #f1f5f9;color:#94a3b8;font-weight:bold;vertical-align:top;font-size:9.5px;">' + no + '.</td>' +
      '<td style="width:125px;padding:3px 3px;border-bottom:1px solid #f1f5f9;color:#475569;font-weight:600;vertical-align:top;font-size:9.5px;">' + label + '</td>' +
      '<td style="width:8px;padding:3px 2px;border-bottom:1px solid #f1f5f9;color:#94a3b8;font-weight:bold;vertical-align:top;font-size:9.5px;">:</td>' +
      '<td style="' + st + '">' + escapeHtmlVal(value) + '</td>' +
      '</tr>';
  }

  function secBar(title, rangeText) {
    return '<div style="background:#1e293b;color:#ffffff;padding:5px 10px;border-radius:4px;font-weight:bold;font-size:10px;text-transform:uppercase;margin-top:8px;margin-bottom:3px;">' +
      '<span>' + title + '</span>' +
      '<span style="float:right;color:#6ee7b7;font-family:monospace;font-size:9px;">' + rangeText + '</span>' +
      '</div>';
  }

  var sec1Html =
    numRow(1, "Nama Lengkap Calon Murid", valStr(item.namaLengkap), true, false) +
    numRow(2, "Nama Panggilan", valStr(item.namaPanggilan), false, false) +
    numRow(3, "Nomor Induk Siswa Nasional (NISN)", valStr(item.nisn), false, true) +
    numRow(4, "Nomor Induk Kependudukan (NIK)", valStr(item.nik), false, true) +
    numRow(5, "Jenis Kelamin", valStr(item.jenisKelamin), false, false) +
    numRow(6, "Tempat Lahir", valStr(item.tempatLahir), false, false) +
    numRow(7, "Tanggal Lahir", valStr(formatDateOnlyWib(item.tanggalLahir)), false, false) +
    numRow(8, "Agama", valStr(item.agama, "Islam"), false, false) +
    numRow(9, "Kewarganegaraan", valStr(item.kewarganegaraan, "Indonesia"), false, false) +
    numRow(10, "Anak Nomor Ke", valStr(item.anakNomorKe, "1"), false, false) +
    numRow(11, "Jumlah Saudara Kandung", valStr(item.jumlahSaudaraKandung, "0"), false, false) +
    numRow(12, "Jumlah Saudara Tiri", valStr(item.jumlahSaudaraTiri, "0"), false, false) +
    numRow(13, "Jumlah Saudara Angkat", valStr(item.jumlahSaudaraAngkat, "0"), false, false) +
    numRow(14, "Bahasa Sehari-hari", valStr(item.bahasaSehariHari, "Bahasa Indonesia"), false, false) +
    numRow(15, "Alamat Lengkap Tempat Tinggal", valStr(item.alamat), false, false) +
    numRow(16, "Kelurahan / Desa", valStr(item.kelurahan), false, false) +
    numRow(17, "Kecamatan", valStr(item.kecamatan), false, false) +
    numRow(18, "Kota / Kabupaten", valStr(item.kotaKabupaten), false, false) +
    numRow(19, "Nomor Telepon Rumah", valStr(item.nomorTelepon || item.nomorHandphone), false, true) +
    numRow(20, "Nomor Handphone Murid / Orang Tua", valStr(item.nomorHandphone || item.nomorTelepon), false, true) +
    numRow(21, "Bertempat Tinggal Pada", valStr(item.bertempatTinggalPada, "Orang Tua"), false, false) +
    numRow(22, "Jarak Tempat Tinggal ke Sekolah (km)", valUnit(item.jarakKeSekolahKm, "km"), false, false) +
    numRow(23, "Sarana Berangkat ke Sekolah", valStr(item.saranaBerangkatSekolah), false, false);

  var sec2Html =
    numRow(24, "Berat Badan (kg)", valUnit(item.beratBadanKg, "kg"), false, false) +
    numRow(25, "Tinggi Badan (cm)", valUnit(item.tinggiBadanCm, "cm"), false, false) +
    numRow(26, "Golongan Darah", valStr(item.golonganDarah), false, false) +
    numRow(27, "Penyakit Berat yang Pernah Diderita", valStr(item.penyakitBerat), false, false) +
    numRow(28, "Kelainan Jasmani / Kebutuhan Khusus", valStr(item.kelainanJasmani), false, false);

  var sec3Html =
    numRow(29, "Masuk Sekolah Ini Sebagai", valStr(item.masukSebagai, "Siswa Baru"), false, false) +
    numRow(30, "Nama Asal Sekolah SD / MI", valStr(item.asalSekolah), true, false) +
    numRow(31, "Nomor Ijazah SD / MI", valStr(item.nomorIjazah), false, true);

  var sec4Html =
    numRow(32, "Kegemaran Kesenian", valStr(item.kegemaranKesenian), false, false) +
    numRow(33, "Kegemaran Olahraga", valStr(item.kegemaranOlahraga), false, false) +
    numRow(34, "Kemasyarakatan / Organisasi", valStr(item.kegemaranOrganisasi), false, false) +
    numRow(35, "Menerima Beasiswa (Tahun / Kelas / Dari)", valStr(item.menerimaBeasiswa), false, false) +
    numRow(36, "Memenangkan Kejuaraan / Prestasi Lomba", valStr(item.memenangkanKejuaraan), false, false);

  var ayahHtml =
    compactRow(37, "Nama Lengkap", valStr(item.namaAyah), true) +
    compactRow(38, "Tempat & Tanggal Lahir", valStr(item.tempatTanggalLahirAyah), false) +
    compactRow(39, "Agama", valStr(item.agamaAyah, "Islam"), false) +
    compactRow(40, "Kewarganegaraan", valStr(item.kewarganegaraanAyah, "Indonesia"), false) +
    compactRow(41, "Pendidikan Terakhir", valStr(item.pendidikanAyah), false) +
    compactRow(42, "Pekerjaan", valStr(item.pekerjaanAyah), false) +
    compactRow(43, "Penghasilan per Bulan", valStr(item.penghasilanAyah), false) +
    compactRow(44, "Alamat Rumah", valStr(item.alamatAyah), false) +
    compactRow(45, "Nomor Telepon / HP", valStr(item.noHpAyah), true) +
    compactRow(46, "E-mail", valStr(item.emailAyah), false) +
    compactRow(47, "Status Perkawinan", valStr(item.statusPerkawinanAyah), false);

  var ibuHtml =
    compactRow(48, "Nama Lengkap", valStr(item.namaIbu), true) +
    compactRow(49, "Tempat & Tanggal Lahir", valStr(item.tempatTanggalLahirIbu), false) +
    compactRow(50, "Agama", valStr(item.agamaIbu, "Islam"), false) +
    compactRow(51, "Kewarganegaraan", valStr(item.kewarganegaraanIbu, "Indonesia"), false) +
    compactRow(52, "Pendidikan Terakhir", valStr(item.pendidikanIbu), false) +
    compactRow(53, "Pekerjaan", valStr(item.pekerjaanIbu), false) +
    compactRow(54, "Penghasilan per Bulan", valStr(item.penghasilanIbu), false) +
    compactRow(55, "Alamat Rumah", valStr(item.alamatIbu), false) +
    compactRow(56, "Nomor Telepon / HP", valStr(item.noHpIbu), true) +
    compactRow(57, "E-mail", valStr(item.emailIbu), false) +
    compactRow(58, "Status Perkawinan", valStr(item.statusPerkawinanIbu), false);

  var waliCol1 =
    compactRow(59, "Nama Lengkap", valStr(item.namaWali), true) +
    compactRow(60, "Tempat & Tanggal Lahir", valStr(item.tempatTanggalLahirWali), false) +
    compactRow(61, "Agama", valStr(item.agamaWali), false) +
    compactRow(62, "Kewarganegaraan", valStr(item.kewarganegaraanWali), false) +
    compactRow(63, "Pendidikan Terakhir", valStr(item.pendidikanWali), false);

  var waliCol2 =
    compactRow(64, "Pekerjaan", valStr(item.pekerjaanWali), false) +
    compactRow(65, "Alamat Rumah", valStr(item.alamatWali), false) +
    compactRow(66, "Nomor Telepon / HP", valStr(item.noHpWali), false) +
    compactRow(67, "Status Hubungan dengan Murid", valStr(item.statusHubunganWali), false) +
    compactRow("•", "Penghasilan Wali", valStr(item.penghasilanWali), false);

  // Lampiran 1: Hasil Wawancara Orang Tua (Selalu disertakan sesuai preview)
  var wTableHtml = "";
  if (wawancaraOrtu && Array.isArray(wawancaraOrtu.jsonAnswers) && wawancaraOrtu.jsonAnswers.length > 0) {
    var wRows = "";
    for (var w = 0; w < wawancaraOrtu.jsonAnswers.length; w++) {
      var ans = wawancaraOrtu.jsonAnswers[w];
      if (!ans) continue;
      var qUp = String(ans.question || "").toUpperCase();
      if (qUp.indexOf("KESIMPULAN AKHIR") !== -1) continue;
      if (qUp.indexOf("CATATAN KHUSUS") !== -1) {
        if (!ans.newAnswer || !String(ans.newAnswer).trim()) continue;
        wRows += '<tr><td colspan="3" style="background:#fffbeb;border:1px solid #cbd5e1;padding:6px 8px;font-size:9.5px;"><div style="font-weight:bold;color:#78350f;">📌 ' + escapeHtmlVal(ans.question) + '</div><div style="margin-top:3px;padding:5px;background:#ffffff;border:1px solid #fcd34d;border-radius:4px;">' + escapeHtmlVal(ans.newAnswer) + '</div></td></tr>';
        continue;
      }
      if (ans.isHeader) {
        wRows += '<tr><td colspan="3" style="background:#1e293b;color:#ffffff;font-weight:bold;text-align:center;padding:5px 8px;font-size:10px;">' + escapeHtmlVal(ans.question) + '</td></tr>';
      } else {
        wRows += '<tr>' +
          '<td style="width:35%;padding:5px 6px;border:1px solid #cbd5e1;font-weight:600;font-size:9.5px;">' + escapeHtmlVal(ans.question) + '</td>' +
          '<td style="width:30%;padding:5px 6px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:9.5px;">' + escapeHtmlVal(ans.refAnswer) + '</td>' +
          '<td style="width:35%;padding:5px 6px;border:1px solid #cbd5e1;color:#0f172a;font-weight:600;font-size:9.5px;">' + escapeHtmlVal(ans.newAnswer) + '</td>' +
          '</tr>';
      }
    }
    wTableHtml = '<table class="rubrik"><thead><tr><th style="width:35%;text-align:center;">Pertanyaan / Topik</th><th style="width:30%;text-align:center;">Data Awal / Jawaban Ortu (Ref)</th><th style="width:35%;text-align:center;">Hasil Wawancara / Catatan</th></tr></thead><tbody>' + wRows + '</tbody></table>';
  } else {
    wTableHtml = '<div style="padding:12px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:8px;font-size:10px;line-height:1.5;">' +
      '<div style="font-weight:bold;color:#0f172a;margin-bottom:4px;">Ringkasan Hasil Wawancara Orang Tua (OTM):</div>' +
      '<div>Orang tua / wali dari <b>' + escapeHtmlVal(item.namaLengkap) + '</b> (' + escapeHtmlVal(item.noPendaftaran) + ') telah mengikuti tahapan Wawancara Orang Tua Calon Murid Baru SMPIT Pondok Duta dan menyetujui seluruh komitmen pendidikan serta tata tertib sekolah.</div>' +
      '</div>';
  }

  var lampiranWawancaraHtml =
    '<div style="page-break-before:always;"></div>' +
    '<div class="kop" style="border-bottom:3px double #064e3b;">' +
    '<p class="kop-yayasan">YAYASAN PERGURUAN ISLAM PONDOK DUTA &bull; <span style="background:#064e3b;color:#fff;padding:2px 6px;border-radius:3px;font-size:8.5px;">LAMPIRAN 1 BUKU INDUK &bull; WAWANCARA ORTU</span></p>' +
    '<p class="kop-sekolah">SMPIT PONDOK DUTA</p>' +
    '<p class="kop-sub">Terakreditasi "A" (BAN-PDM) | NPSN: 20276180</p>' +
    '<p class="kop-alamat">Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451</p>' +
    '</div>' +
    '<div class="judul"><h3>HASIL WAWANCARA ORANG TUA MURID BARU (TP ' + escapeHtmlVal(tahunPelajaran) + ')</h3>' +
    '<p>Tanggal Pelaksanaan Wawancara: ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.tanggalWawancara) || formatDateOnlyWib(item.tanggalDiterima) || dateStr) + '</p></div>' +
    '<table class="info-table"><tr>' +
    '<td style="width:50%;"><b>Nama Murid:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaSiswa) || item.namaLengkap) + '<br><b>Asal Sekolah:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.sekolahAsal) || item.asalSekolah) + '<br><b>Nama Ayah:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaAyah) || item.namaAyah) + '</td>' +
    '<td style="width:50%;"><b>Nama Panggilan:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaPanggilan) || item.namaPanggilan) + '<br><b>Pewawancara:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaPewawancara) || "Tim Pewawancara OTM") + '<br><b>Nama Ibu:</b> ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaIbu) || item.namaIbu) + '</td>' +
    '</tr></table>' +
    wTableHtml +
    '<table style="width:100%;margin-top:16px;text-align:center;font-size:10px;page-break-inside:avoid;"><tr>' +
    '<td style="width:50%;vertical-align:bottom;">Mengetahui &amp; Menyetujui,<div style="height:48px;"></div><div style="font-weight:bold;border-top:1px solid #1e293b;display:inline-block;padding-top:3px;min-width:180px;">( ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaAyah) || item.namaAyah || item.namaIbu || "Orang Tua / Wali Murid") + ' )</div><div style="font-size:8.5px;color:#64748b;">Orang Tua / Wali</div></td>' +
    '<td style="width:50%;vertical-align:bottom;">Depok, ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.tanggalWawancara) || formatDateOnlyWib(item.tanggalDiterima) || dateStr) + '<div style="height:48px;"></div><div style="font-weight:bold;border-top:1px solid #1e293b;display:inline-block;padding-top:3px;min-width:180px;">( ' + escapeHtmlVal((wawancaraOrtu && wawancaraOrtu.namaPewawancara) || "Tim Pewawancara OTM") + ' )</div><div style="font-size:8.5px;color:#64748b;">Pewawancara SPMB</div></td>' +
    '</tr></table>';

  // Lampiran 2: Lembar Observasi Murid (Selalu disertakan, termasuk 3 kartu berwarna IQ, Inklusi, Gaya Belajar)
  var effectiveObs = observasiSiswa || {
    noPendaftaran: item.noPendaftaran,
    namaSiswa: item.namaLengkap,
    asalSekolah: item.asalSekolah,
    namaPenguji: "Tim Penguji TKM & Observasi",
    tanggalObservasi: formatDateOnlyWib(item.tanggalDiterima) || dateStr,
    nilaiTahsin: 0,
    catatanTahsin: "-",
    nilaiTahfidz: 0,
    juzDiuji: "Juz 30",
    catatanTahfidz: "-",
    nilaiKarakterAdab: 0,
    catatanKarakterAdab: "-",
    nilaiAkademikDasar: 0,
    catatanAkademikDasar: "-",
    totalSkor: 0,
    rataRata: 0,
    rekomendasi: "Diterima",
    catatanPenguji: "-"
  };
  var obsFull = createObservasiSiswaPDFTemplate(effectiveObs, dateStr);
  var bodyMatch = obsFull.match(/<body>([\\s\\S]*)<\\/body>/i);
  var lampiranObservasiHtml = bodyMatch && bodyMatch[1]
    ? ('<div style="page-break-before:always;"></div>' + bodyMatch[1])
    : "";

  var catatanKhususText = (item.catatanKhusus && item.catatanKhusus !== "-")
    ? item.catatanKhusus
    : "Murid terdaftar secara sah di Buku Induk Murid SMPIT Pondok Duta. Memenuhi seluruh persyaratan administrasi dan dinyatakan resmi diterima sebagai murid baru.";

  return '<html><head><style>' +
    '@page { size: 215mm 330mm; margin: 10mm; }' +
    'body { font-family: Arial, Helvetica, sans-serif; padding: 12px 18px; font-size: 10px; color: #0f172a; }' +
    '.kop { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 8px; margin-bottom: 10px; }' +
    '.kop-yayasan { font-size: 10px; font-weight: bold; color: #475569; letter-spacing: 1px; margin: 0; }' +
    '.kop-sekolah { font-size: 18px; font-weight: 900; color: #0f172a; margin: 2px 0; }' +
    '.kop-sub { font-size: 9px; font-weight: bold; color: #334155; margin: 2px 0; }' +
    '.kop-alamat { font-size: 8.5px; color: #475569; margin: 2px 0; }' +
    '.kop-badge { display: inline-block; margin-top: 4px; padding: 3px 10px; background: #0f172a; color: #ffffff; font-size: 9.5px; font-weight: bold; border-radius: 4px; text-transform: uppercase; }' +
    '.judul { text-align: center; margin-bottom: 10px; }' +
    '.judul h3 { font-size: 13px; font-weight: 900; margin: 0; color: #0f172a; }' +
    '.judul p { font-size: 9.5px; color: #475569; margin: 3px 0 0 0; font-weight: bold; }' +
    '.info-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }' +
    '.info-table td { padding: 6px 8px; font-size: 9.5px; vertical-align: top; }' +
    'table.num-table { width: 100%; border-collapse: collapse; }' +
    'table.rubrik { width: 100%; border-collapse: collapse; margin-top: 6px; }' +
    'table.rubrik th { background: #e2e8f0; border: 1px solid #94a3b8; padding: 5px 7px; font-size: 9.5px; }' +
    'table.rubrik td { border: 1px solid #cbd5e1; padding: 5px 7px; font-size: 9.5px; vertical-align: top; }' +
    '.card-box { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 8px; padding: 8px 10px; }' +
    '.card-title { font-weight: bold; font-size: 10px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 4px; }' +
    '.footer { margin-top: 8px; border-top: 1px solid #e2e8f0; padding-top: 4px; font-size: 8.5px; color: #94a3b8; text-align: right; }' +
    '</style></head><body>' +
    // HALAMAN 1: BUKU INDUK LEMBAR 1 (ITEM 1 S/D 36)
    '<div class="kop">' +
    '<p class="kop-yayasan">YAYASAN PERGURUAN ISLAM PONDOK DUTA</p>' +
    '<p class="kop-sekolah">SMPIT PONDOK DUTA</p>' +
    '<p class="kop-sub"><span style="color:#065f46;">Terakreditasi "A" BAN-PDM</span> | NPSN: 20276180 | Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok 16451</p>' +
    '<div class="kop-badge">LEMBAR DATA BUKU INDUK MURID LENGKAP (TP ' + escapeHtmlVal(tahunPelajaran) + ')</div>' +
    '</div>' +
    '<table class="info-table"><tr>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">NO. URUT INDUK:</span><b>' + escapeHtmlVal(item.noUrut || 1) + '</b></td>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">NOMOR INDUK (NIS):</span><b style="color:#065f46;">' + escapeHtmlVal(valStr(item.nis)) + '</b></td>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">NISN:</span><b>' + escapeHtmlVal(valStr(item.nisn)) + '</b></td>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">NIK MURID:</span><b>' + escapeHtmlVal(valStr(item.nik)) + '</b></td>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">NO. PENDAFTARAN:</span><b>' + escapeHtmlVal(valStr(item.noPendaftaran)) + '</b></td>' +
    '<td><span style="font-size:8px;color:#64748b;display:block;font-weight:bold;">TGL DITERIMA:</span><b>' + escapeHtmlVal(valStr(formatDateOnlyWib(item.tanggalDiterima) || dateStr)) + '</b></td>' +
    '</tr></table>' +
    secBar("A. DATA PERSONAL & TEMPAT TINGGAL MURID", "Nomor 1 s/d 23") +
    '<table class="num-table"><tbody>' + sec1Html + '</tbody></table>' +
    secBar("B. DATA KESEHATAN & FISIK JASMANI MURID", "Nomor 24 s/d 28") +
    '<table class="num-table"><tbody>' + sec2Html + '</tbody></table>' +
    secBar("C. DATA ASAL SEKOLAH SEBELUMNYA (SD / MI)", "Nomor 29 s/d 31") +
    '<table class="num-table"><tbody>' + sec3Html + '</tbody></table>' +
    secBar("D. DATA KEGEMARAN (HOBI), BEASISWA & PRESTASI MURID", "Nomor 32 s/d 36") +
    '<table class="num-table"><tbody>' + sec4Html + '</tbody></table>' +
    '<div class="footer">Buku Induk Lembar 1 dari 2 (Item 1 s/d 36) &bull; Dokumen Resmi Buku Induk Siswa SMPIT Pondok Duta</div>' +
    // HALAMAN 2: BUKU INDUK LEMBAR 2 (ITEM 37 S/D 67)
    '<div style="page-break-before:always;"></div>' +
    '<table style="width:100%;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:8px;"><tr>' +
    '<td><div style="font-size:9px;font-weight:bold;color:#64748b;">BUKU INDUK SISWA &bull; SMPIT PONDOK DUTA DEPOK</div><div style="font-size:13px;font-weight:900;color:#0f172a;">' + escapeHtmlVal(valStr(item.namaLengkap)) + ' <span style="color:#047857;font-family:monospace;">(' + escapeHtmlVal(valStr(item.nis, item.noPendaftaran)) + ')</span></div></td>' +
    '<td style="text-align:right;"><span style="background:#f1f5f9;padding:4px 8px;border-radius:4px;font-family:monospace;font-size:9px;font-weight:bold;color:#475569;">Buku Induk (Lembar 2 &bull; Item 37 s/d 67)</span></td>' +
    '</tr></table>' +
    secBar("E. KETERANGAN LENGKAP ORANG TUA KANDUNG & WALI MURID", "Nomor 37 s/d 67") +
    '<table style="width:100%;border-collapse:separate;border-spacing:8px;"><tr>' +
    '<td style="width:50%;vertical-align:top;" class="card-box"><div class="card-title">1. DATA AYAH KANDUNG <span style="float:right;color:#64748b;font-weight:normal;font-family:monospace;">No. 37–47</span></div><table style="width:100%;border-collapse:collapse;"><tbody>' + ayahHtml + '</tbody></table></td>' +
    '<td style="width:50%;vertical-align:top;" class="card-box"><div class="card-title">2. DATA IBU KANDUNG <span style="float:right;color:#64748b;font-weight:normal;font-family:monospace;">No. 48–58</span></div><table style="width:100%;border-collapse:collapse;"><tbody>' + ibuHtml + '</tbody></table></td>' +
    '</tr></table>' +
    '<div class="card-box" style="margin:4px 8px 8px 8px;"><div class="card-title">3. DATA WALI CALON MURID (DIISI JIKA TINGGAL BERSAMA WALI) <span style="float:right;color:#64748b;font-weight:normal;font-family:monospace;">No. 59–67</span></div>' +
    '<table style="width:100%;border-collapse:collapse;"><tr><td style="width:50%;vertical-align:top;padding-right:8px;"><table style="width:100%;border-collapse:collapse;"><tbody>' + waliCol1 + '</tbody></table></td><td style="width:50%;vertical-align:top;padding-left:8px;"><table style="width:100%;border-collapse:collapse;"><tbody>' + waliCol2 + '</tbody></table></td></tr></table></div>' +
    secBar("F. CATATAN KHUSUS & KETERANGAN LAINNYA", "") +
    '<div class="card-box" style="margin-top:4px;font-size:10px;color:#334155;line-height:1.5;">' + escapeHtmlVal(catatanKhususText) + '</div>' +
    '<table style="width:100%;margin-top:14px;border-top:2px solid #0f172a;padding-top:12px;page-break-inside:avoid;"><tr>' +
    '<td style="width:30%;vertical-align:bottom;"><div style="width:85px;height:110px;border:2px dashed #94a3b8;border-radius:8px;text-align:center;padding-top:32px;background:#f8fafc;color:#64748b;font-size:9px;"><b>Pas Foto<br>3 x 4 cm</b><br><span style="font-size:8px;">Warna</span></div></td>' +
    '<td style="width:70%;text-align:right;vertical-align:bottom;"><div style="display:inline-block;text-align:center;min-width:220px;">' +
    '<div>Depok, ' + escapeHtmlVal(formatDateOnlyWib(item.tanggalDiterima) || dateStr) + '</div>' +
    '<div style="font-weight:bold;color:#475569;margin-top:2px;">Kepala Sekolah SMPIT Pondok Duta,</div>' +
    '<div style="height:56px;"></div>' +
    '<div style="font-weight:bold;text-decoration:underline;font-size:11.5px;color:#0f172a;">' + escapeHtmlVal(kepsekNama) + '</div>' +
    '<div style="font-family:monospace;font-size:9.5px;font-weight:bold;color:#334155;">NIK. ' + escapeHtmlVal(kepsekNik) + '</div>' +
    '</div></td></tr></table>' +
    '<div class="footer">Buku Induk Lembar 2 dari 2 (Item 37 s/d 67) &bull; Dokumen Resmi Buku Induk Siswa SMPIT Pondok Duta</div>' +
    lampiranWawancaraHtml +
    lampiranObservasiHtml +
    '</body></html>';
}

/**
 * Membuat & menyimpan file PDF Buku Induk Murid ke Google Drive:
 * [Folder Utama] / [Tahun Ajaran mis. 2728] / Data Induk / Buku_Induk_Siswa_[NIS_atau_NoPend]_[Nama].pdf
 * lalu otomatis menulis link PDF-nya ke kolom "Link PDF Buku Induk" pada Sheet "Data Induk Sekolah".
 */
function generateAndSaveBukuIndukPdf(indukItem, options) {
  setupSheets();
  var opts = options || {};
  var item = indukItem || {};
  var noPend = String(item.noPendaftaran || "").trim();
  if (!noPend) {
    return { success: false, message: "Nomor Pendaftaran murid tidak ditemukan untuk membuat PDF Buku Induk." };
  }

  // Lengkapi data dari Sheet Data Induk Sekolah bila item yang dikirim hanya sebagian
  if (!item.namaLengkap) {
    var allInduk = getDataIndukFromSheet();
    for (var k = 0; k < allInduk.length; k++) {
      if (String(allInduk[k].noPendaftaran || "").trim().toUpperCase() === noPend.toUpperCase()) {
        item = allInduk[k];
        break;
      }
    }
  }

  var currentSettings = getSettingsFromSheet();
  var rootFolderUrl = normalizeDriveFolderUrl(opts.driveFolderUrl || currentSettings.driveFolderUrl);
  var menuFolder = opts.menuFolder || "Data Induk";
  var safeNisOrNo = String(item.nis || noPend || "PD").trim().replace(/[^a-zA-Z0-9_-]/g, "_");
  var safeNoPend = noPend.replace(/[^a-zA-Z0-9_-]/g, "_");
  var safeNama = String(item.namaLengkap || "Murid").trim().replace(/[^a-zA-Z0-9_-]/g, "_");
  var pdfName = "Buku_Induk_Siswa_" + safeNisOrNo + "_" + safeNama + ".pdf";
  var altOldPdfName = "Buku_Induk_Siswa_" + safeNoPend + "_" + safeNama + ".pdf";
  var dateStr = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy");

  var pdfUrl = "";
  var savedFileId = "";
  var folderPath = "";

  try {
    var targetInfo = resolveTargetDriveFolder(rootFolderUrl, menuFolder, pdfName);
    var folder = targetInfo.folder;
    folderPath = targetInfo.folderPath;

    // Bersihkan file versi lama agar tidak menumpuk duplikat
    try {
      var namesToClean = [pdfName];
      if (altOldPdfName !== pdfName) namesToClean.push(altOldPdfName);
      for (var c = 0; c < namesToClean.length; c++) {
        var existingFiles = folder.getFilesByName(namesToClean[c]);
        while (existingFiles.hasNext()) {
          existingFiles.next().setTrashed(true);
        }
      }
    } catch (cleanErr) {}

    var savedFile = null;
    if (opts.pdfBase64 && typeof opts.pdfBase64 === "string" && opts.pdfBase64.length > 100) {
      var b64Parts = opts.pdfBase64.split(",");
      var rawB64 = b64Parts.length > 1 ? b64Parts[1] : b64Parts[0];
      var pdfBytes = Utilities.base64Decode(rawB64);
      var clientBlob = Utilities.newBlob(pdfBytes, MimeType.PDF, pdfName);
      savedFile = folder.createFile(clientBlob);
    } else {
      var wawancaraOrtu = findWawancaraOrtuRecordForStudent(noPend, item.namaLengkap);
      var observasiSiswa = findObservasiSiswaRecordForStudent(noPend, item.namaLengkap);
      var htmlBody = createBukuIndukPDFTemplate(item, wawancaraOrtu, observasiSiswa, currentSettings, dateStr);
      var pdfBlob = Utilities.newBlob(htmlBody, MimeType.HTML, pdfName + ".html").getAs(MimeType.PDF).setName(pdfName);
      savedFile = folder.createFile(pdfBlob);
    }

    if (savedFile) {
      savedFileId = savedFile.getId();
      pdfUrl = "https://drive.google.com/file/d/" + savedFileId + "/view";
      try {
        savedFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {}
    }
  } catch (driveErr) {
    return {
      success: false,
      message: "Gagal menyimpan PDF Buku Induk ke Google Drive: " + driveErr.toString()
    };
  }

  // Simpan otomatis link PDF ke Kolom 73 ("Link PDF Buku Induk") di Sheet "Data Induk Sekolah"
  if (pdfUrl) {
    var ss = getSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_DATA_INDUK);
    if (sheet && sheet.getLastRow() >= 2) {
      var lastRow = sheet.getLastRow();
      var noPendCol = sheet.getRange(2, 5, lastRow - 1, 1).getValues();
      for (var r = 0; r < noPendCol.length; r++) {
        if (String(noPendCol[r][0] || "").trim().toUpperCase() === noPend.toUpperCase()) {
          sheet.getRange(2 + r, 73).setValue(pdfUrl);
          sheet.getRange(2 + r, 72).setValue(formatDateTimeWib(new Date()));
          break;
        }
      }
      SpreadsheetApp.flush();
    }
  }

  return {
    success: Boolean(pdfUrl),
    pdfUrl: pdfUrl,
    fileId: savedFileId,
    fileName: pdfName,
    folderPath: folderPath,
    message: pdfUrl
      ? ("PDF Buku Induk berhasil disimpan ke Folder Drive (" + folderPath + ") dan link tercatat di Sheet 'Data Induk Sekolah'!")
      : "Gagal membuat file PDF Buku Induk."
  };
}

/**
 * Konversi objek DataIndukSiswa menjadi baris data murni (Array tanpa JSON)
 * untuk disimpan ke Sheet "Data Induk Sekolah" (73 Kolom termasuk Link PDF Buku Induk).
 */
function buildDataIndukRow(item, index) {
  var tpInfo = getSpmbAcademicYearInfo();
  return [
    item.noUrut || (index !== undefined ? index + 1 : 1),
    item.nis || "-",
    item.nisn || "-",
    item.nik || "-",
    item.noPendaftaran || "-",
    item.namaLengkap || "-",
    item.namaPanggilan || "-",
    item.jenisKelamin || "-",
    item.tempatLahir || "-",
    formatDateOnlyWib(item.tanggalLahir) || "-",
    item.agama || "Islam",
    item.kewarganegaraan || "Indonesia",
    item.anakNomorKe !== undefined ? item.anakNomorKe : "-",
    item.jumlahSaudaraKandung !== undefined ? item.jumlahSaudaraKandung : "-",
    item.jumlahSaudaraTiri !== undefined ? item.jumlahSaudaraTiri : "0",
    item.jumlahSaudaraAngkat !== undefined ? item.jumlahSaudaraAngkat : "0",
    item.bahasaSehariHari || "Bahasa Indonesia",
    item.beratBadanKg || "-",
    item.tinggiBadanCm || "-",
    item.golonganDarah || "-",
    item.penyakitBerat || "-",
    item.kelainanJasmani || "-",
    item.alamat || "-",
    item.kelurahan || "-",
    item.kecamatan || "-",
    item.kotaKabupaten || "-",
    item.nomorHandphone || item.nomorTelepon || "-",
    item.bertempatTinggalPada || "Orang Tua",
    item.jarakKeSekolahKm || "-",
    item.saranaBerangkatSekolah || "-",
    item.masukSebagai || "Siswa Baru",
    item.asalSekolah || "-",
    item.nomorIjazah || "-",
    item.kegemaranKesenian || "-",
    item.kegemaranOlahraga || "-",
    item.kegemaranOrganisasi || "-",
    item.menerimaBeasiswa || "-",
    item.memenangkanKejuaraan || "-",
    item.namaAyah || "-",
    item.tempatTanggalLahirAyah || "-",
    item.agamaAyah || "Islam",
    item.pendidikanAyah || "-",
    item.pekerjaanAyah || "-",
    item.penghasilanAyah || "-",
    item.alamatAyah || "-",
    item.noHpAyah || "-",
    item.emailAyah || "-",
    item.statusPerkawinanAyah || "-",
    item.namaIbu || "-",
    item.tempatTanggalLahirIbu || "-",
    item.agamaIbu || "Islam",
    item.pendidikanIbu || "-",
    item.pekerjaanIbu || "-",
    item.penghasilanIbu || "-",
    item.alamatIbu || "-",
    item.noHpIbu || "-",
    item.emailIbu || "-",
    item.statusPerkawinanIbu || "-",
    item.namaWali || "-",
    item.tempatTanggalLahirWali || "-",
    item.agamaWali || "-",
    item.pendidikanWali || "-",
    item.pekerjaanWali || "-",
    item.penghasilanWali || "-",
    item.alamatWali || "-",
    item.noHpWali || "-",
    item.statusHubunganWali || "-",
    item.statusKelulusan || "LULUS",
    item.tahunPelajaran || tpInfo.academicYear,
    formatDateOnlyWib(item.tanggalDiterima || new Date()),
    item.catatanKhusus || "-",
    formatDateTimeWib(item.updatedAt),
    item.linkPdfBukuInduk || ""
  ];
}

/**
 * Menyimpan kumpulan data siswa lulus ke Sheet "Data Induk Sekolah" (73 Kolom tanpa JSON)
 * serta otomatis menyimpan PDF Buku Induk ke Google Drive ([Tahun Ajaran]/Data Induk) dan menautkan link-nya di Sheet.
 */
function saveBatchDataIndukToSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA_INDUK);
  const items = Array.isArray(payload.dataIndukList) ? payload.dataIndukList : (payload.data ? [payload.data] : []);
  const shouldReplaceAll = Boolean(payload.replaceAll);

  // Simpan peta Link PDF yang sudah ada di Sheet agar tidak pernah hilang saat update data biasa
  const existingPdfMap = {};
  const lastRowExisting = sheet.getLastRow();
  if (lastRowExisting >= 2) {
    const existingColsRead = Math.max(73, sheet.getLastColumn());
    const existingRows = sheet.getRange(2, 1, lastRowExisting - 1, existingColsRead).getValues();
    for (let e = 0; e < existingRows.length; e++) {
      const eKey = String(existingRows[e][4] || "").trim().toUpperCase();
      const eLink = String(existingRows[e][72] || "").trim();
      if (eKey && eLink && eLink.indexOf("drive.google.com") !== -1) {
        existingPdfMap[eKey] = eLink;
      }
    }
  }

  if (shouldReplaceAll) {
    const keepKeys = {};
    for (let k = 0; k < items.length; k++) {
      const noKey = String((items[k] && items[k].noPendaftaran) || "").trim().toUpperCase();
      if (noKey) keepKeys[noKey] = true;
    }

    const lastRowBefore = sheet.getLastRow();
    if (lastRowBefore >= 2) {
      if (items.length === 0) {
        sheet.deleteRows(2, lastRowBefore - 1);
      } else {
        const existingCols = Math.max(5, sheet.getLastColumn());
        const existingData = sheet.getRange(2, 1, lastRowBefore - 1, existingCols).getValues();
        for (let r = existingData.length - 1; r >= 0; r--) {
          const rowKey = String(existingData[r][4] || "").trim().toUpperCase();
          if (!rowKey || !keepKeys[rowKey]) {
            sheet.deleteRow(2 + r);
          }
        }
      }
    }
  }

  const targetPdfNosSet = {};
  if (Array.isArray(payload.generatePdfForNos)) {
    for (let g = 0; g < payload.generatePdfForNos.length; g++) {
      const gKey = String(payload.generatePdfForNos[g] || "").trim().toUpperCase();
      if (gKey) targetPdfNosSet[gKey] = true;
    }
  }
  const shouldGenerateMissing = Boolean(payload.generateMissingPdfs);
  const shouldGenerateAll = Boolean(payload.autoGeneratePdf);

  const pdfLinksMap = {};
  let pdfGeneratedCount = 0;
  let lastFolderPath = getSpmbAcademicYearInfo().folderCode + "/Data Induk";

  let updatedCount = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const key = item.noPendaftaran;
    if (!key) continue;
    const keyUpper = String(key).trim().toUpperCase();

    // Pertahankan link PDF yang sudah ada bila item masuk tidak membawa link baru
    if (!item.linkPdfBukuInduk && existingPdfMap[keyUpper]) {
      item.linkPdfBukuInduk = existingPdfMap[keyUpper];
    }

    const rowValues = buildDataIndukRow(item, i);
    // Kolom kunci adalah Index 4 (No Pendaftaran)
    upsertRowByKey(sheet, 4, key, rowValues, 2);
    updatedCount++;

    if (item.linkPdfBukuInduk) {
      pdfLinksMap[keyUpper] = item.linkPdfBukuInduk;
    }

    const needsPdf =
      Boolean(targetPdfNosSet[keyUpper]) ||
      shouldGenerateAll ||
      (shouldGenerateMissing && !item.linkPdfBukuInduk);

    if (needsPdf) {
      try {
        const pdfRes = generateAndSaveBukuIndukPdf(item, {
          driveFolderUrl: payload.driveFolderUrl || "",
          menuFolder: payload.menuFolder || "Data Induk"
        });
        if (pdfRes && pdfRes.success && pdfRes.pdfUrl) {
          pdfLinksMap[keyUpper] = pdfRes.pdfUrl;
          pdfGeneratedCount++;
          if (pdfRes.folderPath) lastFolderPath = pdfRes.folderPath;
        }
      } catch (pdfErr) {}
    }
  }

  // Rapikan ulang penomoran Kolom 1 (No Urut)
  const finalLastRow = sheet.getLastRow();
  if (finalLastRow >= 2) {
    const renumberCol = [];
    for (let n = 1; n <= finalLastRow - 1; n++) {
      renumberCol.push([n]);
    }
    sheet.getRange(2, 1, renumberCol.length, 1).setValues(renumberCol);
  }
  SpreadsheetApp.flush();

  return {
    success: true,
    count: updatedCount,
    pdfGeneratedCount: pdfGeneratedCount,
    pdfLinksMap: pdfLinksMap,
    folderPath: lastFolderPath,
    message: pdfGeneratedCount > 0
      ? ("Berhasil menyinkronkan " + updatedCount + " data siswa ke Sheet 'Data Induk Sekolah' & menyimpan " + pdfGeneratedCount + " PDF Buku Induk ke Folder Drive (" + lastFolderPath + ")!")
      : ("Berhasil menyinkronkan " + updatedCount + " data siswa ke Sheet 'Data Induk Sekolah' tanpa JSON!")
  };
}

/**
 * Menghapus baris siswa secara permanen dari Sheet "Data Induk Sekolah" berdasarkan No Pendaftaran,
 * lalu merapikan ulang kolom No Urut secara otomatis.
 */
function deleteDataIndukFromSheet(noPendaftaran) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA_INDUK);
  const targetKey = String(noPendaftaran || "").trim().toUpperCase();
  if (!targetKey) {
    return { success: false, message: "Nomor Pendaftaran wajib diisi untuk menghapus Data Induk." };
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { success: true, deletedCount: 0, message: "Sheet Data Induk Sekolah sudah kosong." };
  }

  const existingCols = Math.max(5, sheet.getLastColumn());
  const data = sheet.getRange(2, 1, lastRow - 1, existingCols).getValues();
  let deletedCount = 0;

  // Hapus dari baris paling bawah ke atas agar indeks baris tidak bergeser
  for (let i = data.length - 1; i >= 0; i--) {
    const rowNoPend = String(data[i][4] || "").trim().toUpperCase();
    if (rowNoPend === targetKey) {
      sheet.deleteRow(2 + i);
      deletedCount++;
    }
  }

  // Rapikan ulang penomoran Kolom 1 (No Urut) pada sisa data
  const newLastRow = sheet.getLastRow();
  if (newLastRow >= 2) {
    const renumberCol = [];
    for (let n = 1; n <= newLastRow - 1; n++) {
      renumberCol.push([n]);
    }
    sheet.getRange(2, 1, renumberCol.length, 1).setValues(renumberCol);
  }
  SpreadsheetApp.flush();

  return {
    success: true,
    deletedCount: deletedCount,
    message: deletedCount > 0
      ? ("Data murid (" + noPendaftaran + ") berhasil dihapus secara permanen dari Sheet 'Data Induk Sekolah'!")
      : ("Data murid (" + noPendaftaran + ") sudah tidak ditemukan di Sheet 'Data Induk Sekolah'.")
  };
}

/**
 * Memperbarui Nomor Induk Siswa (NIS / NISS) langsung di Sheet "Data Induk Sekolah"
 * serta memperbarui file PDF Buku Induk di Google Drive agar memuat NIS terbaru.
 */
function updateStudentNisInSheet(noPendaftaran, nis, driveFolderUrl, pdfBase64) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA_INDUK);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { success: false, message: "Sheet Data Induk Sekolah masih kosong." };
  }

  const data = sheet.getRange(2, 1, lastRow - 1, Math.max(73, sheet.getLastColumn())).getValues();
  for (let i = 0; i < data.length; i++) {
    // Index 4 adalah No Pendaftaran
    if (String(data[i][4]).trim().toUpperCase() === String(noPendaftaran).trim().toUpperCase()) {
      const targetRow = 2 + i;
      sheet.getRange(targetRow, 2).setValue(String(nis).trim()); // Kolom 2: NIS / NISS
      sheet.getRange(targetRow, 72).setValue(formatDateTimeWib(new Date())); // Kolom 72: Updated At (tidak menimpa Kolom 73 Link PDF)
      SpreadsheetApp.flush();

      var refreshedPdfUrl = String(data[i][72] || "").trim();
      var folderPath = "";
      if ((pdfBase64 && String(pdfBase64).length > 100) || !refreshedPdfUrl) {
        try {
          var pdfRes = generateAndSaveBukuIndukPdf({ noPendaftaran: String(data[i][4]).trim() }, {
            driveFolderUrl: driveFolderUrl || "",
            menuFolder: "Data Induk",
            pdfBase64: pdfBase64 || ""
          });
          if (pdfRes && pdfRes.success && pdfRes.pdfUrl) {
            refreshedPdfUrl = pdfRes.pdfUrl;
            folderPath = pdfRes.folderPath || "";
          }
        } catch (pdfErr) {}
      }

      return {
        success: true,
        pdfUrl: refreshedPdfUrl,
        folderPath: folderPath,
        message: "NIS " + nis + " untuk siswa " + data[i][5] + " (" + noPendaftaran + ") berhasil disimpan di Sheet 'Data Induk Sekolah' & PDF Buku Induk diperbarui!"
      };
    }
  }

  return {
    success: false,
    message: "Siswa dengan Nomor Pendaftaran " + noPendaftaran + " belum ada di Sheet Data Induk Sekolah."
  };
}

/**
 * Membaca seluruh data dari Sheet "Data Induk Sekolah" untuk ditampilkan di aplikasi.
 */
function getDataIndukFromSheet() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA_INDUK);
  const result = [];
  if (!sheet || sheet.getLastRow() < 2) return result;

  const tpInfo = getSpmbAcademicYearInfo();
  const rows = sheet.getDataRange().getValues();
  const seenInduk = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const noPend = String(r[4] || "").trim();
    if (noPend) {
      const key = noPend.toUpperCase();
      if (seenInduk[key]) continue;
      seenInduk[key] = true;
      result.push({
        id: "INDUK-" + noPend,
        noUrut: Number(r[0]) || (result.length + 1),
        nis: String(r[1] || ""),
        nisn: String(r[2] || ""),
        nik: String(r[3] || ""),
        noPendaftaran: noPend,
        namaLengkap: String(r[5] || ""),
        namaPanggilan: String(r[6] || ""),
        jenisKelamin: String(r[7] || "Laki-laki"),
        tempatLahir: String(r[8] || ""),
        tanggalLahir: formatDateOnlyWib(r[9] || ""),
        agama: String(r[10] || "Islam"),
        kewarganegaraan: String(r[11] || "Indonesia"),
        anakNomorKe: r[12] || 1,
        jumlahSaudaraKandung: r[13] || 0,
        jumlahSaudaraTiri: r[14] || 0,
        jumlahSaudaraAngkat: r[15] || 0,
        bahasaSehariHari: String(r[16] || "Bahasa Indonesia"),
        beratBadanKg: r[17] || "",
        tinggiBadanCm: r[18] || "",
        golonganDarah: String(r[19] || "-"),
        penyakitBerat: String(r[20] || "-"),
        kelainanJasmani: String(r[21] || "-"),
        alamat: String(r[22] || ""),
        kelurahan: String(r[23] || ""),
        kecamatan: String(r[24] || ""),
        kotaKabupaten: String(r[25] || ""),
        nomorTelepon: String(r[26] || ""),
        nomorHandphone: String(r[26] || ""),
        bertempatTinggalPada: String(r[27] || "Orang Tua"),
        jarakKeSekolahKm: r[28] || "",
        saranaBerangkatSekolah: String(r[29] || ""),
        masukSebagai: String(r[30] || "Siswa Baru"),
        asalSekolah: String(r[31] || ""),
        nomorIjazah: String(r[32] || "-"),
        kegemaranKesenian: String(r[33] || "-"),
        kegemaranOlahraga: String(r[34] || "-"),
        kegemaranOrganisasi: String(r[35] || "-"),
        menerimaBeasiswa: String(r[36] || "-"),
        memenangkanKejuaraan: String(r[37] || "-"),
        namaAyah: String(r[38] || ""),
        tempatTanggalLahirAyah: String(r[39] || ""),
        agamaAyah: String(r[40] || "Islam"),
        pendidikanAyah: String(r[41] || ""),
        pekerjaanAyah: String(r[42] || ""),
        penghasilanAyah: String(r[43] || ""),
        alamatAyah: String(r[44] || ""),
        noHpAyah: String(r[45] || ""),
        emailAyah: String(r[46] || ""),
        statusPerkawinanAyah: String(r[47] || "-"),
        namaIbu: String(r[48] || ""),
        tempatTanggalLahirIbu: String(r[49] || ""),
        agamaIbu: String(r[50] || "Islam"),
        pendidikanIbu: String(r[51] || ""),
        pekerjaanIbu: String(r[52] || ""),
        penghasilanIbu: String(r[53] || ""),
        alamatIbu: String(r[54] || ""),
        noHpIbu: String(r[55] || ""),
        emailIbu: String(r[56] || ""),
        statusPerkawinanIbu: String(r[57] || "-"),
        namaWali: String(r[58] || "-"),
        tempatTanggalLahirWali: String(r[59] || "-"),
        agamaWali: String(r[60] || "-"),
        pendidikanWali: String(r[61] || "-"),
        pekerjaanWali: String(r[62] || "-"),
        penghasilanWali: String(r[63] || "-"),
        alamatWali: String(r[64] || "-"),
        noHpWali: String(r[65] || "-"),
        statusHubunganWali: String(r[66] || "-"),
        statusKelulusan: String(r[67] || "LULUS"),
        tahunPelajaran: String(r[68] || tpInfo.academicYear),
        tanggalDiterima: formatDateOnlyWib(r[69] || ""),
        catatanKhusus: String(r[70] || "-"),
        updatedAt: r[71] ? formatDateTimeWib(r[71]) : "",
        linkPdfBukuInduk: String(r[72] || "").trim()
      });
    }
  }
  return result;
}

function upsertOtmAnswersToSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const otmSheet = ss.getSheetByName(SHEET_OTM_NAME);
  const noPendaftaran = payload.noPendaftaran;
  const rawMap = payload.otmMap || {};
  const siswa = payload.siswa || {};

  const rowValues = [
    noPendaftaran,
    siswa.namaLengkap || payload.namaSiswa || "",
    siswa.namaPanggilan || "",
    siswa.jenisKelamin || "",
    siswa.asalSekolah || "",
    siswa.nisn || "",
    siswa.namaAyah || "",
    siswa.namaIbu || "",
    siswa.nomorHandphone || "",
    formatDateTimeWib(payload.updatedAt || payload.timestamp)
  ];

  for (let idx = 10; idx <= 44; idx++) {
    rowValues.push(rawMap[idx] !== undefined ? String(rawMap[idx]) : "");
  }

  upsertRowByKey(otmSheet, 0, noPendaftaran, rowValues, 3);
  return { success: true, message: "Jawaban kuesioner OTM berhasil disimpan ke Sheet OTM." };
}

function upsertWawancaraSiswaToSheet(data) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_WAWANCARA_SISWA);

  if (String(data.noPendaftaran || "").trim() === "__TRACKING_PENGUMUMAN__") {
    // Alihkan ke penyimpanan per-baris di Sheet Kelulusan (bukan 1 sel JSON di Wawancara_Siswa)
    let parsedLogs = {};
    try {
      parsedLogs = typeof data.kegiatanWaktuLuang === "string" ? JSON.parse(data.kegiatanWaktuLuang) : (data.logs || {});
    } catch (e) {}
    return updateStatusPengumumanInSheet({ logs: parsedLogs });
  }

  upsertRowByKey(sheet, 1, data.noPendaftaran, [
    formatDateTimeWib(data.updatedAt || data.createdAt),
    data.noPendaftaran || "",
    data.namaLengkap || "",
    data.asalSekolah || "",
    data.motivasiMasuk || data.motivasiMasukSMPIT || "",
    data.targetHafalan || data.jumlahJuzHafalan || "",
    safeJsonRecordString(data),
    data.jadwalTpaAktif ? "AKTIF" : "TERKUNCI",
    data.jadwalTpaWaktuBuka ? formatDateTimeWib(data.jadwalTpaWaktuBuka) : "",
    data.jadwalTpaWaktuTutup ? formatDateTimeWib(data.jadwalTpaWaktuTutup) : ""
  ], 2);

  return { success: true, message: "Data wawancara siswa & jadwal TPA berhasil disimpan ke Spreadsheet." };
}

function formatStatusPengumumanCell(val) {
  if (val === undefined || val === null || val === "" || val === false) return "BELUM";
  var str = String(val).trim();
  if (!str || str.toUpperCase() === "BELUM" || str === "-" || str.toUpperCase() === "TIDAK" || str.toUpperCase() === "FALSE") {
    return "BELUM";
  }
  if (str.toUpperCase().indexOf("SUDAH") === 0) {
    return str;
  }
  try {
    var d = new Date(str);
    if (!isNaN(d.getTime())) {
      return "SUDAH (" + Utilities.formatDate(d, "Asia/Jakarta", "dd/MM/yyyy HH:mm") + " WIB)";
    }
  } catch (e) {}
  return "SUDAH (" + str + ")";
}

/**
 * Menyimpan 3 Kolom Status Pengumuman (Status Kirim Pesan, Status Cek Seleksi, Status Unduh SKHS)
 * secara per-baris mengikuti data masing-masing siswa di Sheet "Kelulusan".
 */
function updateStatusPengumumanInSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const lulusSheet = ss.getSheetByName(SHEET_KELULUSAN);
  if (!lulusSheet || lulusSheet.getLastRow() < 2) {
    return { success: false, message: "Sheet Kelulusan masih kosong." };
  }

  const lastRow = lulusSheet.getLastRow();
  const data = lulusSheet.getRange(2, 1, lastRow - 1, Math.max(lulusSheet.getLastColumn(), 13)).getValues();
  const nowIso = formatDateTimeWib(new Date());
  let updatedCount = 0;

  // 1. Jika pembaruan untuk 1 siswa spesifik (noPendaftaran)
  if (payload.noPendaftaran) {
    const targetNo = String(payload.noPendaftaran).trim().toUpperCase();
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][0] || "").trim().toUpperCase() === targetNo) {
        const targetRow = 2 + i;
        const curKirim = String(data[i][10] || "BELUM").trim() || "BELUM";
        const curCek = String(data[i][11] || "BELUM").trim() || "BELUM";
        const curUnduh = String(data[i][12] || "BELUM").trim() || "BELUM";

        const nextKirim = payload.statusKirimPesan !== undefined
          ? formatStatusPengumumanCell(payload.statusKirimPesan)
          : curKirim;
        const nextCek = payload.statusCekSeleksi !== undefined
          ? formatStatusPengumumanCell(payload.statusCekSeleksi)
          : curCek;
        const nextUnduh = payload.statusUnduhSkhs !== undefined
          ? formatStatusPengumumanCell(payload.statusUnduhSkhs)
          : curUnduh;

        lulusSheet.getRange(targetRow, 10, 1, 4).setValues([[nowIso, nextKirim, nextCek, nextUnduh]]);
        updatedCount++;
        return {
          success: true,
          updated: true,
          noPendaftaran: targetNo,
          statusKirimPesan: nextKirim,
          statusCekSeleksi: nextCek,
          statusUnduhSkhs: nextUnduh,
          message: "Status pengumuman untuk " + targetNo + " berhasil disimpan di Sheet Kelulusan."
        };
      }
    }
    return {
      success: false,
      message: "Siswa dengan No Pendaftaran " + payload.noPendaftaran + " belum terdaftar di Sheet Kelulusan."
    };
  }

  // 2. Jika pembaruan berupa kumpulan logs (map per noPendaftaran)
  if (payload.logs && typeof payload.logs === "object") {
    const logsMap = payload.logs;
    for (let i = 0; i < data.length; i++) {
      const rowNo = String(data[i][0] || "").trim().toUpperCase();
      if (!rowNo) continue;
      const logEntry = logsMap[rowNo];
      if (logEntry) {
        const targetRow = 2 + i;
        const nextKirim = logEntry.sentAt ? formatStatusPengumumanCell(logEntry.sentAt) : "BELUM";
        const nextCek = logEntry.cekSeleksiAt ? formatStatusPengumumanCell(logEntry.cekSeleksiAt) : "BELUM";
        const nextUnduh = logEntry.unduhSkhsAt ? formatStatusPengumumanCell(logEntry.unduhSkhsAt) : "BELUM";
        lulusSheet.getRange(targetRow, 10, 1, 4).setValues([[nowIso, nextKirim, nextCek, nextUnduh]]);
        updatedCount++;
      }
    }
    return {
      success: true,
      count: updatedCount,
      message: "Berhasil memperbarui 3 kolom status pengumuman untuk " + updatedCount + " baris siswa di Sheet Kelulusan."
    };
  }

  return { success: false, message: "Parameter updateStatusPengumuman tidak lengkap." };
}

function saveDraftOrTtdOrtu(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DB_NAME);
  const rawRecord = payload.record || payload.data || payload;
  const record = (rawRecord && rawRecord.data && typeof rawRecord.data === "object") ? rawRecord.data : rawRecord;
  const idSiswa = String(record.idSiswa || record.noPendaftaran || payload.idSiswa || payload.noPendaftaran || "").trim();

  const catatanKhususText = record.catatanKhusus || "-";
  const statusStr = record.status === "selesai" ? "selesai" : (record.isTtdOrtuSigned ? "ttd_ortu_tersimpan" : "draft_menunggu_ttd_ortu");

  upsertRowByKey(sheet, 1, idSiswa, [
    formatDateTimeWib(record.updatedAt || record.createdAt),
    idSiswa,
    record.namaSiswa || "",
    record.namaPanggilan || "",
    catatanKhususText,
    record.namaPewawancara || "",
    record.pdfUrl || "",
    statusStr,
    record.isTtdOrtuSigned ? "YA" : "BELUM",
    safeJsonRecordString(record)
  ], 2);

  return {
    success: true,
    message: record.isTtdOrtuSigned
      ? "Tanda tangan Orang Tua berhasil disimpan di Google Spreadsheet!"
      : "Draft wawancara berhasil dikirim ke Portal Siswa (Google Spreadsheet)!"
  };
}

function syncAllLocalToSheet(payload) {
  setupSheets(payload && payload.headers);
  const ss = getSpreadsheet();

  if (payload.settings) {
    saveSettingsToSheet({ settings: payload.settings });
  }

  if (Array.isArray(payload.users)) {
    const userSheet = ss.getSheetByName(SHEET_USERS);
    payload.users.forEach(function(u) {
      upsertRowByKey(userSheet, 1, u.kodePendaftaran, [
        u.id || "",
        u.kodePendaftaran || "",
        u.namaSiswa || "",
        u.namaOrangTua || "",
        u.sekolahAsal || "",
        u.nomorHp || "",
        u.emailOrangTua || "",
        u.role || "siswa",
        u.jabatan || "",
        formatDateTimeWib(u.createdAt)
      ], 2);
    });
  }

  if (Array.isArray(payload.siswaList)) {
    payload.siswaList.forEach(function(s) {
      upsertSiswaToSheet(s);
    });
  }

  if (Array.isArray(payload.dataIndukList)) {
    saveBatchDataIndukToSheet({ dataIndukList: payload.dataIndukList });
  }

  if (payload.otmMap && typeof payload.otmMap === "object") {
    const siswaById = {};
    if (Array.isArray(payload.siswaList)) {
      payload.siswaList.forEach(function(s) { siswaById[s.noPendaftaran] = s; });
    }
    Object.keys(payload.otmMap).forEach(function(noPend) {
      upsertOtmAnswersToSheet({
        noPendaftaran: noPend,
        otmMap: payload.otmMap[noPend],
        siswa: siswaById[noPend] || {}
      });
    });
  }

  if (payload.hasilOrtuMap && typeof payload.hasilOrtuMap === "object") {
    const hwSheet = ss.getSheetByName(SHEET_DB_NAME);
    Object.keys(payload.hasilOrtuMap).forEach(function(noPend) {
      const rec = payload.hasilOrtuMap[noPend];
      if (rec) {
        upsertRowByKey(hwSheet, 1, noPend, [
          formatDateTimeWib(rec.createdAt || rec.updatedAt),
          noPend,
          rec.namaSiswa || "",
          rec.namaPanggilan || "",
          rec.catatanKhusus || "-",
          rec.namaPewawancara || "",
          rec.pdfUrl || "",
          rec.status || "selesai",
          rec.isTtdOrtuSigned ? "YA" : "BELUM",
          safeJsonRecordString(rec)
        ], 2);
      }
    });
  }

  if (Array.isArray(payload.observasiList)) {
    const obsSheet = ss.getSheetByName(SHEET_SISWA_OBS);
    payload.observasiList.forEach(function(obs) {
      var nMtk = obs.nilaiMatematika !== undefined && obs.nilaiMatematika !== null ? obs.nilaiMatematika : (obs.rincianAkademik && obs.rincianAkademik.matematika !== undefined ? obs.rincianAkademik.matematika : "");
      var nIpa = obs.nilaiIpa !== undefined && obs.nilaiIpa !== null ? obs.nilaiIpa : (obs.rincianAkademik && obs.rincianAkademik.ipa !== undefined ? obs.rincianAkademik.ipa : "");
      var nBindo = obs.nilaiBahasaIndonesia !== undefined && obs.nilaiBahasaIndonesia !== null ? obs.nilaiBahasaIndonesia : (obs.rincianAkademik && obs.rincianAkademik.bahasaIndonesia !== undefined ? obs.rincianAkademik.bahasaIndonesia : "");
      var nBing = obs.nilaiBahasaInggris !== undefined && obs.nilaiBahasaInggris !== null ? obs.nilaiBahasaInggris : (obs.rincianAkademik && obs.rincianAkademik.bahasaInggris !== undefined ? obs.rincianAkademik.bahasaInggris : "");
      var cleanPdfUrl = (obs.pdfUrl && String(obs.pdfUrl).indexOf("/spreadsheets/") === -1 && String(obs.pdfUrl).indexOf("/folders/") === -1) ? obs.pdfUrl : "";
      upsertRowByKey(obsSheet, 1, obs.noPendaftaran, [
        formatDateTimeWib(obs.createdAt),
        obs.noPendaftaran || "",
        obs.namaSiswa || "",
        obs.namaPenguji || "",
        obs.nilaiTahsin || 0,
        obs.catatanTahsin || "",
        obs.nilaiTahfidz || 0,
        obs.juzDiuji || "",
        obs.catatanTahfidz || "",
        obs.nilaiKarakterAdab || 0,
        obs.catatanKarakterAdab || "",
        obs.nilaiAkademikDasar || 0,
        obs.catatanAkademikDasar || "",
        obs.totalSkor || 0,
        obs.rataRata || 0,
        obs.rekomendasi || "Diterima",
        obs.catatanPenguji || "",
        cleanPdfUrl,
        safeJsonRecordString(obs),
        nMtk,
        nIpa,
        nBindo,
        nBing,
        obs.nilaiPsikotes !== undefined && obs.nilaiPsikotes !== null ? obs.nilaiPsikotes : "",
        obs.catatanPsikotes || ""
      ], 2);
    });
  }

  if (Array.isArray(payload.kelulusanList)) {
    const lulusSheet = ss.getSheetByName(SHEET_KELULUSAN);
    const existingStatusMap = {};
    if (lulusSheet && lulusSheet.getLastRow() >= 2) {
      const lRows = lulusSheet.getDataRange().getValues();
      for (let i = 1; i < lRows.length; i++) {
        const k = String(lRows[i][0] || "").trim().toUpperCase();
        if (k) {
          existingStatusMap[k] = {
            kirim: String(lRows[i][10] || "").trim(),
            cek: String(lRows[i][11] || "").trim(),
            unduh: String(lRows[i][12] || "").trim()
          };
        }
      }
    }
    payload.kelulusanList.forEach(function(kl) {
      const key = String(kl.noPendaftaran || "").trim().toUpperCase();
      const prev = existingStatusMap[key] || {};
      const statusKirim = kl.statusKirimPesan !== undefined
        ? formatStatusPengumumanCell(kl.statusKirimPesan)
        : (prev.kirim || "BELUM");
      const statusCek = kl.statusCekSeleksi !== undefined
        ? formatStatusPengumumanCell(kl.statusCekSeleksi)
        : (prev.cek || "BELUM");
      const statusUnduh = kl.statusUnduhSkhs !== undefined
        ? formatStatusPengumumanCell(kl.statusUnduhSkhs)
        : (prev.unduh || "BELUM");

      upsertRowByKey(lulusSheet, 0, kl.noPendaftaran, [
        kl.noPendaftaran || "",
        kl.nisn || "",
        kl.namaLengkap || "",
        kl.asalSekolah || "",
        kl.jalur || "Jalur Reguler / Gelombang 1",
        kl.status || "PROSES_SELEKSI",
        kl.skorAkhir || 0,
        kl.pesanPengumuman || "",
        kl.jadwalDaftarUlang || "-",
        formatDateTimeWib(kl.updatedAt),
        statusKirim,
        statusCek,
        statusUnduh
      ], 2);
    });
  }

  if (Array.isArray(payload.pembiayaanList) && payload.pembiayaanList.length > 0) {
    savePembiayaanListToSheet({ pembiayaanList: payload.pembiayaanList });
  }

  try {
    normalizeAllSheetsDateTime(ss);
  } catch (normErr) {}

  return {
    success: true,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    message: "Seluruh data berhasil disinkronkan ke Google Spreadsheet '" + ss.getName() + "'!"
  };
}

function savePembiayaanListToSheet(payload) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PEMBIAYAAN);
  if (!sheet) return { success: false, message: "Sheet Pembiayaan tidak ditemukan." };
  const list = payload.pembiayaanList || [];
  if (!Array.isArray(list) || list.length === 0) return { success: true, count: 0 };

  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
  }

  const rows = list.map(function(item) {
    return [
      item.kategori || "",
      item.ring || "",
      item.gelombang || "",
      Number(item.gedung) || 0,
      Number(item.bpp) || 0,
      Number(item.seragam) || 0,
      Number(item.subtotalI) || 0,
      Number(item.buku) || 0,
      Number(item.outingPerkemahan) || 0,
      Number(item.kbm) || 0,
      Number(item.komite) || 0,
      Number(item.osis) || 0,
      Number(item.subtotalII) || 0,
      Number(item.spp) || 0,
      Number(item.totalBiaya) || 0,
      item.catatan || ""
    ];
  });

  sheet.getRange(2, 1, rows.length, PEMBIAYAAN_HEADERS.length).setValues(rows);
  return { success: true, count: rows.length, message: "Berhasil menyimpan " + rows.length + " data pembiayaan." };
}

/**
 * Membaca seluruh data kategori pembiayaan dari Sheet "Pembiayaan" (16 Kolom Resmi)
 */
function getPembiayaanFromSheet() {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PEMBIAYAAN);
  if (!sheet || sheet.getLastRow() < 2) return [];

  const rows = sheet.getDataRange().getValues();
  const list = [];

  function cleanNum(val) {
    if (val === undefined || val === null || val === "" || val === "-") return 0;
    if (typeof val === "number") return isNaN(val) ? 0 : val;
    var cleaned = String(val).replace(/[^0-9-]/g, "");
    var n = parseInt(cleaned, 10);
    return isNaN(n) ? 0 : n;
  }

  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    var kat = String(row[0] || "").trim();
    if (!kat) continue;

    var gedung = cleanNum(row[3]);
    var bpp = cleanNum(row[4]);
    var seragam = cleanNum(row[5]);
    var subtotalI = cleanNum(row[6]) > 0 ? cleanNum(row[6]) : (gedung + bpp + seragam);

    var buku = cleanNum(row[7]);
    var outing = cleanNum(row[8]);
    var kbm = cleanNum(row[9]);
    var komite = cleanNum(row[10]);
    var osis = cleanNum(row[11]);
    var subtotalII = cleanNum(row[12]) > 0 ? cleanNum(row[12]) : (buku + outing + kbm + komite + osis);

    var spp = cleanNum(row[13]);
    var totalBiaya = cleanNum(row[14]) > 0 ? cleanNum(row[14]) : (subtotalI + subtotalII + spp);

    list.push({
      kategori: kat,
      ring: String(row[1] || "Ring 1").trim(),
      gelombang: String(row[2] || "Gelombang 2").trim(),
      gedung: gedung,
      bpp: bpp,
      seragam: seragam,
      subtotalI: subtotalI,
      buku: buku,
      outingPerkemahan: outing,
      kbm: kbm,
      komite: komite,
      osis: osis,
      subtotalII: subtotalII,
      spp: spp,
      totalBiaya: totalBiaya,
      catatan: String(row[15] || "").trim()
    });
  }
  return list;
}

function getAllDatabaseData() {
  const ss = getSpreadsheet();
  const result = {
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    settings: getSettingsFromSheet(),
    users: [],
    siswaList: [],
    dataIndukList: [],
    otmMap: {},
    hasilOrtuMap: {},
    observasiList: [],
    wawancaraSiswaList: [],
    kelulusanList: [],
    pembiayaanList: []
  };

  const userSheet = ss.getSheetByName(SHEET_USERS);
  if (userSheet && userSheet.getLastRow() >= 2) {
    const rows = userSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][1]) {
        result.users.push({
          id: String(rows[i][0] || "USR-" + i),
          kodePendaftaran: String(rows[i][1]),
          namaSiswa: String(rows[i][2] || ""),
          namaOrangTua: String(rows[i][3] || ""),
          sekolahAsal: String(rows[i][4] || ""),
          nomorHp: normalizePhone62(rows[i][5] || ""),
          emailOrangTua: String(rows[i][6] || ""),
          role: String(rows[i][7] || "siswa"),
          jabatan: String(rows[i][8] || ""),
          createdAt: rows[i][9] ? formatDateTimeWib(rows[i][9]) : ""
        });
      }
    }
  }

  const siswaSheet = ss.getSheetByName(SHEET_SISWA);
  if (siswaSheet && siswaSheet.getLastRow() >= 2) {
    const rows = siswaSheet.getDataRange().getValues();
    const seenSiswa = {};
    for (let i = 1; i < rows.length; i++) {
      const studentObj = mapRowToSiswaObject(rows[i]);
      if (studentObj && studentObj.noPendaftaran) {
        const key = String(studentObj.noPendaftaran).trim().toUpperCase();
        if (seenSiswa[key]) continue;
        seenSiswa[key] = true;
        result.siswaList.push(studentObj);
      }
    }
  }

  // Tarik Data Induk Sekolah
  result.dataIndukList = getDataIndukFromSheet();

  // Tarik Data Kategori Pembiayaan (16 Kolom Resmi)
  result.pembiayaanList = getPembiayaanFromSheet();

  const otmSheet = ss.getSheetByName(SHEET_OTM_NAME);
  if (otmSheet && otmSheet.getLastRow() >= 3) {
    const rows = otmSheet.getDataRange().getValues();
    for (let i = 2; i < rows.length; i++) {
      const noPend = String(rows[i][0] || "").trim();
      if (noPend) {
        const mapObj = {};
        for (let idx = 10; idx <= 44; idx++) {
          if (rows[i][idx] !== undefined && rows[i][idx] !== "") {
            mapObj[idx] = String(rows[i][idx]);
          }
        }
        result.otmMap[noPend] = mapObj;
      }
    }
  }

  const hwSheet = ss.getSheetByName(SHEET_DB_NAME);
  if (hwSheet && hwSheet.getLastRow() >= 2) {
    const rows = hwSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      let noPend = String(rows[i][1] || "").trim();
      const jsonStr = rows[i][9];
      let parsed = null;
      if (jsonStr) {
        try {
          parsed = JSON.parse(jsonStr);
          if (parsed && parsed.data && typeof parsed.data === "object") {
            parsed = parsed.data;
          } else if (parsed && parsed.record && typeof parsed.record === "object") {
            parsed = parsed.record;
          }
          if (!noPend && parsed) {
            noPend = String(parsed.noPendaftaran || parsed.idSiswa || "").trim();
            if (noPend) {
              hwSheet.getRange(i + 1, 2, 1, 5).setValues([[
                noPend,
                parsed.namaSiswa || "",
                parsed.namaPanggilan || "",
                parsed.catatanKhusus || "-",
                parsed.namaPewawancara || ""
              ]]);
              hwSheet.getRange(i + 1, 10).setValue(safeJsonRecordString(parsed));
            }
          }
        } catch (e) {
          parsed = null;
        }
      }
      if (!parsed && noPend) {
        parsed = {
          id: "HO-" + i,
          idSiswa: noPend,
          noPendaftaran: noPend,
          namaSiswa: String(rows[i][2] || "").trim(),
          namaPanggilan: String(rows[i][3] || "").trim(),
          catatanKhusus: String(rows[i][4] || "-").trim(),
          namaPewawancara: String(rows[i][5] || "").trim(),
          pdfUrl: String(rows[i][6] || "").trim(),
          status: String(rows[i][7] || "selesai").trim(),
          isTtdOrtuSigned: String(rows[i][8] || "").trim().toUpperCase() === "YA",
          jsonAnswers: []
        };
      }
      if (noPend && parsed) {
        var rowTs = rows[i][0] ? formatDateTimeWib(rows[i][0]) : formatDateTimeWib(parsed.createdAt || parsed.updatedAt);
        parsed.createdAt = parsed.createdAt ? formatDateTimeWib(parsed.createdAt) : rowTs;
        parsed.updatedAt = parsed.updatedAt ? formatDateTimeWib(parsed.updatedAt) : rowTs;
        if (rows[i][6] && !parsed.pdfUrl) parsed.pdfUrl = String(rows[i][6]).trim();
        if (rows[i][7] && String(rows[i][7]).trim() === "selesai") parsed.status = "selesai";
        result.hasilOrtuMap[noPend] = parsed;
      }
    }
  }

  const obsSheet = ss.getSheetByName(SHEET_SISWA_OBS);
  if (obsSheet && obsSheet.getLastRow() >= 2) {
    const rows = obsSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const idSiswa = String(rows[i][1] || "").trim();
      if (!idSiswa) continue;
      var obsObj = null;
      var jsonStr = rows[i][18];
      if (jsonStr) {
        try {
          obsObj = JSON.parse(jsonStr);
        } catch (e) {}
      }
      var colMtk = rows[i].length > 19 && rows[i][19] !== "" && rows[i][19] !== null ? Number(rows[i][19]) : undefined;
      var colIpa = rows[i].length > 20 && rows[i][20] !== "" && rows[i][20] !== null ? Number(rows[i][20]) : undefined;
      var colBindo = rows[i].length > 21 && rows[i][21] !== "" && rows[i][21] !== null ? Number(rows[i][21]) : undefined;
      var colBing = rows[i].length > 22 && rows[i][22] !== "" && rows[i][22] !== null ? Number(rows[i][22]) : undefined;
      var colPsikotes = rows[i].length > 23 && rows[i][23] !== "" && rows[i][23] !== null ? Number(rows[i][23]) : undefined;
      var colCatatanPsikotes = rows[i].length > 24 && rows[i][24] ? String(rows[i][24]).trim() : "";

      if (!obsObj) {
        var nTahsin = rows[i][4] !== "" ? Number(rows[i][4]) : "";
        var nTahfidz = rows[i][6] !== "" ? Number(rows[i][6]) : "";
        var nKarakter = rows[i][9] !== "" ? Number(rows[i][9]) : "";
        var nAkademik = rows[i][11] !== "" ? Number(rows[i][11]) : "";
        obsObj = {
          noPendaftaran: idSiswa,
          namaSiswa: String(rows[i][2] || "").trim(),
          namaPenguji: String(rows[i][3] || "").trim(),
          nilaiTahsin: nTahsin,
          catatanTahsin: String(rows[i][5] || "").trim(),
          nilaiTahfidz: nTahfidz,
          juzDiuji: String(rows[i][7] || "").trim(),
          catatanTahfidz: String(rows[i][8] || "").trim(),
          nilaiKarakterAdab: nKarakter,
          catatanKarakterAdab: String(rows[i][10] || "").trim(),
          nilaiAkademikDasar: nAkademik,
          catatanAkademikDasar: String(rows[i][12] || "").trim(),
          nilaiMatematika: colMtk,
          nilaiIpa: colIpa,
          nilaiBahasaIndonesia: colBindo,
          nilaiBahasaInggris: colBing,
          nilaiPsikotes: colPsikotes,
          catatanPsikotes: colCatatanPsikotes,
          totalSkor: Number(rows[i][13] || 0),
          rataRata: Number(rows[i][14] || 0),
          rekomendasi: String(rows[i][15] || "").trim(),
          catatanPenguji: String(rows[i][16] || "").trim(),
          pdfUrl: String(rows[i][17] || "").trim()
        };
      } else {
        if (rows[i][17] && String(rows[i][17]).indexOf("drive.google.com/file/d/") !== -1) {
          obsObj.pdfUrl = String(rows[i][17]).trim();
        }
        if (obsObj.nilaiMatematika === undefined && colMtk !== undefined) obsObj.nilaiMatematika = colMtk;
        if (obsObj.nilaiIpa === undefined && colIpa !== undefined) obsObj.nilaiIpa = colIpa;
        if (obsObj.nilaiBahasaIndonesia === undefined && colBindo !== undefined) obsObj.nilaiBahasaIndonesia = colBindo;
        if (obsObj.nilaiBahasaInggris === undefined && colBing !== undefined) obsObj.nilaiBahasaInggris = colBing;
        if (obsObj.nilaiPsikotes === undefined && colPsikotes !== undefined) obsObj.nilaiPsikotes = colPsikotes;
        if (!obsObj.catatanPsikotes && colCatatanPsikotes) obsObj.catatanPsikotes = colCatatanPsikotes;
      }
      obsObj.createdAt = formatDateTimeWib(rows[i][0] || obsObj.createdAt);
      result.observasiList.push(obsObj);
    }
  }

  const wsSheet = ss.getSheetByName(SHEET_WAWANCARA_SISWA);
  if (wsSheet && wsSheet.getLastRow() >= 2) {
    const rows = wsSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const noPendWs = String(rows[i][1] || "").trim();
      if (noPendWs === "__TRACKING_PENGUMUMAN__") continue;
      const jsonStr = rows[i][6];
      if (jsonStr) {
        try {
          var parsedWsObj = JSON.parse(jsonStr);
          if (parsedWsObj) {
            parsedWsObj.updatedAt = formatDateTimeWib(rows[i][0] || parsedWsObj.updatedAt);
            if (parsedWsObj.jadwalTpaAktif === undefined && rows[i][7]) {
              parsedWsObj.jadwalTpaAktif = String(rows[i][7]).trim().toUpperCase() === "AKTIF";
            }
            result.wawancaraSiswaList.push(parsedWsObj);
          }
        } catch (e) {}
      }
    }
  }

  const lulusSheet = ss.getSheetByName(SHEET_KELULUSAN);
  if (lulusSheet && lulusSheet.getLastRow() >= 2) {
    const rows = lulusSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0]) {
        result.kelulusanList.push({
          noPendaftaran: String(rows[i][0]).trim(),
          nisn: String(rows[i][1] || ""),
          namaLengkap: String(rows[i][2] || ""),
          asalSekolah: String(rows[i][3] || ""),
          jalur: String(rows[i][4] || "Jalur Reguler"),
          status: String(rows[i][5] || "PROSES_SELEKSI").trim(),
          skorAkhir: Number(rows[i][6] || 0),
          pesanPengumuman: String(rows[i][7] || ""),
          jadwalDaftarUlang: String(rows[i][8] || "-"),
          updatedAt: rows[i][9] ? formatDateTimeWib(rows[i][9]) : "",
          statusKirimPesan: String(rows[i][10] || "BELUM").trim() || "BELUM",
          statusCekSeleksi: String(rows[i][11] || "BELUM").trim() || "BELUM",
          statusUnduhSkhs: String(rows[i][12] || "BELUM").trim() || "BELUM"
        });
      }
    }
  }

  return result;
}

function getStudentList() {
  const ss = getSpreadsheet();
  const otmSheet = ss.getSheetByName(SHEET_OTM_NAME);
  const dbSheet = ss.getSheetByName(SHEET_DB_NAME);

  const data = otmSheet.getDataRange().getValues();
  let existingMap = {};
  let statusMap = {};
  let ttdMap = {};

  if (dbSheet && dbSheet.getLastRow() > 1) {
    const dbData = dbSheet.getDataRange().getValues();
    for (let j = 1; j < dbData.length; j++) {
      const sId = String(dbData[j][1]).trim();
      const pUrl = dbData[j][6];
      const st = dbData[j][7] || "selesai";
      const ttdSigned = dbData[j][8] === "YA";
      if (sId) {
        if (pUrl) existingMap[sId] = pUrl;
        statusMap[sId] = st;
        ttdMap[sId] = ttdSigned;
      }
    }
  }

  let students = [];
  for (let i = 2; i < data.length; i++) {
    if (data[i][1] && String(data[i][1]).trim() !== "") {
      let idStr = String(data[i][0]).trim();
      students.push({
        rowIndex: i,
        id: idStr,
        nama: data[i][1] || "",
        panggilan: data[i][2] || "",
        sekolah: data[i][4] || "",
        ayah: data[i][6] || "",
        ibu: data[i][7] || "",
        rawData: data[i],
        existingPdf: existingMap[idStr] || null,
        hasDraft: Boolean(statusMap[idStr]),
        isTtdOrtuSigned: Boolean(ttdMap[idStr]),
        draftStatus: statusMap[idStr] || "belum_wawancara"
      });
    }
  }
  return students;
}

function processForm(formObject) {
  setupSheets();
  const ss = getSpreadsheet();
  let targetSheet = ss.getSheetByName(SHEET_DB_NAME);

  const answers = typeof formObject.jsonAnswers === 'string' ? JSON.parse(formObject.jsonAnswers) : (formObject.jsonAnswers || []);
  const catatanItem = answers.find(function(item) { return item.question && item.question.includes("CATATAN KHUSUS"); });
  const catatanKhususText = catatanItem ? (catatanItem.newAnswer || "-") : (formObject.catatanKhusus || "-");

  // Penyimpanan PDF otomatis ke Google Drive dinonaktifkan untuk Wawancara OTM agar hemat ruang (PDF tergabung otomatis di Buku Induk & tetap bisa diunduh manual)
  const pdfUrl = "";
  const dateStr = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy");

  const recordData = {
    id: "HO-" + Date.now(),
    idSiswa: formObject.idSiswa,
    noPendaftaran: formObject.idSiswa,
    namaSiswa: formObject.namaSiswa,
    namaPanggilan: formObject.namaPanggilan,
    sekolahAsal: formObject.sekolahAsal,
    namaAyah: formObject.namaAyah,
    namaIbu: formObject.namaIbu,
    namaPewawancara: formObject.namaPewawancara,
    tanggalWawancara: dateStr,
    jsonAnswers: answers,
    catatanKhusus: catatanKhususText,
    ttdOrtuBase64: formObject.ttdOrtuBase64 || "",
    ttdPewawancaraBase64: formObject.ttdPewawancaraBase64 || "",
    pdfUrl: pdfUrl,
    status: "selesai",
    isTtdOrtuSigned: Boolean(formObject.ttdOrtuBase64),
    createdAt: formatDateTimeWib(formObject.createdAt || new Date()),
    updatedAt: formatDateTimeWib(new Date())
  };

  upsertRowByKey(targetSheet, 1, formObject.idSiswa, [
    formatDateTimeWib(formObject.createdAt || new Date()),
    formObject.idSiswa,
    formObject.namaSiswa,
    formObject.namaPanggilan,
    catatanKhususText,
    formObject.namaPewawancara,
    pdfUrl,
    "selesai",
    formObject.ttdOrtuBase64 ? "YA" : "BELUM",
    safeJsonRecordString(recordData)
  ], 2);

  return {
    message: "Sukses! Data wawancara orang tua telah disahkan dan disimpan ke Google Spreadsheet.",
    pdfUrl: pdfUrl,
    fileId: "",
    folderPath: "",
    fromClientPdf: false
  };
}

function createPDFTemplate(data, dateStr) {
  const tpInfo = getSpmbAcademicYearInfo();
  const answers = typeof data.jsonAnswers === 'string' ? JSON.parse(data.jsonAnswers) : (data.jsonAnswers || []);
  let tableRows = "";
  let currentSection = "";

  answers.forEach(function(item) {
    if (item.question && item.question.toUpperCase().indexOf("CATATAN KHUSUS") !== -1) {
      return;
    }
    if (item.isHeader) {
      currentSection = String(item.question || "").toUpperCase();
      tableRows += '<tr><td colspan="3" style="background-color: #064e3b; color: #ffffff; font-weight: bold; text-align: left; padding: 6px 10px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px;">' + item.question + '</td></tr>';
    } else {
      const isDarkSection = currentSection.indexOf("E.") === 0 || currentSection.indexOf("F.") === 0 || currentSection.indexOf("G.") === 0;
      const refBg = isDarkSection ? "#1e293b" : "#f8fafc";
      const refColor = isDarkSection ? "#cbd5e1" : "#334155";
      tableRows += '<tr>' +
        '<td style="width: 34%; padding: 5px 8px; border: 1px solid #cbd5e1; vertical-align: top; font-weight: bold; color: #0f172a; font-size: 10px;">' + (item.question || "-") + '</td>' +
        '<td style="width: 33%; background-color: ' + refBg + '; color: ' + refColor + '; font-size: 10px; padding: 5px 8px; border: 1px solid #cbd5e1; vertical-align: top;">' + (item.refAnswer || "-") + '</td>' +
        '<td style="width: 33%; padding: 5px 8px; border: 1px solid #cbd5e1; vertical-align: top; font-weight: bold; color: #064e3b; background-color: #ecfdf5; font-size: 10px;">' + (item.newAnswer || "-") + '</td>' +
        '</tr>';
    }
  });

  const ttdOrtuImg = data.ttdOrtuBase64 ? '<img src="' + data.ttdOrtuBase64 + '" style="max-height:65px; display:block; margin:0 auto;" />' : '<div class="ttd-space"></div>';
  const ttdPewawancaraImg = data.ttdPewawancaraBase64 ? '<img src="' + data.ttdPewawancaraBase64 + '" style="max-height:65px; display:block; margin:0 auto;" />' : '<div class="ttd-space"></div>';

  return '<html><head><style>' +
    'body { font-family: Arial, sans-serif; padding: 18px 24px; font-size: 11px; color: #0f172a; }' +
    '.kop { text-align: center; border-bottom: 3px double #064e3b; padding-bottom: 10px; margin-bottom: 12px; }' +
    '.kop-yayasan { font-size: 11px; font-weight: bold; color: #047857; letter-spacing: 1px; margin: 0; }' +
    '.kop-sekolah { font-size: 18px; font-weight: 900; color: #064e3b; margin: 2px 0; }' +
    '.kop-sub { font-size: 10px; font-weight: bold; color: #334155; margin: 2px 0; }' +
    '.kop-alamat { font-size: 9px; color: #475569; margin: 2px 0; }' +
    '.judul { text-align: center; margin-bottom: 12px; }' +
    '.judul h3 { font-size: 13px; font-weight: 900; margin: 0; text-decoration: underline; color: #0f172a; }' +
    '.judul p { font-size: 10px; color: #475569; margin: 3px 0 0 0; font-weight: bold; }' +
    '.biodata-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; background: #f8fafc; border: 1px solid #cbd5e1; }' +
    '.biodata-table td { padding: 4px 8px; border: none; font-size: 10px; vertical-align: middle; }' +
    'table.main-table { width: 100%; border-collapse: collapse; margin-top: 6px; }' +
    'table.main-table th { background-color: #0f172a; color: #ffffff; text-align: left; font-weight: bold; padding: 6px 8px; font-size: 10px; border: 1px solid #0f172a; }' +
    'table.main-table tr { page-break-inside: avoid; break-inside: avoid; }' +
    '.ttd-container { margin-top: 24px; display: table; width: 100%; page-break-inside: avoid; break-inside: avoid; }' +
    '.ttd-box { display: table-cell; text-align: center; width: 50%; vertical-align: bottom; font-size: 10px; page-break-inside: avoid; break-inside: avoid; }' +
    '.ttd-space { height: 65px; }' +
    '.ttd-line { border-top: 1px solid #0f172a; width: 75%; margin: 4px auto 0 auto; padding-top: 3px; font-weight: bold; }' +
    '.pdf-footnote { margin-top: 16px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 8.5px; color: #64748b; text-align: left; }' +
    '</style></head><body>' +
    '<div class="kop">' +
    '<p class="kop-yayasan">YAYASAN PERGURUAN ISLAM PONDOK DUTA</p>' +
    '<p class="kop-sekolah">SMP ISLAM TERPADU PONDOK DUTA</p>' +
    '<p class="kop-sub">Terakreditasi "A" BAN-PDM | NPSN: 20276180</p>' +
    '<p class="kop-alamat">Jl. Duta Plaza No. 1, Perumahan Pondok Duta, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451</p>' +
    '</div>' +
    '<div class="judul">' +
    '<h3>LEMBAR HASIL OBSERVASI &amp; WAWANCARA ORANG TUA CALON MURID</h3>' +
    '<p>Nomor Dokumen: ' + (data.idSiswa || "-") + '/HW-OTM/SPMB-SMPIT/' + tpInfo.startYear + ' &bull; Tanggal: ' + dateStr + '</p>' +
    '</div>' +
    '<table class="biodata-table">' +
    '<tr><td style="width:18%;font-weight:bold;">No. Pendaftaran</td><td style="width:32%;">: ' + (data.idSiswa || "-") + '</td><td style="width:18%;font-weight:bold;">Nama Ayah</td><td style="width:32%;">: ' + (data.namaAyah || "-") + '</td></tr>' +
    '<tr><td style="font-weight:bold;">Nama Calon Murid</td><td>: <b>' + (data.namaSiswa || "-") + '</b> (' + (data.namaPanggilan || "-") + ')</td><td style="font-weight:bold;">Nama Ibu</td><td>: ' + (data.namaIbu || "-") + '</td></tr>' +
    '<tr><td style="font-weight:bold;">Asal Sekolah</td><td>: ' + (data.sekolahAsal || "-") + '</td><td style="font-weight:bold;">Pewawancara</td><td>: <b>' + (data.namaPewawancara || "-") + '</b></td></tr>' +
    '</table>' +
    '<table class="main-table"><thead><tr><th style="width:34%;">Topik / Pertanyaan Evaluasi</th><th style="width:33%;">Isian Kuesioner OTM (Ref)</th><th style="width:33%;">Hasil Wawancara / Konfirmasi</th></tr></thead>' +
    '<tbody>' + tableRows + '</tbody></table>' +
    '<div class="ttd-container">' +
    '<div class="ttd-box"><p style="margin:0 0 4px 0;">Mengetahui &amp; Menyetujui,<br/><b>Orang Tua / Wali Calon Murid</b></p>' + ttdOrtuImg + '<div class="ttd-line">' + (data.namaAyah || data.namaIbu || "Orang Tua / Wali") + '</div></div>' +
    '<div class="ttd-box"><p style="margin:0 0 4px 0;">Depok, ' + dateStr + '<br/><b>Pewawancara SPMB</b></p>' + ttdPewawancaraImg + '<div class="ttd-line">' + (data.namaPewawancara || "Pewawancara") + '</div></div>' +
    '</div>' +
    '<div class="pdf-footnote">Hasil Wawancara OTM SPMB SMPIT Pondok Duta TP ' + tpInfo.academicYear + ' &bull; ' + (data.namaSiswa || "-") + ' (' + (data.idSiswa || "-") + ') &bull; Sah terverifikasi digital.</div>' +
    '</body></html>';
}

function createObservasiSiswaPDFTemplate(data, dateStr) {
  var rincianMapelParts = [];
  if (data.nilaiMatematika !== undefined && data.nilaiMatematika !== "") rincianMapelParts.push("Matematika: " + data.nilaiMatematika);
  if (data.nilaiIpa !== undefined && data.nilaiIpa !== "") rincianMapelParts.push("IPA: " + data.nilaiIpa);
  if (data.nilaiBahasaIndonesia !== undefined && data.nilaiBahasaIndonesia !== "") rincianMapelParts.push("B. Indonesia: " + data.nilaiBahasaIndonesia);
  if (data.nilaiBahasaInggris !== undefined && data.nilaiBahasaInggris !== "") rincianMapelParts.push("B. Inggris: " + data.nilaiBahasaInggris);
  var rincianMapelHtml = rincianMapelParts.length > 0
    ? '<div style="font-size:9px;color:#475569;margin-top:3px;">' + rincianMapelParts.join(' &bull; ') + '</div>'
    : '';
  var rawCatatan = String(data.catatanPenguji || "-");
  var catatanRekomHtml = rawCatatan.replace(/\\n/g, "<br/>");

  var iqMatch = rawCatatan.match(/2\\.\\s*Estimasi Pencapaian IQ\\s*&\\s*Potensi Kognitif\\s*:\\s*\\n?([^\\n]+)/i);
  var iqRentang = "";
  var iqKategori = "";
  if (iqMatch && iqMatch[1]) {
    var iqHeader = iqMatch[1].trim().match(/^([^()]+?)\\s*\\(([^)]+)\\)/);
    if (iqHeader) {
      iqRentang = iqHeader[1].trim();
      iqKategori = iqHeader[2].trim();
    }
  }
  var inklusiMatch = rawCatatan.match(/Status\\s*:\\s*([^|\\n]+?)\\s*\\|\\s*Level\\s*:\\s*([^\\n]+)/i);
  var statusInklusi = inklusiMatch ? inklusiMatch[1].trim() : "";
  var levelInklusi = inklusiMatch ? inklusiMatch[2].trim().replace(/\\.\\s*$/, "") : "";
  var gayaMatch = rawCatatan.match(/4\\.\\s*Cara Belajar yang Baik untuk Murid\\s*\\(([^)]+)\\)\\s*:/i);
  var gayaBelajar = gayaMatch ? gayaMatch[1].trim() : "";
  var penempatanMatch = rawCatatan.match(/7\\.\\s*Rekomendasi Penempatan\\s*&\\s*Pembinaan\\s*:\\s*\\n?([\\s\\S]+)$/i);
  var penempatanText = penempatanMatch ? penempatanMatch[1].trim() : "";
  if (penempatanText.length > 95) penempatanText = penempatanText.substring(0, 95).trim() + "...";

  var summaryCardsHtml = "";
  if (iqRentang || statusInklusi || gayaBelajar) {
    var isInklusi = statusInklusi.toLowerCase().indexOf("indikasi inklusi") !== -1;
    var inklusiStyle = isInklusi ? "background:#fffbeb;border:1px solid #fcd34d;" : "background:#f0f9ff;border:1px solid #bae6fd;";
    var inklusiLabelColor = isInklusi ? "#b45309" : "#0369a1";
    summaryCardsHtml =
      '<table style="width:100%;border-collapse:separate;border-spacing:6px 0;margin:8px -6px 8px -6px;page-break-inside:avoid;"><tr>' +
      '<td style="width:33.3%;vertical-align:top;background:#eef2ff;border:1px solid #c7d2fe;border-radius:6px;padding:7px 8px;">' +
      '<div style="font-size:8.5px;font-weight:bold;color:#3730a3;">Estimasi Pencapaian IQ</div>' +
      '<div style="font-size:11px;font-weight:bold;color:#0f172a;margin-top:2px;">' + (iqRentang || "-") + '</div>' +
      '<div style="font-size:9px;color:#475569;margin-top:2px;">' + (iqKategori || "Estimasi Indikatif SPMB") + '</div>' +
      '</td>' +
      '<td style="width:33.3%;vertical-align:top;' + inklusiStyle + 'border-radius:6px;padding:7px 8px;">' +
      '<div style="font-size:8.5px;font-weight:bold;color:' + inklusiLabelColor + ';">Skrining Inklusi</div>' +
      '<div style="font-size:11px;font-weight:bold;color:#0f172a;margin-top:2px;">' + (statusInklusi || "-") + '</div>' +
      '<div style="font-size:9px;color:#475569;margin-top:2px;">' + (levelInklusi || "-") + '</div>' +
      '</td>' +
      '<td style="width:33.3%;vertical-align:top;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:6px;padding:7px 8px;">' +
      '<div style="font-size:8.5px;font-weight:bold;color:#065f46;">Gaya &amp; Cara Belajar</div>' +
      '<div style="font-size:11px;font-weight:bold;color:#0f172a;margin-top:2px;">' + (gayaBelajar || "-") + '</div>' +
      '<div style="font-size:9px;color:#475569;margin-top:2px;">' + (penempatanText || "-") + '</div>' +
      '</td>' +
      '</tr></table>';
  }

  return '<html><head><style>' +
    'body { font-family: Arial, sans-serif; padding: 20px 26px; font-size: 11px; color: #0f172a; }' +
    '.kop { text-align: center; border-bottom: 3px double #064e3b; padding-bottom: 10px; margin-bottom: 12px; }' +
    '.kop-yayasan { font-size: 11px; font-weight: bold; color: #047857; letter-spacing: 1px; margin: 0; }' +
    '.kop-sekolah { font-size: 18px; font-weight: 900; color: #064e3b; margin: 2px 0; }' +
    '.kop-sub { font-size: 10px; font-weight: bold; color: #334155; margin: 2px 0; }' +
    '.kop-alamat { font-size: 9px; color: #475569; margin: 2px 0; }' +
    '.judul { text-align: center; margin-bottom: 12px; }' +
    '.judul h3 { font-size: 13px; font-weight: 900; margin: 0; text-decoration: underline; color: #0f172a; }' +
    '.judul p { font-size: 10px; color: #475569; margin: 3px 0 0 0; font-weight: bold; }' +
    '.info-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; background: #f8fafc; border: 1px solid #cbd5e1; }' +
    '.info-table td { padding: 5px 8px; font-size: 10px; vertical-align: top; }' +
    'table.rubrik { width: 100%; border-collapse: collapse; margin-top: 6px; }' +
    'table.rubrik th { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 10px; text-align: left; }' +
    'table.rubrik td { border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 10px; vertical-align: top; }' +
    '.rekom-box { margin-top: 12px; padding: 10px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 10px; line-height: 1.5; }' +
    '.footer { margin-top: 18px; border-top: 1px solid #cbd5e1; padding-top: 8px; font-size: 9px; color: #475569; text-align: right; }' +
    '</style></head><body>' +
    '<div class="kop">' +
    '<p class="kop-yayasan">YAYASAN PERGURUAN ISLAM PONDOK DUTA</p>' +
    '<p class="kop-sekolah">SMPIT PONDOK DUTA</p>' +
    '<p class="kop-sub">Terakreditasi "A" (BAN-PDM) | NPSN: 20276180</p>' +
    '<p class="kop-alamat">Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451</p>' +
    '</div>' +
    '<div class="judul">' +
    '<h3>LEMBAR OBSERVASI CALON MURID BARU</h3>' +
    '<p>No. Pendaftaran: ' + (data.noPendaftaran || "-") + ' &bull; Tanggal: ' + (data.tanggalObservasi || dateStr) + '</p>' +
    '</div>' +
    '<table class="info-table">' +
    '<tr><td style="width:18%;font-weight:bold;">No. Pendaftaran</td><td style="width:32%;">: ' + (data.noPendaftaran || "-") + '</td><td style="width:18%;font-weight:bold;">NISN</td><td style="width:32%;">: ' + (data.nisn || "-") + '</td></tr>' +
    '<tr><td style="font-weight:bold;">Nama Calon Murid</td><td>: <b>' + (data.namaSiswa || "-") + '</b></td><td style="font-weight:bold;">Asal SD/MI</td><td>: ' + (data.asalSekolah || "-") + '</td></tr>' +
    '<tr><td style="font-weight:bold;">Guru / Penguji</td><td>: ' + (data.namaPenguji || "-") + '</td><td style="font-weight:bold;">Batas Daftar Ulang</td><td>: ' + (data.rekomendasi === "Tidak Diterima" ? "-" : (data.tanggalMaksimalDaftarUlang || "-")) + '</td></tr>' +
    '</table>' +
    '<table class="rubrik"><thead><tr>' +
    '<th style="width:6%;text-align:center;">No</th><th style="width:30%;">Komponen Observasi Siswa</th><th style="width:14%;text-align:center;">Skor (0-100)</th><th>Catatan &amp; Rubrik Evaluasi Penguji</th>' +
    '</tr></thead><tbody>' +
    '<tr><td style="text-align:center;">1</td><td><b>Tahsin &amp; Tajwid Al-Qur&#39;an</b></td><td style="text-align:center;font-weight:bold;color:#047857;">' + (data.nilaiTahsin || 0) + '</td><td>' + (data.catatanTahsin || "-") + '</td></tr>' +
    '<tr><td style="text-align:center;">2</td><td><b>Tahfidz (Hafalan Al-Qur&#39;an)</b><br/><span style="font-size:9px;color:#64748b;">Diuji: ' + (data.juzDiuji || "Juz 30") + '</span></td><td style="text-align:center;font-weight:bold;color:#047857;">' + (data.nilaiTahfidz || 0) + '</td><td>' + (data.catatanTahfidz || "-") + '</td></tr>' +
    '<tr><td style="text-align:center;">3</td><td><b>Karakter, Adab &amp; Kemandirian</b></td><td style="text-align:center;font-weight:bold;color:#047857;">' + (data.nilaiKarakterAdab || 0) + '</td><td>' + (data.catatanKarakterAdab || "-") + '</td></tr>' +
    '<tr><td style="text-align:center;">4</td><td><b>Potensi Akademik Dasar</b>' + rincianMapelHtml + '</td><td style="text-align:center;font-weight:bold;color:#047857;">' + (data.nilaiAkademikDasar || 0) + '</td><td>' + (data.catatanAkademikDasar || "-") + '</td></tr>' +
    '<tr><td style="text-align:center;">5</td><td><b>Psikotes &amp; Potensi Belajar</b></td><td style="text-align:center;font-weight:bold;color:#047857;">' + (data.nilaiPsikotes !== undefined && data.nilaiPsikotes !== "" ? data.nilaiPsikotes : "-") + '</td><td>' + (data.catatanPsikotes || "-") + '</td></tr>' +
    '<tr style="background:#f8fafc;font-weight:bold;"><td colspan="2" style="text-align:right;">TOTAL SKOR / RATA-RATA:</td><td style="text-align:center;color:#064e3b;">' + (data.totalSkor || 0) + ' / ' + (data.rataRata || 0) + '</td><td>Rekomendasi Penguji: <span style="text-transform:uppercase;color:#065f46;">' + (data.rekomendasi || "-") + '</span></td></tr>' +
    '</tbody></table>' +
    '<div class="rekom-box"><b>Catatan Rekomendasi (HRD Pendidikan &bull; Psikolog Pendidikan &bull; Pakar Akademisi):</b>' + summaryCardsHtml + '<div style="margin-top:4px;">' + catatanRekomHtml + '</div></div>' +
    '<div class="footer"><b>Depok, ' + (data.tanggalObservasi || dateStr) + '</b><br/>Tim Penguji SPMB SMPIT Pondok Duta</div>' +
    '</body></html>';
}

function processObservasiSiswa(data) {
  setupSheets();
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_SISWA_OBS);
  const tpInfo = getSpmbAcademicYearInfo();

  // Penyimpanan PDF otomatis ke Google Drive dinonaktifkan untuk Observasi Siswa agar hemat ruang (PDF tergabung otomatis di Buku Induk & tetap bisa diunduh manual)
  const pdfUrl = "";

  var cleanDataForJson = {};
  Object.keys(data || {}).forEach(function(k) {
    if (k !== "pdfBase64" && k !== "imgBase64" && k !== "action" && k !== "driveFolderUrl" && k !== "menuFolder") {
      cleanDataForJson[k] = data[k];
    }
  });
  cleanDataForJson.pdfUrl = pdfUrl;

  var nMtk = data.nilaiMatematika !== undefined && data.nilaiMatematika !== null ? data.nilaiMatematika : (data.rincianAkademik && data.rincianAkademik.matematika !== undefined ? data.rincianAkademik.matematika : "");
  var nIpa = data.nilaiIpa !== undefined && data.nilaiIpa !== null ? data.nilaiIpa : (data.rincianAkademik && data.rincianAkademik.ipa !== undefined ? data.rincianAkademik.ipa : "");
  var nBindo = data.nilaiBahasaIndonesia !== undefined && data.nilaiBahasaIndonesia !== null ? data.nilaiBahasaIndonesia : (data.rincianAkademik && data.rincianAkademik.bahasaIndonesia !== undefined ? data.rincianAkademik.bahasaIndonesia : "");
  var nBing = data.nilaiBahasaInggris !== undefined && data.nilaiBahasaInggris !== null ? data.nilaiBahasaInggris : (data.rincianAkademik && data.rincianAkademik.bahasaInggris !== undefined ? data.rincianAkademik.bahasaInggris : "");
  var nPsikotes = data.nilaiPsikotes !== undefined && data.nilaiPsikotes !== null ? data.nilaiPsikotes : "";

  upsertRowByKey(sheet, 1, data.noPendaftaran, [
    formatDateTimeWib(data.createdAt || new Date()),
    data.noPendaftaran || "",
    data.namaSiswa || "",
    data.namaPenguji || "",
    data.nilaiTahsin || 0,
    data.catatanTahsin || "",
    data.nilaiTahfidz || 0,
    data.juzDiuji || "",
    data.catatanTahfidz || "",
    data.nilaiKarakterAdab || 0,
    data.catatanKarakterAdab || "",
    data.nilaiAkademikDasar || 0,
    data.catatanAkademikDasar || "",
    data.totalSkor || 0,
    data.rataRata || 0,
    data.rekomendasi || "Diterima",
    data.catatanPenguji || "",
    pdfUrl,
    safeJsonRecordString(cleanDataForJson),
    nMtk,
    nIpa,
    nBindo,
    nBing,
    nPsikotes,
    data.catatanPsikotes || ""
  ], 2);

  const lulusSheet = ss.getSheetByName(SHEET_KELULUSAN);
  const statusMap = {
    "Diterima": "LULUS",
    "Cadangan": "CADANGAN",
    "Tidak Diterima": "TIDAK_LULUS"
  };
  const newStatus = statusMap[data.rekomendasi] || "PROSES_SELEKSI";
  const pesan = newStatus === "LULUS"
    ? "Selamat! Berdasarkan hasil evaluasi observasi siswa dan wawancara orang tua, ananda dinyatakan DITERIMA di SMPIT PONDOK DUTA TP " + tpInfo.academicYear + "."
    : (newStatus === "CADANGAN"
      ? "Ananda berada pada posisi CADANGAN dengan nilai rata-rata " + data.rataRata + "."
      : "Mohon maaf, ananda belum memenuhi kuota penerimaan SMPIT Pondok Duta tahun ini.");

  const jadwalDaftarUlangVal = newStatus === "LULUS"
    ? (data.tanggalMaksimalDaftarUlang || "20 - 25 Januari " + tpInfo.startYear)
    : "-";

  let existingKirim = "BELUM";
  let existingCek = "BELUM";
  let existingUnduh = "BELUM";
  if (lulusSheet && lulusSheet.getLastRow() >= 2) {
    const lRows = lulusSheet.getDataRange().getValues();
    for (let i = 1; i < lRows.length; i++) {
      if (String(lRows[i][0] || "").trim().toUpperCase() === String(data.noPendaftaran || "").trim().toUpperCase()) {
        if (lRows[i][10]) existingKirim = String(lRows[i][10]).trim() || "BELUM";
        if (lRows[i][11]) existingCek = String(lRows[i][11]).trim() || "BELUM";
        if (lRows[i][12]) existingUnduh = String(lRows[i][12]).trim() || "BELUM";
        break;
      }
    }
  }

  upsertRowByKey(lulusSheet, 0, data.noPendaftaran, [
    data.noPendaftaran || "",
    data.nisn || "",
    data.namaSiswa || "",
    data.asalSekolah || "SD/MI Pendaftar",
    "Jalur Reguler / Gelombang 1",
    newStatus,
    data.rataRata || 0,
    pesan,
    jadwalDaftarUlangVal,
    formatDateTimeWib(new Date()),
    existingKirim,
    existingCek,
    existingUnduh
  ], 2);

  return {
    success: true,
    pdfUrl: pdfUrl,
    fileId: "",
    folderPath: "",
    fromClientPdf: false,
    message: "Observasi Siswa dan rincian 4 mapel akademik berhasil disimpan ke Google Spreadsheet!"
  };
}
`;
