import { 
  DataSiswa, 
  WawancaraSiswaData, 
  HasilObservasiOrtuData, 
  ObservasiSiswaData, 
  StatusKelulusanInfo,
  FormWawancaraOrtuPDF,
  UserAccount,
  DataIndukSiswa,
  PembiayaanCategory,
  MuridLulusWaItem,
  getAcademicYear,
  getAcademicYearFolderCode
} from '../types';
import { 
  DEFAULT_PEMBIAYAAN_LIST, 
  EMPTY_PEMBIAYAAN_CATEGORY,
  PEMBIAYAAN_HEADERS, 
  calculatePembiayaanTotals 
} from './pembiayaanData';
import { DEFAULT_SPREADSHEET_ID, DEFAULT_GAS_WEB_APP_URL, DEFAULT_DRIVE_FOLDER_URL } from './gasCodeSnippet';
import { extractTesPotensiSummary } from '../utils/tesPotensiSummary';
import { withGlobalLoading } from '../components/GlobalLoadingOverlay';

const LEGACY_DRIVE_FOLDER_ID = '1jAcyugqheVYkOG-RnuuqQgeUMvfwrVEo';

export function normalizeDriveFolderUrl(url?: string): string {
  const clean = String(url || '').trim();
  if (!clean || clean.includes(LEGACY_DRIVE_FOLDER_ID)) {
    return DEFAULT_DRIVE_FOLDER_URL;
  }
  return clean;
}

export interface AppSettingsConfig {
  driveFolderUrl: string;
  logoUrl: string;
  logoDriveUrl?: string;
  heroPhotoUrl: string;
  heroDriveUrl?: string;
  heroCropMode: 'cutout' | 'full';
  kepalaSekolahNama: string;
  kepalaSekolahNik: string;
  tanggalPengesahan: string;
  isCloudSynced?: boolean;
  updatedAt?: string;
}

// Header Kolom Lengkap Biodata Siswa (65 Kolom - 100% Cocok dengan fullRow & Sheet Siswa)
export const SISWA_HEADERS: string[] = [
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

// Header Kolom Lengkap Buku Induk Siswa (Standar Resmi Dikdasmen / Dapodik - 74 Kolom)
export const DATA_INDUK_HEADERS: string[] = [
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

// Header Kolom Database Sheet "Kelulusan" (13 Kolom Resmi termasuk 3 Kolom Status Pengumuman per Baris Siswa)
export const KELULUSAN_HEADERS: string[] = [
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

/**
 * Mengurai berbagai format tanggal/waktu (dd/MM/yyyy HH:mm:ss, dd/MM/yyyy, dd-MM-yyyy, yyyy-MM-dd, ISO 8601, atau JS Date string)
 * menjadi objek Date yang valid.
 */
export function parseAnyDateObject(val?: unknown): Date | null {
  if (val === undefined || val === null || val === '') return null;
  if (val instanceof Date) {
    return isNaN(val.getTime()) ? null : val;
  }
  const str = String(val).trim();
  if (!str || str === '-') return null;

  // 1. Format Indonesia dd/MM/yyyy [HH:mm[:ss]] atau dd-MM-yyyy [HH:mm[:ss]]
  const mId = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:\s+(\d{1,2})[:.](\d{1,2})(?:[:.](\d{1,2}))?)?/);
  if (mId) {
    const day = parseInt(mId[1], 10);
    const month = parseInt(mId[2], 10) - 1;
    const year = parseInt(mId[3], 10);
    const hour = mId[4] !== undefined ? parseInt(mId[4], 10) : 0;
    const min = mId[5] !== undefined ? parseInt(mId[5], 10) : 0;
    const sec = mId[6] !== undefined ? parseInt(mId[6], 10) : 0;
    const d = new Date(year, month, day, hour, min, sec);
    if (!isNaN(d.getTime())) return d;
  }

  // 2. Format HTML Date yyyy-MM-dd (tanpa waktu)
  const mIsoDate = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mIsoDate) {
    const d = new Date(parseInt(mIsoDate[1], 10), parseInt(mIsoDate[2], 10) - 1, parseInt(mIsoDate[3], 10));
    if (!isNaN(d.getTime())) return d;
  }

  // 3. Fallback ke Date.parse standar (ISO 8601 2026-...T...Z atau GMT+0700)
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) return parsed;
  return null;
}

export function parseAnyDateToMs(val?: unknown): number {
  const d = parseAnyDateObject(val);
  return d ? d.getTime() : 0;
}

/**
 * Memformat tanggal & jam menjadi format resmi Database Indonesia (WIB): "dd/MM/yyyy HH:mm:ss"
 * Contoh: "17/10/2026 09:08:49"
 */
export function formatDateTimeWib(val?: unknown): string {
  const d = (val !== undefined && val !== null && val !== '') ? parseAnyDateObject(val) : new Date();
  const target = d || new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).formatToParts(target);
    const map: Record<string, string> = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const hh = map.hour === '24' ? '00' : (map.hour || '00');
    return `${map.day || '01'}/${map.month || '01'}/${map.year || '2026'} ${hh}:${map.minute || '00'}:${map.second || '00'}`;
  } catch {
    const pad = (n: number) => (n < 10 ? '0' + n : String(n));
    return `${pad(target.getDate())}/${pad(target.getMonth() + 1)}/${target.getFullYear()} ${pad(target.getHours())}:${pad(target.getMinutes())}:${pad(target.getSeconds())}`;
  }
}

/**
 * Memformat tanggal saja menjadi format resmi Database Indonesia: "dd/MM/yyyy"
 * Contoh: "08/03/2015"
 */
export function formatDateOnlyWib(val?: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  const str = String(val).trim();
  if (!str || str === '-') return str;
  const d = parseAnyDateObject(val);
  if (!d) return str;
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).formatToParts(d);
    const map: Record<string, string> = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    return `${map.day || '01'}/${map.month || '01'}/${map.year || '2026'}`;
  } catch {
    const pad = (n: number) => (n < 10 ? '0' + n : String(n));
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
}

/**
 * Mengonversi format tanggal database ("dd/MM/yyyy" atau lainnya) ke format value `<input type="date">` ("yyyy-MM-dd").
 */
export function toHtmlDateInputValue(val?: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  const str = String(val).trim();
  if (!str || str === '-') return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const mId = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
  if (mId) {
    const dd = mId[1].padStart(2, '0');
    const mm = mId[2].padStart(2, '0');
    const yyyy = mId[3];
    return `${yyyy}-${mm}-${dd}`;
  }
  const d = parseAnyDateObject(str);
  if (!d) return '';
  const pad = (n: number) => (n < 10 ? '0' + n : String(n));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatStatusPengumumanForSheet(isDone: boolean, timestampOrText?: string): string {
  if (!isDone) return 'BELUM';
  if (!timestampOrText) {
    const fullWib = formatDateTimeWib();
    const shortWib = fullWib.substring(0, 16); // dd/MM/yyyy HH:mm
    return `SUDAH (${shortWib} WIB)`;
  }
  const trimmed = String(timestampOrText).trim();
  if (!trimmed || trimmed.toUpperCase() === 'BELUM' || trimmed === '-') return 'BELUM';
  if (trimmed.toUpperCase().startsWith('SUDAH')) {
    return trimmed.replace(/(\d{2}\/\d{2}\/\d{4})[,\s]+(\d{1,2})\.(\d{2})(?:\.(\d{2}))?/g, '$1 $2:$3');
  }
  const d = parseAnyDateObject(trimmed);
  if (d) {
    const fullWib = formatDateTimeWib(d);
    const shortWib = fullWib.substring(0, 16);
    return `SUDAH (${shortWib} WIB)`;
  }
  return `SUDAH (${trimmed})`;
}

export function parseStatusPengumumanFromSheet(rawVal?: string): { isDone: boolean; detailText?: string } {
  if (!rawVal) return { isDone: false };
  const clean = String(rawVal).trim();
  const upper = clean.toUpperCase();
  if (!clean || upper === 'BELUM' || upper === '-' || upper === 'TIDAK' || upper === 'FALSE' || upper === '0') {
    return { isDone: false };
  }
  const parenMatch = clean.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1]) {
    return { isDone: true, detailText: parenMatch[1].trim() };
  }
  if (upper === 'SUDAH' || upper === 'YA' || upper === 'TRUE') {
    return { isDone: true };
  }
  return { isDone: true, detailText: clean };
}

/**
/**
 * Mengekstrak ID file Google Drive dari beragam format URL Google Drive:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID
 * - https://drive.google.com/thumbnail?id=FILE_ID
 * - https://lh3.googleusercontent.com/d/FILE_ID
 * - Raw string ID (misal: 1sKTeUlnxa9aquB8rBZfULrx7ZUaP1v-7pFBzu5EW3m8)
 */
export function extractDriveFileId(input?: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  // 1. Format /file/d/FILE_ID
  const mFile = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (mFile && mFile[1]) return mFile[1];

  // 2. Format ?id=FILE_ID atau &id=FILE_ID
  const mId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (mId && mId[1]) return mId[1];

  // 3. Format lh3.googleusercontent.com/d/FILE_ID
  const mLh3 = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (mLh3 && mLh3[1]) return mLh3[1];

  // 4. Format uc?export=view&id=FILE_ID
  const mUc = trimmed.match(/\/uc\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (mUc && mUc[1]) return mUc[1];

  // 5. Jika input langsung berupa ID mentah Drive (panjang 20-55 karakter alfanumerik)
  if (/^[a-zA-Z0-9_-]{20,55}$/.test(trimmed) && !trimmed.startsWith('http')) {
    return trimmed;
  }

  return '';
}

/**
 * Mengubah link Google Drive menjadi direct high-resolution image URL (=s0)
 * agar 100% jernih, tajam, dan tidak pecah/buram.
 */
export function resolveRenderableImageUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) return trimmed;

  const fileId = extractDriveFileId(trimmed);
  if (fileId) {
    // Parameter =s0 memastikan CDN Google mengirimkan resolusi asli/maksimal tanpa kompresi buram
    return `https://lh3.googleusercontent.com/d/${fileId}=s0`;
  }

  return trimmed;
}

/**
 * URL Thumbnail alternatif beresolusi tinggi (w2000) untuk Google Drive
 */
export function resolveDriveThumbnailUrl(rawUrl?: string, width = 2000): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) return trimmed;

  const fileId = extractDriveFileId(trimmed);
  if (fileId) {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}`;
  }

  return trimmed;
}

/**
 * Deduplikasi daftar siswa berdasarkan No Pendaftaran untuk mencegah duplicate React keys
 * dan entri ganda dari spreadsheet.
 */
export function deduplicateSiswaByNo(list: DataSiswa[]): DataSiswa[] {
  if (!Array.isArray(list)) return [];
  const seenNo = new Set<string>();
  const seenNameSchool = new Map<string, number>();
  const result: DataSiswa[] = [];

  for (const s of list) {
    const key = (s.noPendaftaran || '').trim().toUpperCase();
    if (!key) continue;
    if (seenNo.has(key)) continue;

    const cleanNama = String(s.namaLengkap || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const cleanAsal = String(s.asalSekolah || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const nameKey = cleanNama && cleanNama !== 'calon peserta didik' ? `${cleanNama}|${cleanAsal}` : '';

    if (nameKey && seenNameSchool.has(nameKey)) {
      const existingIdx = seenNameSchool.get(nameKey)!;
      const existing = result[existingIdx];
      // Jika entri baru memiliki NISN lebih lengkap daripada entri duplikat sebelumnya, perbarui yang ada
      if ((!existing.nisn || existing.nisn === '-') && s.nisn && s.nisn !== '-') {
        result[existingIdx] = s;
      }
      continue;
    }

    seenNo.add(key);
    if (nameKey) {
      seenNameSchool.set(nameKey, result.length);
    }
    result.push(s);
  }
  return result;
}

/**
 * Deduplikasi daftar data induk berdasarkan No Pendaftaran untuk mencegah duplicate React keys
 * dan entri ganda dari spreadsheet.
 */
export function deduplicateDataIndukByNo(list: DataIndukSiswa[]): DataIndukSiswa[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const result: DataIndukSiswa[] = [];
  for (const d of list) {
    const key = (d.noPendaftaran || '').trim().toUpperCase();
    if (!key) {
      result.push(d);
      continue;
    }
    if (!seen.has(key)) {
      seen.add(key);
      result.push(d);
    }
  }
  return result;
}

/**
 * Menjamin dataUrl Base64 selalu di bawah batas karakter sel Google Spreadsheet (< 38.000 karakter)
 * sehingga tidak pernah gagal disimpan ke Sheet "Setting" maupun saat diunggah ke Folder Drive.
 */
export function compressDataUrlToSafeSheetSize(
  dataUrl: string,
  maxChars = 38000,
  startMaxDim = 560,
  preferPng = false
): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      resolve(dataUrl || '');
      return;
    }
    if (dataUrl.length <= maxChars && typeof document === 'undefined') {
      resolve(dataUrl);
      return;
    }
    if (typeof document === 'undefined') {
      resolve(dataUrl.substring(0, maxChars));
      return;
    }

    const img = new Image();
    img.onload = () => {
      let maxDim = startMaxDim;
      let quality = 0.78;
      let currentUrl = dataUrl;

      const renderPass = (dim: number, mime: string, q: number): string => {
        const canvas = document.createElement('canvas');
        let w = img.width || dim;
        let h = img.height || dim;
        if (w > dim || h > dim) {
          if (w > h) {
            h = Math.max(1, Math.round((h * dim) / w));
            w = dim;
          } else {
            w = Math.max(1, Math.round((w * dim) / h));
            h = dim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return currentUrl;
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        return canvas.toDataURL(mime, q);
      };

      if (preferPng) {
        const pngTry = renderPass(Math.min(maxDim, 240), 'image/png', 0.9);
        if (pngTry.length <= maxChars) {
          resolve(pngTry);
          return;
        }
      }

      currentUrl = renderPass(maxDim, 'image/jpeg', quality);
      let attempts = 0;
      while (currentUrl.length > maxChars && attempts < 8) {
        attempts++;
        quality = Math.max(0.42, quality - 0.08);
        maxDim = Math.max(240, Math.round(maxDim * 0.82));
        currentUrl = renderPass(maxDim, 'image/jpeg', quality);
      }

      resolve(currentUrl);
    };
    img.onerror = () => resolve(dataUrl.length <= maxChars ? dataUrl : '');
    img.src = dataUrl;
  });
}

const GAS_URL_KEY = 'spmb_pondok_duta_gas_url';
const SPREADSHEET_ID_KEY = 'spmb_pondok_duta_spreadsheet_id';
const LAST_SYNC_KEY = 'spmb_pondok_duta_last_sync';
const APP_SETTINGS_KEY = 'spmb_pondok_duta_app_settings';
const LEGACY_HERO_PHOTO_KEY = 'spmb_pd_eflayer_full_v1';
const LEGACY_HERO_CROP_KEY = 'spmb_pd_eflayer_crop_mode_v1';
const LOCAL_SISWA_KEY = 'spmb_pd_siswa_data';
const LOCAL_DATA_INDUK_KEY = 'spmb_pd_data_induk_list';
const LOCAL_OTM_RAW_KEY = 'spmb_pd_otm_raw_map';
const LOCAL_HASIL_ORTU_KEY = 'spmb_pd_hasil_ortu_map';
const LOCAL_OBS_SISWA_KEY = 'spmb_pd_observasi_siswa_list';
const LOCAL_WS_KEY = 'spmb_pd_wawancara_siswa_data';
const LOCAL_LULUS_KEY = 'spmb_pd_status_kelulusan';
const LOCAL_PEMBIAYAAN_KEY = 'spmb_pd_pembiayaan_list';
const LOCAL_USERS_KEY = 'spmb_pd_users_db';
const LOCAL_CURRENT_USER_KEY = 'spmb_pd_current_user';
const PURE_DB_MODE_KEY = 'spmb_pd_pure_db_mode_v3';
export const LOCAL_WA_LOGS_KEY = 'spmb_pd_wa_kelulusan_logs';
export const LOCAL_WA_TEMPLATE_KEY = 'spmb_pd_wa_kelulusan_template';
const LOCAL_DEFAULT_BATAS_UNDUR_DIRI_KEY = 'spmb_pd_default_batas_pengunduran_diri';

/**
 * Membersihkan dan memformat nomor HP menjadi format standar WhatsApp internasional.
 * Mendukung berbagai kode negara internasional (Indonesia 62, Malaysia 60, Arab Saudi 966, Singapura 65, dll)
 * sekaligus memulihkan otomatis nomor Indonesia jika angka 0 di depan hilang di Google Spreadsheet:
 * - 08561234567 -> 628561234567
 * - 8561234567 (angka 0 hilang di Spreadsheet, 9-11 digit berawalan 8) -> 628561234567
 * - +62 856-1234-567 -> 628561234567
 * - 6208561234567 -> 628561234567
 * - +60 12-345 6789 (Malaysia) -> 60123456789
 * - +966 50 123 4567 (Arab Saudi) -> 966501234567
 */
export function formatPhoneNumberForWa(phone: unknown, defaultCountryCode = '62'): string {
  if (phone === undefined || phone === null) return '';
  const rawStr = String(phone).trim();
  if (!rawStr || rawStr === '-' || rawStr === '0') return '';

  const hasExplicitPlus = rawStr.startsWith('+');
  let clean = rawStr.replace(/[^0-9]/g, '');
  if (!clean || clean.length < 7) return '';

  // Jika pengguna mengetik awalan 00 (standar panggilan internasional, misal 0060...), buang 00 di depan
  if (clean.startsWith('00') && clean.length > 9) {
    clean = clean.slice(2);
  }

  // Jika diawali kode negara + angka 0 (misal 620812... atau 60012...), hapus angka 0 setelah kode negara
  if (clean.startsWith('620')) {
    return '62' + clean.slice(3);
  }

  // Jika sudah diawali tanda '+' pada input asli, hormati kode negara internasional tersebut
  if (hasExplicitPlus) {
    return clean;
  }

  // Jika diawali angka 0 (misal 08561234567), ganti angka 0 di depan dengan kode negara pilihan (default 62)
  if (clean.startsWith('0')) {
    return defaultCountryCode + clean.slice(1);
  }

  // Jika diawali angka 8 dan panjangnya 8 s/d 11 digit (kasus klasik nomor HP Indonesia 08xx yang angka 0-nya hilang di Google Spreadsheet)
  if (clean.startsWith('8') && clean.length >= 8 && clean.length <= 11) {
    return '62' + clean;
  }

  // Selain itu, nomor sudah memiliki kode negara di depannya (62..., 60..., 65..., 966..., 971..., dll)
  return clean;
}

export const DEFAULT_WA_PENGUMUMAN_TEMPLATE = `*INFORMASI PENGUMUMAN SELEKSI PENERIMAAN MURID BARU (SPMB)*
*SMPIT PONDOK DUTA TAHUN PELAJARAN {tahunPelajaran}*

_Assalamu'alaikum Warahmatullahi Wabarakatuh_

Kepada Yth.
*Ayah / Bunda Orang Tua / Wali*
dari Calon Murid:

👤 *Nama Calon Murid:* {namaLengkap}
🏷️ *Nomor Pendaftaran:* *{noPendaftaran}*
🔢 *NISN:* {nisn}
🏫 *Asal Sekolah:* {asalSekolah}

Dengan ini kami sampaikan bahwa *Hasil Seleksi Penerimaan Murid Baru (SPMB) SMPIT Pondok Duta Tahun Pelajaran {tahunPelajaran}* telah resmi diumumkan.

━━━━━━━━━━━━━━━━━━━━━
*CARA PENGECEKAN HASIL SELEKSI DI WEBSITE:*
━━━━━━━━━━━━━━━━━━━━━
Untuk melihat pengumuman hasil seleksi ananda secara lengkap dan resmi, silakan ikuti petunjuk berikut:

1️⃣ *Akses Tautan Langsung Pengumuman:*
👉 {directLink}

2️⃣ *Atau Buka Melalui Menu Cek Kelulusan di Website:*
🌐 {websiteUrl}
• Buka menu *Cek Kelulusan*
• Masukkan Nomor Pendaftaran ananda: *{noPendaftaran}* (atau nomor NISN: *{nisn}*)
• Klik tombol *Cek Kelulusan*

3️⃣ *Hasil Seleksi & Dokumen Pengumuman Resmi:*
Di halaman pengumuman tersebut, Ayah/Bunda dapat melihat rincian status hasil seleksi ananda serta mengunduh dokumen resmi bertanda tangan digital dan QR Code validasi sekolah.

📌 *Informasi Daftar Ulang:*
*Jika murid dinyatakan diterima, harap segera daftar ulang sesuai batas yang telah ditentukan. Untuk perinciannya harap diunduh Surat Keterangan Hasil Seleksi-nya.*

Jika Ayah/Bunda membutuhkan informasi lebih lanjut mengenai pengumuman hasil seleksi, silakan menghubungi Panitia SPMB SMPIT Pondok Duta.

Terima kasih atas partisipasi dan kepercayaan Ayah/Bunda kepada SMPIT Pondok Duta.

_Wassalamu'alaikum Warahmatullahi Wabarakatuh_

*Panitia SPMB SMPIT Pondok Duta*
Jl. Duta Plaza No. 1, Perum. Pondok Duta 1, Cimanggis, Depok`;

export const DEFAULT_WA_KELULUSAN_TEMPLATE = DEFAULT_WA_PENGUMUMAN_TEMPLATE;

// State deduplikasi dan throttling sinkronisasi Google Apps Script
let _lastSyncTimeMs = 0;
let _ongoingSyncPromise: Promise<{ success: boolean; message: string }> | null = null;

export const INITIAL_USER_ACCOUNTS: UserAccount[] = [];
export const INITIAL_PEWAWANCARA_ACCOUNTS: UserAccount[] = [];
export const INITIAL_ADMIN_ACCOUNTS: UserAccount[] = [];

/**
 * Mengonversi data pendaftaran siswa (DataSiswa) menjadi entri Buku Induk Sekolah (DataIndukSiswa)
 * yang seluruh kolomnya lengkap tanpa JSON.
 */
export function convertDataSiswaToDataInduk(siswa: DataSiswa, nis = '', noUrut?: number): DataIndukSiswa {
  return {
    id: `INDUK-${siswa.noPendaftaran}`,
    noUrut: noUrut || 1,
    nis: nis || '',
    nisn: siswa.nisn || '',
    nik: siswa.nik || '',
    noPendaftaran: siswa.noPendaftaran,
    namaLengkap: siswa.namaLengkap,
    namaPanggilan: siswa.namaPanggilan || (siswa.namaLengkap ? siswa.namaLengkap.split(' ')[0] : ''),
    jenisKelamin: siswa.jenisKelamin || 'Laki-laki',
    tempatLahir: siswa.tempatLahir || '',
    tanggalLahir: formatDateOnlyWib(siswa.tanggalLahir) || siswa.tanggalLahir || '',
    agama: siswa.agama || 'Islam',
    kewarganegaraan: siswa.kewarganegaraan || 'Indonesia',
    anakNomorKe: siswa.anakNomorKe !== undefined ? siswa.anakNomorKe : (siswa.anakKe || 1),
    jumlahSaudaraKandung: siswa.jumlahSaudaraKandung !== undefined ? siswa.jumlahSaudaraKandung : (siswa.jumlahSaudara || 0),
    jumlahSaudaraTiri: siswa.jumlahSaudaraTiri || 0,
    jumlahSaudaraAngkat: siswa.jumlahSaudaraAngkat || 0,
    bahasaSehariHari: siswa.bahasaSehariHari || 'Bahasa Indonesia',
    beratBadanKg: siswa.beratBadanKg || '',
    tinggiBadanCm: siswa.tinggiBadanCm || '',
    golonganDarah: siswa.golonganDarah || '-',
    penyakitBerat: siswa.penyakitBerat || (siswa.riwayatPenyakit || '-'),
    kelainanJasmani: siswa.kelainanJasmani || '-',
    alamat: siswa.alamat || '',
    kelurahan: siswa.kelurahan || '',
    kecamatan: siswa.kecamatan || '',
    kotaKabupaten: siswa.kotaKabupaten || '',
    nomorTelepon: siswa.nomorTelepon || '',
    nomorHandphone: siswa.nomorHandphone || siswa.nomorTelepon || '',
    bertempatTinggalPada: siswa.bertempatTinggalPada || 'Orang Tua',
    jarakKeSekolahKm: siswa.jarakKeSekolahKm || '',
    saranaBerangkatSekolah: siswa.saranaBerangkatSekolah || '',
    masukSebagai: siswa.masukSebagai || 'Siswa Baru',
    asalSekolah: siswa.asalSekolah || '',
    nomorIjazah: siswa.nomorIjazah || '-',
    kegemaranKesenian: siswa.kegemaranKesenian || '-',
    kegemaranOlahraga: siswa.kegemaranOlahraga || '-',
    kegemaranOrganisasi: siswa.kegemaranOrganisasi || '-',
    menerimaBeasiswa: siswa.menerimaBeasiswa || '-',
    memenangkanKejuaraan: siswa.memenangkanKejuaraan || (siswa.prestasi || '-'),
    namaAyah: siswa.namaAyah || '',
    tempatTanggalLahirAyah: siswa.tempatTanggalLahirAyah || '',
    agamaAyah: siswa.agamaAyah || 'Islam',
    kewarganegaraanAyah: siswa.kewarganegaraanAyah || 'Indonesia',
    pendidikanAyah: siswa.pendidikanAyah || '',
    pekerjaanAyah: siswa.pekerjaanAyah || '',
    penghasilanAyah: siswa.penghasilanAyah || '',
    alamatAyah: siswa.alamatAyah || '',
    noHpAyah: siswa.noHpAyah || '',
    emailAyah: siswa.emailAyah || '',
    statusPerkawinanAyah: siswa.statusPerkawinanAyah || '-',
    namaIbu: siswa.namaIbu || '',
    tempatTanggalLahirIbu: siswa.tempatTanggalLahirIbu || '',
    agamaIbu: siswa.agamaIbu || 'Islam',
    kewarganegaraanIbu: siswa.kewarganegaraanIbu || 'Indonesia',
    pendidikanIbu: siswa.pendidikanIbu || '',
    pekerjaanIbu: siswa.pekerjaanIbu || '',
    penghasilanIbu: siswa.penghasilanIbu || '',
    alamatIbu: siswa.alamatIbu || '',
    noHpIbu: siswa.noHpIbu || '',
    emailIbu: siswa.emailIbu || '',
    statusPerkawinanIbu: siswa.statusPerkawinanIbu || '-',
    namaWali: siswa.namaWali || '-',
    tempatTanggalLahirWali: siswa.tempatTanggalLahirWali || '-',
    agamaWali: siswa.agamaWali || '-',
    kewarganegaraanWali: siswa.kewarganegaraanWali || '-',
    pendidikanWali: siswa.pendidikanWali || '-',
    pekerjaanWali: siswa.pekerjaanWali || '-',
    penghasilanWali: siswa.penghasilanWali || '-',
    alamatWali: siswa.alamatWali || '-',
    noHpWali: siswa.noHpWali || '-',
    emailWali: siswa.emailWali || '-',
    statusHubunganWali: siswa.statusHubunganWali || '-',
    statusKelulusan: 'LULUS',
    tahunPelajaran: getAcademicYear(),
    tanggalDiterima: formatDateOnlyWib(new Date()),
    catatanKhusus: '-',
    updatedAt: formatDateTimeWib(),
    linkPdfBukuInduk: ''
  };
}

// Generator kode pendaftaran acak, unik & sulit ditebak (misal: PD27-7K9W2X)
export function generateRandomKodePendaftaran(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PD27-${rand}`;
}

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return DEFAULT_SPREADSHEET_ID;
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

