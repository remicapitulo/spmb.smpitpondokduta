import React, { useRef, useState, useEffect } from 'react';
import { DataIndukSiswa } from '../../types';
import { gasService } from '../../services/gasService';
import { X, Printer, Download, Loader2, CheckCircle2, FileText, Settings2 } from 'lucide-react';
import { LOGO_PONDOK_DUTA_BASE64 } from '../../assets/logoBase64';
import { downloadElementAsPdf } from '../../utils/downloadPdfDocument';

interface Props {
  data: DataIndukSiswa;
  onClose: () => void;
  logoUrl?: string;
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatIndonesianLongDate(val: any): string {
  if (!val) return '-';
  const s = String(val).trim();
  if (!s || s === '-') return '-';

  for (const m of INDONESIAN_MONTHS) {
    if (s.toLowerCase().includes(m.toLowerCase())) {
      return s;
    }
  }

  // Match dd/MM/yyyy or dd-MM-yyyy
  const dmyMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const monthIdx = parseInt(dmyMatch[2], 10) - 1;
    const year = dmyMatch[3];
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${String(day).padStart(2, '0')} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
    }
  }

  // Match yyyy-MM-dd
  const ymdMatch = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymdMatch) {
    const year = ymdMatch[1];
    const monthIdx = parseInt(ymdMatch[2], 10) - 1;
    const day = parseInt(ymdMatch[3], 10);
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${String(day).padStart(2, '0')} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
    }
  }

  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, '0');
    const month = INDONESIAN_MONTHS[parsed.getMonth()];
    const year = parsed.getFullYear();
    return `${day} ${month} ${year}`;
  }

  return s;
}

function formatAnakKeTerbilang(val: any): string {
  if (val === undefined || val === null || val === '') return '-';
  const s = String(val).trim();
  if (!s || s === '-') return '-';
  const num = parseInt(s, 10);
  const map: Record<number, string> = {
    1: 'Satu',
    2: 'Dua',
    3: 'Tiga',
    4: 'Empat',
    5: 'Lima',
    6: 'Enam',
    7: 'Tujuh',
    8: 'Delapan',
    9: 'Sembilan',
    10: 'Sepuluh',
    11: 'Sebelas',
    12: 'Dua Belas',
  };
  if (!isNaN(num) && map[num]) {
    return map[num];
  }
  return s;
}

function formatPhoneLocal(val: any): string {
  if (!val) return '';
  const s = String(val).trim();
  if (!s || s === '-') return '';
  const digits = s.replace(/[^\d+]/g, '');
  if (digits.startsWith('+62')) return '0' + digits.slice(3);
  if (digits.startsWith('62')) return '0' + digits.slice(2);
  return s;
}

function formatJenisKelaminUpper(val: any): string {
  if (!val) return '-';
  const s = String(val).trim().toUpperCase();
  if (s === 'L' || s.includes('LAKI')) return 'LAKI-LAKI';
  if (s === 'P' || s.includes('PEREMPUAN')) return 'PEREMPUAN';
  return s;
}

function buildFullAddress(data: DataIndukSiswa): string {
  const anyData = data as any;
  const parts: string[] = [];
  const base = (data.alamat || '').trim();
  if (base && base !== '-') parts.push(base);

  const kel = (data.kelurahan || '').trim();
  if (kel && kel !== '-' && !base.toLowerCase().includes(kel.toLowerCase())) {
    parts.push(`Kel. ${kel}`);
  }

  const kec = (data.kecamatan || '').trim();
  if (kec && kec !== '-' && !base.toLowerCase().includes(kec.toLowerCase())) {
    parts.push(`Kec. ${kec}`);
  }

  const kota = (data.kotaKabupaten || '').trim();
  const kodePos = String(anyData.kodePos || '16451').trim();
  if (kota && kota !== '-' && !base.toLowerCase().includes(kota.toLowerCase())) {
    const kotaFormatted =
      kota.toLowerCase().startsWith('kota') || kota.toLowerCase().startsWith('kab')
        ? kota
        : `Kota ${kota}`;
    parts.push(kodePos && kodePos !== '-' ? `${kotaFormatted} ${kodePos}` : kotaFormatted);
  } else if (kodePos && kodePos !== '-' && !base.includes(kodePos)) {
    parts.push(kodePos);
  }

  return parts.join(', ') || '-';
}