// Inisialisasi LocalStorage (murni membaca dari Database Google Spreadsheet tanpa data dummy)
function initLocalStorage() {
  if (!localStorage.getItem(SPREADSHEET_ID_KEY)) {
    localStorage.setItem(SPREADSHEET_ID_KEY, DEFAULT_SPREADSHEET_ID);
  }
  if (!localStorage.getItem(GAS_URL_KEY)) {
    localStorage.setItem(GAS_URL_KEY, DEFAULT_GAS_WEB_APP_URL);
  }

  // Bersihkan sisa cache data dummy lama di browser sekali saja agar murni menarik dari Database Spreadsheet
  if (!localStorage.getItem(PURE_DB_MODE_KEY)) {
    localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_OTM_RAW_KEY, JSON.stringify({}));
    localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify({}));
    localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_WS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([]));
    localStorage.setItem(PURE_DB_MODE_KEY, 'true');
  } else {
    if (!localStorage.getItem(LOCAL_SISWA_KEY)) {
      localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(LOCAL_OTM_RAW_KEY)) {
      localStorage.setItem(LOCAL_OTM_RAW_KEY, JSON.stringify({}));
    }
    if (!localStorage.getItem(LOCAL_HASIL_ORTU_KEY)) {
      localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify({}));
    }
    if (!localStorage.getItem(LOCAL_OBS_SISWA_KEY)) {
      localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(LOCAL_WS_KEY)) {
      localStorage.setItem(LOCAL_WS_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(LOCAL_LULUS_KEY)) {
      localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(LOCAL_USERS_KEY)) {
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([]));
    }
  }

  // Bersihkan sisa cache dummy kategori pembiayaan lama di browser agar 100% murni membaca dari Spreadsheet
  const PURE_PEMBIAYAAN_CLEAN_KEY = 'spmb_pd_pure_pembiayaan_v3';
  if (!localStorage.getItem(PURE_PEMBIAYAAN_CLEAN_KEY)) {
    const rawPem = localStorage.getItem(LOCAL_PEMBIAYAAN_KEY);
    if (rawPem) {
      try {
        const items = JSON.parse(rawPem);
        const hasDummy = Array.isArray(items) && items.some((it: any) => 
          it.kategori === 'Standar Acuan (Umum)' || 
          it.kategori === 'Alumni SDIT Pondok Duta (Ring 1)' ||
          it.kategori === 'Alumni SDIT Pondok Duta (Ring 2)' ||
          it.kategori === 'Prestasi Akademik / Tahfidz (Ring 1)' ||
          it.kategori === 'Prestasi Akademik / Tahfidz (Ring 2)' ||
          it.kategori === 'Keringanan Khusus Gedung Rp 450.000' ||
          it.kategori === 'Keringanan Khusus Gedung Rp 550.000'
        );
        if (hasDummy) {
          localStorage.removeItem(LOCAL_PEMBIAYAAN_KEY);
        }
      } catch {}
    }
    localStorage.setItem(PURE_PEMBIAYAAN_CLEAN_KEY, 'true');
  }
}

initLocalStorage();

interface PostToGasOptions {
  silent?: boolean;
  loadingTitle?: string;
  loadingSubtitle?: string;
}

function getLoadingCopyForGasAction(action?: string): { title: string; subtitle?: string } {
  switch (action) {
    case 'saveDataSiswa':
      return { title: 'Menyimpan Biodata Murid ke Database...' };
    case 'saveWawancaraSiswa':
      return { title: 'Menyimpan Data & Jawaban Murid ke Database...' };
    case 'saveFormIsianOrtu':
      return { title: 'Menyimpan Formulir Wawancara Orang Tua...' };
    case 'saveDraftWawancaraOrtu':
      return { title: 'Menyimpan Draf Wawancara Orang Tua...' };
    case 'saveTtdOrtuFromHp':
      return { title: 'Mengirim Tanda Tangan Orang Tua ke Database...' };
    case 'processForm':
      return { title: 'Mengesahkan & Menyimpan Hasil Wawancara...' };
    case 'saveObservasiSiswa':
      return { title: 'Menyimpan Hasil Observasi Murid ke Database...' };
    case 'savePembiayaanList':
      return { title: 'Menyimpan Data Pembiayaan ke Database...' };
    case 'registerUser':
      return { title: 'Menyimpan Data Akun ke Database...' };
    case 'saveDataInduk':
      return { title: 'Menyimpan Data Buku Induk ke Database...' };
    case 'saveBukuIndukPdf':
      return {
        title: 'Menyimpan PDF Buku Induk ke Google Drive...',
        subtitle:
          'Sedang mengunggah file PDF F4 dan mencatat link-nya di database. Mohon jangan klik layar atau menekan keyboard.',
      };
    case 'updateNis':
      return { title: 'Menyimpan NIS Murid ke Database...' };
    case 'deleteDataInduk':
      return { title: 'Menghapus Data dari Buku Induk...' };
    case 'saveSettings':
      return { title: 'Menyimpan Pengaturan Aplikasi ke Database...' };
    case 'uploadAssetToDrive':
      return { title: 'Mengunggah Dokumen Gambar ke Google Drive...' };
    case 'setupSheets':
      return { title: 'Menyiapkan Struktur Sheet Database...' };
    case 'syncHeaders':
      return { title: 'Menyinkronkan Header Kolom Database...' };
    case 'syncAllToSheet':
      return { title: 'Mengirim & Menyinkronkan Data ke Database...' };
    default:
      return { title: 'Menyimpan Data ke Database...' };
  }
}

async function postToGas(
  gasUrl: string,
  payload: Record<string, any>,
  options?: PostToGasOptions
): Promise<any> {
  if (!gasUrl || !navigator.onLine) return null;

  const executeRequest = async () => {
    try {
      // Menggunakan text/plain;charset=utf-8 agar browser tidak memicu CORS preflight OPTIONS
      // pada Google Apps Script dan kita dapat membaca JSON response secara langsung
      const response = await fetch(gasUrl, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(payload)
      });
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { success: response.ok, raw: text };
      }
    } catch (err) {
      console.warn('Background GAS sync warning:', err);
      return null;
    }
  };

  if (options?.silent) {
    return executeRequest();
  }

  const fallbackCopy = getLoadingCopyForGasAction(payload?.action);
  return withGlobalLoading(
    options?.loadingTitle || fallbackCopy.title,
    () => executeRequest(),
    options?.loadingSubtitle || fallbackCopy.subtitle
  );
}