function cleanWaliField(val: any): string {
  if (!val) return '';
  const s = String(val).trim();
  if (s === '-' || s === '0' || s.toLowerCase() === 'tidak ada') return '';
  return s;
}

export const CoverRaporPrintView: React.FC<Props> = ({ data, onClose, logoUrl }) => {
  const docRef = useRef<HTMLDivElement>(null);
  const [logoBase64, setLogoBase64] = useState<string>(LOGO_PONDOK_DUTA_BASE64);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    const rawLogo = logoUrl || gasService.getAppSettings().logoUrl;
    if (!rawLogo || rawLogo === '/logo-smpit-pondok-duta.png') {
      setLogoBase64(LOGO_PONDOK_DUTA_BASE64);
      return;
    }
    const resolvedUrl = gasService.resolveImageUrl(rawLogo);
    if (!resolvedUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 200;
        canvas.height = img.naturalHeight || 200;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          setLogoBase64(canvas.toDataURL('image/png'));
        }
      } catch {
        setLogoBase64(LOGO_PONDOK_DUTA_BASE64);
      }
    };
    img.onerror = () => setLogoBase64(LOGO_PONDOK_DUTA_BASE64);
    img.src = resolvedUrl;
  }, [logoUrl]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const defaultTanggalDiterima = (() => {
    const saved = localStorage.getItem('spmb_rapor_tanggal_diterima');
    if (saved) return saved;
    if (data.tanggalDiterima && data.tanggalDiterima !== '-') {
      return formatIndonesianLongDate(data.tanggalDiterima);
    }
    return '14 Juli 2027';
  })();

  const appSettings = gasService.getAppSettings();
  const defaultTanggalPengesahan = appSettings.tanggalPengesahan || localStorage.getItem('spmb_rapor_tanggal_pengesahan') || '22 Desember 2027';
  const defaultKepsekNama = appSettings.kepalaSekolahNama || 'ABU HARIPIN, M.Pd';
  const rawNikSetting = (appSettings.kepalaSekolahNik || '03.13.01.13').replace(/^NIK[\.\:\s]*/i, '').trim() || '03.13.01.13';
  const defaultKepsekNik = `NIK. ${rawNikSetting}`;

  const [tanggalDiterima, setTanggalDiterima] = useState(defaultTanggalDiterima);
  const [tanggalPengesahan, setTanggalPengesahan] = useState(defaultTanggalPengesahan);
  const [kepsekNama, setKepsekNama] = useState(defaultKepsekNama);
  const [kepsekNik, setKepsekNik] = useState(defaultKepsekNik);

  useEffect(() => {
    const syncFromSettings = () => {
      const s = gasService.getAppSettings();
      if (s.kepalaSekolahNama) setKepsekNama(s.kepalaSekolahNama);
      if (s.kepalaSekolahNik) {
        const cleanNik = s.kepalaSekolahNik.replace(/^NIK[\.\:\s]*/i, '').trim();
        setKepsekNik(`NIK. ${cleanNik}`);
      }
      if (s.tanggalPengesahan) {
        setTanggalPengesahan(s.tanggalPengesahan);
      }
    };
    window.addEventListener('spmb_settings_updated', syncFromSettings);
    window.addEventListener('storage', syncFromSettings);
    return () => {
      window.removeEventListener('spmb_settings_updated', syncFromSettings);
      window.removeEventListener('storage', syncFromSettings);
    };
  }, []);

  const handleSaveConfig = (key: string, val: string) => {
    localStorage.setItem(key, val);
    if (key === 'spmb_rapor_kepsek_nama') {
      gasService.saveAppSettings({ kepalaSekolahNama: val }, undefined, { silent: true });
    } else if (key === 'spmb_rapor_kepsek_nik') {
      gasService.saveAppSettings({ kepalaSekolahNik: val.replace(/^NIK[\.\:\s]*/i, '').trim() }, undefined, { silent: true });
    } else if (key === 'spmb_rapor_tanggal_pengesahan') {
      gasService.saveAppSettings({ tanggalPengesahan: val }, undefined, { silent: true });
    }
  };

  const handleDownloadPdf = async () => {
    if (!docRef.current || downloading) return;
    setDownloading(true);
    setDownloadSuccess(false);
    try {
      const cleanName = (data.namaLengkap || 'Siswa').replace(/[^a-zA-Z0-9 ]/g, '').replace(/\s+/g, '_');
      const fileName = `Cover_Rapor_Siswa_${cleanName}_${data.nis || data.noPendaftaran || ''}.pdf`;
      await downloadElementAsPdf({
        element: docRef.current,
        fileName,
        pdfTitle: `Cover Rapor Siswa - ${data.namaLengkap}`,
        hideFooter: true,
        margin: 12,
        format: 'f4',
      });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Error generating Cover Rapor PDF:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const anyData = data as any;
  const ttlFormatted = `${(data.tempatLahir || '-').toUpperCase()}, ${formatIndonesianLongDate(data.tanggalLahir)}`;
  const fullStudentAddress = buildFullAddress(data);
  const fullOrtuAddress =
    anyData.alamatOrtu && String(anyData.alamatOrtu).trim() && String(anyData.alamatOrtu).trim() !== '-'
      ? String(anyData.alamatOrtu).trim()
      : fullStudentAddress;

  const studentPhone =
    formatPhoneLocal(data.nomorHandphone) ||
    formatPhoneLocal(data.nomorTelepon) ||
    formatPhoneLocal(data.noHpIbu) ||
    formatPhoneLocal(data.noHpAyah) ||
    '-';

  const ortuPhone =
    formatPhoneLocal(data.noHpAyah) ||
    formatPhoneLocal(data.noHpIbu) ||
    formatPhoneLocal(data.nomorHandphone) ||
    studentPhone;

  const namaWali = cleanWaliField(data.namaWali);
  const alamatWali = cleanWaliField(anyData.alamatWali);
  const telpWali = formatPhoneLocal(cleanWaliField(data.noHpWali));
  const pekerjaanWali = cleanWaliField(data.pekerjaanWali);

  const schoolIdentityRows: Array<[string, string]> = [
    ['Nama Sekolah', 'SMP ISLAM TERPADU PONDOK DUTA'],
    ['NPSN', '20276180'],
    ['Alamat Sekolah', 'JALAN DUTA PLAZA NO. 1 PERUM PONDOK DUTA 1'],
    ['Kelurahan', 'TUGU'],
    ['Kecamatan', 'CIMANGGIS'],
    ['Kode Pos', '16451'],
    ['Kota', 'DEPOK'],
    ['Provinsi', 'JAWA BARAT'],
    ['Telepon', '021-29378301'],
    ['Website', 'www.smpitpondokduta.sch.id'],
    ['E-mail', 'smpitpondokduta@gmail.com'],
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm overflow-y-auto flex justify-center p-2 sm:p-6 print:p-0 print:bg-white print:block"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-slate-100 print:bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:rounded-none my-auto">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="no-print bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Unduh PDF Cover Rapor Siswa (1 File • 3 Halaman Kertas F4)
              </h3>
              <p className="text-xs text-slate-400">
                1. Cover Rapor • 2. Petunjuk Penggunaan • 3. Biodata Murid ({data.namaLengkap}) • Ukuran F4 (215 × 330 mm)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {downloading ? 'Membuat PDF (3 Hal)...' : 'Unduh PDF Cover Rapor'}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Editable Pengesahan Bar (Hidden in Print) */}
        <div className="no-print bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center gap-3 text-xs print:hidden shrink-0">
          <div className="flex items-center gap-1.5 text-slate-600 font-bold">
            <Settings2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Pengaturan Pengesahan Rapor:</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Tgl Diterima:</span>
            <input
              type="text"
              value={tanggalDiterima}
              onChange={(e) => {
                setTanggalDiterima(e.target.value);
                handleSaveConfig('spmb_rapor_tanggal_diterima', e.target.value);
              }}
              className="px-2 py-1 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 w-32 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="14 Juli 2027"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Tgl Pengesahan:</span>
            <input
              type="text"
              value={tanggalPengesahan}
              onChange={(e) => {
                setTanggalPengesahan(e.target.value);
                handleSaveConfig('spmb_rapor_tanggal_pengesahan', e.target.value);
              }}
              className="px-2 py-1 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 w-36 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="22 Desember 2027"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Kepala Sekolah:</span>
            <input
              type="text"
              value={kepsekNama}
              onChange={(e) => {
                setKepsekNama(e.target.value);
                handleSaveConfig('spmb_rapor_kepsek_nama', e.target.value);
              }}
              className="px-2 py-1 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 w-40 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">NIK:</span>
            <input
              type="text"
              value={kepsekNik}
              onChange={(e) => {
                setKepsekNik(e.target.value);
                handleSaveConfig('spmb_rapor_kepsek_nik', e.target.value);
              }}
              className="px-2 py-1 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 w-32 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {downloadSuccess && (
          <div className="no-print bg-emerald-50 border-b border-emerald-200 px-5 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2 print:hidden">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            PDF Cover Rapor Siswa (3 Halaman: Cover Rapor, Petunjuk Penggunaan, Biodata Murid) berhasil diunduh dalam 1 file!
          </div>
        )}

        {/* Printable Scroll Container (Standar Kertas F4: 215mm x 330mm) */}
        <style>{`
          @media print {
            @page {
              size: 215mm 330mm;
              margin: 12mm;
            }
          }
        `}</style>
        <div className="overflow-y-auto p-4 sm:p-8 flex-1 print:p-0 print:overflow-visible">
          <div
            ref={docRef}
            className="mx-auto max-w-[794px] text-black font-sans space-y-8 print:space-y-0"
          >
            {/* =========================================================
                HALAMAN 1: COVER RAPOR (F4 215 x 330 mm)
               ========================================================= */}
            <div className="a4-page-slice a4-page-top bg-white shadow-lg print:shadow-none px-12 py-12 min-h-[1150px] flex flex-col justify-start">
              {/* Logo */}
              <div className="flex justify-center mt-2 mb-6">
                <img
                  src={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
                  alt="Logo YPIPD SMPIT Pondok Duta"
                  className="h-48 w-auto object-contain"
                />
              </div>

              {/* Main Title */}
              <div className="text-center font-bold text-[20px] leading-[1.35] tracking-wide uppercase mb-14 text-black">
                <div>LAPORAN</div>
                <div>PENCAPAIAN KOMPETENSI PESERTA DIDIK</div>
                <div>SEKOLAH MENENGAH PERTAMA</div>
                <div>(SMP)</div>
              </div>

              {/* School Identity Table */}
              <div className="w-full max-w-[660px] mx-auto pl-2">
                <table className="w-full border-collapse text-[15px] text-black">
                  <tbody>
                    {schoolIdentityRows.map(([label, value], idx) => (
                      <tr key={idx}>
                        <td className="py-[11px] w-[175px] align-top font-normal text-black">
                          {label}
                        </td>
                        <td className="py-[11px] w-[22px] align-top text-center font-normal text-black">
                          :
                        </td>
                        <td className="py-[11px] align-top font-normal text-black">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* =========================================================
                HALAMAN 2: PETUNJUK PENGGUNAAN (F4 215 x 330 mm)
               ========================================================= */}
            <div className="a4-page-slice a4-page-top bg-white shadow-lg print:shadow-none px-12 py-14 min-h-[1150px] flex flex-col justify-start">
              <h2 className="text-center font-bold text-[18px] uppercase tracking-wide mb-12 text-black">
                PETUNJUK PENGGUNAAN
              </h2>

              <div className="w-full max-w-[660px] mx-auto space-y-7 text-[15.5px] leading-[1.75] text-black">
                <div className="flex items-start gap-4">
                  <span className="w-6 shrink-0 font-normal">1.</span>
                  <p className="flex-1 text-left">
                    Buku Laporan Hasil Belajar ini dipergunakan selama peserta didik mengikuti pelajaran di Sekolah Menengah Pertama Islam Terpadu Pondok Duta.
                  </p>
                </div>

                <div className="flex items-start gap-4">
                  <span className="w-6 shrink-0 font-normal">2.</span>
                  <p className="flex-1 text-left">
                    Apabila peserta didik pindah sekolah, buku Laporan Hasil Belajar dibawa oleh peserta didik yang besangkutan untuk dipergunakan sebagai bukti pencapaian kompetensi.
                  </p>
                </div>

                <div className="flex items-start gap-4">
                  <span className="w-6 shrink-0 font-normal">3.</span>
                  <p className="flex-1 text-left">
                    Apabila Laporan Hasil Belajar Peserta Didik yang bersangkutan hilang, dapat diganti dengan buku Laporan Hasil Belajar Pengganti dan diisi dengan nilai-nilai yang dikutip dari Buku Induk Sekolah Asal Peserta Didik dan disahkan oleh Kepala Sekolah yang bersangkutan.
                  </p>
                </div>

                <div className="flex items-start gap-4">
                  <span className="w-6 shrink-0 font-normal">4.</span>
                  <p className="flex-1 text-left">
                    Buku Laporan Hasil Belajar Peserta Didik ini harus dilengkapi dengan pas foto ukuran (3 cm x 4 cm), pengisian dilakukan oleh Wali Kelas.
                  </p>
                </div>
              </div>
            </div>

            {/* =========================================================
                HALAMAN 3: BIODATA PESERTA DIDIK (F4 215 x 330 mm)
               ========================================================= */}
            <div className="a4-page-slice a4-page-top bg-white shadow-lg print:shadow-none px-10 py-10 min-h-[1150px] flex flex-col justify-start">
              <h2 className="text-center font-bold text-[17px] uppercase tracking-wide mb-6 text-black">
                BIODATA PESERTA DIDIK
              </h2>

              <table className="w-full border-collapse text-[13.5px] leading-[1.42] text-black">
                <tbody>
                  {/* 1. Nama Peserta Didik */}
                  <tr>
                    <td className="py-[3px] w-[26px] text-right pr-1 align-top">1</td>
                    <td className="py-[3px] w-[12px] align-top">.</td>
                    <td className="py-[3px] w-[215px] align-top">Nama Peserta Didik</td>
                    <td className="py-[3px] w-[16px] text-center align-top">:</td>
                    <td className="py-[3px] align-top uppercase font-normal">
                      {(data.namaLengkap || '-').toUpperCase()}
                    </td>
                  </tr>

                  {/* 2. Nomor Induk Siswa */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">2</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Nomor Induk Siswa</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{data.nis || '-'}</td>
                  </tr>

                  {/* 3. Nomor Induk Siswa Nasional */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">3</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Nomor Induk Siswa Nasional</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{data.nisn || '-'}</td>
                  </tr>

                  {/* 4. Tempat dan Tanggal Lahir */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">4</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Tempat dan Tanggal Lahir</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{ttlFormatted}</td>
                  </tr>

                  {/* 5. Jenis Kelamin */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">5</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Jenis Kelamin</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{formatJenisKelaminUpper(data.jenisKelamin)}</td>
                  </tr>

                  {/* 6. Agama */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">6</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Agama</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{(data.agama || 'ISLAM').toUpperCase()}</td>
                  </tr>

                  {/* 7. Status dalam Keluarga */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">7</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Status dalam Keluarga</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">KANDUNG</td>
                  </tr>

                  {/* 8. Anak Ke */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">8</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Anak Ke</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{formatAnakKeTerbilang(data.anakNomorKe)}</td>
                  </tr>

                  {/* 9. Alamat Peserta Didik */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">9</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Alamat Peserta Didik</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{fullStudentAddress}</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top pt-2">Telepon</td>
                    <td className="py-[3px] text-center align-top pt-2">:</td>
                    <td className="py-[3px] align-top pt-2">{studentPhone}</td>
                  </tr>

                  {/* 10. Sekolah Asal */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">10</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Sekolah Asal</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{data.asalSekolah || '-'}</td>
                  </tr>

                  {/* 11. Diterima di Sekolah ini */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">11</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Diterima di Sekolah ini</td>
                    <td className="py-[3px] text-center align-top"></td>
                    <td className="py-[3px] align-top"></td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">Di Kelas</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">VII</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">Pada Tanggal</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{tanggalDiterima}</td>
                  </tr>

                  {/* 12. Nama Orang Tua */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">12</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Nama Orang Tua</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top"></td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">a. Ayah</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top uppercase">{(data.namaAyah || '-').toUpperCase()}</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">b. Ibu</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top uppercase">{(data.namaIbu || '-').toUpperCase()}</td>
                  </tr>

                  {/* 13. Alamat Orang Tua */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">13</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Alamat Orang Tua</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{fullOrtuAddress}</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top pt-2">Telepon</td>
                    <td className="py-[3px] text-center align-top pt-2">:</td>
                    <td className="py-[3px] align-top pt-2">{ortuPhone}</td>
                  </tr>

                  {/* 14. Pekerjaan Orang Tua */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">14</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Pekerjaan Orang Tua</td>
                    <td className="py-[3px] text-center align-top"></td>
                    <td className="py-[3px] align-top"></td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">a. Ayah</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{data.pekerjaanAyah || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">b. Ibu</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{data.pekerjaanIbu || '-'}</td>
                  </tr>

                  {/* 15. Nama Wali */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">15</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Nama Wali</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top uppercase">{namaWali ? namaWali.toUpperCase() : ''}</td>
                  </tr>

                  {/* 16. Alamat Wali */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">16</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Alamat Wali</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{alamatWali}</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top"></td>
                    <td className="py-[3px] align-top">Telepon</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{telpWali}</td>
                  </tr>

                  {/* 17. Pekerjaan Wali */}
                  <tr>
                    <td className="py-[3px] text-right pr-1 align-top">17</td>
                    <td className="py-[3px] align-top">.</td>
                    <td className="py-[3px] align-top">Pekerjaan Wali</td>
                    <td className="py-[3px] text-center align-top">:</td>
                    <td className="py-[3px] align-top">{pekerjaanWali}</td>
                  </tr>
                </tbody>
              </table>

              {/* Bottom Photo Box & Signature Block */}
              <div className="mt-7 pb-8 flex items-start justify-between px-12">
                {/* 3 x 4 Photo Frame */}
                <div className="w-[100px] h-[132px] border border-black flex items-center justify-center text-[13px] text-black select-none">
                  3 x 4
                </div>

                {/* Principal Signature */}
                <div className="w-[270px] text-[13.5px] leading-[1.45] text-black">
                  <div>Depok, {tanggalPengesahan}</div>
                  <div>Kepala Sekolah,</div>
                  <div className="h-[64px]" />
                  <div className="font-bold underline">{kepsekNama}</div>
                  <div>{kepsekNik}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