function unwrapHasilOrtuRecord(rawObj: any, fallbackKey?: string): HasilObservasiOrtuData | null {
  if (!rawObj || typeof rawObj !== 'object') return null;
  let inner: any = rawObj;
  if (rawObj.data && typeof rawObj.data === 'object' && (rawObj.data.idSiswa || rawObj.data.noPendaftaran || rawObj.data.jsonAnswers)) {
    inner = rawObj.data;
  } else if (rawObj.record && typeof rawObj.record === 'object' && (rawObj.record.idSiswa || rawObj.record.noPendaftaran || rawObj.record.jsonAnswers)) {
    inner = rawObj.record;
  }

  const rawInnerId = String(inner.id || '');
  const rawInnerIdSiswa = String(inner.idSiswa || '');
  const resolvedId = String(
    inner.noPendaftaran ||
    (!rawInnerIdSiswa.startsWith('USR-') ? rawInnerIdSiswa : '') ||
    rawObj.noPendaftaran ||
    fallbackKey ||
    rawInnerIdSiswa ||
    ''
  ).trim();
  if (!resolvedId) return null;

  let parsedAnswers: any[] = [];
  if (Array.isArray(inner.jsonAnswers)) {
    parsedAnswers = inner.jsonAnswers;
  } else if (typeof inner.jsonAnswers === 'string' && inner.jsonAnswers.trim()) {
    try {
      const p = JSON.parse(inner.jsonAnswers);
      if (Array.isArray(p)) parsedAnswers = p;
    } catch {}
  }

  // Deteksi apakah baris berasal dari data dummy lama (HO-179246959100... / USR-00...)
  const isLegacySeedRecord =
    rawInnerId.startsWith('HO-179246959100') ||
    rawInnerId.startsWith('HO-1792309000') ||
    rawInnerIdSiswa.startsWith('USR-');
  const rawStatus = String(inner.status || '').trim();
  const rawTtdOrtu = String(inner.ttdOrtuBase64 || '').trim();
  const rawTtdPewawancara = String(inner.ttdPewawancaraBase64 || '').trim();
  // Cegah tanda tangan PD27-8PMR29 (panjang 10954 karakter) terbawa ke cache lokal PD27-26G4RC
  const isMismatchedRakaSigOnKayyisha =
    resolvedId.toUpperCase() === 'PD27-26G4RC' && rawTtdOrtu.length === 10954;
  // Tanda tangan asli dari kanvas selalu berupa PNG data URL berukuran >= 300 karakter (sedangkan piksel dummy 1x1 hanya ~118 karakter)
  const hasValidTtdImage =
    !isMismatchedRakaSigOnKayyisha &&
    rawTtdOrtu.startsWith('data:image/') &&
    rawTtdOrtu.length >= 300 &&
    inner.isTtdOrtuSigned !== false;

  const cleanTtdOrtu = (!isLegacySeedRecord && hasValidTtdImage) ? rawTtdOrtu : '';
  const cleanTtdPewawancara = (isLegacySeedRecord || (resolvedId.toUpperCase() === 'PD27-26G4RC' && rawTtdPewawancara.length === 10954))
    ? ''
    : rawTtdPewawancara;
  const hasTtd = Boolean(!isLegacySeedRecord && cleanTtdOrtu);

  let finalStatus: 'draft' | 'menunggu_ttd_ortu' | 'ttd_ortu_tersimpan' | 'selesai' = 'draft';
  if (rawStatus === 'selesai') {
    finalStatus = 'selesai';
  } else if (hasTtd) {
    finalStatus = 'ttd_ortu_tersimpan';
  } else {
    finalStatus = 'draft';
  }

  let resolvedTanggal = inner.tanggalWawancara || '';
  if (!resolvedTanggal && (inner.createdAt || inner.updatedAt)) {
    const d = parseAnyDateObject(inner.createdAt || inner.updatedAt);
    if (d) {
      resolvedTanggal = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  }

  const normalizedCreatedAt = inner.createdAt ? formatDateTimeWib(inner.createdAt) : undefined;
  const normalizedUpdatedAt = inner.updatedAt ? formatDateTimeWib(inner.updatedAt) : undefined;
  const normalizedSignedAt = hasTtd
    ? formatDateTimeWib(inner.signedFromHpAt || inner.updatedAt || inner.createdAt)
    : undefined;

  return {
    ...inner,
    id: inner.id || ('HO-' + Date.now()),
    idSiswa: resolvedId,
    noPendaftaran: resolvedId,
    namaSiswa: inner.namaSiswa || '',
    namaPanggilan: inner.namaPanggilan || '',
    sekolahAsal: inner.sekolahAsal || '',
    namaAyah: inner.namaAyah || '',
    namaIbu: inner.namaIbu || '',
    namaPewawancara: inner.namaPewawancara || '-',
    tanggalWawancara: resolvedTanggal,
    jsonAnswers: parsedAnswers,
    catatanKhusus: inner.catatanKhusus || '-',
    ttdOrtuBase64: cleanTtdOrtu,
    ttdPewawancaraBase64: cleanTtdPewawancara,
    status: finalStatus,
    isTtdOrtuSigned: hasTtd,
    signedFromHpAt: normalizedSignedAt,
    createdAt: normalizedCreatedAt,
    updatedAt: normalizedUpdatedAt
  };
}

async function fetchHasilWawancaraDirectGviz(sheetId: string): Promise<Record<string, HasilObservasiOrtuData>> {
  const result: Record<string, HasilObservasiOrtuData> = {};
  if (!sheetId || typeof navigator === 'undefined' || !navigator.onLine) return result;
  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=Hasil_Wawancara&_t=${Date.now()}`;
    const res = await fetch(gvizUrl, { method: 'GET', mode: 'cors' });
    const text = await res.text();
    if (!text.includes('google.visualization.Query.setResponse')) return result;
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) return result;
    const parsed = JSON.parse(text.substring(jsonStart, jsonEnd + 1));
    const rows = parsed?.table?.rows || [];
    for (const r of rows) {
      const cells = r?.c || [];
      const colA = cells[0]?.f ? String(cells[0].f).trim() : (cells[0]?.v ? String(cells[0].v).trim() : '');
      const colB = cells[1]?.v ? String(cells[1].v).trim() : '';
      const colF = cells[5]?.v ? String(cells[5].v).trim() : '';
      const colG = cells[6]?.v ? String(cells[6].v).trim() : '';
      const colH = cells[7]?.v ? String(cells[7].v).trim() : '';
      const colI = cells[8]?.v ? String(cells[8].v).trim().toUpperCase() : '';
      const colJ = cells[9]?.v ? String(cells[9].v).trim() : '';
      if (!colJ || !colJ.includes('{')) continue;
      try {
        const rawJson = JSON.parse(colJ);
        const unwrapped = unwrapHasilOrtuRecord(rawJson, colB);
        if (unwrapped && unwrapped.noPendaftaran) {
          if (colF && (!unwrapped.namaPewawancara || unwrapped.namaPewawancara === '-')) {
            unwrapped.namaPewawancara = colF;
          }
          if (colA && !unwrapped.tanggalWawancara) {
            unwrapped.tanggalWawancara = colA.split(' ')[0] || colA;
          }
          if (colG && !unwrapped.pdfUrl) {
            unwrapped.pdfUrl = colG;
          }
          if (colH.toLowerCase() === 'selesai') {
            unwrapped.status = 'selesai';
          } else if (!unwrapped.isTtdOrtuSigned && !unwrapped.ttdOrtuBase64 && (colI === 'BELUM' || colH === 'draft_menunggu_ttd_ortu')) {
            unwrapped.ttdOrtuBase64 = '';
            unwrapped.isTtdOrtuSigned = false;
            unwrapped.signedFromHpAt = undefined;
            unwrapped.status = 'draft';
          }
          result[unwrapped.noPendaftaran] = unwrapped;
        }
      } catch {}
    }
  } catch {}
  return result;
}

export const gasService = {
  getSpreadsheetId(): string {
    return localStorage.getItem(SPREADSHEET_ID_KEY) || DEFAULT_SPREADSHEET_ID;
  },

  setSpreadsheetId(input: string): string {
    const cleanId = extractSpreadsheetId(input);
    localStorage.setItem(SPREADSHEET_ID_KEY, cleanId);
    return cleanId;
  },

  getSpreadsheetUrl(customId?: string): string {
    const id = customId ? extractSpreadsheetId(customId) : this.getSpreadsheetId();
    return `https://docs.google.com/spreadsheets/d/${id}/edit`;
  },

  getLastSyncTime(): string | null {
    return localStorage.getItem(LAST_SYNC_KEY);
  },

  setLastSyncTime(iso?: string) {
    localStorage.setItem(LAST_SYNC_KEY, iso ? formatDateTimeWib(iso) : formatDateTimeWib());
  },

  getGasUrl(): string {
    return localStorage.getItem(GAS_URL_KEY) || DEFAULT_GAS_WEB_APP_URL;
  },

  setGasUrl(url: string) {
    if (url.trim()) {
      localStorage.setItem(GAS_URL_KEY, url.trim());
    } else {
      localStorage.removeItem(GAS_URL_KEY);
    }
  },

  resolveImageUrl(rawUrl?: string): string {
    return resolveRenderableImageUrl(rawUrl);
  },

  resolveDriveThumbnailUrl(rawUrl?: string, width = 2000): string {
    return resolveDriveThumbnailUrl(rawUrl, width);
  },

  extractDriveFileId(input?: string): string {
    return extractDriveFileId(input);
  },

  getEffectiveHeroImage(): string {
    const s = this.getAppSettings();
    const heroRaw = (s.heroPhotoUrl || '').trim();
    const driveRaw = (s.heroDriveUrl || '').trim();

    // 1. Jika heroPhotoUrl adalah link web / Drive (bukan base64)
    if (heroRaw && !heroRaw.startsWith('data:image/')) {
      return heroRaw;
    }
    // 2. Jika ada heroDriveUrl
    if (driveRaw) {
      return driveRaw;
    }
    // 3. Fallback ke data:image/ atau default
    return heroRaw;
  },

  getAppSettings(): AppSettingsConfig {
    const defaultNama = 'ABU HARIPIN, M.Pd';
    const defaultNik = '03.13.01.13';
    const defaultTglPengesahan = '22 Desember 2027';
    try {
      const raw = localStorage.getItem(APP_SETTINGS_KEY);
      const legacyHero = localStorage.getItem(LEGACY_HERO_PHOTO_KEY) || '';
      const legacyCrop = (localStorage.getItem(LEGACY_HERO_CROP_KEY) as 'cutout' | 'full') || 'cutout';
      const savedKepsekNama = localStorage.getItem('spmb_rapor_kepsek_nama') || '';
      const savedKepsekNik = (localStorage.getItem('spmb_rapor_kepsek_nik') || '').replace(/^NIK[\.\:\s]*/i, '').trim();
      const savedTglPengesahan = localStorage.getItem('spmb_rapor_tanggal_pengesahan') || '';
      if (raw) {
        const parsed = JSON.parse(raw);
        const rawNik = String(parsed.kepalaSekolahNik || savedKepsekNik || defaultNik).replace(/^NIK[\.\:\s]*/i, '').trim() || defaultNik;
        return {
          driveFolderUrl: normalizeDriveFolderUrl(parsed.driveFolderUrl),
          logoUrl: parsed.logoUrl || '/logo-smpit-pondok-duta.png',
          logoDriveUrl: parsed.logoDriveUrl || '',
          heroPhotoUrl: parsed.heroPhotoUrl !== undefined ? parsed.heroPhotoUrl : legacyHero,
          heroDriveUrl: parsed.heroDriveUrl || '',
          heroCropMode: parsed.heroCropMode || legacyCrop,
          kepalaSekolahNama: (parsed.kepalaSekolahNama || savedKepsekNama || defaultNama).trim(),
          kepalaSekolahNik: rawNik,
          tanggalPengesahan: (parsed.tanggalPengesahan || savedTglPengesahan || defaultTglPengesahan).trim(),
          isCloudSynced: parsed.isCloudSynced,
          updatedAt: parsed.updatedAt
        };
      }
      return {
        driveFolderUrl: DEFAULT_DRIVE_FOLDER_URL,
        logoUrl: '/logo-smpit-pondok-duta.png',
        logoDriveUrl: '',
        heroPhotoUrl: legacyHero,
        heroDriveUrl: '',
        heroCropMode: legacyCrop,
        kepalaSekolahNama: savedKepsekNama || defaultNama,
        kepalaSekolahNik: savedKepsekNik || defaultNik,
        tanggalPengesahan: savedTglPengesahan || defaultTglPengesahan
      };
    } catch {
      return {
        driveFolderUrl: DEFAULT_DRIVE_FOLDER_URL,
        logoUrl: '/logo-smpit-pondok-duta.png',
        logoDriveUrl: '',
        heroPhotoUrl: '',
        heroDriveUrl: '',
        heroCropMode: 'cutout',
        kepalaSekolahNama: defaultNama,
        kepalaSekolahNik: defaultNik,
        tanggalPengesahan: defaultTglPengesahan
      };
    }
  },

  async saveAppSettings(
    partial: Partial<AppSettingsConfig>,
    customGasUrl?: string,
    options?: { silent?: boolean }
  ): Promise<{
    success: boolean;
    settings: AppSettingsConfig;
    message: string;
  }> {
    const current = this.getAppSettings();
    const rawLogo = partial.logoUrl !== undefined ? partial.logoUrl : current.logoUrl;
    const rawHero = partial.heroPhotoUrl !== undefined ? partial.heroPhotoUrl : current.heroPhotoUrl;

    // Pastikan ukuran data gambar selalu < 38.000 karakter agar 100% muat di sel Sheet "Setting" & cepat diunggah ke Folder Drive
    const safeLogo = rawLogo.startsWith('data:image/')
      ? await compressDataUrlToSafeSheetSize(rawLogo, 30000, 240, true)
      : rawLogo;
    const safeHero = rawHero.startsWith('data:image/')
      ? await compressDataUrlToSafeSheetSize(rawHero, 38000, 560, false)
      : rawHero;

    const cleanKepsekNama = (
      partial.kepalaSekolahNama !== undefined ? partial.kepalaSekolahNama : current.kepalaSekolahNama
    ).trim() || 'ABU HARIPIN, M.Pd';
    const cleanKepsekNik = (
      partial.kepalaSekolahNik !== undefined ? partial.kepalaSekolahNik : current.kepalaSekolahNik
    ).replace(/^NIK[\.\:\s]*/i, '').trim() || '03.13.01.13';
    const cleanTglPengesahan = (
      partial.tanggalPengesahan !== undefined ? partial.tanggalPengesahan : current.tanggalPengesahan
    ).trim() || '22 Desember 2027';

    const updated: AppSettingsConfig = {
      ...current,
      ...partial,
      driveFolderUrl: normalizeDriveFolderUrl(
        partial.driveFolderUrl !== undefined ? partial.driveFolderUrl : current.driveFolderUrl
      ),
      logoUrl: safeLogo,
      heroPhotoUrl: safeHero,
      kepalaSekolahNama: cleanKepsekNama,
      kepalaSekolahNik: cleanKepsekNik,
      tanggalPengesahan: cleanTglPengesahan,
      updatedAt: formatDateTimeWib()
    };

    // Jika pengguna memasukkan link Google Drive untuk Hero Photo, sinkronkan ke heroDriveUrl
    if (safeHero && !safeHero.startsWith('data:image/')) {
      const heroDriveId = extractDriveFileId(safeHero);
      if (heroDriveId) {
        const canonicalDriveUrl = `https://drive.google.com/file/d/${heroDriveId}/view`;
        updated.heroPhotoUrl = canonicalDriveUrl;
        updated.heroDriveUrl = canonicalDriveUrl;
      }
    }

    // Jika pengguna memasukkan link Google Drive untuk Logo, sinkronkan ke logoDriveUrl
    if (safeLogo && !safeLogo.startsWith('data:image/')) {
      const logoDriveId = extractDriveFileId(safeLogo);
      if (logoDriveId) {
        const canonicalLogoUrl = `https://drive.google.com/file/d/${logoDriveId}/view`;
        updated.logoUrl = canonicalLogoUrl;
        updated.logoDriveUrl = canonicalLogoUrl;
      }
    }

    try {
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(updated));
      localStorage.setItem('spmb_rapor_kepsek_nama', updated.kepalaSekolahNama);
      localStorage.setItem('spmb_rapor_kepsek_nik', `NIK. ${updated.kepalaSekolahNik}`);
      localStorage.setItem('spmb_rapor_tanggal_pengesahan', updated.tanggalPengesahan);
      if (updated.heroPhotoUrl) {
        localStorage.setItem(LEGACY_HERO_PHOTO_KEY, updated.heroPhotoUrl);
      } else {
        localStorage.removeItem(LEGACY_HERO_PHOTO_KEY);
      }
      localStorage.setItem(LEGACY_HERO_CROP_KEY, updated.heroCropMode);
    } catch (e) {
      console.warn('LocalStorage quota warning when saving settings:', e);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_settings_updated'));
    }

    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (gasUrl && navigator.onLine) {
      const syncSettingsTask = async () => {
        // 1. Coba unggah sebagai file fisik ke Folder Google Drive terlebih dahulu (bila Code.gs sudah memiliki uploadAssetToDrive)
        if (safeLogo.startsWith('data:image/')) {
          const upLogo = await postToGas(
            gasUrl,
            {
              action: 'uploadAssetToDrive',
              base64Data: safeLogo,
              filePrefix: 'Logo_Sekolah',
              driveFolderUrl: updated.driveFolderUrl
            },
            { silent: options?.silent }
          );
          if (upLogo && upLogo.success && upLogo.driveViewUrl) {
            updated.logoDriveUrl = upLogo.driveViewUrl;
          }
        }
        if (safeHero.startsWith('data:image/')) {
          const upHero = await postToGas(
            gasUrl,
            {
              action: 'uploadAssetToDrive',
              base64Data: safeHero,
              filePrefix: 'Foto_Badge_Beranda',
              driveFolderUrl: updated.driveFolderUrl
            },
            { silent: options?.silent }
          );
          if (upHero && upHero.success && upHero.driveViewUrl) {
            updated.heroDriveUrl = upHero.driveViewUrl;
          }
        }

        // 2. Simpan ke Sheet "Setting" di Google Spreadsheet DataBaseSiswa
        return postToGas(
          gasUrl,
          {
            action: 'saveSettings',
            settings: updated
          },
          { silent: options?.silent }
        );
      };

      const res = options?.silent
        ? await syncSettingsTask()
        : await withGlobalLoading('Menyimpan Pengaturan Aplikasi ke Database...', () => syncSettingsTask());
      this.setLastSyncTime();
      if (res && res.success) {
        if (res.settings) {
          if (res.settings.logoDriveUrl) updated.logoDriveUrl = res.settings.logoDriveUrl;
          if (res.settings.heroDriveUrl) updated.heroDriveUrl = res.settings.heroDriveUrl;
        }
        updated.isCloudSynced = true;
        try {
          localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(updated));
        } catch {}
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('spmb_settings_updated'));
        }
        return {
          success: true,
          settings: updated,
          message:
            res.message ||
            'Berhasil! Logo, Foto Badge Beranda & Link Folder Drive telah tersimpan di Sheet "Setting" & Folder Cloud (tampil di semua perangkat).'
        };
      } else if (res && (res.error || res.message)) {
        return {
          success: false,
          settings: updated,
          message: `Gagal menyimpan ke Sheet Setting: ${res.message || res.error}`
        };
      }
    }

    return {
      success: true,
      settings: updated,
      message: 'Pengaturan disimpan secara lokal. Pastikan koneksi internet aktif untuk sinkronisasi ke Sheet "Setting".'
    };
  },

  /**
   * Menarik pengaturan Logo, Foto Badge Beranda & Link Folder Drive langsung dari Sheet "Setting"
   * saat aplikasi dibuka dari perangkat/browser manapun.
   * Jika perangkat Admin memiliki Foto Badge / Logo lokal yang belum masuk ke Sheet "Setting",
   * otomatis mengunggahnya ke Sheet "Setting" agar perangkat lain ikut menampilkan foto tersebut.
   */
  async syncSettingsFromCloud(customGasUrl?: string): Promise<AppSettingsConfig> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    const localSettings = this.getAppSettings();
    if (!gasUrl || !navigator.onLine) return localSettings;

    try {
      const separator = gasUrl.includes('?') ? '&' : '?';
      const response = await fetch(`${gasUrl}${separator}action=getSettings`, {
        method: 'GET',
        mode: 'cors'
      });
      const json = await response.json();
      if (json && json.success && json.settings) {
        const remote = json.settings;

        // Jika di Sheet "Setting" HERO_PHOTO_URL atau LOGO_URL masih kosong, sedangkan di browser ini ada fotonya,
        // otomatis kompres (<38KB) dan unggah ke Sheet "Setting" sekarang juga!
        const needAutoPushHero = !remote.heroPhotoUrl && Boolean(localSettings.heroPhotoUrl);
        const needAutoPushLogo = !remote.logoUrl && Boolean(localSettings.logoUrl);
        const needAutoPushKepsek =
          (!remote.kepalaSekolahNama && Boolean(localSettings.kepalaSekolahNama)) ||
          (!remote.kepalaSekolahNik && Boolean(localSettings.kepalaSekolahNik)) ||
          (!remote.tanggalPengesahan && Boolean(localSettings.tanggalPengesahan));

        const resolvedKepsekNama = (remote.kepalaSekolahNama || localSettings.kepalaSekolahNama || 'ABU HARIPIN, M.Pd').trim();
        const resolvedKepsekNik = String(remote.kepalaSekolahNik || localSettings.kepalaSekolahNik || '03.13.01.13').replace(/^NIK[\.\:\s]*/i, '').trim() || '03.13.01.13';
        const resolvedTglPengesahan = (remote.tanggalPengesahan || localSettings.tanggalPengesahan || '22 Desember 2027').trim();

        const needAutoMigrateDriveFolder = Boolean(
          remote.driveFolderUrl && String(remote.driveFolderUrl).includes(LEGACY_DRIVE_FOLDER_ID)
        );
        const resolvedDriveFolderUrl = normalizeDriveFolderUrl(remote.driveFolderUrl || localSettings.driveFolderUrl);

        if (needAutoPushHero || needAutoPushLogo || needAutoPushKepsek || needAutoMigrateDriveFolder) {
          const pushed = await this.saveAppSettings(
            {
              driveFolderUrl: resolvedDriveFolderUrl,
              logoUrl: remote.logoUrl || localSettings.logoUrl || '',
              heroPhotoUrl: remote.heroPhotoUrl || localSettings.heroPhotoUrl || '',
              heroCropMode: (remote.heroCropMode as 'cutout' | 'full') || localSettings.heroCropMode || 'cutout',
              kepalaSekolahNama: resolvedKepsekNama,
              kepalaSekolahNik: resolvedKepsekNik,
              tanggalPengesahan: resolvedTglPengesahan
            },
            gasUrl,
            { silent: true }
          );
          return pushed.settings;
        }

        const merged: AppSettingsConfig = {
          driveFolderUrl: resolvedDriveFolderUrl,
          logoUrl: remote.logoUrl || localSettings.logoUrl || '',
          logoDriveUrl: remote.logoDriveUrl || localSettings.logoDriveUrl || '',
          heroPhotoUrl: remote.heroPhotoUrl || localSettings.heroPhotoUrl || '',
          heroDriveUrl: remote.heroDriveUrl || localSettings.heroDriveUrl || '',
          heroCropMode: (remote.heroCropMode as 'cutout' | 'full') || localSettings.heroCropMode || 'cutout',
          kepalaSekolahNama: resolvedKepsekNama,
          kepalaSekolahNik: resolvedKepsekNik,
          tanggalPengesahan: resolvedTglPengesahan,
          isCloudSynced: Boolean(remote.logoUrl || remote.heroPhotoUrl || remote.kepalaSekolahNama),
          updatedAt: formatDateTimeWib()
        };

        try {
          localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(merged));
          localStorage.setItem('spmb_rapor_kepsek_nama', merged.kepalaSekolahNama);
          localStorage.setItem('spmb_rapor_kepsek_nik', `NIK. ${merged.kepalaSekolahNik}`);
          localStorage.setItem('spmb_rapor_tanggal_pengesahan', merged.tanggalPengesahan);
          if (merged.heroPhotoUrl) {
            localStorage.setItem(LEGACY_HERO_PHOTO_KEY, merged.heroPhotoUrl);
          }
          localStorage.setItem(LEGACY_HERO_CROP_KEY, merged.heroCropMode);
        } catch {}

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('spmb_settings_updated'));
        }
        return merged;
      }
    } catch (e) {
      console.warn('syncSettingsFromCloud warning:', e);
    }
    return localSettings;
  },

  isLiveGasConfigured(): boolean {
    const url = this.getGasUrl();
    return !!(url && url.includes('script.google.com/macros/s/'));
  },

  // Uji akses baca langsung ke Google Spreadsheet (GVIZ JSON) jika Spreadsheet diset "Siapa saja yang memiliki link -> Pelihat"
  async testSpreadsheetDirectAccess(customSheetId?: string): Promise<{
    success: boolean;
    message: string;
    rowCount?: number;
  }> {
    const sheetId = extractSpreadsheetId(customSheetId || this.getSpreadsheetId());
    try {
      const gvizUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json`;
      const res = await fetch(gvizUrl, { method: 'GET', mode: 'cors' });
      const text = await res.text();

      if (text.includes('google.visualization.Query.setResponse')) {
        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
          const parsed = JSON.parse(text.substring(jsonStart, jsonEnd + 1));
          const rows = parsed?.table?.rows || [];
          this.setLastSyncTime();
          return {
            success: true,
            rowCount: rows.length,
            message: `Terhubung langsung ke Spreadsheet (${sheetId})! Ditemukan ${rows.length} baris data pada sheet pertama.`
          };
        }
      }
      return {
        success: false,
        message: `Spreadsheet (${sheetId}) saat ini masih berstatus Privat. Untuk koneksi penuh (Baca & Tulis 7 Sheet), tempelkan kode Code.gs ke menu Extensions > Apps Script di dalam Spreadsheet Anda lalu Deploy sebagai Web App.`
      };
    } catch {
      return {
        success: false,
        message: `Spreadsheet (${sheetId}) memerlukan jembatan Web App Google Apps Script (GAS) atau akses berbagi link publik.`
      };
    }
  },

  async testConnection(testUrl?: string, customSheetId?: string): Promise<{
    success: boolean;
    message: string;
    sheets?: string[];
    spreadsheetName?: string;
  }> {
    const url = (testUrl !== undefined ? testUrl : this.getGasUrl()).trim();
    const sheetId = extractSpreadsheetId(customSheetId || this.getSpreadsheetId());

    if (!url) {
      const directRes = await this.testSpreadsheetDirectAccess(sheetId);
      if (directRes.success) {
        return {
          success: true,
          message: `${directRes.message} (Mode Baca Langsung Aktif. Tambahkan URL Web App GAS untuk fitur Simpan/Tulis ke Spreadsheet).`
        };
      }
      return {
        success: false,
        message: `ID Spreadsheet (${sheetId}) telah terdaftar! Silakan klik "Salin Kode GAS", tempel di Extensions > Apps Script pada Spreadsheet Anda, klik Deploy > Web App, lalu masukkan URL Web App (/exec) di atas untuk mengaktifkan baca-tulis otomatis.`
      };
    }

    try {
      const separator = url.includes('?') ? '&' : '?';
      const pingUrl = `${url}${separator}action=ping`;
      const response = await fetch(pingUrl, { method: 'GET', mode: 'cors' });
      const data = await response.json();
      if (data && data.success) {
        this.setLastSyncTime();
        return {
          success: true,
          spreadsheetName: data.spreadsheetName,
          sheets: data.sheets,
          message: data.message || `Koneksi ke Google Apps Script & Spreadsheet (${sheetId}) berhasil!`
        };
      }
      return {
        success: false,
        message: data?.message || data?.error || 'Format respon GAS tidak sesuai.'
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return { 
        success: false, 
        message: `Gagal menghubungi GAS (${message}). Pastikan URL berakhiran /exec dan deploy Web App diset "Who has access: Anyone (Siapa saja)".` 
      };
    }
  },

  // Inisialisasi 9 Sheet Database di Spreadsheet secara remote melalui GAS Web App
  // Serta otomatis memeriksa dan memperbarui baris 1 Header kolom agar selalu sinkron dengan kode
  async setupRemoteSheets(customGasUrl?: string): Promise<{
    success: boolean;
    message: string;
    sheets?: string[];
    updatedHeaders?: string[];
  }> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (!gasUrl) {
      return {
        success: false,
        message: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu untuk membuat 9 Sheet otomatis.'
      };
    }

    const res = await postToGas(gasUrl, {
      action: 'setupSheets',
      spreadsheetId: this.getSpreadsheetId(),
      headers: {
        Siswa: SISWA_HEADERS,
        DataInduk: DATA_INDUK_HEADERS,
        Pembiayaan: PEMBIAYAAN_HEADERS,
        Kelulusan: KELULUSAN_HEADERS
      }
    });

    if (res && res.success) {
      this.setLastSyncTime();
      return {
        success: true,
        sheets: res.allSheets,
        updatedHeaders: res.updatedHeaders || [],
        message: res.message || 'Berhasil menginisialisasi 9 Sheet Database dan memperbarui Header di Google Spreadsheet!'
      };
    }

    return {
      success: false,
      message: res?.message || res?.error || 'Gagal menjalankan setupSheets di Google Apps Script.'
    };
  },

  // Sinkronisasi khusus baris Header seluruh sheet di Google Spreadsheet
  async syncHeadersWithSpreadsheet(customGasUrl?: string): Promise<{
    success: boolean;
    message: string;
    updatedHeaders?: string[];
  }> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (!gasUrl) {
      return {
        success: false,
        message: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu.'
      };
    }

    const res = await postToGas(gasUrl, {
      action: 'syncHeaders',
      spreadsheetId: this.getSpreadsheetId(),
      headers: {
        Siswa: SISWA_HEADERS,
        DataInduk: DATA_INDUK_HEADERS,
        Pembiayaan: PEMBIAYAAN_HEADERS,
        Kelulusan: KELULUSAN_HEADERS
      }
    });

    if (res && res.success) {
      this.setLastSyncTime();
      return {
        success: true,
        updatedHeaders: res.updatedHeaders || [],
        message: res.message || 'Header kolom di Google Spreadsheet berhasil diperbarui dan diselaraskan!'
      };
    }

    return {
      success: false,
      message: res?.message || res?.error || 'Gagal menyinkronkan header ke Spreadsheet.'
    };
  },

  // Upload / Push seluruh data di aplikasi ke Google Spreadsheet 1sKTeUlnxa9aquB8rBZfULrx7ZUaP1v-7pFBzu5EW3m8
  async pushAllLocalToSpreadsheet(customGasUrl?: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (!gasUrl) {
      return {
        success: false,
        message: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu untuk mengunggah data ke Spreadsheet.'
      };
    }

    const rawUsers = localStorage.getItem(LOCAL_USERS_KEY);
    const allUsers: UserAccount[] = (rawUsers ? JSON.parse(rawUsers) : []).map((u: UserAccount) => ({
      ...u,
      createdAt: u.createdAt ? formatDateTimeWib(u.createdAt) : formatDateTimeWib()
    }));

    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = (rawSiswa ? JSON.parse(rawSiswa) : []).map((s: DataSiswa) => ({
      ...s,
      tanggalLahir: formatDateOnlyWib(s.tanggalLahir) || s.tanggalLahir || '',
      createdAt: s.createdAt ? formatDateTimeWib(s.createdAt) : formatDateTimeWib(),
      updatedAt: s.updatedAt ? formatDateTimeWib(s.updatedAt) : formatDateTimeWib()
    }));

    const rawOtm = localStorage.getItem(LOCAL_OTM_RAW_KEY);
    const otmMap = rawOtm ? JSON.parse(rawOtm) : {};

    const rawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    const rawHasilObj = rawHasil ? JSON.parse(rawHasil) : {};
    const hasilOrtuMap: Record<string, any> = {};
    Object.keys(rawHasilObj || {}).forEach((k) => {
      const h = rawHasilObj[k];
      if (h && typeof h === 'object') {
        hasilOrtuMap[k] = {
          ...h,
          createdAt: h.createdAt ? formatDateTimeWib(h.createdAt) : formatDateTimeWib(),
          updatedAt: h.updatedAt ? formatDateTimeWib(h.updatedAt) : formatDateTimeWib(),
          signedFromHpAt: h.signedFromHpAt ? formatDateTimeWib(h.signedFromHpAt) : undefined
        };
      }
    });

    const rawObs = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    const observasiList = (rawObs ? JSON.parse(rawObs) : []).map((o: any) => ({
      ...o,
      createdAt: o.createdAt ? formatDateTimeWib(o.createdAt) : formatDateTimeWib()
    }));

    const rawLulus = localStorage.getItem(LOCAL_LULUS_KEY);
    const kelulusanList = (rawLulus ? JSON.parse(rawLulus) : []).map((k: any) => ({
      ...k,
      updatedAt: k.updatedAt ? formatDateTimeWib(k.updatedAt) : formatDateTimeWib()
    }));

    const rawDataInduk = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
    const dataIndukList: DataIndukSiswa[] = (rawDataInduk ? JSON.parse(rawDataInduk) : []).map((d: DataIndukSiswa) => ({
      ...d,
      tanggalLahir: formatDateOnlyWib(d.tanggalLahir) || d.tanggalLahir || '',
      tanggalDiterima: formatDateOnlyWib(d.tanggalDiterima) || d.tanggalDiterima || '',
      updatedAt: d.updatedAt ? formatDateTimeWib(d.updatedAt) : formatDateTimeWib()
    }));

    const pembiayaanList = this.getPembiayaanList();
    const settings = this.getAppSettings();

    const res = await postToGas(gasUrl, {
      action: 'syncAllToSheet',
      spreadsheetId: this.getSpreadsheetId(),
      headers: {
        Siswa: SISWA_HEADERS,
        DataInduk: DATA_INDUK_HEADERS,
        Pembiayaan: PEMBIAYAAN_HEADERS,
        Kelulusan: KELULUSAN_HEADERS
      },
      settings,
      users: allUsers,
      siswaList,
      dataIndukList,
      otmMap,
      hasilOrtuMap,
      observasiList,
      kelulusanList,
      pembiayaanList
    });

    if (res && res.success) {
      this.setLastSyncTime();
      return {
        success: true,
        message: res.message || `Seluruh data (${siswaList.length} Siswa, ${dataIndukList.length} Data Induk, ${pembiayaanList.length} Kategori Biaya, ${allUsers.length} Akun, Sheet Setting, Jawaban OTM, Wawancara & Kelulusan) berhasil diunggah ke Spreadsheet!`
      };
    }

    return {
      success: false,
      message: res?.message || res?.error || 'Gagal mengunggah data ke Google Spreadsheet.'
    };
  },

  // Tarik / Sinkronisasi seluruh data dari Google Spreadsheet ke aplikasi lokal
  async syncFromSpreadsheet(customGasUrl?: string, forceRefresh: boolean = false): Promise<{
    success: boolean;
    message: string;
  }> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (!gasUrl) {
      return {
        success: false,
        message: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu untuk menarik data lengkap dari Spreadsheet.'
      };
    }

    // 1. Throttling: Jika baru saja sinkron dalam 15 detik terakhir dan tidak dipaksa (force), gunakan data lokal
    const now = Date.now();
    if (!forceRefresh && (now - _lastSyncTimeMs < 15000)) {
      return {
        success: true,
        message: 'Data lokal sudah yang terbaru (sinkronisasi aktif).'
      };
    }

    // 2. Request Deduplication: Jika ada request sync yang sedang berjalan, ikuti promise yang sama
    if (_ongoingSyncPromise) {
      return _ongoingSyncPromise;
    }

    _ongoingSyncPromise = (async () => {
      try {
        const separator = gasUrl.includes('?') ? '&' : '?';
        const cacheBuster = forceRefresh ? `&nocache=true&_t=${Date.now()}` : `&_t=${Date.now()}`;
        const response = await fetch(`${gasUrl}${separator}action=getAllData${cacheBuster}`, {
          method: 'GET',
          mode: 'cors'
        });
        const json = await response.json();

        if (json && json.success && json.data) {
          _lastSyncTimeMs = Date.now();
          const db = json.data;

          if (db.settings && typeof db.settings === 'object') {
            const currentSettings = this.getAppSettings();
            const needAutoPushHero = !db.settings.heroPhotoUrl && Boolean(currentSettings.heroPhotoUrl);
            const needAutoPushLogo = !db.settings.logoUrl && Boolean(currentSettings.logoUrl);
            const needAutoPushKepsek =
              (!db.settings.kepalaSekolahNama && Boolean(currentSettings.kepalaSekolahNama)) ||
              (!db.settings.kepalaSekolahNik && Boolean(currentSettings.kepalaSekolahNik)) ||
              (!db.settings.tanggalPengesahan && Boolean(currentSettings.tanggalPengesahan));

            const resolvedKepsekNama = (db.settings.kepalaSekolahNama || currentSettings.kepalaSekolahNama || 'ABU HARIPIN, M.Pd').trim();
            const resolvedKepsekNik = String(db.settings.kepalaSekolahNik || currentSettings.kepalaSekolahNik || '03.13.01.13').replace(/^NIK[\.\:\s]*/i, '').trim() || '03.13.01.13';
            const resolvedTglPengesahan = (db.settings.tanggalPengesahan || currentSettings.tanggalPengesahan || '22 Desember 2027').trim();

            const needAutoMigrateDriveFolder = Boolean(
              db.settings.driveFolderUrl && String(db.settings.driveFolderUrl).includes(LEGACY_DRIVE_FOLDER_ID)
            );
            const mergedSettings: AppSettingsConfig = {
              driveFolderUrl: normalizeDriveFolderUrl(db.settings.driveFolderUrl || currentSettings.driveFolderUrl),
              logoUrl: db.settings.logoUrl || currentSettings.logoUrl || '',
              logoDriveUrl: db.settings.logoDriveUrl || currentSettings.logoDriveUrl || '',
              heroPhotoUrl: db.settings.heroPhotoUrl || currentSettings.heroPhotoUrl || '',
              heroDriveUrl: db.settings.heroDriveUrl || currentSettings.heroDriveUrl || '',
              heroCropMode: (db.settings.heroCropMode as 'cutout' | 'full') || currentSettings.heroCropMode || 'cutout',
              kepalaSekolahNama: resolvedKepsekNama,
              kepalaSekolahNik: resolvedKepsekNik,
              tanggalPengesahan: resolvedTglPengesahan,
              isCloudSynced: Boolean(db.settings.logoUrl && db.settings.heroPhotoUrl),
              updatedAt: formatDateTimeWib()
            };

            if (needAutoPushHero || needAutoPushLogo || needAutoPushKepsek || needAutoMigrateDriveFolder) {
              await this.saveAppSettings(mergedSettings, gasUrl, { silent: true });
            } else {
              localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(mergedSettings));
              localStorage.setItem('spmb_rapor_kepsek_nama', mergedSettings.kepalaSekolahNama);
              localStorage.setItem('spmb_rapor_kepsek_nik', `NIK. ${mergedSettings.kepalaSekolahNik}`);
              localStorage.setItem('spmb_rapor_tanggal_pengesahan', mergedSettings.tanggalPengesahan);
              if (mergedSettings.heroPhotoUrl) {
                localStorage.setItem(LEGACY_HERO_PHOTO_KEY, mergedSettings.heroPhotoUrl);
              }
              localStorage.setItem(LEGACY_HERO_CROP_KEY, mergedSettings.heroCropMode);
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('spmb_settings_updated'));
              }
            }
          }

          // Simpan daftar user lokal sebelum ditimpa agar akun yang baru saja mendaftar tidak hilang karena race condition sync
          const prevRawUsers = localStorage.getItem(LOCAL_USERS_KEY);
          const prevUsers: UserAccount[] = prevRawUsers ? JSON.parse(prevRawUsers) : [];
          const activeCurrentUser = this.getCurrentUser();

          const normalizedUsers: UserAccount[] = (Array.isArray(db.users) ? db.users : []).map((u: any) => ({
            ...u,
            id: String(u.id || ''),
            kodePendaftaran: String(u.kodePendaftaran || '').trim(),
            namaSiswa: String(u.namaSiswa || '').trim(),
            namaOrangTua: String(u.namaOrangTua || '').trim(),
            sekolahAsal: String(u.sekolahAsal || '').trim(),
            nomorHp: formatPhoneNumberForWa(u.nomorHp) || String(u.nomorHp || '').trim(),
            emailOrangTua: String(u.emailOrangTua || '').trim(),
            createdAt: u.createdAt ? formatDateTimeWib(u.createdAt) : formatDateTimeWib(),
            role: (['admin', 'guru'].includes(String(u.role || '').trim().toLowerCase())
              ? String(u.role).trim().toLowerCase()
              : 'siswa') as 'siswa' | 'guru' | 'admin'
          }));

          // Pertahankan user lokal yang baru mendaftar (dalam 15 menit terakhir atau user yang sedang login) bila belum masuk ke cache Spreadsheet
          prevUsers.forEach(localU => {
            const code = (localU.kodePendaftaran || '').trim().toUpperCase();
            if (!code) return;
            const existsInRemote = normalizedUsers.some(ru => (ru.kodePendaftaran || '').trim().toUpperCase() === code);
            const localCreatedMs = parseAnyDateToMs(localU.createdAt);
            const isRecent = localCreatedMs > 0 && (Date.now() - localCreatedMs < 15 * 60 * 1000);
            const isCurrentActive = activeCurrentUser && (activeCurrentUser.kodePendaftaran || '').trim().toUpperCase() === code;
            if (!existsInRemote && (isRecent || isCurrentActive)) {
              normalizedUsers.push({
                ...localU,
                createdAt: localU.createdAt ? formatDateTimeWib(localU.createdAt) : formatDateTimeWib()
              });
            }
          });
          localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(normalizedUsers));

          const prevRawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
          const prevSiswaList: DataSiswa[] = prevRawSiswa ? JSON.parse(prevRawSiswa) : [];

          const rawSiswaArr: DataSiswa[] = (Array.isArray(db.siswaList) ? db.siswaList : []).map((s: any) => {
            const noPend = String(s.noPendaftaran || '').trim();
            const matchingUser = normalizedUsers.find(
              u => u.role === 'siswa' && (u.kodePendaftaran || '').trim().toUpperCase() === noPend.toUpperCase()
            );
            const rawNama = String(s.namaLengkap || '').trim();
            const validNama = (rawNama && rawNama !== 'Calon Peserta Didik') ? rawNama : (matchingUser?.namaSiswa || '');
            const rawAsal = String(s.asalSekolah || '').trim();
            const validAsal = (rawAsal && rawAsal !== 'SD/MI Asal') ? rawAsal : (matchingUser?.sekolahAsal || '');

            return {
              ...s,
              noPendaftaran: noPend,
              namaLengkap: validNama,
              namaPanggilan: String(s.namaPanggilan || (validNama ? validNama.split(' ')[0] : '')).trim(),
              tanggalLahir: formatDateOnlyWib(s.tanggalLahir) || String(s.tanggalLahir || '').trim(),
              createdAt: s.createdAt ? formatDateTimeWib(s.createdAt) : (matchingUser?.createdAt || formatDateTimeWib()),
              updatedAt: s.updatedAt ? formatDateTimeWib(s.updatedAt) : undefined,
              asalSekolah: validAsal,
              namaAyah: String(s.namaAyah || matchingUser?.namaOrangTua || '').trim(),
              nomorHandphone: formatPhoneNumberForWa(s.nomorHandphone || matchingUser?.nomorHp) || String(s.nomorHandphone || matchingUser?.nomorHp || '').trim(),
              nomorTelepon: formatPhoneNumberForWa(s.nomorTelepon || matchingUser?.nomorHp) || String(s.nomorTelepon || matchingUser?.nomorHp || '').trim(),
              noHpAyah: formatPhoneNumberForWa(s.noHpAyah || matchingUser?.nomorHp) || String(s.noHpAyah || matchingUser?.nomorHp || '').trim(),
              noHpIbu: formatPhoneNumberForWa(s.noHpIbu) || String(s.noHpIbu || '').trim()
            };
          });

          // Murni mengambil dari Sheet Siswa di Database Google Spreadsheet (db.siswaList).
          // Hanya tambahkan dari Sheet Users jika belum ada di Sheet Siswa DAN namanya belum terdaftar (misal baru saja registrasi detik ini).
          const normalizeName = (n: unknown) => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
          normalizedUsers.filter(u => u.role === 'siswa' && u.kodePendaftaran).forEach(u => {
            const code = u.kodePendaftaran.trim().toUpperCase();
            const uName = normalizeName(u.namaSiswa);
            const existsByCode = rawSiswaArr.some(s => (s.noPendaftaran || '').trim().toUpperCase() === code);
            const existsByName = uName.length >= 3 && rawSiswaArr.some(s => normalizeName(s.namaLengkap) === uName);

            // Jika db.siswaList dari Spreadsheet sudah terisi, jangan pernah membuat duplikat nama dengan nomor berbeda
            if (!existsByCode && !existsByName) {
              const uCreatedMs = parseAnyDateToMs(u.createdAt);
              const isVeryRecent = uCreatedMs > 0 && (Date.now() - uCreatedMs < 5 * 60 * 1000);
              if (rawSiswaArr.length === 0 || isVeryRecent) {
                rawSiswaArr.push({
                  id: `SISWA-${u.kodePendaftaran}`,
                  noPendaftaran: u.kodePendaftaran,
                  createdAt: u.createdAt ? formatDateTimeWib(u.createdAt) : formatDateTimeWib(),
                  namaLengkap: u.namaSiswa,
                  namaPanggilan: u.namaSiswa ? u.namaSiswa.split(' ')[0] : '',
                  nisn: '',
                  jenisKelamin: 'Laki-laki',
                  tempatLahir: '',
                  tanggalLahir: '',
                  agama: 'Islam',
                  kewarganegaraan: 'Indonesia',
                  anakNomorKe: 1,
                  jumlahSaudaraKandung: 0,
                  jumlahSaudaraTiri: 0,
                  jumlahSaudaraAngkat: 0,
                  bahasaSehariHari: 'Bahasa Indonesia',
                  alamat: '',
                  kelurahan: '',
                  kecamatan: '',
                  kotaKabupaten: '',
                  nomorTelepon: u.nomorHp,
                  nomorHandphone: u.nomorHp,
                  bertempatTinggalPada: 'Orang Tua',
                  jarakKeSekolahKm: '',
                  saranaBerangkatSekolah: 'Motor',
                  beratBadanKg: 0,
                  tinggiBadanCm: 0,
                  golonganDarah: 'O',
                  penyakitBerat: '-',
                  kelainanJasmani: '-',
                  masukSebagai: 'Siswa Baru',
                  asalSekolah: u.sekolahAsal,
                  nomorIjazah: '-',
                  kegemaranKesenian: '-',
                  kegemaranOlahraga: '-',
                  kegemaranOrganisasi: '-',
                  menerimaBeasiswa: '-',
                  memenangkanKejuaraan: '-',
                  namaAyah: u.namaOrangTua,
                  tempatTanggalLahirAyah: '',
                  agamaAyah: 'Islam',
                  kewarganegaraanAyah: 'Indonesia',
                  pendidikanAyah: 'S1',
                  pekerjaanAyah: '',
                  penghasilanAyah: 'Rp. 5jt - Rp. 10jt',
                  alamatAyah: '',
                  noHpAyah: u.nomorHp,
                  emailAyah: u.emailOrangTua,
                  statusPerkawinanAyah: 'Suami',
                  namaIbu: u.namaOrangTua,
                  tempatTanggalLahirIbu: '',
                  agamaIbu: 'Islam',
                  kewarganegaraanIbu: 'Indonesia',
                  pendidikanIbu: 'S1',
                  pekerjaanIbu: '',
                  penghasilanIbu: 'dibawah Rp. 5jt',
                  alamatIbu: '',
                  noHpIbu: u.nomorHp,
                  emailIbu: u.emailOrangTua,
                  statusPerkawinanIbu: 'Istri'
                } as DataSiswa);
              }
            }
          });

          const cleanSiswaList = deduplicateSiswaByNo(rawSiswaArr);
          localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify(cleanSiswaList));
          if (Array.isArray(db.dataIndukList)) {
            const cleanIndukList = deduplicateDataIndukByNo(db.dataIndukList).map((d: DataIndukSiswa) => ({
              ...d,
              tanggalLahir: formatDateOnlyWib(d.tanggalLahir) || d.tanggalLahir || '',
              tanggalDiterima: formatDateOnlyWib(d.tanggalDiterima) || d.tanggalDiterima || '',
              updatedAt: d.updatedAt ? formatDateTimeWib(d.updatedAt) : formatDateTimeWib()
            }));
            localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(cleanIndukList));
          }
          localStorage.setItem(LOCAL_OTM_RAW_KEY, JSON.stringify(db.otmMap && typeof db.otmMap === 'object' ? db.otmMap : {}));

          // Normalisasi & gabungkan hasilOrtuMap (termasuk memulihkan baris yang terbungkus data/record atau memiliki kolom B kosong di Sheet Hasil_Wawancara)
          const prevRawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
          const prevHasilMap: Record<string, HasilObservasiOrtuData> = prevRawHasil ? JSON.parse(prevRawHasil) : {};
          const mergedHasilOrtuMap: Record<string, HasilObservasiOrtuData> = {};

          // 1. Masukkan data lokal yang sudah ada terlebih dahulu (dinormalisasi)
          Object.keys(prevHasilMap).forEach((k) => {
            const unwrapped = unwrapHasilOrtuRecord(prevHasilMap[k], k);
            if (unwrapped && unwrapped.noPendaftaran) {
              mergedHasilOrtuMap[unwrapped.noPendaftaran] = unwrapped;
            }
          });

          // 2. Gabungkan dari db.hasilOrtuMap (GAS getAllData)
          if (db.hasilOrtuMap && typeof db.hasilOrtuMap === 'object') {
            Object.keys(db.hasilOrtuMap).forEach((k) => {
              const unwrapped = unwrapHasilOrtuRecord(db.hasilOrtuMap[k], k);
              if (unwrapped && unwrapped.noPendaftaran) {
                const existingKey = Object.keys(mergedHasilOrtuMap).find(
                  ek => ek.trim().toUpperCase() === unwrapped.noPendaftaran.trim().toUpperCase()
                ) || unwrapped.noPendaftaran;
                const localItem = mergedHasilOrtuMap[existingKey];
                if (localItem) {
                  // Hanya pertahankan TTD lokal jika tanda tangan lokal di HP dibuat LEBIH BARU dari waktu update draft remote
                  const localSignTime = parseAnyDateToMs(localItem.signedFromHpAt);
                  const remoteUpdateTime = parseAnyDateToMs(unwrapped.updatedAt);
                  const keepLocalSignature = Boolean(
                    localItem.isTtdOrtuSigned &&
                    localItem.ttdOrtuBase64 &&
                    localSignTime > 0 &&
                    (remoteUpdateTime === 0 || localSignTime > remoteUpdateTime)
                  );
                  const finalTtdOrtu = unwrapped.ttdOrtuBase64 || (keepLocalSignature ? localItem.ttdOrtuBase64 : '') || '';
                  const finalSigned = Boolean(unwrapped.isTtdOrtuSigned || (keepLocalSignature && finalTtdOrtu));
                  const preservedPewawancara =
                    (localItem.namaPewawancara && localItem.namaPewawancara.trim() !== '-')
                      ? localItem.namaPewawancara.trim()
                      : (unwrapped.namaPewawancara || '-');
                  const preservedStatus =
                    (localItem.status === 'selesai' || unwrapped.status === 'selesai')
                      ? 'selesai'
                      : unwrapped.status;
                  mergedHasilOrtuMap[existingKey] = {
                    ...localItem,
                    ...unwrapped,
                    noPendaftaran: existingKey,
                    idSiswa: existingKey,
                    namaPewawancara: preservedPewawancara,
                    status: preservedStatus,
                    ttdOrtuBase64: finalTtdOrtu,
                    isTtdOrtuSigned: finalSigned,
                    signedFromHpAt: finalSigned ? (unwrapped.signedFromHpAt || localItem.signedFromHpAt) : undefined
                  };
                } else {
                  mergedHasilOrtuMap[existingKey] = unwrapped;
                }
              }
            });
          }

          // 3. Fallback tambahan via GVIZ langsung ke Sheet Hasil_Wawancara untuk menangkap baris draft terbaru
          try {
            const gvizHasilMap = await fetchHasilWawancaraDirectGviz(this.getSpreadsheetId());
            Object.keys(gvizHasilMap).forEach((k) => {
              const item = gvizHasilMap[k];
              const existingKey = Object.keys(mergedHasilOrtuMap).find(
                ek => ek.trim().toUpperCase() === k.trim().toUpperCase()
              ) || k;
              const prevItem = mergedHasilOrtuMap[existingKey];
              if (!prevItem) {
                mergedHasilOrtuMap[existingKey] = item;
              } else {
                const localSignTime = parseAnyDateToMs(prevItem.signedFromHpAt);
                const gvizUpdateTime = parseAnyDateToMs(item.updatedAt);
                const keepLocalSignature = Boolean(
                  prevItem.isTtdOrtuSigned &&
                  prevItem.ttdOrtuBase64 &&
                  localSignTime > 0 &&
                  (gvizUpdateTime === 0 || localSignTime > gvizUpdateTime)
                );
                const finalTtdOrtu = item.ttdOrtuBase64 || (keepLocalSignature ? prevItem.ttdOrtuBase64 : '') || '';
                const finalSigned = Boolean(item.isTtdOrtuSigned || (keepLocalSignature && finalTtdOrtu));
                const preservedPewawancara =
                  (prevItem.namaPewawancara && prevItem.namaPewawancara.trim() !== '-')
                    ? prevItem.namaPewawancara.trim()
                    : (item.namaPewawancara || '-');
                const preservedStatus =
                  (prevItem.status === 'selesai' || item.status === 'selesai')
                    ? 'selesai'
                    : item.status;
                mergedHasilOrtuMap[existingKey] = {
                  ...prevItem,
                  ...item,
                  noPendaftaran: existingKey,
                  idSiswa: existingKey,
                  namaPewawancara: preservedPewawancara,
                  status: preservedStatus,
                  ttdOrtuBase64: finalTtdOrtu,
                  isTtdOrtuSigned: finalSigned,
                  signedFromHpAt: finalSigned ? (item.signedFromHpAt || prevItem.signedFromHpAt) : undefined
                };
              }
            });
          } catch {}

          localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify(mergedHasilOrtuMap));
          const normalizedObsList = (Array.isArray(db.observasiList) ? db.observasiList : []).map((o: any) => ({
            ...o,
            createdAt: o.createdAt ? formatDateTimeWib(o.createdAt) : formatDateTimeWib()
          }));
          localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify(normalizedObsList));
          if (Array.isArray(db.wawancaraSiswaList)) {
            const filteredWs = db.wawancaraSiswaList
              .filter((w: any) => String(w?.noPendaftaran || '').trim() !== '__TRACKING_PENGUMUMAN__')
              .map((w: any) => ({
                ...w,
                updatedAt: w.updatedAt ? formatDateTimeWib(w.updatedAt) : formatDateTimeWib()
              }));
            localStorage.setItem(LOCAL_WS_KEY, JSON.stringify(filteredWs));
          }

          // Auto-heal kelulusanList & sinkronkan 3 kolom status pengumuman per baris dari Sheet Kelulusan
          const rawKelulusan: any[] = Array.isArray(db.kelulusanList) ? db.kelulusanList : [];
          const healedKelulusan: StatusKelulusanInfo[] = [];
          const syncedWaLogs = this.getWaLogs();

          rawKelulusan.forEach(kl => {
            const noPendKey = String(kl.noPendaftaran || '').trim().toUpperCase();
            if (!noPendKey) return;

            const ownerUser = normalizedUsers.find(u => u.role === 'siswa' && (u.kodePendaftaran || '').trim().toUpperCase() === noPendKey);
            const ownerSiswa = cleanSiswaList.find(s => (s.noPendaftaran || '').trim().toUpperCase() === noPendKey);
            const ownerObs = (db.observasiList || []).find((o: any) => (o.noPendaftaran || '').trim().toUpperCase() === noPendKey);

            // Jika ada akun resmi di Users/Siswa dan nama di Kelulusan berbeda jauh (misal akibat bug scan lama), koreksi atau abaikan jika belum diobservasi
            const realOwnerName = ownerSiswa?.namaLengkap || ownerUser?.namaSiswa || '';
            const klName = String(kl.namaLengkap || '').trim();
            if (realOwnerName && klName && realOwnerName.toLowerCase() !== klName.toLowerCase()) {
              if (!ownerObs) {
                // Pendaftar baru yang belum pernah diobservasi tetapi tercemar data siswa lain -> jangan masukkan ke daftar kelulusan!
                return;
              }
            }

            let nisn = (kl.nisn || '').trim();
            let asalSekolah = (ownerSiswa?.asalSekolah || ownerUser?.sekolahAsal || kl.asalSekolah || '').trim();
            let jadwal = (kl.jadwalDaftarUlang || '').trim();

            if (!nisn || nisn === '-') {
              if (ownerSiswa?.nisn && ownerSiswa.nisn !== '-') {
                nisn = ownerSiswa.nisn.trim();
              } else {
                const di = (db.dataIndukList || []).find((i: any) => 
                  (i.noPendaftaran || '').toLowerCase() === noPendKey.toLowerCase()
                );
                if (di?.nisn && di.nisn !== '-') {
                  nisn = di.nisn.trim();
                }
              }
            }

            if (kl.status === 'LULUS' && (!jadwal || jadwal === '-')) {
              if (ownerObs?.tanggalMaksimalDaftarUlang && ownerObs.tanggalMaksimalDaftarUlang !== '-' && ownerObs.tanggalMaksimalDaftarUlang.trim()) {
                jadwal = ownerObs.tanggalMaksimalDaftarUlang.trim();
              } else {
                jadwal = '20 - 25 Januari 2027';
              }
            }

            // Baca 3 kolom status dari baris siswa di Sheet Kelulusan
            // Sheet Kelulusan adalah SUMBER KEBENARAN UTAMA (Single Source of Truth).
            // Jika di Google Sheets tertulis "BELUM" (atau sheetKirim.isDone === false), status WAJIB menjadi BELUM (false)!
            const localLog: any = syncedWaLogs[noPendKey] || {};
            // Sheet Kelulusan adalah SUMBER KEBENARAN TUNGGAL (Master Database)
            const sheetKirim = parseStatusPengumumanFromSheet(kl.statusKirimPesan);
            const sheetCek = parseStatusPengumumanFromSheet(kl.statusCekSeleksi);
            const sheetUnduh = parseStatusPengumumanFromSheet(kl.statusUnduhSkhs);

            const finalKirimCell = sheetKirim.isDone ? String(kl.statusKirimPesan || 'SUDAH') : 'BELUM';
            const finalCekCell = sheetCek.isDone ? String(kl.statusCekSeleksi || 'SUDAH') : 'BELUM';
            const finalUnduhCell = sheetUnduh.isDone ? String(kl.statusUnduhSkhs || 'SUDAH') : 'BELUM';

            // Sinkronkan kembali log lokal agar konsisten dengan isi Sheet Kelulusan
            syncedWaLogs[noPendKey] = {
              ...localLog,
              sentAt: sheetKirim.isDone ? (sheetKirim.detailText || finalKirimCell) : undefined,
              cekSeleksiAt: sheetCek.isDone ? (sheetCek.detailText || finalCekCell) : undefined,
              unduhSkhsAt: sheetUnduh.isDone ? (sheetUnduh.detailText || finalUnduhCell) : undefined
            };

            let batasUndurDiri = kl.tanggalBatasPengunduranDiri;
            if (kl.status === 'LULUS' && (!batasUndurDiri || batasUndurDiri === '-')) {
              if (ownerObs?.tanggalBatasPengunduranDiri && ownerObs.tanggalBatasPengunduranDiri !== '-' && ownerObs.tanggalBatasPengunduranDiri.trim()) {
                batasUndurDiri = ownerObs.tanggalBatasPengunduranDiri.trim();
              } else {
                batasUndurDiri = this.getDefaultBatasPengunduranDiri();
              }
            }

            healedKelulusan.push({
              ...kl,
              noPendaftaran: String(kl.noPendaftaran || '').trim(),
              namaLengkap: realOwnerName || klName,
              nisn: nisn || '-',
              asalSekolah: asalSekolah || 'SD/MI Pendaftar',
              jadwalDaftarUlang: kl.status === 'LULUS' ? (jadwal || '20 - 25 Januari 2027') : '-',
              tanggalBatasPengunduranDiri: kl.status === 'LULUS' ? (batasUndurDiri || this.getDefaultBatasPengunduranDiri()) : '-',
              updatedAt: kl.updatedAt ? formatDateTimeWib(kl.updatedAt) : formatDateTimeWib(),
              statusKirimPesan: finalKirimCell,
              statusCekSeleksi: finalCekCell,
              statusUnduhSkhs: finalUnduhCell
            });
          });

          localStorage.setItem(LOCAL_WA_LOGS_KEY, JSON.stringify(syncedWaLogs));

          if (db.pembiayaanList && Array.isArray(db.pembiayaanList) && db.pembiayaanList.length > 0) {
            localStorage.setItem(LOCAL_PEMBIAYAAN_KEY, JSON.stringify(db.pembiayaanList));
          }

          localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(healedKelulusan));

          this.setLastSyncTime();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('spmb_db_updated'));
          }
          return {
            success: true,
            message: `Sinkronisasi berhasil dari Spreadsheet "${db.spreadsheetName || this.getSpreadsheetId()}"! (${db.siswaList?.length || 0} Data Siswa, ${db.dataIndukList?.length || 0} Data Induk, ${db.pembiayaanList?.length || 0} Kategori Biaya & ${db.users?.length || 0} Akun dimuat dari Database).`
          };
        }

        return {
          success: false,
          message: json?.message || json?.error || 'Gagal membaca data dari Spreadsheet.'
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          success: false,
          message: `Gagal menarik data dari GAS (${msg}).`
        };
      } finally {
        _ongoingSyncPromise = null;
      }
    })();

    return _ongoingSyncPromise;
  },

  // Mendapatkan daftar siswa yang ditarik langsung dari Database Google Spreadsheet (High-Performance Engine)
  // Menerapkan pola Instant Cache-First + Stale-While-Revalidate agar halaman terbuka dalam 0 milidetik
  async getStudentList(forceRefresh: boolean = false) {
    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];

    const gasUrl = this.getGasUrl();
    const isOnline = typeof navigator !== 'undefined' && navigator.onLine;

    // Jika data lokal masih kosong sama sekali, tunggu sinkronisasi pertama
    if (siswaList.length === 0 && gasUrl && isOnline) {
      try {
        await this.syncFromSpreadsheet(gasUrl, true);
      } catch (e) {
        console.warn('Initial sync failed for getStudentList:', e);
      }
    } else if (gasUrl && isOnline) {
      // Jika data lokal sudah ada, jalankan sinkronisasi di latar belakang (background sync)
      // tanpa menahan/memblokir render halaman, sehingga UI langsung tampil seketika (0 ms!)
      const now = Date.now();
      if (forceRefresh || (now - _lastSyncTimeMs > 20000)) {
        this.syncFromSpreadsheet(gasUrl, forceRefresh).catch((e) => {
          console.warn('Background sync failed for getStudentList:', e);
        });
      }
    }

    const currentRawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const parsedList: DataSiswa[] = currentRawSiswa ? JSON.parse(currentRawSiswa) : siswaList;
    const currentList: DataSiswa[] = deduplicateSiswaByNo(parsedList);

    const rawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    const hasilMap: { [noPend: string]: any } = rawHasil ? JSON.parse(rawHasil) : {};

    // Indeks satu kali dalam O(M) agar tidak melakukan JSON.parse ulang untuk setiap siswa di dalam loop
    const hasilLookup = new Map<string, HasilObservasiOrtuData>();
    for (const k of Object.keys(hasilMap)) {
      const unwrapped = unwrapHasilOrtuRecord(hasilMap[k], k);
      if (!unwrapped) continue;
      const keyUpper = k.trim().toUpperCase();
      if (keyUpper && !hasilLookup.has(keyUpper)) hasilLookup.set(keyUpper, unwrapped);
      const noPendUpper = (unwrapped.noPendaftaran || '').trim().toUpperCase();
      if (noPendUpper && !hasilLookup.has(noPendUpper)) hasilLookup.set(noPendUpper, unwrapped);
      const idSiswaUpper = (unwrapped.idSiswa || '').trim().toUpperCase();
      if (idSiswaUpper && !hasilLookup.has(idSiswaUpper)) hasilLookup.set(idSiswaUpper, unwrapped);
    }

    const rawOtm = localStorage.getItem(LOCAL_OTM_RAW_KEY);
    const otmMap = rawOtm ? JSON.parse(rawOtm) : {};

    return currentList.map((s, idx) => {
      const noKey = (s.noPendaftaran || '').trim().toUpperCase();
      const hasil = hasilLookup.get(noKey) || null;
      const hasSignature = Boolean(hasil?.isTtdOrtuSigned || hasil?.ttdOrtuBase64);
      return {
        rowIndex: idx + 2,
        id: s.noPendaftaran,
        nisn: s.nisn || '',
        nama: s.namaLengkap,
        panggilan: s.namaPanggilan || (s.namaLengkap ? s.namaLengkap.split(' ')[0] : ''),
        sekolah: s.asalSekolah,
        ayah: s.namaAyah,
        ibu: s.namaIbu,
        rawData: otmMap[s.noPendaftaran] || {},
        existingPdf: hasil?.status === 'selesai' ? hasil.pdfUrl : (hasil?.pdfUrl || null),
        hasDraft: Boolean(hasil),
        isTtdOrtuSigned: hasSignature,
        draftStatus: hasil?.status || (hasil ? 'selesai' : 'belum_wawancara')
      };
    });
  },

  // Mengambil Raw Data OTM (jawaban 34 butir) untuk sebuah nomor pendaftaran langsung dari hasil sinkronisasi Database
  getOtmRawData(noPendaftaran: string): { [refId: number]: string } {
    if (!noPendaftaran) return {};
    const raw = localStorage.getItem(LOCAL_OTM_RAW_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (map[noPendaftaran]) return map[noPendaftaran];
    const targetUpper = noPendaftaran.trim().toUpperCase();
    const matchKey = Object.keys(map).find(k => k.trim().toUpperCase() === targetUpper);
    return matchKey ? map[matchKey] : {};
  },

  // Mengambil hasil observasi ortu jika sudah pernah diwawancara / draft (case-insensitive & otomatis mengurai wrapper data/record)
  getHasilWawancaraOrtu(noPendaftaran: string, namaSiswaFallback?: string): HasilObservasiOrtuData | null {
    if (!noPendaftaran && !namaSiswaFallback) return null;
    const raw = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    if (!raw) return null;
    try {
      const map: { [noPend: string]: any } = JSON.parse(raw);
      const cleanTarget = (noPendaftaran || '').trim().toUpperCase();

      if (noPendaftaran && map[noPendaftaran]) {
        return unwrapHasilOrtuRecord(map[noPendaftaran], noPendaftaran);
      }

      if (cleanTarget) {
        const matchingKey = Object.keys(map).find(k => k.trim().toUpperCase() === cleanTarget);
        if (matchingKey) {
          return unwrapHasilOrtuRecord(map[matchingKey], matchingKey);
        }

        // Fallback: cari di dalam objek jika tersimpan dengan key lain
        for (const k of Object.keys(map)) {
          const unwrapped = unwrapHasilOrtuRecord(map[k], k);
          if (
            unwrapped &&
            (unwrapped.noPendaftaran.trim().toUpperCase() === cleanTarget ||
              unwrapped.idSiswa.trim().toUpperCase() === cleanTarget)
          ) {
            return unwrapped;
          }
        }
      }

      if (namaSiswaFallback && namaSiswaFallback.trim()) {
        const cleanName = namaSiswaFallback.trim().toLowerCase();
        for (const k of Object.keys(map)) {
          const unwrapped = unwrapHasilOrtuRecord(map[k], k);
          if (unwrapped && (unwrapped.namaSiswa || '').trim().toLowerCase() === cleanName) {
            return unwrapped;
          }
        }
      }
    } catch {}
    return null;
  },

  // Simpan Draft Hasil Wawancara OTM (Bisa diakses dan ditandatangani ortu langsung di HP mereka)
  async saveDraftWawancaraOrtu(formObject: {
    idSiswa: string;
    namaSiswa: string;
    sekolahAsal: string;
    namaPanggilan: string;
    namaAyah: string;
    namaIbu: string;
    namaPewawancara: string;
    jsonAnswers: any[];
    catatanKhusus?: string;
    ttdOrtuBase64?: string;
    ttdPewawancaraBase64?: string;
  }): Promise<{ success: boolean; data: HasilObservasiOrtuData; message: string }> {
    const rawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    const map: { [noPend: string]: HasilObservasiOrtuData } = rawHasil ? JSON.parse(rawHasil) : {};

    const cleanId = String(formObject.idSiswa || '').trim();
    const existing = this.getHasilWawancaraOrtu(cleanId);
    const dateStr = formatDateOnlyWib(new Date()).replace(/\//g, '-');
    const nowWib = formatDateTimeWib();

    // ATURAN 1: Jika draft/wawancara sudah pernah disimpan, nama pewawancara awal melekat selamanya
    // dan seluruh isi wawancara dikunci kecuali bagian Catatan Khusus!
    const existingPewawancara = (existing?.namaPewawancara && existing.namaPewawancara.trim() !== '-')
      ? existing.namaPewawancara.trim()
      : '';
    const lockedPewawancara = existingPewawancara || String(formObject.namaPewawancara || '').trim() || '-';

    const latestCatatan = formObject.catatanKhusus !== undefined
      ? formObject.catatanKhusus
      : (formObject.jsonAnswers?.find((it: any) => it.question && String(it.question).toUpperCase().includes('CATATAN KHUSUS'))?.newAnswer || existing?.catatanKhusus || '-');

    const lockedAnswers = (existing && Array.isArray(existing.jsonAnswers) && existing.jsonAnswers.length > 0)
      ? existing.jsonAnswers.map((item: any) => {
          if (item.question && String(item.question).toUpperCase().includes('CATATAN KHUSUS')) {
            return {
              ...item,
              newAnswer: latestCatatan && latestCatatan !== '-' ? latestCatatan : (item.newAnswer || '')
            };
          }
          return item;
        })
      : formObject.jsonAnswers;

    // Jika orang tua sudah tanda tangan asli dari HP sebelumnya, pertahankan tanda tangan tersebut saat pewawancara mengupdate Catatan
    const existingGenuineTtd = Boolean(
      existing?.ttdOrtuBase64 &&
      existing.ttdOrtuBase64.startsWith('data:image/') &&
      existing.ttdOrtuBase64.length >= 300 &&
      existing.isTtdOrtuSigned !== false
    );
    const explicitTtd = String(formObject.ttdOrtuBase64 || '').trim() || (existingGenuineTtd ? (existing?.ttdOrtuBase64 || '') : '');
    const hasTtdOrtu = Boolean(explicitTtd);
    const resolvedStatus: 'draft' | 'ttd_ortu_tersimpan' | 'selesai' =
      existing?.status === 'selesai'
        ? 'selesai'
        : (hasTtdOrtu ? 'ttd_ortu_tersimpan' : 'draft');

    const draftData: HasilObservasiOrtuData = {
      id: existing?.id || ('HO-DRAFT-' + Date.now()),
      idSiswa: cleanId,
      noPendaftaran: cleanId,
      namaSiswa: formObject.namaSiswa || existing?.namaSiswa || '',
      namaPanggilan: formObject.namaPanggilan || existing?.namaPanggilan || '',
      sekolahAsal: formObject.sekolahAsal || existing?.sekolahAsal || '',
      namaAyah: formObject.namaAyah || existing?.namaAyah || '',
      namaIbu: formObject.namaIbu || existing?.namaIbu || '',
      namaPewawancara: lockedPewawancara,
      tanggalWawancara: existing?.tanggalWawancara || dateStr,
      jsonAnswers: lockedAnswers,
      catatanKhusus: latestCatatan || '-',
      ttdOrtuBase64: explicitTtd,
      ttdPewawancaraBase64: formObject.ttdPewawancaraBase64 || existing?.ttdPewawancaraBase64 || '',
      pdfUrl: existing?.pdfUrl,
      status: resolvedStatus,
      isTtdOrtuSigned: hasTtdOrtu,
      signedFromHpAt: hasTtdOrtu ? (existing?.signedFromHpAt ? formatDateTimeWib(existing.signedFromHpAt) : nowWib) : undefined,
      createdAt: existing?.createdAt ? formatDateTimeWib(existing.createdAt) : nowWib,
      updatedAt: nowWib
    };

    map[cleanId] = draftData;
    localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify(map));

    const gasUrl = this.getGasUrl();
    if (gasUrl && typeof navigator !== 'undefined' && navigator.onLine) {
      // Kirim baik di dalam properti `record` (yang dibaca oleh saveDraftOrTtdOrtu di Code.gs),
      // `data`, maupun atribut level atas agar Kolom B (ID Siswa) s/d Kolom J di Sheet Hasil_Wawancara terisi lengkap!
      await postToGas(gasUrl, {
        action: 'saveDraftWawancaraOrtu',
        ...draftData,
        record: draftData,
        data: draftData
      });
      _lastSyncTimeMs = Date.now();
      this.setLastSyncTime();
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      data: draftData,
      message: existing
        ? 'Catatan Khusus pewawancara berhasil diperbarui. Isi wawancara awal dan nama pewawancara pertama tetap terkunci permanen.'
        : 'Draft wawancara berhasil disimpan dan dikirim ke Cloud. Orang tua kini dapat mereview dan menandatangani langsung di HP mereka melalui menu Observasi Ortu.'
    };
  },

  // Simpan Tanda Tangan Orang Tua dari HP (Portal Calon Siswa / Ortu)
  async saveTtdOrtuFromHp(noPendaftaran: string, ttdOrtuBase64: string): Promise<{ success: boolean; data?: HasilObservasiOrtuData; message: string }> {
    const cleanNo = String(noPendaftaran || '').trim();
    const rawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    const map: { [noPend: string]: HasilObservasiOrtuData } = rawHasil ? JSON.parse(rawHasil) : {};

    const existing = this.getHasilWawancaraOrtu(cleanNo);
    if (existing?.status === 'selesai') {
      return {
        success: false,
        data: existing,
        message: 'Hasil wawancara orang tua telah disahkan oleh pewawancara dan dikunci permanen, sehingga tidak dapat diubah lagi.'
      };
    }

    const nowWib = formatDateTimeWib();
    let updatedRecord: HasilObservasiOrtuData;

    if (!existing) {
      const st = this.getSiswaByNo(cleanNo);
      if (!st) {
        return { success: false, message: 'Data siswa tidak ditemukan di database.' };
      }
      const defaultPewawancara = this.getPewawancaraAccounts()[0]?.namaSiswa || '-';
      updatedRecord = {
        id: 'HO-HP-' + Date.now(),
        idSiswa: cleanNo,
        noPendaftaran: cleanNo,
        namaSiswa: st.namaLengkap,
        namaPanggilan: st.namaPanggilan || (st.namaLengkap ? st.namaLengkap.split(' ')[0] : ''),
        sekolahAsal: st.asalSekolah,
        namaAyah: st.namaAyah,
        namaIbu: st.namaIbu,
        namaPewawancara: defaultPewawancara,
        tanggalWawancara: formatDateOnlyWib(new Date()).replace(/\//g, '-'),
        jsonAnswers: [],
        catatanKhusus: '-',
        ttdOrtuBase64: ttdOrtuBase64,
        status: 'ttd_ortu_tersimpan',
        isTtdOrtuSigned: true,
        signedFromHpAt: nowWib,
        createdAt: nowWib,
        updatedAt: nowWib
      };
    } else {
      updatedRecord = {
        ...existing,
        idSiswa: cleanNo,
        noPendaftaran: cleanNo,
        ttdOrtuBase64: ttdOrtuBase64,
        isTtdOrtuSigned: true,
        signedFromHpAt: nowWib,
        status: 'ttd_ortu_tersimpan',
        createdAt: existing.createdAt ? formatDateTimeWib(existing.createdAt) : nowWib,
        updatedAt: nowWib
      };
    }

    map[cleanNo] = updatedRecord;
    localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify(map));

    const gasUrl = this.getGasUrl();
    if (gasUrl && typeof navigator !== 'undefined' && navigator.onLine) {
      await postToGas(gasUrl, {
        action: 'saveTtdOrtuFromHp',
        ...updatedRecord,
        record: updatedRecord,
        data: updatedRecord
      });
      _lastSyncTimeMs = Date.now();
      this.setLastSyncTime();
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      data: updatedRecord,
      message: 'Tanda tangan elektronik Ayah/Bunda berhasil disimpan! Lembar wawancara di akun pewawancara telah diperbarui dengan tanda tangan ini.'
    };
  },

  // Tim 1: Simpan Lembar Observasi Wawancara Ortu ke Spreadsheet (Tanpa auto-PDF Drive untuk hemat ruang; unduh PDF tetap tersedia manual)
  async processWawancaraOrtu(formObject: {
    idSiswa: string;
    namaSiswa: string;
    sekolahAsal: string;
    namaPanggilan: string;
    namaAyah: string;
    namaIbu: string;
    namaPewawancara: string;
    jsonAnswers: any[];
    catatanKhusus?: string;
    ttdOrtuBase64?: string;
    ttdPewawancaraBase64?: string;
  }): Promise<{ success: boolean; pdfUrl: string; fromClientPdf?: boolean; message: string; data: HasilObservasiOrtuData }> {
    const cleanId = String(formObject.idSiswa || '').trim();
    const existing = this.getHasilWawancaraOrtu(cleanId);
    const dateStr = existing?.tanggalWawancara || formatDateOnlyWib(new Date()).replace(/\//g, '-');

    const pdfUrl = '';
    const fromClientPdf = false;

    // ATURAN 1: Pertahankan nama pewawancara awal secara permanen dan kunci jawaban wawancara selain Catatan Khusus
    const existingPewawancara = (existing?.namaPewawancara && existing.namaPewawancara.trim() !== '-')
      ? existing.namaPewawancara.trim()
      : '';
    const lockedPewawancara = existingPewawancara || String(formObject.namaPewawancara || '').trim() || '-';

    const rawAnswers = formObject.jsonAnswers || [];
    const rawCatatanItem = rawAnswers.find(item => item.question && String(item.question).toUpperCase().includes('CATATAN KHUSUS'));
    const catatanKhususText = formObject.catatanKhusus !== undefined && formObject.catatanKhusus.trim() !== ''
      ? formObject.catatanKhusus
      : (rawCatatanItem ? (rawCatatanItem.newAnswer || existing?.catatanKhusus || '-') : (existing?.catatanKhusus || '-'));

    const lockedAnswers = (existing && Array.isArray(existing.jsonAnswers) && existing.jsonAnswers.length > 0)
      ? existing.jsonAnswers.map((item: any) => {
          if (item.question && String(item.question).toUpperCase().includes('CATATAN KHUSUS')) {
            return {
              ...item,
              newAnswer: catatanKhususText && catatanKhususText !== '-' ? catatanKhususText : (item.newAnswer || '')
            };
          }
          return item;
        })
      : rawAnswers;

    const nowWib = formatDateTimeWib();
    const finalTtdOrtu = formObject.ttdOrtuBase64 || existing?.ttdOrtuBase64 || '';
    const finalTtdPewawancara = formObject.ttdPewawancaraBase64 || existing?.ttdPewawancaraBase64 || '';

    const savedData: HasilObservasiOrtuData = {
      id: existing?.id && !existing.id.startsWith('HO-DRAFT-') ? existing.id : ('HO-' + Date.now()),
      idSiswa: cleanId,
      noPendaftaran: cleanId,
      namaSiswa: formObject.namaSiswa || existing?.namaSiswa || '',
      namaPanggilan: formObject.namaPanggilan || existing?.namaPanggilan || '',
      sekolahAsal: formObject.sekolahAsal || existing?.sekolahAsal || '',
      namaAyah: formObject.namaAyah || existing?.namaAyah || '',
      namaIbu: formObject.namaIbu || existing?.namaIbu || '',
      namaPewawancara: lockedPewawancara,
      tanggalWawancara: dateStr,
      jsonAnswers: lockedAnswers,
      catatanKhusus: catatanKhususText,
      ttdOrtuBase64: finalTtdOrtu,
      ttdPewawancaraBase64: finalTtdPewawancara,
      pdfUrl: pdfUrl,
      status: 'selesai',
      isTtdOrtuSigned: Boolean(finalTtdOrtu),
      signedFromHpAt: finalTtdOrtu ? (existing?.signedFromHpAt ? formatDateTimeWib(existing.signedFromHpAt) : nowWib) : undefined,
      createdAt: existing?.createdAt ? formatDateTimeWib(existing.createdAt) : nowWib,
      updatedAt: nowWib
    };

    // Kirim data wawancara ke GAS Spreadsheet dan kunci status = 'selesai' tanpa membuat file PDF di Google Drive
    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      await withGlobalLoading('Mengesahkan & Menyimpan Hasil Wawancara ke Database...', async () => {
        await postToGas(gasUrl, {
          action: 'processForm',
          idSiswa: cleanId,
          noPendaftaran: cleanId,
          namaSiswa: savedData.namaSiswa,
          namaPanggilan: savedData.namaPanggilan,
          sekolahAsal: savedData.sekolahAsal,
          namaAyah: savedData.namaAyah,
          namaIbu: savedData.namaIbu,
          namaPewawancara: lockedPewawancara,
          catatanKhusus: catatanKhususText,
          ttdOrtuBase64: finalTtdOrtu,
          ttdPewawancaraBase64: finalTtdPewawancara,
          status: 'selesai',
          createdAt: savedData.createdAt,
          updatedAt: savedData.updatedAt,
          jsonAnswers: JSON.stringify(lockedAnswers),
          pdfUrl: ''
        });

        // Sinkronkan baris di Sheet Hasil_Wawancara via syncAllToSheet
        await postToGas(gasUrl, {
          action: 'syncAllToSheet',
          hasilOrtuMap: {
            [cleanId]: savedData
          }
        });
      });
      _lastSyncTimeMs = Date.now();
      this.setLastSyncTime();
    }

    const rawHasil = localStorage.getItem(LOCAL_HASIL_ORTU_KEY);
    const map: { [noPend: string]: HasilObservasiOrtuData } = rawHasil ? JSON.parse(rawHasil) : {};
    map[cleanId] = savedData;
    localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify(map));

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      pdfUrl: pdfUrl,
      fromClientPdf,
      message: 'Sukses! Data observasi orang tua telah disahkan, dikunci, dan disimpan ke Google Spreadsheet.',
      data: savedData
    };
  },

  // Tim 2: Simpan Observasi Siswa (Tahsin, Tahfidz, Adab, Akademik + 4 Mapel, Psikotes ke Spreadsheet tanpa auto-PDF Drive)
  async saveObservasiSiswa(
    data: ObservasiSiswaData
  ): Promise<{ success: boolean; data: ObservasiSiswaData; pdfUrl: string; fromClientPdf?: boolean; message: string }> {
    const raw = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    const list: ObservasiSiswaData[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(o => o.noPendaftaran === data.noPendaftaran);
    const existing = idx >= 0 ? list[idx] : null;

    // Amankan dan lengkapi NISN & Asal Sekolah agar tidak pernah hilang
    const stSiswa = this.getSiswaByNo(data.noPendaftaran);
    const rawInduk = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
    const indukList: any[] = rawInduk ? JSON.parse(rawInduk) : [];
    const stInduk = indukList.find((i: any) => i.noPendaftaran === data.noPendaftaran || i.namaLengkap === data.namaSiswa);
    const rawLulus = localStorage.getItem(LOCAL_LULUS_KEY);
    const lulusList: StatusKelulusanInfo[] = rawLulus ? JSON.parse(rawLulus) : [];
    const stLulus = lulusList.find(l => l.noPendaftaran === data.noPendaftaran);
    const wsSiswa = this.getWawancaraSiswa(data.noPendaftaran);

    const resolvedNisn = (data.nisn && data.nisn !== '-' && data.nisn.trim())
      ? data.nisn.trim()
      : ((stSiswa?.nisn && stSiswa.nisn !== '-')
        ? stSiswa.nisn.trim()
        : ((stInduk?.nisn && stInduk.nisn !== '-')
          ? stInduk.nisn.trim()
          : ((stLulus?.nisn && stLulus.nisn !== '-')
            ? stLulus.nisn.trim()
            : '-')));

    const resolvedAsalSekolah = (data.asalSekolah && data.asalSekolah.trim())
      ? data.asalSekolah.trim()
      : (stSiswa?.asalSekolah || stLulus?.asalSekolah || 'SD/MI Pendaftar');

    const resolvedJadwal = (data.tanggalMaksimalDaftarUlang && data.tanggalMaksimalDaftarUlang.trim() && data.tanggalMaksimalDaftarUlang !== '-')
      ? data.tanggalMaksimalDaftarUlang.trim()
      : (stLulus?.jadwalDaftarUlang && stLulus.jadwalDaftarUlang !== '-' ? stLulus.jadwalDaftarUlang : '20 - 25 Januari 2027');

    const resolvedBatasUndurDiri = (data.tanggalBatasPengunduranDiri && data.tanggalBatasPengunduranDiri.trim() && data.tanggalBatasPengunduranDiri !== '-')
      ? data.tanggalBatasPengunduranDiri.trim()
      : ((existing?.tanggalBatasPengunduranDiri && existing.tanggalBatasPengunduranDiri !== '-')
        ? existing.tanggalBatasPengunduranDiri!
        : ((stLulus?.tanggalBatasPengunduranDiri && stLulus.tanggalBatasPengunduranDiri !== '-')
          ? stLulus.tanggalBatasPengunduranDiri
          : this.getDefaultBatasPengunduranDiri()));

    if (resolvedBatasUndurDiri && resolvedBatasUndurDiri !== '-') {
      this.setDefaultBatasPengunduranDiri(resolvedBatasUndurDiri);
    }

    const defaultSheetKat = this.getPembiayaanList()[0]?.kategori || '';
    const resolvedKategori = data.kategoriPembiayaan || existing?.kategoriPembiayaan || defaultSheetKat;
    const resolvedRincian = data.rincianBiaya || this.getPembiayaanByCategory(resolvedKategori);

    // Amankan rincian 4 mapel Akademik Dasar (Matematika, IPA, Bahasa Indonesia, Bahasa Inggris)
    const resolveOptionalScore = (...vals: Array<number | undefined | null>): number | undefined => {
      for (const v of vals) {
        if (typeof v === 'number' && !isNaN(v)) return v;
      }
      return undefined;
    };

    const resolvedMtk = resolveOptionalScore(
      data.nilaiMatematika,
      data.rincianAkademik?.matematika,
      existing?.nilaiMatematika,
      existing?.rincianAkademik?.matematika,
      wsSiswa?.nilaiMatematika
    );
    const resolvedIpa = resolveOptionalScore(
      data.nilaiIpa,
      data.rincianAkademik?.ipa,
      existing?.nilaiIpa,
      existing?.rincianAkademik?.ipa,
      wsSiswa?.nilaiIpa
    );
    const resolvedBindo = resolveOptionalScore(
      data.nilaiBahasaIndonesia,
      data.rincianAkademik?.bahasaIndonesia,
      existing?.nilaiBahasaIndonesia,
      existing?.rincianAkademik?.bahasaIndonesia,
      wsSiswa?.nilaiBahasaIndonesia
    );
    const resolvedBing = resolveOptionalScore(
      data.nilaiBahasaInggris,
      data.rincianAkademik?.bahasaInggris,
      existing?.nilaiBahasaInggris,
      existing?.rincianAkademik?.bahasaInggris,
      wsSiswa?.nilaiBahasaInggris
    );

    const resolvedRincianAkademik =
      resolvedMtk !== undefined ||
      resolvedIpa !== undefined ||
      resolvedBindo !== undefined ||
      resolvedBing !== undefined ||
      data.rincianAkademik
        ? {
            ...(existing?.rincianAkademik || {}),
            ...(data.rincianAkademik || {}),
            matematika: resolvedMtk,
            ipa: resolvedIpa,
            bahasaIndonesia: resolvedBindo,
            bahasaInggris: resolvedBing,
          }
        : undefined;

    const pdfUrl = '';
    const fromClientPdf = false;

    const finalized: ObservasiSiswaData = {
      ...data,
      nisn: resolvedNisn,
      asalSekolah: resolvedAsalSekolah,
      nilaiMatematika: resolvedMtk,
      nilaiIpa: resolvedIpa,
      nilaiBahasaIndonesia: resolvedBindo,
      nilaiBahasaInggris: resolvedBing,
      rincianAkademik: resolvedRincianAkademik,
      tanggalMaksimalDaftarUlang: resolvedJadwal,
      tanggalBatasPengunduranDiri: data.rekomendasi === 'Tidak Diterima' ? '-' : resolvedBatasUndurDiri,
      kategoriPembiayaan: resolvedKategori,
      rincianBiaya: resolvedRincian,
      pdfUrl,
      createdAt: data.createdAt ? formatDateTimeWib(data.createdAt) : formatDateTimeWib()
    };

    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      // Simpan seluruh data observasi (termasuk rincian 4 mapel Akademik) ke Sheet Observasi_Siswa & Kelulusan tanpa membuat PDF di Google Drive
      await postToGas(gasUrl, {
        action: 'saveObservasiSiswa',
        ...finalized,
        pdfUrl: '',
        nisn: resolvedNisn,
        asalSekolah: resolvedAsalSekolah,
        nilaiMatematika: resolvedMtk ?? '',
        nilaiIpa: resolvedIpa ?? '',
        nilaiBahasaIndonesia: resolvedBindo ?? '',
        nilaiBahasaInggris: resolvedBing ?? '',
        nilaiPsikotes: finalized.nilaiPsikotes ?? '',
        catatanPsikotes: finalized.catatanPsikotes || '',
        tanggalMaksimalDaftarUlang: resolvedJadwal,
        tanggalBatasPengunduranDiri: finalized.tanggalBatasPengunduranDiri,
        kategoriPembiayaan: resolvedKategori
      });

      this.setLastSyncTime();
    }

    if (idx >= 0) {
      list[idx] = finalized;
    } else {
      list.push(finalized);
    }
    localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify(list));

    this.updateStatusKelulusan(finalized);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      data: finalized,
      pdfUrl,
      fromClientPdf,
      message: 'Lembar observasi siswa & rincian 4 mapel akademik berhasil disimpan ke Google Spreadsheet!'
    };
  },

  // Mengambil lembar observasi siswa untuk satu siswa
  getObservasiSiswa(noPendaftaran: string, namaSiswaFallback?: string): ObservasiSiswaData | null {
    if (!noPendaftaran && !namaSiswaFallback) return null;
    const targetKey = String(noPendaftaran || '').trim().toUpperCase();
    const raw = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    const list: ObservasiSiswaData[] = raw ? JSON.parse(raw) : [];
    let item = targetKey
      ? list.find(o => String(o.noPendaftaran || '').trim().toUpperCase() === targetKey)
      : undefined;
    if (!item && namaSiswaFallback && namaSiswaFallback.trim()) {
      const cleanName = namaSiswaFallback.trim().toLowerCase();
      item = list.find(o => String(o.namaSiswa || '').trim().toLowerCase() === cleanName);
    }
    if (!item) return null;
    if (item.kategoriPembiayaan && !item.rincianBiaya) {
      item.rincianBiaya = this.getPembiayaanByCategory(item.kategoriPembiayaan);
    }
    return item;
  },

  // Mengambil semua lembar observasi siswa
  getAllObservasiSiswa(): ObservasiSiswaData[] {
    const raw = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  // =========================================================================
  // --- DATABASE SHEET "PEMBIAYAAN" (16 KOLOM RESMI DAFTAR ULANG) ---
  // =========================================================================

  getPembiayaanList(): PembiayaanCategory[] {
    const raw = localStorage.getItem(LOCAL_PEMBIAYAAN_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      return [];
    } catch {
      return [];
    }
  },

  getPembiayaanByCategory(kategoriName?: string): PembiayaanCategory {
    const list = this.getPembiayaanList();
    if (list.length === 0) {
      return {
        ...EMPTY_PEMBIAYAAN_CATEGORY,
        kategori: kategoriName && kategoriName.trim() ? kategoriName.trim() : 'Pilih Kategori Pembiayaan'
      };
    }
    if (!kategoriName || !kategoriName.trim()) {
      return list[0];
    }
    const clean = kategoriName.trim().toLowerCase();
    const found = list.find(item => (item.kategori || '').toLowerCase() === clean);
    if (found) return found;
    const partial = list.find(item => 
      (item.kategori || '').toLowerCase().includes(clean) || 
      clean.includes((item.kategori || '').toLowerCase())
    );
    return partial || list[0];
  },

  async savePembiayaanList(list: PembiayaanCategory[], customGasUrl?: string): Promise<{ success: boolean; message: string }> {
    localStorage.setItem(LOCAL_PEMBIAYAAN_KEY, JSON.stringify(list));
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (gasUrl && navigator.onLine) {
      try {
        await postToGas(gasUrl, {
          action: 'savePembiayaanList',
          spreadsheetId: this.getSpreadsheetId(),
          headers: { Pembiayaan: PEMBIAYAAN_HEADERS },
          pembiayaanList: list
        });
        this.setLastSyncTime();
      } catch (err) {
        console.warn('savePembiayaanList to GAS warning:', err);
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }
    return { success: true, message: 'Daftar rincian pembiayaan daftar ulang berhasil disimpan!' };
  },

  async fetchPembiayaanFromSpreadsheet(customGasUrl?: string): Promise<{
    success: boolean;
    categories: PembiayaanCategory[];
    message: string;
  }> {
    const gasUrl = (customGasUrl || this.getGasUrl()).trim();
    if (!gasUrl) {
      return {
        success: false,
        categories: this.getPembiayaanList(),
        message: 'URL Web App GAS belum dikonfigurasi.'
      };
    }

    try {
      const separator = gasUrl.includes('?') ? '&' : '?';
      // 1. Coba endpoint langsung getPembiayaanList
      const res = await fetch(`${gasUrl}${separator}action=getPembiayaanList`, {
        method: 'GET',
        mode: 'cors'
      });
      const json = await res.json();
      if (json && json.success && Array.isArray(json.data) && json.data.length > 0) {
        localStorage.setItem(LOCAL_PEMBIAYAAN_KEY, JSON.stringify(json.data));
        this.setLastSyncTime();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('spmb_db_updated'));
        }
        return {
          success: true,
          categories: json.data,
          message: `Alhamdulillah! Berhasil memuat ${json.data.length} kategori pembiayaan langsung dari Sheet 'Pembiayaan' Spreadsheet.`
        };
      }

      // 2. Fallback sinkronisasi penuh getAllData
      const allRes = await this.syncFromSpreadsheet(gasUrl, true);
      const updated = this.getPembiayaanList();
      return {
        success: allRes.success,
        categories: updated,
        message: allRes.success
          ? `Sinkronisasi berhasil! Ditemukan ${updated.length} kategori pembiayaan dari Google Spreadsheet.`
          : (allRes.message || 'Gagal memuat kategori pembiayaan dari Spreadsheet.')
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        categories: this.getPembiayaanList(),
        message: `Gagal menarik data dari GAS (${msg}).`
      };
    }
  },

  // Ambil Asesmen Mandiri & Tes Potensi Siswa berdasarkan Nomor Pendaftaran
  getWawancaraSiswa(noPendaftaran: string): WawancaraSiswaData | null {
    if (!noPendaftaran) return null;
    try {
      const raw = localStorage.getItem(LOCAL_WS_KEY);
      const all: WawancaraSiswaData[] = raw ? JSON.parse(raw) : [];
      const found = all.find(
        w => (w.noPendaftaran || '').trim().toUpperCase() === noPendaftaran.trim().toUpperCase()
      );
      return found || null;
    } catch {
      return null;
    }
  },

  getAllWawancaraSiswa(): WawancaraSiswaData[] {
    try {
      const raw = localStorage.getItem(LOCAL_WS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async setBlokirTpaSiswa(params: {
    noPendaftaran: string;
    namaLengkap: string;
    isBlocked: boolean;
    alasan?: string;
    diblokirOleh?: string;
  }): Promise<{ success: boolean; data: WawancaraSiswaData }> {
    const existing = this.getWawancaraSiswa(params.noPendaftaran);
    const payload: WawancaraSiswaData = {
      ...(existing || {
        id: `WS-${params.noPendaftaran}`,
        siswaId: params.noPendaftaran,
        noPendaftaran: params.noPendaftaran,
        namaLengkap: params.namaLengkap,
        kebiasaanSholat: 'Tepat Waktu Mandiri',
        kemampuanMembacaQuran: 'Cukup Lancar',
        jumlahJuzHafalan: 'Belum Ada',
        suratFavorit: '',
        motivasiMasukSMPIT: '',
        minatBakat: [],
        citaCita: '',
        kegiatanWaktuLuang: '',
        updatedAt: formatDateTimeWib(),
      }),
      noPendaftaran: params.noPendaftaran,
      namaLengkap: params.namaLengkap || existing?.namaLengkap || '',
      isBlockedTpa: params.isBlocked,
      alasanBlokirTpa: params.isBlocked
        ? params.alasan || 'Terdeteksi melakukan kecurangan / mencontek saat pengerjaan soal Tes Potensi Murid (TPA).'
        : '',
      waktuBlokirTpa: params.isBlocked ? formatDateTimeWib() : '',
      diblokirOleh: params.isBlocked ? params.diblokirOleh || 'Penguji Observasi Murid' : '',
      updatedAt: formatDateTimeWib(),
    };
    return this.saveWawancaraSiswa(payload, {
      loadingTitle: params.isBlocked
        ? 'Memblokir Akses Ujian Murid di Database...'
        : 'Membuka Blokir Ujian Murid di Database...'
    });
  },

  // Atur Jadwal Buka & Tutup Soal TPA Khusus untuk 1 Murid & Sinkronkan ke Database Sheet Wawancara_Siswa
  async setJadwalTpaSiswa(params: {
    noPendaftaran: string;
    namaLengkap: string;
    aktif: boolean;
    waktuBuka: string;
    waktuTutup: string;
    diaturOleh?: string;
  }): Promise<{ success: boolean; data: WawancaraSiswaData; syncedCloud?: boolean }> {
    const existing = this.getWawancaraSiswa(params.noPendaftaran);
    const normalizeScheduleIso = (val: string): string => {
      const trimmed = (val || '').trim();
      if (!trimmed) return '';
      const d = new Date(trimmed);
      return isNaN(d.getTime()) ? trimmed : d.toISOString();
    };

    const payload: WawancaraSiswaData = {
      ...(existing || {
        id: `WS-${params.noPendaftaran}`,
        siswaId: params.noPendaftaran,
        noPendaftaran: params.noPendaftaran,
        namaLengkap: params.namaLengkap,
        kebiasaanSholat: 'Tepat Waktu Mandiri',
        kemampuanMembacaQuran: 'Cukup Lancar',
        jumlahJuzHafalan: 'Belum Ada',
        suratFavorit: '',
        motivasiMasukSMPIT: '',
        minatBakat: [],
        citaCita: '',
        kegiatanWaktuLuang: '',
        updatedAt: formatDateTimeWib(),
      }),
      noPendaftaran: params.noPendaftaran,
      namaLengkap: params.namaLengkap || existing?.namaLengkap || '',
      jadwalTpaAktif: Boolean(params.aktif),
      jadwalTpaWaktuBuka: params.aktif ? normalizeScheduleIso(params.waktuBuka) : normalizeScheduleIso(params.waktuBuka),
      jadwalTpaWaktuTutup: params.aktif ? normalizeScheduleIso(params.waktuTutup) : normalizeScheduleIso(params.waktuTutup),
      jadwalTpaUpdatedBy: params.diaturOleh || 'Penguji Observasi Murid',
      jadwalTpaUpdatedAt: formatDateTimeWib(),
      waktuMulaiTesPotensi: '',
      jadwalTpaStartScheduleKey: '',
      updatedAt: formatDateTimeWib(),
    };
    return this.saveWawancaraSiswa(payload, {
      loadingTitle: params.aktif
        ? 'Menyimpan & Mengaktifkan Jadwal Ujian TPA...'
        : 'Mengunci Soal Ujian TPA di Database...'
    });
  },

  // Simpan Asesmen Mandiri & Tes Potensi Siswa
  async saveWawancaraSiswa(
    data: WawancaraSiswaData,
    options?: { silent?: boolean; loadingTitle?: string }
  ): Promise<{ success: boolean; data: WawancaraSiswaData; syncedCloud?: boolean }> {
    const raw = localStorage.getItem(LOCAL_WS_KEY);
    const all: WawancaraSiswaData[] = raw ? JSON.parse(raw) : [];
    const idx = all.findIndex(
      w => (w.noPendaftaran || '').trim().toUpperCase() === (data.noPendaftaran || '').trim().toUpperCase()
    );
    const prev = idx >= 0 ? all[idx] : ({} as Partial<WawancaraSiswaData>);
    const definedDataEntries = Object.entries(data).filter(([, val]) => val !== undefined);
    const cleanData = Object.fromEntries(definedDataEntries) as Partial<WawancaraSiswaData>;
    const updated: WawancaraSiswaData = {
      ...(prev as WawancaraSiswaData),
      ...cleanData,
      updatedAt: formatDateTimeWib()
    };

    if (idx >= 0) {
      all[idx] = updated;
    } else {
      all.push(updated);
    }
    localStorage.setItem(LOCAL_WS_KEY, JSON.stringify(all));

    // Sinkronkan skor Tes Potensi Akademik & Psikotes ke ObservasiSiswa jika ada pembaruan nilai tes
    const tesSummary = extractTesPotensiSummary(updated);
    if (tesSummary.hasAkademik || tesSummary.hasPsikotes) {
      try {
        const rawObs = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
        const obsList: ObservasiSiswaData[] = rawObs ? JSON.parse(rawObs) : [];
        const obsIdx = obsList.findIndex(
          o => (o.noPendaftaran || '').trim().toUpperCase() === (updated.noPendaftaran || '').trim().toUpperCase()
        );
        if (obsIdx >= 0) {
          const existingObs = obsList[obsIdx];
          const nextAkademik = tesSummary.hasAkademik
            ? tesSummary.nilaiAkademikTotal
            : existingObs.nilaiAkademikDasar;
          const nextPsikotes = tesSummary.hasPsikotes
            ? tesSummary.nilaiPsikotes
            : existingObs.nilaiPsikotes;

          const existingAkadNote = (existingObs.catatanAkademikDasar || '').trim();
          const isAutoAkadNote =
            !existingAkadNote ||
            existingAkadNote.startsWith('Tes Potensi Akademik CBT:') ||
            existingAkadNote.startsWith('Hasil Tes Akademik');
          const nextCatatanAkad =
            tesSummary.hasAkademik && isAutoAkadNote
              ? tesSummary.autoCatatanAkademik
              : existingObs.catatanAkademikDasar;

          const existingPsikoNote = (existingObs.catatanPsikotes || '').trim();
          const isAutoPsikoNote =
            !existingPsikoNote ||
            existingPsikoNote.startsWith('Tes Potensi Psikotes CBT:') ||
            existingPsikoNote.startsWith('Hasil Psikotes');
          const nextCatatanPsiko =
            tesSummary.hasPsikotes && isAutoPsikoNote
              ? tesSummary.autoCatatanPsikotes
              : existingObs.catatanPsikotes;

          const scores = [
            existingObs.nilaiTahsin,
            existingObs.nilaiTahfidz,
            existingObs.nilaiKarakterAdab,
            nextAkademik,
            nextPsikotes
          ].filter(v => v !== undefined && v !== null && Number(v) > 0) as number[];
          const totalSkor = scores.reduce((a, b) => a + Number(b), 0);
          const rataRata = scores.length > 0 ? Math.round((totalSkor / scores.length) * 10) / 10 : 0;

          obsList[obsIdx] = {
            ...existingObs,
            nilaiAkademikDasar: nextAkademik,
            catatanAkademikDasar: nextCatatanAkad,
            nilaiPsikotes: nextPsikotes,
            catatanPsikotes: nextCatatanPsiko,
            totalSkor,
            rataRata
          };
          localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify(obsList));
        }
      } catch {
        // Ignore local sync error
      }
    }

    let syncedCloud = false;
    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      const res = await postToGas(
        gasUrl,
        { action: 'saveWawancaraSiswa', data: updated },
        { silent: options?.silent, loadingTitle: options?.loadingTitle }
      );
      syncedCloud = Boolean(res?.ok);
      if (syncedCloud) {
        this.setLastSyncTime();
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return { success: true, data: updated, syncedCloud };
  },

  // Simpan Form Isian 34 Pertanyaan Orang Tua (PDF Form)
  async saveFormIsianOrtu(data: FormWawancaraOrtuPDF): Promise<{ success: boolean; message: string }> {
    const existingHasil = this.getHasilWawancaraOrtu(data.noPendaftaran);
    if (existingHasil?.status === 'selesai') {
      return {
        success: false,
        message: 'Isian wawancara orang tua telah disahkan dan dikunci oleh pewawancara, sehingga tidak dapat diubah lagi.'
      };
    }

    const raw = localStorage.getItem(LOCAL_OTM_RAW_KEY);
    const map = raw ? JSON.parse(raw) : {};

    // Convert into row index (10 to 44)
    const rowMap = {
      10: data.q1_kesiapanBiaya || '',
      11: data.q2_pekerjaanAyah || '',
      12: data.q3_pekerjaanBunda || '',
      13: data.q4_penghasilanAyah || '',
      14: data.q5_penghasilanBunda || '',
      15: (data.q6_pendampingBelajar || []).join(', '),
      16: data.q7_sholat5Waktu || '',
      17: (data.q8_pengasuhPulangSekolah || []).join(', '),
      18: (data.q9_kegiatanNonFormal || []).join(', '),
      19: data.q10_riwayatPenyakit || '',
      20: data.q11_prestasi || '',
      21: data.q12_sifatPositif || '',
      22: data.q13_sifatNegatif || '',
      23: data.q14_sikapTerhadapOrtu || '',
      24: data.q15_pernahMelawanOrtu || '',
      25: data.q16_halBerkesan || '',
      26: data.q17_ayahMerokok || 'Tidak',
      27: data.q18_bundaMerokok || 'Tidak',
      28: data.q19_keluargaLainMerokok || 'Tidak ada',
      29: data.q20_durasiBersamaAnak || '',
      30: data.q21_kegiatanBersamaDiRumah || '',
      31: data.q22_traumaBullying || 'Tidak ada',
      32: data.q23_anakPernahMerokok || 'Tidak pernah',
      33: data.q24_pendapatRokokPornografi || '',
      34: data.q25_fasilitasGadget || 'Tidak',
      35: data.q26_frekuensiGadget || 'Waktu libur',
      36: data.q27_bersediaAwasiGadget || 'Ya, sejak SD',
      37: data.q28_installAplikasiBelajarAnak || 'Ya',
      38: data.q29_installAplikasiPengawasanOrtu || 'Ya',
      39: data.q30_jarakKeSekolah || '0 - 5 km',
      40: data.q31_kendaraanSekolah || 'Motor',
      41: data.q32_izinBawaMotorSendiri || 'Tidak',
      42: data.q33_harapanSekolah || '',
      43: data.q34_ttdMeterai || 'Ya',
      44: data.pernyataanSetuju ? 'SETUJU (Pernyataan benar dan dapat dipertanggungjawabkan)' : 'BELUM SETUJU'
    };

    map[data.noPendaftaran] = rowMap;
    localStorage.setItem(LOCAL_OTM_RAW_KEY, JSON.stringify(map));

    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
      const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
      const st = siswaList.find(s => s.noPendaftaran === data.noPendaftaran);
      await postToGas(gasUrl, {
        action: 'saveFormIsianOrtu',
        noPendaftaran: data.noPendaftaran,
        otmMap: rowMap,
        siswa: st || {}
      });
      this.setLastSyncTime();
    }

    return { success: true, message: 'Form Wawancara Orang Tua (34 butir) berhasil disimpan di Sheet OTM!' };
  },

  // Simpan Data Siswa
  async saveDataSiswa(siswa: DataSiswa): Promise<{ success: boolean; data: DataSiswa }> {
    const raw = localStorage.getItem(LOCAL_SISWA_KEY);
    const all: DataSiswa[] = raw ? JSON.parse(raw) : [];
    const index = all.findIndex(s => s.noPendaftaran === siswa.noPendaftaran);
    const nowWib = formatDateTimeWib();
    const normalizedSiswa: DataSiswa = {
      ...siswa,
      tanggalLahir: formatDateOnlyWib(siswa.tanggalLahir) || siswa.tanggalLahir || '',
      createdAt: siswa.createdAt ? formatDateTimeWib(siswa.createdAt) : (index >= 0 && all[index]?.createdAt ? formatDateTimeWib(all[index].createdAt) : nowWib),
      updatedAt: nowWib
    };
    if (index >= 0) {
      all[index] = normalizedSiswa;
    } else {
      all.push(normalizedSiswa);
    }
    localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify(all));

    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      await postToGas(gasUrl, { action: 'saveDataSiswa', siswa: normalizedSiswa });
      this.setLastSyncTime();
    }

    return { success: true, data: normalizedSiswa };
  },

  // Detail Siswa (langsung dari Database Google Spreadsheet + fallback dari Sheet Users)
  getSiswaByNo(noPendaftaran: string): DataSiswa | null {
    if (!noPendaftaran) return null;
    const cleanNo = noPendaftaran.trim().toLowerCase();
    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const list: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
    const foundSiswa = list.find(s => (s.noPendaftaran || '').trim().toLowerCase() === cleanNo) || null;

    const allUsers = this.getAllUsersFromDb();
    const matchingUser = allUsers.find(
      u => u.role === 'siswa' && (u.kodePendaftaran || '').trim().toLowerCase() === cleanNo
    );

    if (foundSiswa) {
      const validNama = (foundSiswa.namaLengkap && foundSiswa.namaLengkap !== 'Calon Peserta Didik')
        ? foundSiswa.namaLengkap
        : (matchingUser?.namaSiswa || foundSiswa.namaLengkap);
      const validAsal = (foundSiswa.asalSekolah && foundSiswa.asalSekolah !== 'SD/MI Asal')
        ? foundSiswa.asalSekolah
        : (matchingUser?.sekolahAsal || foundSiswa.asalSekolah);
      return {
        ...foundSiswa,
        namaLengkap: validNama,
        namaPanggilan: foundSiswa.namaPanggilan || (validNama ? validNama.split(' ')[0] : ''),
        tanggalLahir: formatDateOnlyWib(foundSiswa.tanggalLahir) || foundSiswa.tanggalLahir || '',
        asalSekolah: validAsal,
        namaAyah: foundSiswa.namaAyah || matchingUser?.namaOrangTua || '',
        nomorHandphone: foundSiswa.nomorHandphone || matchingUser?.nomorHp || '',
        nomorTelepon: foundSiswa.nomorTelepon || matchingUser?.nomorHp || '',
        noHpAyah: foundSiswa.noHpAyah || matchingUser?.nomorHp || ''
      };
    }

    if (matchingUser) {
      return {
        id: `SISWA-${matchingUser.kodePendaftaran}`,
        noPendaftaran: matchingUser.kodePendaftaran,
        createdAt: matchingUser.createdAt ? formatDateTimeWib(matchingUser.createdAt) : formatDateTimeWib(),
        namaLengkap: matchingUser.namaSiswa,
        namaPanggilan: matchingUser.namaSiswa ? matchingUser.namaSiswa.split(' ')[0] : '',
        nisn: '',
        jenisKelamin: 'Laki-laki',
        tempatLahir: '',
        tanggalLahir: '',
        agama: 'Islam',
        kewarganegaraan: 'Indonesia',
        anakNomorKe: 1,
        jumlahSaudaraKandung: 0,
        jumlahSaudaraTiri: 0,
        jumlahSaudaraAngkat: 0,
        bahasaSehariHari: 'Bahasa Indonesia',
        alamat: '',
        kelurahan: '',
        kecamatan: '',
        kotaKabupaten: '',
        nomorTelepon: matchingUser.nomorHp,
        nomorHandphone: matchingUser.nomorHp,
        bertempatTinggalPada: 'Orang Tua',
        jarakKeSekolahKm: '',
        saranaBerangkatSekolah: 'Motor',
        beratBadanKg: 0,
        tinggiBadanCm: 0,
        golonganDarah: 'O',
        penyakitBerat: '-',
        kelainanJasmani: '-',
        masukSebagai: 'Siswa Baru',
        asalSekolah: matchingUser.sekolahAsal,
        nomorIjazah: '-',
        kegemaranKesenian: '-',
        kegemaranOlahraga: '-',
        kegemaranOrganisasi: '-',
        menerimaBeasiswa: '-',
        memenangkanKejuaraan: '-',
        namaAyah: matchingUser.namaOrangTua,
        tempatTanggalLahirAyah: '',
        agamaAyah: 'Islam',
        kewarganegaraanAyah: 'Indonesia',
        pendidikanAyah: 'S1',
        pekerjaanAyah: '',
        penghasilanAyah: 'Rp. 5jt - Rp. 10jt',
        alamatAyah: '',
        noHpAyah: matchingUser.nomorHp,
        emailAyah: matchingUser.emailOrangTua,
        statusPerkawinanAyah: 'Suami',
        namaIbu: matchingUser.namaOrangTua,
        tempatTanggalLahirIbu: '',
        agamaIbu: 'Islam',
        kewarganegaraanIbu: 'Indonesia',
        pendidikanIbu: 'S1',
        pekerjaanIbu: '',
        penghasilanIbu: 'dibawah Rp. 5jt',
        alamatIbu: '',
        noHpIbu: matchingUser.nomorHp,
        emailIbu: matchingUser.emailOrangTua,
        statusPerkawinanIbu: 'Istri'
      } as DataSiswa;
    }

    return null;
  },

  // Simpan / update data calon murid yang dipindai via QR Code ke storage perangkat (hanya jika memiliki nama asli, bukan placeholder)
  registerScannedStudent(scanned: Partial<DataSiswa>): void {
    if (!scanned.noPendaftaran) return;
    if (!scanned.namaLengkap || scanned.namaLengkap === 'Calon Peserta Didik') return;
    try {
      const raw = localStorage.getItem(LOCAL_SISWA_KEY);
      const list: DataSiswa[] = raw ? JSON.parse(raw) : [];
      const idx = list.findIndex(s => (s.noPendaftaran || '').toLowerCase() === (scanned.noPendaftaran || '').toLowerCase());
      if (idx >= 0) {
        const existing = list[idx];
        list[idx] = {
          ...existing,
          namaLengkap: (existing.namaLengkap && existing.namaLengkap !== 'Calon Peserta Didik') ? existing.namaLengkap : scanned.namaLengkap,
          asalSekolah: (existing.asalSekolah && existing.asalSekolah !== 'SD/MI Asal') ? existing.asalSekolah : (scanned.asalSekolah || existing.asalSekolah),
          nisn: (existing.nisn && existing.nisn !== '-') ? existing.nisn : (scanned.nisn || existing.nisn),
          nik: (existing.nik && existing.nik !== '-') ? existing.nik : (scanned.nik || existing.nik)
        } as DataSiswa;
      } else {
        list.push(scanned as DataSiswa);
      }
      localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify(list));
    } catch {
      // Safe fallback
    }
  },

  async getSiswaDetail(noPendaftaran: string) {
    if (!noPendaftaran) return null;
    let siswa = this.getSiswaByNo(noPendaftaran);

    if ((!siswa || !siswa.namaLengkap || siswa.namaLengkap === 'Calon Peserta Didik') && this.isLiveGasConfigured() && navigator.onLine) {
      await this.syncFromSpreadsheet(undefined, true);
      siswa = this.getSiswaByNo(noPendaftaran);
    }

    if (!siswa) return null;

    const rawWs = localStorage.getItem(LOCAL_WS_KEY);
    const allWs: WawancaraSiswaData[] = rawWs ? JSON.parse(rawWs) : [];
    const wawancaraSiswa = allWs.find(w => w.noPendaftaran.toLowerCase() === noPendaftaran.toLowerCase());

    const otmRaw = this.getOtmRawData(noPendaftaran);
    const hasilOrtu = this.getHasilWawancaraOrtu(noPendaftaran);
    const observasiSiswa = this.getObservasiSiswa(noPendaftaran);

    return {
      siswa,
      wawancaraSiswa,
      otmRaw,
      hasilOrtu,
      observasiSiswa
    };
  },

  // Cek Status Kelulusan (Akurat 100% Berdasarkan Pemilik Nomor Pendaftaran & Hasil Evaluasi Resmi)
  async checkStatusKelulusan(keyword: string): Promise<StatusKelulusanInfo | null> {
    const term = keyword.trim().toLowerCase();
    if (!term || term === '-') return null;

    const isRegCodeQuery = term.startsWith('pd') || term.includes('-');

    const findMatchingStudent = () => {
      const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
      const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
      const allUsers = this.getAllUsersFromDb();

      const st = siswaList.find(s =>
        (s.noPendaftaran || '').trim().toLowerCase() === term ||
        (!isRegCodeQuery && term.length >= 5 && (s.nisn || '').trim().toLowerCase() === term) ||
        (!isRegCodeQuery && term.length >= 3 && (s.namaLengkap || '').trim().toLowerCase().includes(term))
      );

      const usr = allUsers.find(u =>
        u.role === 'siswa' && (
          (u.kodePendaftaran || '').trim().toLowerCase() === (st?.noPendaftaran || term).toLowerCase() ||
          (!isRegCodeQuery && term.length >= 3 && (u.namaSiswa || '').trim().toLowerCase().includes(term))
        )
      );

      return { st, usr };
    };

    // Sinkronkan dari Google Spreadsheet terlebih dahulu agar data Sheet Kelulusan selalu terbaru lintas perangkat
    let { st: localSt, usr: localUsr } = findMatchingStudent();
    if (this.isLiveGasConfigured() && navigator.onLine) {
      try {
        await this.syncFromSpreadsheet(undefined, true);
        const refreshed = findMatchingStudent();
        localSt = refreshed.st;
        localUsr = refreshed.usr;
      } catch (err) {
        console.warn('Sync during checkStatusKelulusan warning:', err);
      }
    }

    const targetNoPend = (localSt?.noPendaftaran || localUsr?.kodePendaftaran || '').trim();
    const realOwnerName = (
      (localSt?.namaLengkap && localSt.namaLengkap !== 'Calon Peserta Didik' ? localSt.namaLengkap : '') ||
      localUsr?.namaSiswa ||
      ''
    ).trim();
    const realOwnerAsal = (
      (localSt?.asalSekolah && localSt.asalSekolah !== 'SD/MI Asal' ? localSt.asalSekolah : '') ||
      localUsr?.sekolahAsal ||
      ''
    ).trim();

    // 1. Cek di daftar Kelulusan (Sheet Kelulusan)
    const raw = localStorage.getItem(LOCAL_LULUS_KEY);
    const list: StatusKelulusanInfo[] = raw ? JSON.parse(raw) : [];

    let found = list.find(item =>
      (item.noPendaftaran || '').trim().toLowerCase() === (targetNoPend || term).toLowerCase() ||
      (!isRegCodeQuery && term.length >= 5 && (item.nisn || '').trim().toLowerCase() === term) ||
      (!isRegCodeQuery && term.length >= 3 && (item.namaLengkap || '').trim().toLowerCase().includes(term))
    ) || null;

    // Validasi ketat: jika ditemukan di cache Kelulusan tetapi namanya berbeda dengan pemilik akun resmi (akibat bug lama),
    // atau jika belum ada penilaian di Observasi_Siswa namun tertulis skor 85 otomatis, batalkan hasil palsu tersebut!
    if (found) {
      const obsCheck = this.getObservasiSiswa(found.noPendaftaran);
      const indukCheck = this.getDataIndukList().find(
        d => (d.noPendaftaran || '').trim().toLowerCase() === (found?.noPendaftaran || '').trim().toLowerCase()
      );
      const nameMismatch = Boolean(
        realOwnerName &&
        found.namaLengkap &&
        realOwnerName.toLowerCase() !== found.namaLengkap.trim().toLowerCase()
      );
      const isFakeAutoLulus = !obsCheck && !indukCheck && found.skorAkhir === 85 && Boolean(localUsr || localSt);

      if (nameMismatch || isFakeAutoLulus) {
        found = null;
      }
    }

    // 2. Jika belum ada di Sheet Kelulusan, periksa apakah sudah dinilai oleh penguji di Observasi_Siswa
    if (!found && (localSt || localUsr)) {
      const noPend = targetNoPend || keyword.trim().toUpperCase();
      const obs = this.getObservasiSiswa(noPend);

      if (obs && (obs.rataRata > 0 || obs.totalSkor > 0)) {
        const isLulus = obs.rekomendasi === 'Diterima';
        found = {
          noPendaftaran: noPend,
          nisn: localSt?.nisn || obs.nisn || '-',
          namaLengkap: realOwnerName || obs.namaSiswa || noPend,
          asalSekolah: realOwnerAsal || obs.asalSekolah || '-',
          jalur: localSt?.jalurPendaftaran || 'Jalur Reguler / Gelombang 1',
          status: isLulus ? 'LULUS' : (obs.rekomendasi === 'Cadangan' ? 'CADANGAN' : 'TIDAK_LULUS'),
          skorAkhir: obs.rataRata,
          pesanPengumuman: isLulus
            ? `Selamat! Berdasarkan hasil evaluasi observasi siswa dan wawancara orang tua, ananda dinyatakan DITERIMA di SMPIT PONDOK DUTA TP 2027/2028.`
            : `Hasil evaluasi seleksi ananda telah tercatat oleh panitia.`,
          jadwalDaftarUlang: isLulus ? (obs.tanggalMaksimalDaftarUlang || '20 - 25 Januari 2027') : '-'
        };
      } else {
        // Siswa sudah terdaftar di Users / Siswa tetapi BELUM mengikuti atau belum dinilai observasi -> PROSES_SELEKSI (Bukan LULUS!)
        found = {
          noPendaftaran: noPend,
          nisn: localSt?.nisn || '-',
          namaLengkap: realOwnerName || noPend,
          asalSekolah: realOwnerAsal || '-',
          jalur: localSt?.jalurPendaftaran || 'Jalur Reguler SPMB',
          status: 'PROSES_SELEKSI',
          skorAkhir: 0,
          pesanPengumuman: 'Ananda telah terdaftar resmi sebagai peserta SPMB SMPIT Pondok Duta. Saat ini status seleksi masih dalam tahap Observasi Murid & Wawancara Orang Tua. Pengumuman hasil seleksi akhir akan ditampilkan setelah evaluasi tim penguji selesai.',
          jadwalDaftarUlang: '-'
        };
      }
    }

    if (found) {
      // Pastikan nama lengkap & asal sekolah selalu konsisten dengan pemilik Nomor Pendaftaran
      if (realOwnerName) {
        found.namaLengkap = realOwnerName;
      }
      if (realOwnerAsal && (!found.asalSekolah || found.asalSekolah === '-' || found.asalSekolah === 'SD/MI Asal')) {
        found.asalSekolah = realOwnerAsal;
      }

      // Pastikan NISN tidak kosong atau '-' jika ada di Data Siswa atau Data Induk
      if (!found.nisn || found.nisn === '-' || found.nisn.trim() === '') {
        const rawInduk = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
        const indukList: any[] = rawInduk ? JSON.parse(rawInduk) : [];
        const di = indukList.find((i: any) =>
          (i.noPendaftaran || '').toLowerCase() === (found?.noPendaftaran || '').toLowerCase()
        );
        if (localSt?.nisn && localSt.nisn !== '-') {
          found.nisn = localSt.nisn;
        } else if (di?.nisn && di.nisn !== '-') {
          found.nisn = di.nisn;
        }
      }

      // Pastikan Jadwal Daftar Ulang tidak kosong atau '-' jika berstatus LULUS
      if (found.status === 'LULUS' && (!found.jadwalDaftarUlang || found.jadwalDaftarUlang === '-' || found.jadwalDaftarUlang.trim() === '')) {
        const obs = this.getObservasiSiswa(found.noPendaftaran);
        found.jadwalDaftarUlang = (obs?.tanggalMaksimalDaftarUlang && obs.tanggalMaksimalDaftarUlang.trim() && obs.tanggalMaksimalDaftarUlang !== '-')
          ? obs.tanggalMaksimalDaftarUlang.trim()
          : '20 - 25 Januari 2027';
      }

      if (found.status === 'LULUS' && (!found.tanggalBatasPengunduranDiri || found.tanggalBatasPengunduranDiri === '-' || found.tanggalBatasPengunduranDiri.trim() === '')) {
        const obs = this.getObservasiSiswa(found.noPendaftaran);
        found.tanggalBatasPengunduranDiri = (obs?.tanggalBatasPengunduranDiri && obs.tanggalBatasPengunduranDiri.trim() && obs.tanggalBatasPengunduranDiri !== '-')
          ? obs.tanggalBatasPengunduranDiri.trim()
          : this.getDefaultBatasPengunduranDiri();
      }

      if (found.pesanPengumuman) {
        found.pesanPengumuman = found.pesanPengumuman.replace(/2026\/2027/g, '2027/2028');
      }

      // Hanya simpan ke LOCAL_LULUS_KEY jika bukan status sementara PROSES_SELEKSI
      if (found.status !== 'PROSES_SELEKSI') {
        const existingIdx = list.findIndex(l => l.noPendaftaran === found?.noPendaftaran);
        if (existingIdx >= 0) {
          list[existingIdx] = found;
        } else {
          list.push(found);
        }
        localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(list));
      }
    }

    return found;
  },

  getDefaultBatasPengunduranDiri(): string {
    return localStorage.getItem(LOCAL_DEFAULT_BATAS_UNDUR_DIRI_KEY) || '30 Juni 2027';
  },

  setDefaultBatasPengunduranDiri(val: string) {
    const trimmed = (val || '').trim();
    if (trimmed && trimmed !== '-') {
      localStorage.setItem(LOCAL_DEFAULT_BATAS_UNDUR_DIRI_KEY, trimmed);
    }
  },

  getStatusKelulusan(noPendaftaran: string): StatusKelulusanInfo | null {
    const raw = localStorage.getItem(LOCAL_LULUS_KEY);
    const list: StatusKelulusanInfo[] = raw ? JSON.parse(raw) : [];
    return list.find(l => l.noPendaftaran === noPendaftaran) || null;
  },

  updateStatusKelulusan(obs: ObservasiSiswaData) {
    const raw = localStorage.getItem(LOCAL_LULUS_KEY);
    const list: StatusKelulusanInfo[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(l => l.noPendaftaran === obs.noPendaftaran);

    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
    const st = siswaList.find(s => s.noPendaftaran === obs.noPendaftaran || s.namaLengkap === obs.namaSiswa);

    const rawInduk = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
    const indukList: any[] = rawInduk ? JSON.parse(rawInduk) : [];
    const di = indukList.find((i: any) => i.noPendaftaran === obs.noPendaftaran || i.namaLengkap === obs.namaSiswa);

    const statusMap = {
      'Diterima': 'LULUS',
      'Cadangan': 'CADANGAN',
      'Tidak Diterima': 'TIDAK_LULUS'
    } as const;

    const newStatus = statusMap[obs.rekomendasi] || 'PROSES_SELEKSI';
    const effectiveJadwal = (obs.tanggalMaksimalDaftarUlang && obs.tanggalMaksimalDaftarUlang.trim() && obs.tanggalMaksimalDaftarUlang !== '-')
      ? obs.tanggalMaksimalDaftarUlang.trim()
      : (list[idx]?.jadwalDaftarUlang && list[idx]?.jadwalDaftarUlang !== '-' ? list[idx].jadwalDaftarUlang : '20 - 25 Januari 2027');

    const effectiveBatasUndurDiri = (obs.tanggalBatasPengunduranDiri && obs.tanggalBatasPengunduranDiri.trim() && obs.tanggalBatasPengunduranDiri !== '-')
      ? obs.tanggalBatasPengunduranDiri.trim()
      : (list[idx]?.tanggalBatasPengunduranDiri && list[idx]?.tanggalBatasPengunduranDiri !== '-' ? list[idx].tanggalBatasPengunduranDiri : this.getDefaultBatasPengunduranDiri());

    const effectiveNisn = (obs.nisn && obs.nisn !== '-' && obs.nisn.trim())
      ? obs.nisn.trim()
      : ((st?.nisn && st.nisn !== '-') 
        ? st.nisn 
        : ((di?.nisn && di.nisn !== '-') 
          ? di.nisn 
          : (list[idx]?.nisn && list[idx]?.nisn !== '-' ? list[idx].nisn : '-')));

    const effectiveAsal = (obs.asalSekolah && obs.asalSekolah !== '-' && obs.asalSekolah.trim())
      ? obs.asalSekolah.trim()
      : ((st?.asalSekolah && st.asalSekolah !== '-') ? st.asalSekolah : (list[idx]?.asalSekolah || di?.asalSekolah || 'SD/MI Pendaftar'));

    const defaultSheetKat = this.getPembiayaanList()[0]?.kategori || '';
    const isTidakLulus = newStatus === 'TIDAK_LULUS';
    const effectiveKategori = isTidakLulus ? '' : (obs.kategoriPembiayaan || list[idx]?.kategoriPembiayaan || defaultSheetKat);
    const effectiveRincian = isTidakLulus ? undefined : (obs.rincianBiaya || list[idx]?.rincianBiaya || this.getPembiayaanByCategory(effectiveKategori));

    const info: StatusKelulusanInfo = {
      noPendaftaran: obs.noPendaftaran,
      nisn: effectiveNisn,
      namaLengkap: obs.namaSiswa,
      asalSekolah: effectiveAsal,
      jalur: 'Jalur Reguler / Gelombang 1',
      status: newStatus,
      skorAkhir: obs.rataRata,
      pesanPengumuman: newStatus === 'LULUS' 
        ? `Selamat! Berdasarkan hasil evaluasi observasi siswa dan wawancara orang tua, ananda dinyatakan DITERIMA di SMPIT PONDOK DUTA TP 2027/2028.`
        : (newStatus === 'CADANGAN' 
          ? `Ananda berada pada posisi CADANGAN berdasarkan hasil evaluasi seleksi SPMB SMPIT Pondok Duta.`
          : `Mohon maaf, ananda belum memenuhi kuota penerimaan SMPIT Pondok Duta tahun ini.`),
      jadwalDaftarUlang: newStatus === 'LULUS' ? effectiveJadwal : '-',
      tanggalBatasPengunduranDiri: newStatus === 'LULUS' ? effectiveBatasUndurDiri : '-',
      kategoriPembiayaan: effectiveKategori,
      rincianBiaya: effectiveRincian,
      updatedAt: formatDateTimeWib(),
      statusKirimPesan: list[idx]?.statusKirimPesan || 'BELUM',
      statusCekSeleksi: list[idx]?.statusCekSeleksi || 'BELUM',
      statusUnduhSkhs: list[idx]?.statusUnduhSkhs || 'BELUM'
    };

    if (idx >= 0) {
      list[idx] = info;
    } else {
      list.push(info);
    }
    localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(list));
  },

  applyJadwalDaftarUlangToAllLulus(jadwal: string): { success: boolean; count: number; message: string } {
    const trimmed = (jadwal || '').trim() || '20 - 25 Januari 2027';
    const raw = localStorage.getItem(LOCAL_LULUS_KEY);
    const list: StatusKelulusanInfo[] = raw ? JSON.parse(raw) : [];
    let count = 0;
    const updated = list.map(item => {
      if (item.status === 'LULUS') {
        count++;
        return { ...item, jadwalDaftarUlang: trimmed };
      }
      return item;
    });
    localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(updated));

    // Update juga di observasi siswa
    const rawObs = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    if (rawObs) {
      try {
        const obsList: ObservasiSiswaData[] = JSON.parse(rawObs);
        const updatedObs = obsList.map(o => {
          if (o.rekomendasi === 'Diterima') {
            return { ...o, tanggalMaksimalDaftarUlang: trimmed };
          }
          return o;
        });
        localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify(updatedObs));
      } catch {
        // ignore
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      count,
      message: `Berhasil memperbarui jadwal daftar ulang (${trimmed}) untuk ${count} calon murid berstatus LULUS.`
    };
  },

  applyBatasPengunduranDiriToAllLulus(batasTanggal: string): { success: boolean; count: number; message: string } {
    const trimmed = (batasTanggal || '').trim() || '30 Juni 2027';
    this.setDefaultBatasPengunduranDiri(trimmed);
    const raw = localStorage.getItem(LOCAL_LULUS_KEY);
    const list: StatusKelulusanInfo[] = raw ? JSON.parse(raw) : [];
    let count = 0;
    const updated = list.map(item => {
      if (item.status === 'LULUS') {
        count++;
        return { ...item, tanggalBatasPengunduranDiri: trimmed };
      }
      return item;
    });
    localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(updated));

    const rawObs = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    if (rawObs) {
      try {
        const obsList: ObservasiSiswaData[] = JSON.parse(rawObs);
        const updatedObs = obsList.map(o => {
          if (o.rekomendasi === 'Diterima') {
            return { ...o, tanggalBatasPengunduranDiri: trimmed };
          }
          return o;
        });
        localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify(updatedObs));
      } catch {
        // ignore
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    return {
      success: true,
      count,
      message: `Berhasil memperbarui tanggal batas pengunduran diri (${trimmed}) untuk ${count} calon murid berstatus LULUS.`
    };
  },

  // --- DATABASE USER & AUTENTIKASI (MURNI DARI SHEET Akun_User DATABASE) ---
  getAllUsersFromDb(): UserAccount[] {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((u: any) => ({
        ...u,
        id: String(u.id || ''),
        kodePendaftaran: String(u.kodePendaftaran || '').trim(),
        namaSiswa: String(u.namaSiswa || '').trim(),
        namaOrangTua: String(u.namaOrangTua || '').trim(),
        sekolahAsal: String(u.sekolahAsal || '').trim(),
        nomorHp: formatPhoneNumberForWa(u.nomorHp) || String(u.nomorHp || '').trim(),
        emailOrangTua: String(u.emailOrangTua || '').trim(),
        role: (['admin', 'guru'].includes(String(u.role || '').trim().toLowerCase())
          ? String(u.role).trim().toLowerCase()
          : 'siswa') as 'siswa' | 'guru' | 'admin'
      }));
    } catch {
      return [];
    }
  },

  getUsers(): UserAccount[] {
    return this.getAllUsersFromDb().filter(u => u.role === 'siswa');
  },

  getPewawancaraAccounts(): UserAccount[] {
    return this.getAllUsersFromDb().filter(u => u.role === 'guru');
  },

  getAdminAccounts(): UserAccount[] {
    return this.getAllUsersFromDb().filter(u => u.role === 'admin');
  },

  getCurrentUser(): UserAccount | null {
    const raw = localStorage.getItem(LOCAL_CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  setCurrentUser(user: UserAccount | null): void {
    if (user) {
      localStorage.setItem(LOCAL_CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_CURRENT_USER_KEY);
    }
  },

  logoutUser(): void {
    localStorage.removeItem(LOCAL_CURRENT_USER_KEY);
  },

  // Pendaftaran Akun Siswa & Orang Tua Baru (Langsung tersimpan ke Database Spreadsheet)
  registerUser(payload: {
    namaSiswa: string;
    namaOrangTua: string;
    sekolahAsal: string;
    nomorHp: string;
    emailOrangTua: string;
  }): { success: boolean; kodePendaftaran: string; user: UserAccount; message: string } {
    const allUsers = this.getAllUsersFromDb();

    let uniqueCode = '';
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 100) {
      attempts++;
      uniqueCode = generateRandomKodePendaftaran();
      if (!allUsers.some(u => u.kodePendaftaran.toUpperCase() === uniqueCode.toUpperCase())) {
        isUnique = true;
      }
    }

    const normalizedWaPhone = formatPhoneNumberForWa(payload.nomorHp) || String(payload.nomorHp || '').trim();

    const newUser: UserAccount = {
      id: `USR-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      kodePendaftaran: uniqueCode,
      namaSiswa: payload.namaSiswa.trim(),
      namaOrangTua: payload.namaOrangTua.trim(),
      sekolahAsal: payload.sekolahAsal.trim(),
      nomorHp: normalizedWaPhone,
      emailOrangTua: payload.emailOrangTua.trim(),
      createdAt: formatDateTimeWib(),
      role: 'siswa'
    };

    allUsers.push(newUser);
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(allUsers));

    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];

    const newStudentData: DataSiswa = {
      id: `SISWA-${Date.now()}`,
      noPendaftaran: uniqueCode,
      createdAt: formatDateTimeWib(),
      namaLengkap: payload.namaSiswa.trim(),
      namaPanggilan: payload.namaSiswa.trim().split(' ')[0],
      nisn: '',
      jenisKelamin: 'Laki-laki',
      tempatLahir: '',
      tanggalLahir: '',
      agama: 'Islam',
      kewarganegaraan: 'Indonesia',
      anakNomorKe: 1,
      jumlahSaudaraKandung: 0,
      jumlahSaudaraTiri: 0,
      jumlahSaudaraAngkat: 0,
      bahasaSehariHari: 'Bahasa Indonesia',
      alamat: '',
      kelurahan: '',
      kecamatan: '',
      kotaKabupaten: '',
      nomorTelepon: normalizedWaPhone,
      nomorHandphone: normalizedWaPhone,
      bertempatTinggalPada: 'Orang Tua',
      jarakKeSekolahKm: '',
      saranaBerangkatSekolah: 'Motor',
      beratBadanKg: 0,
      tinggiBadanCm: 0,
      golonganDarah: 'O',
      penyakitBerat: '-',
      kelainanJasmani: '-',
      masukSebagai: 'Siswa Baru',
      asalSekolah: payload.sekolahAsal.trim(),
      nomorIjazah: '-',
      kegemaranKesenian: '-',
      kegemaranOlahraga: '-',
      kegemaranOrganisasi: '-',
      menerimaBeasiswa: '-',
      memenangkanKejuaraan: '-',
      namaAyah: payload.namaOrangTua.trim(),
      tempatTanggalLahirAyah: '',
      agamaAyah: 'Islam',
      kewarganegaraanAyah: 'Indonesia',
      pendidikanAyah: 'S1',
      pekerjaanAyah: '',
      penghasilanAyah: 'Rp. 5jt - Rp. 10jt',
      alamatAyah: '',
      noHpAyah: normalizedWaPhone,
      emailAyah: payload.emailOrangTua.trim(),
      statusPerkawinanAyah: 'Suami',
      namaIbu: payload.namaOrangTua.trim(),
      tempatTanggalLahirIbu: '',
      agamaIbu: 'Islam',
      kewarganegaraanIbu: 'Indonesia',
      pendidikanIbu: 'S1',
      pekerjaanIbu: '',
      penghasilanIbu: 'dibawah Rp. 5jt',
      alamatIbu: '',
      noHpIbu: normalizedWaPhone,
      emailIbu: payload.emailOrangTua.trim(),
      statusPerkawinanIbu: 'Istri'
    };

    siswaList.push(newStudentData);
    localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify(siswaList));

    // Sinkronisasi otomatis ke Google Spreadsheet jika GAS Web App sudah terhubung
    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      postToGas(gasUrl, {
        action: 'registerUser',
        user: newUser,
        siswa: newStudentData
      });
      this.setLastSyncTime();
    }

    this.setCurrentUser(newUser);

    return {
      success: true,
      kodePendaftaran: uniqueCode,
      user: newUser,
      message: `Pendaftaran akun berhasil! Kode pendaftaran Anda adalah ${uniqueCode}.`
    };
  },

  // Login dengan sinkronisasi langsung ke Database Google Spreadsheet terlebih dahulu bila belum tersinkronisasi
  async loginWithKodeAsync(kode: string): Promise<{ success: boolean; user?: UserAccount; message: string }> {
    const cleanKode = kode.trim().toUpperCase();
    if (!cleanKode) {
      return {
        success: false,
        message: 'Silakan masukkan Kode Akses Anda.'
      };
    }

    // Jika data user di browser masih kosong atau kode belum ditemukan, tarik data terbaru dari Database Spreadsheet
    const allUsers = this.getAllUsersFromDb();
    const existsLocally = allUsers.some(u => (u.kodePendaftaran || '').trim().toUpperCase() === cleanKode);
    if ((!existsLocally || allUsers.length === 0) && this.isLiveGasConfigured() && navigator.onLine) {
      await this.syncFromSpreadsheet();
    }

    return this.loginWithKode(cleanKode);
  },

  // Login membaca dari data Sheet Akun_User & Data_Siswa yang telah disinkronkan dari Database
  loginWithKode(kode: string): { success: boolean; user?: UserAccount; message: string } {
    const cleanKode = kode.trim().toUpperCase();
    if (!cleanKode) {
      return { 
        success: false, 
        message: 'Silakan masukkan Kode Akses Anda.' 
      };
    }

    // 1. Cek di daftar Admin dari Database (Sheet Akun_User)
    const adminList = this.getAdminAccounts();
    const foundAdmin = adminList.find(
      a => (a.kodePendaftaran || '').trim().toUpperCase() === cleanKode
    );

    if (foundAdmin) {
      const adminAccount: UserAccount = {
        ...foundAdmin,
        role: 'admin'
      };
      this.setCurrentUser(adminAccount);
      return {
        success: true,
        user: adminAccount,
        message: `Login berhasil! Selamat datang, ${adminAccount.namaSiswa}.`
      };
    }

    // 2. Cek di daftar Pewawancara/Guru dari Database (Sheet Akun_User)
    const pewawancaraList = this.getPewawancaraAccounts();
    const foundPewawancara = pewawancaraList.find(
      p => (p.kodePendaftaran || '').trim().toUpperCase() === cleanKode
    );

    if (foundPewawancara) {
      const guruAccount: UserAccount = {
        ...foundPewawancara,
        role: 'guru'
      };
      this.setCurrentUser(guruAccount);
      return {
        success: true,
        user: guruAccount,
        message: `Login berhasil! Selamat bertugas, ${guruAccount.namaSiswa}.`
      };
    }

    // 3. Cek di daftar Siswa dari Database (Sheet Akun_User atau Sheet Data_Siswa)
    const allUsers = this.getAllUsersFromDb();
    let found = allUsers.find(u => (u.kodePendaftaran || '').trim().toUpperCase() === cleanKode);

    if (!found) {
      const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
      const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
      const matchingSiswa = siswaList.find(s => (s.noPendaftaran || '').trim().toUpperCase() === cleanKode);
      if (matchingSiswa) {
        found = {
          id: `USR-${matchingSiswa.id || matchingSiswa.noPendaftaran}`,
          kodePendaftaran: matchingSiswa.noPendaftaran,
          namaSiswa: matchingSiswa.namaLengkap,
          namaOrangTua: matchingSiswa.namaAyah || matchingSiswa.namaIbu || 'Orang Tua',
          sekolahAsal: matchingSiswa.asalSekolah,
          nomorHp: matchingSiswa.nomorHandphone,
          emailOrangTua: matchingSiswa.emailAyah || matchingSiswa.emailIbu || '',
          createdAt: matchingSiswa.createdAt ? formatDateTimeWib(matchingSiswa.createdAt) : formatDateTimeWib(),
          role: 'siswa'
        };
        allUsers.push(found);
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(allUsers));
      }
    }

    if (!found) {
      return {
        success: false,
        message: `Kode "${cleanKode}" tidak ditemukan di database. Pastikan kode yang Anda masukkan sudah terdaftar di Google Spreadsheet.`
      };
    }

    const siswaAccount: UserAccount = {
      ...found,
      role: found.role || 'siswa'
    };

    this.setCurrentUser(siswaAccount);
    return {
      success: true,
      user: siswaAccount,
      message: `Login berhasil! Selamat datang, ${siswaAccount.namaSiswa}.`
    };
  },

  // =========================================================================
  // --- MANAJEMEN BUKU INDUK SISWA (DATA INDUK SEKOLAH TANPA JSON) ---
  // =========================================================================

  getDataIndukList(): DataIndukSiswa[] {
    const raw = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
    const parsed: DataIndukSiswa[] = raw ? JSON.parse(raw) : [];
    return deduplicateDataIndukByNo(parsed);
  },

  async saveDataIndukList(list: DataIndukSiswa[]): Promise<{ success: boolean; message: string }> {
    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    const gasUrl = this.getGasUrl();
    const appSettings = this.getAppSettings();
    if (gasUrl && navigator.onLine) {
      const res = await postToGas(gasUrl, {
        action: 'saveDataInduk',
        dataIndukList: list,
        driveFolderUrl: appSettings.driveFolderUrl,
        menuFolder: 'Data Induk'
      });
      this.setLastSyncTime();
      if (res && res.success) {
        if (res.pdfLinksMap && typeof res.pdfLinksMap === 'object') {
          const merged = list.map((item) => {
            const key = String(item.noPendaftaran || '').trim().toUpperCase();
            const link = res.pdfLinksMap[key];
            return link ? { ...item, linkPdfBukuInduk: link } : item;
          });
          localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(merged));
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('spmb_db_updated'));
          }
        }
        return {
          success: true,
          message: res.message || 'Data Induk Sekolah berhasil disimpan dan tersinkronisasi ke Google Spreadsheet!'
        };
      }
    }

    return {
      success: true,
      message: 'Data Induk Sekolah tersimpan secara lokal. Hubungkan Web App GAS untuk sinkronisasi cloud.'
    };
  },

  getBukuIndukF4SyncSignature(item: DataIndukSiswa): string {
    const cleanNo = String(item.noPendaftaran || '').trim().toUpperCase();
    const cleanNis = String(item.nis || '').trim();
    const hasilOrtu = this.getHasilWawancaraOrtu(item.noPendaftaran, item.namaLengkap);
    const obsSiswa = this.getObservasiSiswa(item.noPendaftaran, item.namaLengkap);
    const ortuLen = Array.isArray(hasilOrtu?.jsonAnswers) ? hasilOrtu!.jsonAnswers.length : 0;
    const obsScore = obsSiswa ? `${obsSiswa.totalSkor || 0}_${obsSiswa.nilaiPsikotes || 0}` : '0';
    return `F4V3_HD_${cleanNo}_${cleanNis}_${ortuLen}_${obsScore}`;
  },

  isBukuIndukF4PdfSynced(item: DataIndukSiswa): boolean {
    if (!item.linkPdfBukuInduk || !item.linkPdfBukuInduk.includes('drive.google.com')) {
      return false;
    }
    try {
      const raw = localStorage.getItem('spmb_buku_induk_f4_drive_synced_v2');
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      const cleanNo = String(item.noPendaftaran || '').trim().toUpperCase();
      return map[cleanNo] === this.getBukuIndukF4SyncSignature(item);
    } catch {
      return false;
    }
  },

  markBukuIndukF4PdfSynced(item: DataIndukSiswa): void {
    try {
      const raw = localStorage.getItem('spmb_buku_induk_f4_drive_synced_v2');
      const map: Record<string, string> = raw ? JSON.parse(raw) : {};
      const cleanNo = String(item.noPendaftaran || '').trim().toUpperCase();
      if (cleanNo) {
        map[cleanNo] = this.getBukuIndukF4SyncSignature(item);
        localStorage.setItem('spmb_buku_induk_f4_drive_synced_v2', JSON.stringify(map));
      }
    } catch {
      // Abaikan quota warning
    }
  },

  async saveBukuIndukPdfToDrive(
    item: DataIndukSiswa,
    pdfBase64?: string,
    options?: { silent?: boolean }
  ): Promise<{ success: boolean; pdfUrl: string; folderPath?: string; message: string }> {
    const gasUrl = this.getGasUrl();
    const appSettings = this.getAppSettings();
    if (!gasUrl || !navigator.onLine) {
      return {
        success: false,
        pdfUrl: item.linkPdfBukuInduk || '',
        message: 'Koneksi cloud GAS sedang offline. Pastikan internet aktif untuk menyimpan PDF ke Google Drive.'
      };
    }

    const executePdfSave = async (updateLoading?: (title: string, subtitle?: string) => void) => {
      let finalPdfBase64 = pdfBase64 || '';
      if (!finalPdfBase64 && typeof window !== 'undefined' && typeof document !== 'undefined') {
        try {
          updateLoading?.(
            `Menyiapkan PDF Buku Induk (${item.namaLengkap || item.noPendaftaran})...`,
            'Sedang merender dokumen F4 beserta Lampiran 1 & 2. Mohon tunggu dan jangan klik layar.'
          );
          const { generateBukuIndukPdfBase64 } = await import('../pages/dashboard/BukuIndukPrintView');
          const generated = await generateBukuIndukPdfBase64(item);
          finalPdfBase64 = generated.pdfBase64 || '';
        } catch (genErr) {
          console.warn('Gagal merender PDF Buku Induk F4 di client:', genErr);
        }
      }

      updateLoading?.(
        `Mengunggah PDF Buku Induk (${item.namaLengkap || item.noPendaftaran}) ke Google Drive...`,
        'Menyimpan file PDF ke Drive dan mencatat link ke database. Mohon tunggu hingga selesai.'
      );

      const res = await postToGas(
        gasUrl,
        {
          action: 'saveBukuIndukPdf',
          item,
          driveFolderUrl: appSettings.driveFolderUrl,
          menuFolder: 'Data Induk',
          pdfBase64: finalPdfBase64
        },
        { silent: true }
      );

      if (res && res.success && res.pdfUrl) {
        const cleanTarget = String(item.noPendaftaran || '').trim().toUpperCase();
        const list = this.getDataIndukList();
        const updated = list.map((d) =>
          String(d.noPendaftaran || '').trim().toUpperCase() === cleanTarget
            ? { ...d, linkPdfBukuInduk: res.pdfUrl, updatedAt: formatDateTimeWib() }
            : d
        );
        localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(updated));
        if (finalPdfBase64) {
          this.markBukuIndukF4PdfSynced({ ...item, linkPdfBukuInduk: res.pdfUrl });
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('spmb_db_updated'));
        }
        this.setLastSyncTime();
        return {
          success: true,
          pdfUrl: res.pdfUrl,
          folderPath: res.folderPath || `${getAcademicYearFolderCode()}/Data Induk`,
          message:
            res.message ||
            `PDF Buku Induk (Kertas F4 Lengkap + Lampiran 1 & 2) berhasil disimpan ke Folder Drive (${res.folderPath || `${getAcademicYearFolderCode()}/Data Induk`}) dan link tercatat di Sheet Data Induk Sekolah!`
        };
      }

      return {
        success: false,
        pdfUrl: item.linkPdfBukuInduk || '',
        message:
          res?.message ||
          'Gagal menyimpan PDF Buku Induk ke Drive. Pastikan kode Google Apps Script terbaru sudah di-Deploy Ulang.'
      };
    };

    if (options?.silent) {
      return executePdfSave();
    }
    return withGlobalLoading(
      `Menyiapkan PDF Buku Induk (${item.namaLengkap || item.noPendaftaran})...`,
      (update) => executePdfSave(update)
    );
  },

  async updateStudentNis(noPendaftaran: string, nis: string): Promise<{ success: boolean; pdfUrl?: string; message: string }> {
    const cleanTarget = String(noPendaftaran || '').trim().toUpperCase();
    const list = this.getDataIndukList();
    const idx = list.findIndex(d => String(d.noPendaftaran || '').trim().toUpperCase() === cleanTarget);
    if (idx === -1) {
      return { success: false, message: 'Data siswa belum tercatat di Buku Induk Sekolah.' };
    }

    list[idx] = {
      ...list[idx],
      nis: nis.trim(),
      updatedAt: formatDateTimeWib()
    };

    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    const gasUrl = this.getGasUrl();
    const appSettings = this.getAppSettings();
    let updatedPdfUrl = list[idx].linkPdfBukuInduk || '';
    if (gasUrl && navigator.onLine) {
      await withGlobalLoading('Menyimpan NIS & Memperbarui PDF Buku Induk...', async (update) => {
        await postToGas(
          gasUrl,
          {
            action: 'updateNis',
            noPendaftaran: list[idx].noPendaftaran,
            nis: nis.trim(),
            driveFolderUrl: appSettings.driveFolderUrl
          },
          { silent: true }
        );
        update(
          `Memperbarui PDF Buku Induk (${list[idx].namaLengkap})...`,
          'Sedang menyimpan PDF Buku Induk F4 terbaru dengan NIS ke Google Drive.'
        );
        // Render ulang & unggah PDF Buku Induk F4 (Buku Induk + Lampiran 1 + Lampiran 2) dengan NIS terbaru
        const pdfRes = await this.saveBukuIndukPdfToDrive(list[idx], undefined, { silent: true });
        if (pdfRes && pdfRes.success && pdfRes.pdfUrl) {
          updatedPdfUrl = pdfRes.pdfUrl;
        }
      });
      this.setLastSyncTime();
    }

    return {
      success: true,
      pdfUrl: updatedPdfUrl,
      message: `Nomor Induk Siswa (NIS: ${nis.trim()}) untuk ${list[idx].namaLengkap} berhasil disimpan & PDF Buku Induk F4 di Google Drive diperbarui!`
    };
  },

  async copyLulusToDataInduk(noPendaftaranList: string[]): Promise<{
    count: number;
    added: DataIndukSiswa[];
    pdfGeneratedCount?: number;
    folderPath?: string;
    message: string;
  }> {
    const currentInduk = this.getDataIndukList();
    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
    const added: DataIndukSiswa[] = [];

    noPendaftaranList.forEach(noPend => {
      const cleanNo = String(noPend || '').trim().toUpperCase();
      if (!cleanNo) return;
      const st = siswaList.find(s => String(s.noPendaftaran || '').trim().toUpperCase() === cleanNo) || this.getSiswaByNo(cleanNo);
      if (st) {
        const existingIdx = currentInduk.findIndex(d => String(d.noPendaftaran || '').trim().toUpperCase() === cleanNo);
        const nextUrut = existingIdx >= 0 ? (currentInduk[existingIdx].noUrut || existingIdx + 1) : (currentInduk.length + 1);
        const converted = convertDataSiswaToDataInduk(st, existingIdx >= 0 ? currentInduk[existingIdx].nis : '', nextUrut);

        if (existingIdx >= 0) {
          currentInduk[existingIdx] = {
            ...converted,
            nis: currentInduk[existingIdx].nis || converted.nis,
            noUrut: currentInduk[existingIdx].noUrut || nextUrut,
            linkPdfBukuInduk: currentInduk[existingIdx].linkPdfBukuInduk || ''
          };
          added.push(currentInduk[existingIdx]);
        } else {
          currentInduk.push(converted);
          added.push(converted);
        }
      }
    });

    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(currentInduk));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    const gasUrl = this.getGasUrl();
    const appSettings = this.getAppSettings();
    let pdfGeneratedCount = 0;
    let folderPath = `${getAcademicYearFolderCode()}/Data Induk`;

    if (gasUrl && navigator.onLine) {
      await withGlobalLoading('Menyalin Data Murid ke Buku Induk...', async (update) => {
        // 1. Simpan baris data ke Sheet Data Induk Sekolah terlebih dahulu
        await postToGas(
          gasUrl,
          {
            action: 'saveDataInduk',
            dataIndukList: currentInduk,
            driveFolderUrl: appSettings.driveFolderUrl,
            menuFolder: 'Data Induk'
          },
          { silent: true }
        );

        // 2. Render & unggah PDF Buku Induk F4 (persis seperti Preview: Buku Induk + Lampiran 1 + Lampiran 2) untuk setiap murid yang baru dipindahkan
        for (let i = 0; i < added.length; i++) {
          const addedItem = added[i];
          update(
            `Menyimpan PDF Buku Induk (${i + 1}/${added.length})...`,
            `Sedang memproses dokumen F4 untuk ${addedItem.namaLengkap}. Mohon jangan klik layar atau menekan keyboard.`
          );
          const pdfRes = await this.saveBukuIndukPdfToDrive(addedItem, undefined, { silent: true });
          if (pdfRes && pdfRes.success && pdfRes.pdfUrl) {
            pdfGeneratedCount++;
            if (pdfRes.folderPath) folderPath = pdfRes.folderPath;
          }
        }
      });
      this.setLastSyncTime();
    }

    return {
      count: added.length,
      added,
      pdfGeneratedCount,
      folderPath,
      message:
        pdfGeneratedCount > 0
          ? `Alhamdulillah! ${added.length} data murid lulus berhasil dipindahkan ke Buku Induk Sekolah, ${pdfGeneratedCount} file PDF Buku Induk (Kertas F4 + Lampiran 1 & 2) otomatis tersimpan ke Google Drive (${folderPath}), dan link PDF tercatat di Sheet Data Induk Sekolah.`
          : `Alhamdulillah! ${added.length} data siswa lulus berhasil disalin ke Data Induk Sekolah (kolom lengkap tanpa JSON).`
    };
  },

  async removeFromDataInduk(noPendaftaran: string): Promise<{ success: boolean; message: string }> {
    const cleanTarget = String(noPendaftaran || '').trim().toUpperCase();
    const list = this.getDataIndukList();
    const filtered = list.filter(d => String(d.noPendaftaran || '').trim().toUpperCase() !== cleanTarget);
    const renumbered = filtered.map((item, idx) => ({ ...item, noUrut: idx + 1 }));

    const gasUrl = this.getGasUrl();
    if (gasUrl && navigator.onLine) {
      const res = await postToGas(gasUrl, {
        action: 'deleteDataInduk',
        noPendaftaran: cleanTarget
      });

      if (res && res.success) {
        localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(renumbered));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('spmb_db_updated'));
          window.dispatchEvent(new Event('storage'));
        }
        this.setLastSyncTime();
        return {
          success: true,
          message: res.message || 'Data murid berhasil dihapus dari Buku Induk dan Sheet "Data Induk Sekolah".'
        };
      }

      const errMsg = String(res?.message || '');
      if (errMsg.toLowerCase().includes('action tidak dikenali')) {
        return {
          success: false,
          message:
            'Gagal menghapus baris di Sheet "Data Induk Sekolah" karena kode Web App Google Apps Script Anda masih versi lama. Silakan buka Pengaturan Database (GAS), salin kode Apps Script terbaru, lalu lakukan Deploy Ulang (Versi Baru) di Google Apps Script.'
        };
      }

      return {
        success: false,
        message:
          errMsg ||
          'Gagal menghapus data dari Sheet "Data Induk Sekolah". Periksa koneksi internet atau status Web App GAS Anda.'
      };
    }

    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(renumbered));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
      window.dispatchEvent(new Event('storage'));
    }

    return {
      success: true,
      message: 'Siswa dihapus dari penyimpanan lokal. Hubungkan Web App GAS untuk menghapus di Google Spreadsheet.'
    };
  },

  async autoGenerateNis(prefix = getAcademicYearFolderCode(), startNumber = 1): Promise<{
    success: boolean;
    updatedCount: number;
    message: string;
  }> {
    const list = this.getDataIndukList();
    if (list.length === 0) {
      return {
        success: false,
        updatedCount: 0,
        message: 'Belum ada data murid di Buku Induk Sekolah. Silakan salin murid lulus seleksi terlebih dahulu.'
      };
    }

    // 1. Buat salinan sementara untuk menghitung urutan penomoran NIS:
    // a. Kelompok Jenis Kelamin: Laki-laki (Ikhwan) terlebih dahulu, kemudian Perempuan (Akhwat)
    // b. Di dalam masing-masing kelompok jenis kelamin, diurutkan menurut abjad Nama Lengkap (A - Z)
    const lakiList: DataIndukSiswa[] = [];
    const perempuanList: DataIndukSiswa[] = [];
    const othersList: DataIndukSiswa[] = [];

    list.forEach(item => {
      const jk = (item.jenisKelamin || '').trim().toLowerCase();
      if (jk === 'l' || jk.startsWith('laki') || jk === 'pria' || jk === 'ikhwan') {
        lakiList.push(item);
      } else if (jk === 'p' || jk.startsWith('perempuan') || jk === 'wanita' || jk === 'akhwat') {
        perempuanList.push(item);
      } else {
        othersList.push(item);
      }
    });

    const sortByName = (a: DataIndukSiswa, b: DataIndukSiswa) => {
      return (a.namaLengkap || '').trim().localeCompare((b.namaLengkap || '').trim(), 'id', { sensitivity: 'base' });
    };

    lakiList.sort(sortByName);
    perempuanList.sort(sortByName);
    othersList.sort(sortByName);

    const sortedForNis = [...lakiList, ...perempuanList, ...othersList];

    // 2. Berikan nomor urut NIS secara sekuensial kepada murid yang telah diurutkan berdasarkan jenis kelamin dan abjad
    const nisAssignmentMap: Record<string, string> = {};
    let currentCounter = startNumber;

    sortedForNis.forEach((item) => {
      const formattedNum = String(currentCounter).padStart(3, '0');
      const generatedNis = `${prefix}${formattedNum}`;
      currentCounter++;
      const key = item.noPendaftaran ? item.noPendaftaran.trim().toUpperCase() : item.id;
      if (key) {
        nisAssignmentMap[key] = generatedNis;
      }
    });

    // 3. Terapkan nomor NIS ke database DENGAN TETAP MEMPERTAHANKAN POSISI / URUTAN ASLI DATABASE
    // Posisi baris murid di database TIDAK BERUBAH dan No Urut baris tetap berurutan 1, 2, 3...
    const updatedDatabaseList = list.map((item, idx) => {
      const key = item.noPendaftaran ? item.noPendaftaran.trim().toUpperCase() : item.id;
      const assignedNis = (key && nisAssignmentMap[key]) ? nisAssignmentMap[key] : (item.nis || `${prefix}${String(startNumber + idx).padStart(3, '0')}`);
      return {
        ...item,
        noUrut: idx + 1, // No Urut baris tetap konsisten mengikuti urutan baris database
        nis: assignedNis,
        updatedAt: formatDateTimeWib()
      };
    });

    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify(updatedDatabaseList));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
      window.dispatchEvent(new Event('storage'));
    }

    const gasUrl = this.getGasUrl();
    const appSettings = this.getAppSettings();
    if (gasUrl && navigator.onLine) {
      await withGlobalLoading('Menyimpan NIS Massal ke Database...', async (update) => {
        await postToGas(
          gasUrl,
          {
            action: 'saveDataInduk',
            dataIndukList: updatedDatabaseList,
            driveFolderUrl: appSettings.driveFolderUrl,
            menuFolder: 'Data Induk'
          },
          { silent: true }
        );
        // Render & perbarui PDF Buku Induk F4 di Google Drive untuk seluruh murid yang NIS-nya diperbarui
        for (let i = 0; i < updatedDatabaseList.length; i++) {
          const item = updatedDatabaseList[i];
          update(
            `Memperbarui PDF Buku Induk (${i + 1}/${updatedDatabaseList.length})...`,
            `Sedang memproses dokumen F4 untuk ${item.namaLengkap}. Mohon jangan klik layar atau menekan keyboard.`
          );
          await this.saveBukuIndukPdfToDrive(item, undefined, { silent: true });
        }
      });
      this.setLastSyncTime();
    }

    return {
      success: true,
      updatedCount: updatedDatabaseList.length,
      message: `Alhamdulillah! Berhasil men-generate Nomor Induk Siswa (NIS) untuk ${updatedDatabaseList.length} murid & memperbarui PDF Buku Induk F4 di Google Drive.`
    };
  },

  async syncDataIndukToSpreadsheet(): Promise<{ success: boolean; message: string }> {
    const gasUrl = this.getGasUrl();
    if (!gasUrl) {
      return { success: false, message: 'URL Web App GAS belum dikonfigurasi.' };
    }
    const list = this.getDataIndukList();
    const appSettings = this.getAppSettings();
    return withGlobalLoading('Menyinkronkan Buku Induk ke Database...', async (update) => {
      const res = await postToGas(
        gasUrl,
        {
          action: 'saveDataInduk',
          dataIndukList: list,
          replaceAll: true,
          driveFolderUrl: appSettings.driveFolderUrl,
          menuFolder: 'Data Induk'
        },
        { silent: true }
      );
      if (res && res.success) {
        let pdfCount = 0;
        let folderPath = `${getAcademicYearFolderCode()}/Data Induk`;
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          update(
            `Menyimpan PDF Buku Induk (${i + 1}/${list.length})...`,
            `Sedang memperbarui PDF F4 untuk ${item.namaLengkap} di Google Drive.`
          );
          const pdfRes = await this.saveBukuIndukPdfToDrive(item, undefined, { silent: true });
          if (pdfRes && pdfRes.success) {
            pdfCount++;
            if (pdfRes.folderPath) folderPath = pdfRes.folderPath;
          }
        }
        this.setLastSyncTime();
        return {
          success: true,
          message:
            pdfCount > 0
              ? `Berhasil menyinkronkan ${list.length} data ke Sheet 'Data Induk Sekolah' & memperbarui ${pdfCount} PDF Buku Induk (Kertas F4 + Lampiran 1 & 2) di Folder Drive (${folderPath})!`
              : res.message || `Berhasil menyinkronkan ${list.length} data ke Sheet 'Data Induk Sekolah'!`
        };
      }
      return {
        success: false,
        message: res?.message || 'Gagal menyinkronkan ke Sheet Data Induk Sekolah.'
      };
    });
  },

  // =========================================================================
  // --- FITUR INFORMASI KELULUSAN VIA WHATSAPP (ACUAN NOMOR REGISTRASI AKUN) ---
  // =========================================================================

  getWaLogs(): Record<string, { sentAt?: string; sentBy?: string; cekSeleksiAt?: string; unduhSkhsAt?: string; customPhone?: string }> {
    try {
      const raw = localStorage.getItem(LOCAL_WA_LOGS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      const normalized: Record<string, { sentAt?: string; sentBy?: string; cekSeleksiAt?: string; unduhSkhsAt?: string; customPhone?: string }> = {};
      Object.keys(parsed || {}).forEach((k) => {
        const cleanK = k.trim().toUpperCase();
        normalized[cleanK] = {
          ...(normalized[cleanK] || {}),
          ...(parsed[k] || {})
        };
      });
      return normalized;
    } catch {
      return {};
    }
  },

  saveWaLogs(logs: Record<string, { sentAt?: string; sentBy?: string; cekSeleksiAt?: string; unduhSkhsAt?: string; customPhone?: string }>) {
    localStorage.setItem(LOCAL_WA_LOGS_KEY, JSON.stringify(logs));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }
  },

  /**
   * Memperbarui 3 kolom status pengumuman (Status Kirim Pesan, Status Cek Seleksi, Status Unduh SKHS)
   * secara per-baris mengikuti baris siswa di Sheet "Kelulusan" (bukan JSON 1 sel).
   */
  syncSingleStudentStatusToKelulusan(
    noPendaftaran: string,
    updates: {
      statusKirimPesan?: string;
      statusCekSeleksi?: string;
      statusUnduhSkhs?: string;
    }
  ) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key || key === '-') return;

    const rawLulus = localStorage.getItem(LOCAL_LULUS_KEY);
    const kelulusanList: StatusKelulusanInfo[] = rawLulus ? JSON.parse(rawLulus) : [];
    const idx = kelulusanList.findIndex(k => (k.noPendaftaran || '').trim().toUpperCase() === key);

    // Hanya perbarui jika siswa memang sudah terdaftar di Sheet Kelulusan
    if (idx >= 0) {
      const current = kelulusanList[idx];
      kelulusanList[idx] = {
        ...current,
        statusKirimPesan: updates.statusKirimPesan !== undefined ? updates.statusKirimPesan : (current.statusKirimPesan || 'BELUM'),
        statusCekSeleksi: updates.statusCekSeleksi !== undefined ? updates.statusCekSeleksi : (current.statusCekSeleksi || 'BELUM'),
        statusUnduhSkhs: updates.statusUnduhSkhs !== undefined ? updates.statusUnduhSkhs : (current.statusUnduhSkhs || 'BELUM'),
        updatedAt: formatDateTimeWib()
      };
      localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify(kelulusanList));
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('spmb_db_updated'));
    }

    const gasUrl = this.getGasUrl();
    if (gasUrl && typeof navigator !== 'undefined' && navigator.onLine) {
      postToGas(
        gasUrl,
        {
          action: 'updateStatusPengumuman',
          noPendaftaran: key,
          ...updates
        },
        { silent: true }
      ).catch(() => {});
    }
  },

  markWaSent(noPendaftaran: string, sentBy: string = 'Panitia SPMB') {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key) return;
    const nowWib = formatDateTimeWib();
    const sheetVal = formatStatusPengumumanForSheet(true, nowWib);
    const logs: Record<string, any> = this.getWaLogs();
    logs[key] = {
      ...(logs[key] || {}),
      sentAt: nowWib,
      sentBy,
      updatedAtMs: Date.now()
    };
    this.saveWaLogs(logs);
    this.syncSingleStudentStatusToKelulusan(key, { statusKirimPesan: sheetVal });
  },

  unmarkWaSent(noPendaftaran: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key) return;
    const logs: Record<string, any> = this.getWaLogs();
    if (logs[key]) {
      delete logs[key].sentAt;
      logs[key].updatedAtMs = Date.now();
      this.saveWaLogs(logs);
    }
    this.syncSingleStudentStatusToKelulusan(key, { statusKirimPesan: 'BELUM' });
  },

  markCekSeleksi(noPendaftaran: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key || key === '-') return;
    const logs: Record<string, any> = this.getWaLogs();
    const existingTime = logs[key]?.cekSeleksiAt ? formatDateTimeWib(logs[key].cekSeleksiAt) : formatDateTimeWib();
    const sheetVal = formatStatusPengumumanForSheet(true, existingTime);
    logs[key] = {
      ...(logs[key] || {}),
      cekSeleksiAt: existingTime,
      updatedAtMs: Date.now()
    };
    this.saveWaLogs(logs);
    this.syncSingleStudentStatusToKelulusan(key, { statusCekSeleksi: sheetVal });
  },

  unmarkCekSeleksi(noPendaftaran: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key) return;
    const logs: Record<string, any> = this.getWaLogs();
    if (logs[key]) {
      delete logs[key].cekSeleksiAt;
      logs[key].updatedAtMs = Date.now();
      this.saveWaLogs(logs);
    }
    this.syncSingleStudentStatusToKelulusan(key, { statusCekSeleksi: 'BELUM' });
  },

  markUnduhSkhs(noPendaftaran: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key || key === '-') return;
    const logs: Record<string, any> = this.getWaLogs();
    const nowWib = formatDateTimeWib();
    const cekTime = logs[key]?.cekSeleksiAt ? formatDateTimeWib(logs[key].cekSeleksiAt) : nowWib;
    const sheetCekVal = formatStatusPengumumanForSheet(true, cekTime);
    const sheetUnduhVal = formatStatusPengumumanForSheet(true, nowWib);
    logs[key] = {
      ...(logs[key] || {}),
      cekSeleksiAt: cekTime,
      unduhSkhsAt: nowWib,
      updatedAtMs: Date.now()
    };
    this.saveWaLogs(logs);
    this.syncSingleStudentStatusToKelulusan(key, {
      statusCekSeleksi: sheetCekVal,
      statusUnduhSkhs: sheetUnduhVal
    });
  },

  unmarkUnduhSkhs(noPendaftaran: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    if (!key) return;
    const logs: Record<string, any> = this.getWaLogs();
    if (logs[key]) {
      delete logs[key].unduhSkhsAt;
      logs[key].updatedAtMs = Date.now();
      this.saveWaLogs(logs);
    }
    this.syncSingleStudentStatusToKelulusan(key, { statusUnduhSkhs: 'BELUM' });
  },

  updateCustomWaPhone(noPendaftaran: string, newPhone: string) {
    const key = (noPendaftaran || '').trim().toUpperCase();
    const normalized = formatPhoneNumberForWa(newPhone) || String(newPhone || '').trim();
    const logs = this.getWaLogs();
    logs[key] = {
      ...(logs[key] || {}),
      customPhone: normalized
    };
    this.saveWaLogs(logs);

    // Jika akun user ada, sinkronkan juga ke Akun User lokal & Spreadsheet agar konsisten dengan kode negara 62
    const allUsers = this.getAllUsersFromDb();
    const uIdx = allUsers.findIndex(u => String(u.kodePendaftaran || '').trim().toUpperCase() === noPendaftaran.trim().toUpperCase());
    if (uIdx >= 0) {
      allUsers[uIdx].nomorHp = normalized;
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(allUsers));

      const gasUrl = this.getGasUrl();
      if (gasUrl && typeof navigator !== 'undefined' && navigator.onLine) {
        postToGas(gasUrl, {
          action: 'registerUser',
          user: allUsers[uIdx]
        });
      }
    }
  },

  getWaTemplate(): string {
    const saved = localStorage.getItem(LOCAL_WA_TEMPLATE_KEY);
    if (
      !saved ||
      saved.includes('DITERIMA / LULUS') ||
      saved.includes('Status Hasil Seleksi') ||
      saved.includes('kelulusan ananda') ||
      saved.includes('SKL-nya') ||
      saved.includes('Duta Mekar') ||
      saved.includes('Duta Indah') ||
      saved.includes('Jika siswa') ||
      saved.includes('di-download') ||
      saved.includes('download') ||
      !saved.includes('Surat Keterangan Hasil Seleksi')
    ) {
      localStorage.setItem(LOCAL_WA_TEMPLATE_KEY, DEFAULT_WA_PENGUMUMAN_TEMPLATE);
      return DEFAULT_WA_PENGUMUMAN_TEMPLATE;
    }
    return saved;
  },

  saveWaTemplate(template: string) {
    if (template && template.trim()) {
      localStorage.setItem(LOCAL_WA_TEMPLATE_KEY, template.trim());
    } else {
      localStorage.removeItem(LOCAL_WA_TEMPLATE_KEY);
    }
  },

  resetWaTemplate() {
    localStorage.removeItem(LOCAL_WA_TEMPLATE_KEY);
  },

  /**
   * Menghasilkan teks pesan WhatsApp Pengumuman resmi SMPIT Pondok Duta.
   * Melampirkan data siswa, nomor pendaftaran, dan cara pengecekan hasil seleksi di website.
   * PENTING: Di pesan WA TIDAK ADA informasi lulus / tidak lulus (orang tua mengecek mandiri di website).
   */
  buildWaMessage(item: MuridLulusWaItem, customBaseUrl?: string, customTemplate?: string): string {
    const tpl = customTemplate || this.getWaTemplate();
    const origin = customBaseUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://smpitpondokduta.sch.id');
    const directLink = `${origin}/?tab=cek-kelulusan&no=${encodeURIComponent(item.noPendaftaran)}`;
    const websiteUrl = `${origin}/?tab=cek-kelulusan`;
    const tahunPelajaran = getAcademicYear();

    return tpl
      .replace(/{tahunPelajaran}/g, tahunPelajaran)
      .replace(/{namaLengkap}/g, item.namaLengkap || 'Calon Murid')
      .replace(/{namaPanggilan}/g, item.namaPanggilan || (item.namaLengkap ? item.namaLengkap.split(' ')[0] : ''))
      .replace(/{noPendaftaran}/g, item.noPendaftaran)
      .replace(/{nisn}/g, item.nisn || '-')
      .replace(/{asalSekolah}/g, item.asalSekolah || '-')
      .replace(/{jadwalDaftarUlang}/g, item.jadwalDaftarUlang || '20 - 25 Januari 2027')
      .replace(/{directLink}/g, directLink)
      .replace(/{websiteUrl}/g, websiteUrl)
      .replace(/{namaAkunOrtu}/g, item.namaAkunOrtu || 'Orang Tua / Wali');
  },

  /**
   * Mengambil daftar calon murid pada Menu Pengumuman.
   * MURNI MENGIKUTI ISI SHEET "Kelulusan":
   * Hanya menampilkan calon murid yang sudah dinyatakan diterima/lulus (atau sudah ditetapkan hasil seleksinya) oleh guru di Sheet Kelulusan.
   * Jika data siswa belum dinyatakan diterima/lulus oleh guru di Sheet Kelulusan, TIDAK ditampilkan di menu Pengumuman.
   */
  getMuridPengumumanWaList(): MuridLulusWaItem[] {
    const allUsers = this.getAllUsersFromDb();
    const rawSiswa = localStorage.getItem(LOCAL_SISWA_KEY);
    const siswaList: DataSiswa[] = rawSiswa ? JSON.parse(rawSiswa) : [];
    const rawLulus = localStorage.getItem(LOCAL_LULUS_KEY);
    const kelulusanList: StatusKelulusanInfo[] = rawLulus ? JSON.parse(rawLulus) : [];
    const rawObs = localStorage.getItem(LOCAL_OBS_SISWA_KEY);
    const obsList: ObservasiSiswaData[] = rawObs ? JSON.parse(rawObs) : [];
    const rawInduk = localStorage.getItem(LOCAL_DATA_INDUK_KEY);
    const indukList: DataIndukSiswa[] = rawInduk ? JSON.parse(rawInduk) : [];
    const waLogs = this.getWaLogs();

    const cleanKey = (str: unknown) => String(str || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cleanName = (str: unknown) => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');

    const seenNo = new Set<string>();
    const result: MuridLulusWaItem[] = [];

    // Murni mengikuti isi Sheet Kelulusan (hanya yang sudah dinyatakan diterima/lulus oleh guru)
    kelulusanList.forEach(k => {
      const noPend = String(k.noPendaftaran || '').trim().toUpperCase();
      if (!noPend || seenNo.has(noPend)) return;

      const statusUpper = String(k.status || '').trim().toUpperCase();
      // Jika belum dinyatakan diterima/lulus oleh guru (misal masih PROSES_SELEKSI atau kosong), jangan tampilkan di menu Pengumuman
      const isDeclaredLulus = statusUpper === 'LULUS' || statusUpper === 'DITERIMA';
      if (!isDeclaredLulus) return;

      seenNo.add(noPend);

      const st = siswaList.find(s => String(s.noPendaftaran || '').trim().toUpperCase() === noPend);
      const di = indukList.find(d => String(d.noPendaftaran || '').trim().toUpperCase() === noPend);
      const obs = obsList.find(o => String(o.noPendaftaran || '').trim().toUpperCase() === noPend);
      const log = waLogs[noPend];

      const resolvedNama = String(k.namaLengkap || st?.namaLengkap || di?.namaLengkap || obs?.namaSiswa || noPend).trim();
      const resolvedPanggilan = String(st?.namaPanggilan || (resolvedNama ? resolvedNama.split(' ')[0] : '')).trim();
      const resolvedNisn = String(
        (k.nisn && k.nisn !== '-') ? k.nisn : (st?.nisn || di?.nisn || obs?.nisn || '-')
      ).trim();
      const resolvedAsal = String(
        (k.asalSekolah && k.asalSekolah !== '-') ? k.asalSekolah : (st?.asalSekolah || di?.asalSekolah || obs?.asalSekolah || '-')
      ).trim();
      const resolvedJadwal = String(
        (k.jadwalDaftarUlang && k.jadwalDaftarUlang !== '-') ? k.jadwalDaftarUlang : (obs?.tanggalMaksimalDaftarUlang || '20 - 25 Januari 2027')
      ).trim();

      // Pencocokan pintar ke akun pendaftaran user pertama kali (Sheet Users)
      const targetCodeClean = cleanKey(noPend);
      const targetNameClean = cleanName(resolvedNama);

      const userAcc = allUsers.find(u => {
        if (u.role && u.role !== 'siswa') return false;
        const uCode = String(u.kodePendaftaran || '').trim().toUpperCase();
        if (uCode && (uCode === noPend || cleanKey(uCode) === targetCodeClean)) return true;
        const uName = cleanName(u.namaSiswa);
        if (uName && targetNameClean && uName === targetNameClean) return true;
        return false;
      });

      const nomorHpUserAwal = formatPhoneNumberForWa(userAcc?.nomorHp);
      const customOverride = formatPhoneNumberForWa(log?.customPhone);
      const fallbackPhone = formatPhoneNumberForWa(
        st?.nomorHandphone || st?.noHpAyah || st?.noHpIbu || st?.nomorTelepon || di?.nomorHandphone || di?.noHpAyah || ''
      );

      const finalWaPhone = customOverride || nomorHpUserAwal || fallbackPhone;
      const hasAccount = Boolean(nomorHpUserAwal);

      // Baca 3 kolom status langsung dari Sheet Kelulusan (Sheet Kelulusan adalah Master Source of Truth)
      const parsedKirim = parseStatusPengumumanFromSheet(k.statusKirimPesan);
      const parsedCek = parseStatusPengumumanFromSheet(k.statusCekSeleksi);
      const parsedUnduh = parseStatusPengumumanFromSheet(k.statusUnduhSkhs);

      // Murni 100% mengikuti nilai sel Sheet Kelulusan
      const isWaSent = parsedKirim.isDone;
      const waSentAt = parsedKirim.detailText;

      const isCekSeleksi = parsedCek.isDone;
      const cekSeleksiAt = parsedCek.detailText;

      const isUnduhSkhs = parsedUnduh.isDone;
      const unduhSkhsAt = parsedUnduh.detailText;

      result.push({
        noPendaftaran: noPend,
        namaLengkap: resolvedNama,
        namaPanggilan: resolvedPanggilan,
        nisn: resolvedNisn,
        asalSekolah: resolvedAsal,
        status: k.status,
        skorAkhir: k.skorAkhir,
        jadwalDaftarUlang: resolvedJadwal,
        kategoriPembiayaan: k.kategoriPembiayaan || obs?.kategoriPembiayaan,
        nomorHpAkun: finalWaPhone,
        namaAkunOrtu: String(userAcc?.namaOrangTua || st?.namaAyah || st?.namaIbu || 'Orang Tua / Wali').trim(),
        emailAkun: String(userAcc?.emailOrangTua || st?.emailAyah || '').trim(),
        hasUserAccount: hasAccount,
        isWaSent,
        waSentAt,
        waSentBy: log?.sentBy,
        isCekSeleksi,
        cekSeleksiAt,
        isUnduhSkhs,
        unduhSkhsAt
      });
    });

    return result.sort((a, b) => a.namaLengkap.localeCompare(b.namaLengkap, 'id'));
  },

  /**
   * Alias untuk kompatibilitas
   */
  getMuridLulusWaList(): MuridLulusWaItem[] {
    return this.getMuridPengumumanWaList();
  },

  async resetToMockData() {
    localStorage.setItem(LOCAL_SISWA_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_DATA_INDUK_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_OTM_RAW_KEY, JSON.stringify({}));
    localStorage.setItem(LOCAL_HASIL_ORTU_KEY, JSON.stringify({}));
    localStorage.setItem(LOCAL_OBS_SISWA_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_WS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_LULUS_KEY, JSON.stringify([]));
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([]));
    if (this.isLiveGasConfigured() && navigator.onLine) {
      await this.syncFromSpreadsheet();
    }
  }
};
