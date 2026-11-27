import React, { useState, useRef, useEffect } from 'react';
import { DataIndukSiswa, DataSiswa, HasilObservasiOrtuData, ObservasiSiswaData, getAcademicYear } from '../../types';
import { gasService } from '../../services/gasService';
import QRCode from 'qrcode';
import { Download, X, CheckCircle2, User, Loader2, FileText, ClipboardCheck, Users, Layers } from 'lucide-react';
import { downloadElementAsPdf } from '../../utils/downloadPdfDocument';
import { LOGO_PONDOK_DUTA_BASE64 } from '../../assets/logoBase64';
import { ObservasiSiswaOfficialDocument } from './HasilObservasiSiswaPrintView';
import { extractTesPotensiSummary } from '../../utils/tesPotensiSummary';

interface Props {
  data: DataIndukSiswa;
  onClose: () => void;
}

type PreviewSectionTab = 'all' | 'induk' | 'wawancara_ortu' | 'observasi_murid';

export const BukuIndukPrintView: React.FC<Props> = ({ data, onClose }) => {
  const [logoBase64, setLogoBase64] = useState<string>(LOGO_PONDOK_DUTA_BASE64);
  const [kepsekNama, setKepsekNama] = useState<string>(() => gasService.getAppSettings().kepalaSekolahNama || 'ABU HARIPIN, M.Pd');
  const [kepsekNik, setKepsekNik] = useState<string>(() => (gasService.getAppSettings().kepalaSekolahNik || '03.13.01.13').replace(/^NIK[\.\:\s]*/i, '').trim());
  const [activeTab, setActiveTab] = useState<PreviewSectionTab>('all');

  const [siswaDetail, setSiswaDetail] = useState<DataSiswa | null>(() =>
    gasService.getSiswaByNo(data.noPendaftaran)
  );
  const [hasilWawancaraOrtu, setHasilWawancaraOrtu] = useState<HasilObservasiOrtuData | null>(() =>
    gasService.getHasilWawancaraOrtu(data.noPendaftaran, data.namaLengkap)
  );
  const [observasiSiswa, setObservasiSiswa] = useState<ObservasiSiswaData | null>(() =>
    gasService.getObservasiSiswa(data.noPendaftaran, data.namaLengkap)
  );
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  const [downloadFeedback, setDownloadFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const tahunPelajaran = getAcademicYear();
  const docRef = useRef<HTMLDivElement | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Sinkronkan data detail siswa, lampiran Wawancara Ortu & Observasi Siswa bila ada pembaruan database
  useEffect(() => {
    const syncAttachments = () => {
      setSiswaDetail(gasService.getSiswaByNo(data.noPendaftaran));
      setHasilWawancaraOrtu(gasService.getHasilWawancaraOrtu(data.noPendaftaran, data.namaLengkap));
      setObservasiSiswa(gasService.getObservasiSiswa(data.noPendaftaran, data.namaLengkap));
    };
    syncAttachments();
    window.addEventListener('spmb_db_updated', syncAttachments);
    window.addEventListener('storage', syncAttachments);
    return () => {
      window.removeEventListener('spmb_db_updated', syncAttachments);
      window.removeEventListener('storage', syncAttachments);
    };
  }, [data.noPendaftaran, data.namaLengkap]);

  // Helper penampil nilai field (selalu menampilkan nilai atau '-' jika kosong)
  const val = (...candidates: Array<string | number | undefined | null>): string => {
    for (const c of candidates) {
      if (c === 0 || c === '0') return '0';
      if (c !== undefined && c !== null) {
        const s = String(c).trim();
        if (s !== '' && s !== '-') return s;
      }
    }
    return '-';
  };

  const valZeroAllowed = (...candidates: Array<string | number | undefined | null>): string => {
    for (const c of candidates) {
      if (c === 0 || c === '0') return '0';
      if (c !== undefined && c !== null) {
        const s = String(c).trim();
        if (s !== '') return s;
      }
    }
    return '0';
  };

  const valWithUnit = (unit: string, ...candidates: Array<string | number | undefined | null>): string => {
    const v = val(...candidates);
    if (v === '-') return '-';
    if (v.toLowerCase().includes(unit.toLowerCase())) return v;
    return `${v} ${unit}`;
  };

  // Generate QR Code untuk Lampiran Observasi Murid
  useEffect(() => {
    const noPend = observasiSiswa?.noPendaftaran || data.noPendaftaran || 'PD-2027';
    const hostOrigin = typeof window !== 'undefined' && window.location ? window.location.origin : '';
    const verifyUrl = `${hostOrigin}/?tab=cek-kelulusan&no=${encodeURIComponent(noPend)}&obs=verified`;

    QRCode.toDataURL(verifyUrl, {
      width: 320,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
      errorCorrectionLevel: 'M'
    })
      .then((url) => setQrCodeUrl(url))
      .catch(() => {});
  }, [observasiSiswa?.noPendaftaran, data.noPendaftaran]);

  // Preload logo kustom & sinkronkan data Kepala Sekolah dari Sheet "Setting"
  useEffect(() => {
    const syncAppSettings = () => {
      const s = gasService.getAppSettings();
      setKepsekNama(s.kepalaSekolahNama || 'ABU HARIPIN, M.Pd');
      setKepsekNik((s.kepalaSekolahNik || '03.13.01.13').replace(/^NIK[\.\:\s]*/i, '').trim());
    };
    syncAppSettings();
    window.addEventListener('spmb_settings_updated', syncAppSettings);
    window.addEventListener('storage', syncAppSettings);

    const rawLogo = gasService.getAppSettings().logoUrl;
    if (!rawLogo || rawLogo === '/logo-smpit-pondok-duta.png') {
      setLogoBase64(LOGO_PONDOK_DUTA_BASE64);
      return () => {
        window.removeEventListener('spmb_settings_updated', syncAppSettings);
        window.removeEventListener('storage', syncAppSettings);
      };
    }
    const resolvedUrl = gasService.resolveImageUrl(rawLogo);
    if (!resolvedUrl) {
      return () => {
        window.removeEventListener('spmb_settings_updated', syncAppSettings);
        window.removeEventListener('storage', syncAppSettings);
      };
    }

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

    return () => {
      window.removeEventListener('spmb_settings_updated', syncAppSettings);
      window.removeEventListener('storage', syncAppSettings);
    };
  }, []);

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setDownloadFeedback(null);

    try {
      const docElement = docRef.current;
      if (!docElement) {
        throw new Error('Elemen dokumen buku induk tidak ditemukan');
      }

      const safeName = (data.namaLengkap || 'Murid').replace(/\s+/g, '_');
      const safeNis = (data.nis || data.noPendaftaran || 'PD').replace(/\s+/g, '_');
      const fileName = `Buku_Induk_Siswa_${safeNis}_${safeName}.pdf`;

      await downloadElementAsPdf({
        element: docElement,
        fileName,
        pdfTitle: `Buku Induk & Lampiran Seleksi Murid - ${data.namaLengkap}`,
        footerText: `Buku Induk Siswa & Lampiran Resmi SMPIT Pondok Duta TP ${tahunPelajaran} · ${data.namaLengkap} (${data.noPendaftaran || '-'}) · Terdaftar & Sah.`,
        margin: 10,
        format: 'f4'
      });

      setDownloadFeedback({
        type: 'success',
        text: `Dokumen PDF "${fileName}" (Kertas F4: Buku Induk Lengkap 67 Item Data Murid + Lampiran Wawancara Ortu + Lampiran Observasi Murid) berhasil diunduh!`
      });
      setTimeout(() => setDownloadFeedback(null), 6000);
    } catch (err) {
      console.error('Gagal unduh PDF Buku Induk:', err);
      setDownloadFeedback({
        type: 'error',
        text: 'Gagal mengunduh dokumen PDF Buku Induk. ' + (err instanceof Error ? err.message : '')
      });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const rawWawancaraAnswers = Array.isArray(hasilWawancaraOrtu?.jsonAnswers)
    ? hasilWawancaraOrtu!.jsonAnswers.filter((item) => {
        const qUpper = (item?.question || '').toUpperCase();
        if (qUpper.includes('KESIMPULAN AKHIR')) return false;
        if (qUpper.includes('CATATAN KHUSUS') && (!item?.newAnswer || !String(item.newAnswer).trim())) return false;
        return true;
      })
    : [];

  const hasGenuineOrtuSignature = Boolean(
    hasilWawancaraOrtu?.ttdOrtuBase64 &&
      hasilWawancaraOrtu.ttdOrtuBase64.startsWith('data:image/') &&
      hasilWawancaraOrtu.ttdOrtuBase64.length >= 300 &&
      hasilWawancaraOrtu.isTtdOrtuSigned !== false
  );
  const ttdOrtuImg = hasGenuineOrtuSignature ? hasilWawancaraOrtu?.ttdOrtuBase64 || '' : '';
  const ttdPewawancaraImg = hasilWawancaraOrtu?.ttdPewawancaraBase64 || '';

  const renderWawancaraTableRows = (items: any[], initialHeader = '') => {
    let curHeader = initialHeader;
    return items.map((item, idx) => {
      const qUpper = (item.question || '').toUpperCase();
      const isCatatanKhusus = qUpper.includes('CATATAN KHUSUS');
      if (isCatatanKhusus) {
        if (!item.newAnswer || !item.newAnswer.trim()) return null;
        return (
          <tr key={idx} className="bg-amber-50">
            <td colSpan={3} className="border border-slate-300 p-2 align-top space-y-1">
              <div className="font-bold text-amber-950 text-[11px]">📌 {item.question}</div>
              <div className="p-2 rounded-lg bg-white border border-amber-300 text-slate-800 text-[11px] whitespace-pre-line leading-relaxed">
                {item.newAnswer}
              </div>
            </td>
          </tr>
        );
      }

      if (item.isHeader) {
        curHeader = item.question || '';
        return (
          <tr key={idx}>
            <td colSpan={3} className="bg-slate-800 text-white font-bold text-center py-1.5 px-3 text-[11px]">
              {item.question}
            </td>
          </tr>
        );
      }

      const isSectionEF =
        curHeader.includes('E. SIMULASI PERATURAN') ||
        curHeader.includes('F. INFORMASI LAINNYA') ||
        item.question.includes('Masalah bangun pagi') ||
        item.question.includes('Aturan rambut rapi') ||
        item.question.includes('Konsekuensi tidak mengerjakan') ||
        item.question.includes('Aturan penggunaan HP') ||
        item.question.includes('Pandangan tentang Pacaran') ||
        item.question.includes('Pandangan tentang Komunikasi Guru') ||
        item.question.includes('Informasi Ekskul') ||
        item.question.includes('Penjelasan Duta Camp') ||
        item.question.includes('Penjelasan WIFI sekolah');

      const isSectionG =
        curHeader.includes('G. PERNYATAAN ORANG TUA') ||
        item.question.includes('10.000') ||
        item.question.includes('rekayasa apapun');

      if (isSectionEF) {
        return (
          <tr key={idx} className="hover:bg-slate-50">
            <td colSpan={3} className="border border-slate-300 p-2 align-top space-y-1">
              <div className="font-semibold text-slate-900 whitespace-pre-line leading-snug text-[11px]">
                {item.question}
              </div>
              <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-slate-900">
                <span className="text-[9.5px] font-bold text-emerald-800 uppercase tracking-wider block">
                  Hasil Wawancara / Tanggapan:
                </span>
                <span className="font-medium whitespace-pre-line leading-snug text-[11px]">
                  {item.newAnswer || '-'}
                </span>
              </div>
            </td>
          </tr>
        );
      }

      if (isSectionG) {
        return (
          <tr key={idx} className="hover:bg-slate-50 bg-slate-50">
            <td colSpan={3} className="border border-slate-300 p-2 align-top space-y-1">
              <div className="font-semibold text-slate-900 whitespace-pre-line leading-snug text-[11px]">
                {item.question}
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <span className="text-[10.5px] font-semibold text-slate-600">Isian / Pernyataan Orang Tua:</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold text-[10.5px] border border-emerald-300">
                  {item.refAnswer || item.newAnswer || 'Bersedia / Setuju'}
                </span>
              </div>
            </td>
          </tr>
        );
      }

      return (
        <tr key={idx} className="hover:bg-slate-50">
          <td className="border border-slate-300 p-1.5 align-top font-medium text-slate-900 whitespace-pre-line leading-snug text-[11px]">
            {item.question}
          </td>
          <td className="border border-slate-300 p-1.5 align-top bg-slate-50 text-slate-700 leading-snug text-[11px]">
            {item.refAnswer || '-'}
          </td>
          <td className="border border-slate-300 p-1.5 align-top text-slate-900 font-medium leading-snug text-[11px]">
            {item.newAnswer || '-'}
          </td>
        </tr>
      );
    });
  };

  const renderWawancaraSignatureBlock = () => (
    <div
      data-pdf-keep-together="true"
      className="pdf-signature-block pt-4 grid grid-cols-2 gap-6 text-center text-xs break-inside-avoid"
      style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}
    >
      <div className="flex flex-col items-center justify-between min-h-[125px]">
        <div className="text-[11px] font-medium text-slate-600 mb-1">
          Mengetahui &amp; Menyetujui,
        </div>
        <div className="h-18 w-full flex items-center justify-center">
          {ttdOrtuImg ? (
            <img
              src={ttdOrtuImg}
              alt="Tanda Tangan Orang Tua"
              className="max-h-16 max-w-[190px] object-contain"
            />
          ) : (
            <div className="border border-dashed border-slate-300 rounded-lg px-3 py-2 text-slate-400 text-[10px] italic">
              [Tanda Tangan Digital Orang Tua]
            </div>
          )}
        </div>
        <div className="w-full max-w-[260px] border-t border-slate-800 pt-1.5 px-2">
          <div className="font-semibold text-slate-900 text-xs break-words leading-tight">
            ( {hasilWawancaraOrtu?.namaAyah || data.namaAyah || hasilWawancaraOrtu?.namaIbu || data.namaIbu || 'Orang Tua / Wali Murid'} )
          </div>
          <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">Orang Tua / Wali</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between min-h-[125px]">
        <div className="text-[11px] font-medium text-slate-600 mb-1">
          Depok, {hasilWawancaraOrtu?.tanggalWawancara || data.tanggalDiterima || '-'}
        </div>
        <div className="h-18 w-full flex items-center justify-center">
          {ttdPewawancaraImg ? (
            <img
              src={ttdPewawancaraImg}
              alt="Tanda Tangan Pewawancara"
              className="max-h-16 max-w-[190px] object-contain"
            />
          ) : (
            <div className="border border-dashed border-slate-300 rounded-lg px-3 py-2 text-slate-400 text-[10px] italic">
              [Tanda Tangan Digital Pewawancara]
            </div>
          )}
        </div>
        <div className="w-full max-w-[260px] border-t border-slate-800 pt-1.5 px-2">
          <div className="font-semibold text-slate-900 text-xs break-words leading-tight">
            ( {hasilWawancaraOrtu?.namaPewawancara || 'Tim Pewawancara OTM'} )
          </div>
          <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">Pewawancara SPMB</span>
        </div>
      </div>
    </div>
  );

  const nomorSuratWawancara = (() => {
    const rawId = hasilWawancaraOrtu?.idSiswa || data.noPendaftaran || '001';
    const cleanDigits = rawId.replace(/[^0-9]/g, '');
    const padNo = cleanDigits ? cleanDigits.slice(-4).padStart(3, '0') : '001';
    const d = hasilWawancaraOrtu?.tanggalWawancara ? new Date(hasilWawancaraOrtu.tanggalWawancara) : new Date();
    const validD = isNaN(d.getTime()) ? new Date() : d;
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const romanMonth = romans[validD.getMonth()] || 'I';
    return `${padNo}/SPMB-SMPIT/WW-OTM/${romanMonth}/${validD.getFullYear()}`;
  })();

<<<<<<< HEAD
  const effectiveObservasiData: ObservasiSiswaData = (() => {
    const ws = gasService.getWawancaraSiswa(data.noPendaftaran);
    const tpa = extractTesPotensiSummary(ws);
    const cbtMtk = tpa.hasAkademik ? tpa.mapel.find((m) => m.key === 'Matematika')?.nilai : undefined;
    const cbtIpa = tpa.hasAkademik ? tpa.mapel.find((m) => m.key === 'IPA')?.nilai : undefined;
    const cbtBindo = tpa.hasAkademik ? tpa.mapel.find((m) => m.key === 'Bahasa Indonesia')?.nilai : undefined;
    const cbtBing = tpa.hasAkademik ? tpa.mapel.find((m) => m.key === 'Bahasa Inggris')?.nilai : undefined;

    const mtk = observasiSiswa?.nilaiMatematika ?? observasiSiswa?.rincianAkademik?.matematika ?? cbtMtk;
    const ipa = observasiSiswa?.nilaiIpa ?? observasiSiswa?.rincianAkademik?.ipa ?? cbtIpa;
    const bindo = observasiSiswa?.nilaiBahasaIndonesia ?? observasiSiswa?.rincianAkademik?.bahasaIndonesia ?? cbtBindo;
    const bing = observasiSiswa?.nilaiBahasaInggris ?? observasiSiswa?.rincianAkademik?.bahasaInggris ?? cbtBing;

    return {
      id: observasiSiswa?.id || `OBS-BI-${data.noPendaftaran}`,
      siswaId: observasiSiswa?.siswaId || data.noPendaftaran,
      noPendaftaran: observasiSiswa?.noPendaftaran || data.noPendaftaran || '-',
      nisn: observasiSiswa?.nisn || data.nisn || siswaDetail?.nisn || '-',
      asalSekolah: observasiSiswa?.asalSekolah || data.asalSekolah || siswaDetail?.asalSekolah || '-',
      namaSiswa: observasiSiswa?.namaSiswa || data.namaLengkap,
      namaPenguji: observasiSiswa?.namaPenguji || 'Tim Penguji TKM & Observasi',
      tanggalObservasi:
        observasiSiswa?.tanggalObservasi ||
        data.tanggalDiterima ||
        new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      nilaiTahsin: observasiSiswa?.nilaiTahsin ?? 0,
      catatanTahsin: observasiSiswa?.catatanTahsin || '-',
      nilaiTahfidz: observasiSiswa?.nilaiTahfidz ?? 0,
      juzDiuji: observasiSiswa?.juzDiuji || 'Juz 30',
      catatanTahfidz: observasiSiswa?.catatanTahfidz || '-',
      nilaiKarakterAdab: observasiSiswa?.nilaiKarakterAdab ?? 0,
      catatanKarakterAdab: observasiSiswa?.catatanKarakterAdab || '-',
      nilaiAkademikDasar: observasiSiswa?.nilaiAkademikDasar ?? (tpa.hasAkademik ? tpa.nilaiAkademikTotal : 0),
      catatanAkademikDasar: observasiSiswa?.catatanAkademikDasar || (tpa.hasAkademik ? tpa.autoCatatanAkademik : '-'),
      nilaiMatematika: mtk,
      nilaiIpa: ipa,
      nilaiBahasaIndonesia: bindo,
      nilaiBahasaInggris: bing,
      rincianAkademik: observasiSiswa?.rincianAkademik || {
        matematika: mtk,
        ipa,
        bahasaIndonesia: bindo,
        bahasaInggris: bing,
      },
      nilaiPsikotes: observasiSiswa?.nilaiPsikotes ?? (tpa.hasPsikotes ? tpa.nilaiPsikotes : undefined),
      catatanPsikotes: observasiSiswa?.catatanPsikotes || (tpa.hasPsikotes ? tpa.autoCatatanPsikotes : '-'),
      totalSkor: observasiSiswa?.totalSkor ?? 0,
      rataRata: observasiSiswa?.rataRata ?? 0,
      rekomendasi: (observasiSiswa?.rekomendasi ||
        (data.statusKelulusan === 'CADANGAN'
          ? 'Cadangan'
          : data.statusKelulusan === 'TIDAK_LULUS'
          ? 'Tidak Diterima'
          : 'Diterima')) as 'Diterima' | 'Cadangan' | 'Tidak Diterima',
      catatanPenguji: observasiSiswa?.catatanPenguji || '-',
      tanggalMaksimalDaftarUlang: observasiSiswa?.tanggalMaksimalDaftarUlang || '20 - 25 Januari 2027',
      tanggalBatasPengunduranDiri: observasiSiswa?.tanggalBatasPengunduranDiri,
      kategoriPembiayaan: observasiSiswa?.kategoriPembiayaan,
      rincianBiaya: observasiSiswa?.rincianBiaya,
      pdfUrl: observasiSiswa?.pdfUrl,
      createdAt: observasiSiswa?.createdAt || '',
    };
=======
  const nomorSuratObservasi = (() => {
    const rawId = observasiSiswa?.noPendaftaran || data.noPendaftaran || '001';
    const cleanDigits = rawId.replace(/[^0-9]/g, '');
    const padNo = cleanDigits ? cleanDigits.slice(-4).padStart(3, '0') : '001';
    const d = observasiSiswa?.tanggalObservasi ? new Date(observasiSiswa.tanggalObservasi) : new Date();
    const validD = isNaN(d.getTime()) ? new Date() : d;
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const romanMonth = romans[validD.getMonth()] || 'I';
    return `${padNo}/SPMB-SMPIT/OBS-SW/${romanMonth}/${validD.getFullYear()}`;
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
  })();

  // Daftar seluruh item 1 s/d 36 (Halaman 1 Buku Induk) sesuai Inputan Data Murid
  const sec1Rows = [
    { no: 1, label: 'Nama Lengkap Calon Murid', value: val(data.namaLengkap, siswaDetail?.namaLengkap), bold: true },
    { no: 2, label: 'Nama Panggilan', value: val(data.namaPanggilan, siswaDetail?.namaPanggilan) },
    { no: 3, label: 'Nomor Induk Siswa Nasional (NISN)', value: val(data.nisn, siswaDetail?.nisn), mono: true },
    { no: 4, label: 'Nomor Induk Kependudukan (NIK)', value: val(data.nik, siswaDetail?.nik), mono: true },
    { no: 5, label: 'Jenis Kelamin', value: val(data.jenisKelamin, siswaDetail?.jenisKelamin) },
    { no: 6, label: 'Tempat Lahir', value: val(data.tempatLahir, siswaDetail?.tempatLahir) },
    { no: 7, label: 'Tanggal Lahir', value: val(data.tanggalLahir, siswaDetail?.tanggalLahir) },
    { no: 8, label: 'Agama', value: val(data.agama, siswaDetail?.agama) },
    { no: 9, label: 'Kewarganegaraan', value: val(data.kewarganegaraan, siswaDetail?.kewarganegaraan) },
    { no: 10, label: 'Anak Nomor Ke', value: valZeroAllowed(data.anakNomorKe, siswaDetail?.anakNomorKe, siswaDetail?.anakKe) },
    { no: 11, label: 'Jumlah Saudara Kandung', value: valZeroAllowed(data.jumlahSaudaraKandung, siswaDetail?.jumlahSaudaraKandung, siswaDetail?.jumlahSaudara) },
    { no: 12, label: 'Jumlah Saudara Tiri', value: valZeroAllowed(data.jumlahSaudaraTiri, siswaDetail?.jumlahSaudaraTiri) },
    { no: 13, label: 'Jumlah Saudara Angkat', value: valZeroAllowed(data.jumlahSaudaraAngkat, siswaDetail?.jumlahSaudaraAngkat) },
    { no: 14, label: 'Bahasa Sehari-hari', value: val(data.bahasaSehariHari, siswaDetail?.bahasaSehariHari) },
    { no: 15, label: 'Alamat Lengkap Tempat Tinggal', value: val(data.alamat, siswaDetail?.alamat) },
    { no: 16, label: 'Kelurahan / Desa', value: val(data.kelurahan, siswaDetail?.kelurahan) },
    { no: 17, label: 'Kecamatan', value: val(data.kecamatan, siswaDetail?.kecamatan) },
    { no: 18, label: 'Kota / Kabupaten', value: val(data.kotaKabupaten, siswaDetail?.kotaKabupaten) },
    { no: 19, label: 'Nomor Telepon Rumah', value: val(data.nomorTelepon, siswaDetail?.nomorTelepon), mono: true },
    { no: 20, label: 'Nomor Handphone Murid / Orang Tua', value: val(data.nomorHandphone, siswaDetail?.nomorHandphone), mono: true },
    { no: 21, label: 'Bertempat Tinggal Pada', value: val(data.bertempatTinggalPada, siswaDetail?.bertempatTinggalPada) },
    { no: 22, label: 'Jarak Tempat Tinggal ke Sekolah (km)', value: valWithUnit('km', data.jarakKeSekolahKm, siswaDetail?.jarakKeSekolahKm) },
    { no: 23, label: 'Sarana Berangkat ke Sekolah', value: val(data.saranaBerangkatSekolah, siswaDetail?.saranaBerangkatSekolah) }
  ];

  const sec2Rows = [
    { no: 24, label: 'Berat Badan (kg)', value: valWithUnit('kg', data.beratBadanKg, siswaDetail?.beratBadanKg) },
    { no: 25, label: 'Tinggi Badan (cm)', value: valWithUnit('cm', data.tinggiBadanCm, siswaDetail?.tinggiBadanCm) },
    { no: 26, label: 'Golongan Darah', value: val(data.golonganDarah, siswaDetail?.golonganDarah) },
    { no: 27, label: 'Penyakit Berat yang Pernah Diderita', value: val(data.penyakitBerat, siswaDetail?.penyakitBerat, siswaDetail?.riwayatPenyakit) },
    { no: 28, label: 'Kelainan Jasmani / Kebutuhan Khusus', value: val(data.kelainanJasmani, siswaDetail?.kelainanJasmani) }
  ];

  const sec3Rows = [
    { no: 29, label: 'Masuk Sekolah Ini Sebagai', value: val(data.masukSebagai, siswaDetail?.masukSebagai) },
    { no: 30, label: 'Nama Asal Sekolah SD / MI', value: val(data.asalSekolah, siswaDetail?.asalSekolah), bold: true },
    { no: 31, label: 'Nomor Ijazah SD / MI', value: val(data.nomorIjazah, siswaDetail?.nomorIjazah), mono: true }
  ];

  const sec4Rows = [
    { no: 32, label: 'Kegemaran Kesenian', value: val(data.kegemaranKesenian, siswaDetail?.kegemaranKesenian) },
    { no: 33, label: 'Kegemaran Olahraga', value: val(data.kegemaranOlahraga, siswaDetail?.kegemaranOlahraga) },
    { no: 34, label: 'Kemasyarakatan / Organisasi', value: val(data.kegemaranOrganisasi, siswaDetail?.kegemaranOrganisasi) },
    { no: 35, label: 'Menerima Beasiswa (Tahun / Kelas / Dari)', value: val(data.menerimaBeasiswa, siswaDetail?.menerimaBeasiswa) },
    { no: 36, label: 'Memenangkan Kejuaraan / Prestasi Lomba', value: val(data.memenangkanKejuaraan, siswaDetail?.memenangkanKejuaraan, siswaDetail?.prestasi) }
  ];

  // Daftar seluruh item 37 s/d 67 (Halaman 2 Buku Induk: Data Ayah, Data Ibu, Data Wali)
  const ayahRows = [
    { no: 37, label: 'Nama Lengkap Ayah', value: val(data.namaAyah, siswaDetail?.namaAyah), bold: true },
    { no: 38, label: 'Tempat & Tanggal Lahir Ayah', value: val(data.tempatTanggalLahirAyah, siswaDetail?.tempatTanggalLahirAyah) },
    { no: 39, label: 'Agama Ayah', value: val(data.agamaAyah, siswaDetail?.agamaAyah) },
    { no: 40, label: 'Kewarganegaraan Ayah', value: val(data.kewarganegaraanAyah, siswaDetail?.kewarganegaraanAyah, 'Indonesia') },
    { no: 41, label: 'Pendidikan Terakhir Ayah', value: val(data.pendidikanAyah, siswaDetail?.pendidikanAyah) },
    { no: 42, label: 'Pekerjaan Ayah', value: val(data.pekerjaanAyah, siswaDetail?.pekerjaanAyah) },
    { no: 43, label: 'Penghasilan Ayah per Bulan', value: val(data.penghasilanAyah, siswaDetail?.penghasilanAyah) },
    { no: 44, label: 'Alamat Rumah Ayah', value: val(data.alamatAyah, siswaDetail?.alamatAyah) },
    { no: 45, label: 'Nomor Telepon / HP Ayah', value: val(data.noHpAyah, siswaDetail?.noHpAyah), mono: true, bold: true },
    { no: 46, label: 'E-mail Ayah', value: val(data.emailAyah, siswaDetail?.emailAyah) },
    { no: 47, label: 'Status Perkawinan Ayah', value: val(data.statusPerkawinanAyah, siswaDetail?.statusPerkawinanAyah) }
  ];

  const ibuRows = [
    { no: 48, label: 'Nama Lengkap Ibu', value: val(data.namaIbu, siswaDetail?.namaIbu), bold: true },
    { no: 49, label: 'Tempat & Tanggal Lahir Ibu', value: val(data.tempatTanggalLahirIbu, siswaDetail?.tempatTanggalLahirIbu) },
    { no: 50, label: 'Agama Ibu', value: val(data.agamaIbu, siswaDetail?.agamaIbu) },
    { no: 51, label: 'Kewarganegaraan Ibu', value: val(data.kewarganegaraanIbu, siswaDetail?.kewarganegaraanIbu, 'Indonesia') },
    { no: 52, label: 'Pendidikan Terakhir Ibu', value: val(data.pendidikanIbu, siswaDetail?.pendidikanIbu) },
    { no: 53, label: 'Pekerjaan Ibu', value: val(data.pekerjaanIbu, siswaDetail?.pekerjaanIbu) },
    { no: 54, label: 'Penghasilan Ibu per Bulan', value: val(data.penghasilanIbu, siswaDetail?.penghasilanIbu) },
    { no: 55, label: 'Alamat Rumah Ibu', value: val(data.alamatIbu, siswaDetail?.alamatIbu) },
    { no: 56, label: 'Nomor Telepon / HP Ibu', value: val(data.noHpIbu, siswaDetail?.noHpIbu), mono: true, bold: true },
    { no: 57, label: 'E-mail Ibu', value: val(data.emailIbu, siswaDetail?.emailIbu) },
    { no: 58, label: 'Status Perkawinan Ibu', value: val(data.statusPerkawinanIbu, siswaDetail?.statusPerkawinanIbu) }
  ];

  const waliRows = [
    { no: 59, label: 'Nama Lengkap Wali', value: val(data.namaWali, siswaDetail?.namaWali), bold: true },
    { no: 60, label: 'Tempat & Tanggal Lahir Wali', value: val(data.tempatTanggalLahirWali, siswaDetail?.tempatTanggalLahirWali) },
    { no: 61, label: 'Agama Wali', value: val(data.agamaWali, siswaDetail?.agamaWali) },
    { no: 62, label: 'Kewarganegaraan Wali', value: val(data.kewarganegaraanWali, siswaDetail?.kewarganegaraanWali) },
    { no: 63, label: 'Pendidikan Terakhir Wali', value: val(data.pendidikanWali, siswaDetail?.pendidikanWali) },
    { no: 64, label: 'Pekerjaan Wali', value: val(data.pekerjaanWali, siswaDetail?.pekerjaanWali) },
    { no: 65, label: 'Alamat Rumah Wali', value: val(data.alamatWali, siswaDetail?.alamatWali) },
    { no: 66, label: 'Nomor Telepon / HP Wali', value: val(data.noHpWali, siswaDetail?.noHpWali), mono: true },
    { no: 67, label: 'Status Hubungan Wali dengan Murid', value: val(data.statusHubunganWali, siswaDetail?.statusHubunganWali) }
  ];

  const renderNumberedTable = (rows: Array<{ no: number; label: string; value: string; bold?: boolean; mono?: boolean }>) => (
    <table className="w-full text-[11px] border-collapse table-fixed">
      <tbody>
        {rows.map((r) => (
          <tr key={r.no} className="border-b border-slate-100">
            <td className="w-7 py-[2.5px] text-slate-500 font-semibold align-top">{r.no}.</td>
            <td className="w-64 py-[2.5px] font-semibold text-slate-700 align-top">{r.label}</td>
            <td className="w-3 py-[2.5px] text-slate-400 font-bold align-top">:</td>
            <td
              className={`py-[2.5px] align-top break-words ${
                r.bold ? 'font-bold text-slate-900' : 'text-slate-900'
              } ${r.mono ? 'font-mono' : ''}`}
            >
              {r.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        @media print {
          @page {
            size: 215mm 330mm;
            margin: 10mm;
          }
        }
      `}</style>
      <div className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col h-[94vh] sm:max-h-[92vh] overflow-hidden my-auto font-sans">
        
        {/* Controls Header */}
        <div className="no-print flex items-center justify-between px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-200 bg-slate-50 shrink-0 z-10 gap-2">
          <div className="min-w-0 flex-1 pr-1">
            <h3 className="text-xs sm:text-base font-bold text-slate-900 truncate flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block animate-pulse shrink-0"></span>
              <span>Lembar Cetak Buku Induk Murid Lengkap (67 Item) &amp; Lampiran Seleksi (Kertas F4)</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
              1. Buku Induk Murid Lengkap (No. 1–67) • 2. Lampiran Hasil Wawancara Orang Tua • 3. Lampiran Hasil Observasi Murid (F4)
            </p>
          </div>
          <button
            onClick={onClose}
            title="Tutup (Esc)"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Filter Tabs (Preview Mode) */}
        <div className="no-print px-4 sm:px-6 py-2 bg-white border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Semua Halaman (F4)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('induk')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'induk'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Buku Induk Lengkap (No. 1–67)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wawancara_ortu')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'wawancara_ortu'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Lampiran 1: Hasil Wawancara Ortu</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('observasi_murid')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
              activeTab === 'observasi_murid'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Lampiran 2: Hasil Observasi Murid</span>
          </button>
        </div>

        {/* Notifikasi Status Unduh */}
        {downloadFeedback && (
          <div className={`no-print px-4 py-2 text-xs font-semibold flex items-center justify-between shrink-0 transition-all ${
            downloadFeedback.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>{downloadFeedback.text}</span>
            </div>
            <button onClick={() => setDownloadFeedback(null)} className="text-white hover:opacity-80 text-xs">✕</button>
          </div>
        )}

        {/* Scrollable Document Body */}
        <div className="overflow-y-auto flex-1 p-3 sm:p-6 bg-slate-100/70 custom-scrollbar space-y-6">
          <div 
            ref={docRef} 
            id="printable-buku-induk" 
            className="print-container max-w-3xl mx-auto space-y-6 text-slate-900 text-xs sm:text-[13px] leading-relaxed font-sans"
            style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
          >
            {/* ================================================================= */}
            {/* HALAMAN 1 (Buku Induk Lembar 1): NOMOR 1 s/d 36 DATA CALON MURID  */}
            {/* ================================================================= */}
            <div 
              className={`a4-page-slice bg-white p-6 sm:p-8 shadow-md border border-slate-200 rounded-2xl space-y-2.5 ${
                activeTab !== 'all' && activeTab !== 'induk' ? 'hidden' : ''
              }`}
              style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
            >
              {/* KOP RESMI SEKOLAH */}
              <div className="border-b-4 border-double border-slate-900 pb-2.5 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3.5 text-center sm:text-left">
                <div className="w-16 h-16 shrink-0 p-1 bg-white border border-emerald-300 rounded-2xl flex items-center justify-center shadow-2xs">
                  <img
                    src={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
                    alt="Logo Resmi SMPIT Pondok Duta"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[10.5px] uppercase font-sans tracking-widest text-slate-600 font-bold">
                    YAYASAN PERGURUAN ISLAM PONDOK DUTA
                  </div>
                  <h1 className="text-lg sm:text-xl font-black font-sans tracking-wide text-slate-900 leading-tight">
                    SMPIT PONDOK DUTA
                  </h1>
                  <p className="text-[9.5px] text-slate-600 font-sans">
                    <span className="font-bold text-emerald-800">Terakreditasi &quot;A&quot; BAN-PDM</span> | NPSN: 20276180 | Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok 16451
                  </p>
                  <div className="mt-0.5 inline-block px-3 py-0.5 rounded bg-slate-900 text-white font-sans text-[10px] font-bold uppercase tracking-wider shadow-2xs">
                    LEMBAR DATA BUKU INDUK MURID LENGKAP (TP {tahunPelajaran})
                  </div>
                </div>
              </div>

              {/* IDENTITAS POKOK BUKU INDUK */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-[11px]">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">No. Urut Induk:</span>
                  <span className="font-mono font-bold text-slate-900">{data.noUrut || 1}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">Nomor Induk (NIS):</span>
                  <span className="font-mono font-black text-emerald-800">{val(data.nis)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">NISN:</span>
                  <span className="font-mono font-bold text-slate-900">{val(data.nisn, siswaDetail?.nisn)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">NIK Murid:</span>
                  <span className="font-mono font-bold text-slate-900">{val(data.nik, siswaDetail?.nik)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">No. Pendaftaran:</span>
                  <span className="font-mono font-bold text-slate-700">{val(data.noPendaftaran, siswaDetail?.noPendaftaran)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-semibold">Tgl Diterima:</span>
                  <span className="font-semibold text-slate-800">{val(data.tanggalDiterima)}</span>
                </div>
              </div>

              {/* BAGIAN A: DATA PERSONAL CALON MURID (Nomor 1 s/d 23) */}
              <div className="space-y-1">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1 rounded tracking-wide shadow-2xs flex items-center justify-between">
                  <span>A. DATA PERSONAL &amp; TEMPAT TINGGAL MURID</span>
                  <span className="text-[9.5px] font-mono text-emerald-300">Nomor 1 s/d 23</span>
                </div>
                {renderNumberedTable(sec1Rows)}
              </div>

              {/* BAGIAN B: DATA KESEHATAN & FISIK MURID (Nomor 24 s/d 28) */}
              <div className="space-y-1">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1 rounded tracking-wide shadow-2xs flex items-center justify-between">
                  <span>B. DATA KESEHATAN &amp; FISIK JASMANI MURID</span>
                  <span className="text-[9.5px] font-mono text-emerald-300">Nomor 24 s/d 28</span>
                </div>
                {renderNumberedTable(sec2Rows)}
              </div>

              {/* BAGIAN C: DATA ASAL SEKOLAH MURID (Nomor 29 s/d 31) */}
              <div className="space-y-1">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1 rounded tracking-wide shadow-2xs flex items-center justify-between">
                  <span>C. DATA ASAL SEKOLAH SEBELUMNYA (SD / MI)</span>
                  <span className="text-[9.5px] font-mono text-emerald-300">Nomor 29 s/d 31</span>
                </div>
                {renderNumberedTable(sec3Rows)}
              </div>

              {/* BAGIAN D: DATA KEGEMARAN (HOBI) & PRESTASI MURID (Nomor 32 s/d 36) */}
              <div className="space-y-1">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1 rounded tracking-wide shadow-2xs flex items-center justify-between">
                  <span>D. DATA KEGEMARAN (HOBI), BEASISWA &amp; PRESTASI MURID</span>
                  <span className="text-[9.5px] font-mono text-emerald-300">Nomor 32 s/d 36</span>
                </div>
                {renderNumberedTable(sec4Rows)}
              </div>

              <div className="pt-1 text-right text-[9.5px] text-slate-400 font-medium border-t border-slate-100">
                Buku Induk Lembar 1 dari 2 (Item 1 s/d 36) &bull; Dokumen Resmi Buku Induk Siswa SMPIT Pondok Duta
              </div>
            </div>

            {/* ================================================================= */}
            {/* HALAMAN 2 (Buku Induk Lembar 2): NOMOR 37 s/d 67 ORTU, WALI & TTD */}
            {/* ================================================================= */}
            <div 
              className={`a4-page-slice bg-white p-6 sm:p-8 shadow-md border border-slate-200 rounded-2xl space-y-3 ${
                activeTab !== 'all' && activeTab !== 'induk' ? 'hidden' : ''
              }`}
              style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
            >
              {/* SUB-KOP LEMBAR LANJUTAN */}
              <div className="border-b-2 border-slate-900 pb-2 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">
                    BUKU INDUK SISWA &bull; SMPIT PONDOK DUTA DEPOK
                  </div>
                  <div className="text-sm font-black text-slate-900">
                    {val(data.namaLengkap, siswaDetail?.namaLengkap)}{' '}
                    <span className="text-emerald-700 font-mono">({val(data.nis, data.noPendaftaran)})</span>
                  </div>
                </div>
                <div className="text-right text-[10px] text-slate-500 font-mono font-bold bg-slate-100 px-2.5 py-1 rounded">
                  Buku Induk (Lembar 2 • Item 37 s/d 67)
                </div>
              </div>

              {/* SECTION E: KETERANGAN LENGKAP ORANG TUA KANDUNG & WALI (Nomor 37 s/d 67) */}
              <div className="space-y-2.5">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1.5 rounded tracking-wide shadow-2xs flex items-center justify-between">
                  <span>E. KETERANGAN LENGKAP ORANG TUA KANDUNG &amp; WALI MURID</span>
                  <span className="text-[9.5px] font-mono text-emerald-300">Nomor 37 s/d 67</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* 1. Data Lengkap Ayah Kandung (Nomor 37 s/d 47) */}
                  <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/70">
                    <div className="font-bold text-[11px] text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-700"></span>
                        <span>1. DATA AYAH KANDUNG</span>
                      </span>
                      <span className="text-[9.5px] font-mono text-slate-500">No. 37–47</span>
                    </div>
                    <table className="w-full text-[10.5px] border-collapse">
                      <tbody>
                        {ayahRows.map((r) => (
                          <tr key={r.no} className="border-b border-slate-100/80 last:border-b-0">
                            <td className="w-6 py-1 text-slate-400 font-semibold align-top">{r.no}.</td>
                            <td className="w-36 py-1 text-slate-600 font-medium align-top">{r.label.replace(/ Ayah$/i, '')}</td>
                            <td className="w-2.5 py-1 text-slate-400 font-bold align-top">:</td>
                            <td
                              className={`py-1 align-top break-words ${
                                r.bold ? 'font-bold text-slate-900' : 'text-slate-800'
                              } ${r.mono ? 'font-mono' : ''}`}
                            >
                              {r.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 2. Data Lengkap Ibu Kandung (Nomor 48 s/d 58) */}
                  <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/70">
                    <div className="font-bold text-[11px] text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-700"></span>
                        <span>2. DATA IBU KANDUNG</span>
                      </span>
                      <span className="text-[9.5px] font-mono text-slate-500">No. 48–58</span>
                    </div>
                    <table className="w-full text-[10.5px] border-collapse">
                      <tbody>
                        {ibuRows.map((r) => (
                          <tr key={r.no} className="border-b border-slate-100/80 last:border-b-0">
                            <td className="w-6 py-1 text-slate-400 font-semibold align-top">{r.no}.</td>
                            <td className="w-36 py-1 text-slate-600 font-medium align-top">{r.label.replace(/ Ibu$/i, '')}</td>
                            <td className="w-2.5 py-1 text-slate-400 font-bold align-top">:</td>
                            <td
                              className={`py-1 align-top break-words ${
                                r.bold ? 'font-bold text-slate-900' : 'text-slate-800'
                              } ${r.mono ? 'font-mono' : ''}`}
                            >
                              {r.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 3. Data Lengkap Wali Murid (Nomor 59 s/d 67 — Selalu ditampilkan baik diisi maupun kosong) */}
                <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/70">
                  <div className="font-bold text-[11px] text-slate-900 border-b border-slate-200 pb-1.5 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-teal-700"></span>
                      <span>3. DATA WALI CALON MURID (DIISI JIKA TINGGAL BERSAMA WALI)</span>
                    </span>
                    <span className="text-[9.5px] font-mono text-slate-500">No. 59–67</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    <table className="w-full text-[10.5px] border-collapse">
                      <tbody>
                        {waliRows.slice(0, 5).map((r) => (
                          <tr key={r.no} className="border-b border-slate-100/80 last:border-b-0">
                            <td className="w-6 py-1 text-slate-400 font-semibold align-top">{r.no}.</td>
                            <td className="w-36 py-1 text-slate-600 font-medium align-top">{r.label.replace(/ Wali$/i, '')}</td>
                            <td className="w-2.5 py-1 text-slate-400 font-bold align-top">:</td>
                            <td
                              className={`py-1 align-top break-words ${
                                r.bold ? 'font-bold text-slate-900' : 'text-slate-800'
                              } ${r.mono ? 'font-mono' : ''}`}
                            >
                              {r.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <table className="w-full text-[10.5px] border-collapse">
                      <tbody>
                        {waliRows.slice(5).map((r) => (
                          <tr key={r.no} className="border-b border-slate-100/80 last:border-b-0">
                            <td className="w-6 py-1 text-slate-400 font-semibold align-top">{r.no}.</td>
                            <td className="w-36 py-1 text-slate-600 font-medium align-top">{r.label.replace(/ Wali$/i, '')}</td>
                            <td className="w-2.5 py-1 text-slate-400 font-bold align-top">:</td>
                            <td
                              className={`py-1 align-top break-words ${
                                r.bold ? 'font-bold text-slate-900' : 'text-slate-800'
                              } ${r.mono ? 'font-mono' : ''}`}
                            >
                              {r.value}
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t border-slate-100/80">
                          <td className="w-6 py-1 text-slate-400 font-semibold align-top">&bull;</td>
                          <td className="w-36 py-1 text-slate-600 font-medium align-top">Penghasilan Wali</td>
                          <td className="w-2.5 py-1 text-slate-400 font-bold align-top">:</td>
                          <td className="py-1 align-top text-slate-800">{val(data.penghasilanWali, siswaDetail?.penghasilanWali)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* SECTION F: CATATAN PERKEMBANGAN SISWA */}
              <div className="space-y-1.5">
                <div className="font-bold text-[11px] uppercase bg-slate-800 text-white px-3 py-1.5 rounded tracking-wide shadow-2xs">
                  F. CATATAN KHUSUS &amp; KETERANGAN LAINNYA
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 min-h-[44px] leading-relaxed">
                  {data.catatanKhusus && data.catatanKhusus !== '-' 
                    ? data.catatanKhusus 
                    : 'Murid terdaftar secara sah di Buku Induk Murid SMPIT Pondok Duta. Memenuhi seluruh persyaratan administrasi dan dinyatakan resmi diterima sebagai murid baru.'}
                </div>
              </div>

              {/* PENGESAHAN KEPALA SEKOLAH & TEMPAT PAS FOTO */}
              <div className="pt-3 border-t-2 border-slate-900 flex items-end justify-between text-xs">
                {/* 3x4 Pas Foto */}
                <div className="w-24 h-32 border-2 border-dashed border-slate-400 rounded-xl flex flex-col items-center justify-center text-slate-400 text-[10px] text-center p-1.5 bg-slate-50 shadow-2xs">
                  <User className="w-6 h-6 mb-1 opacity-50" />
                  <span className="font-bold text-slate-600">Pas Foto<br/>3 x 4 cm</span>
                  <span className="text-[8px] text-slate-400 mt-0.5">Warna</span>
                </div>

                {/* Tanda Tangan & Cap Kepala Sekolah */}
                <div className="text-center space-y-1">
                  <div className="text-slate-800">
                    Depok, {data.tanggalDiterima || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <div className="text-slate-600 font-semibold text-xs">
                    Kepala Sekolah SMPIT Pondok Duta,
                  </div>
                  <div className="h-14 flex items-center justify-center">
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      [Tanda Tangan &amp; Stempel Resmi]
                    </span>
                  </div>
                  <div className="font-bold underline text-slate-900 text-sm tracking-wide">
                    {kepsekNama}
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono font-semibold">
                    NIK. {kepsekNik}
                  </div>
                </div>
              </div>

              <div className="pt-1.5 text-right text-[9.5px] text-slate-400 font-medium border-t border-slate-100">
                Buku Induk Lembar 2 dari 2 (Item 37 s/d 67) &bull; Dokumen Resmi Buku Induk Siswa SMPIT Pondok Duta
<<<<<<< HEAD
=======
              </div>
            </div>

            {/* ================================================================= */}
            {/* LAMPIRAN 1 (Kertas F4 Full-Width Flow): HASIL WAWANCARA ORANG TUA */}
            {/* ================================================================= */}
            <div
              data-pdf-flow="true"
              className={`a4-page-slice a4-page-top bg-white p-7 sm:p-10 shadow-md border border-slate-200 rounded-2xl space-y-4 ${
                activeTab !== 'all' && activeTab !== 'wawancara_ortu' ? 'hidden' : ''
              }`}
              style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
            >
              {/* Kop Surat Resmi dengan Logo Sekolah */}
              <div className="border-b-4 border-double border-emerald-900 pb-3 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-4 text-center sm:text-left">
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 p-1 bg-white border border-emerald-200 rounded-2xl flex items-center justify-center shadow-2xs">
                  <img
                    src={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
                    alt="Logo Resmi SMPIT Pondok Duta"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] sm:text-xs font-bold tracking-widest text-emerald-800 uppercase">
                      YAYASAN PERGURUAN ISLAM PONDOK DUTA
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-900 text-white font-mono text-[9.5px] font-bold uppercase">
                      LAMPIRAN 1 BUKU INDUK • WAWANCARA ORTU
                    </span>
                  </div>
                  <div className="text-base sm:text-xl font-black text-slate-900 uppercase tracking-wide">
                    SMPIT PONDOK DUTA
                  </div>
                  <p className="text-[10px] text-slate-600 font-medium">
                    <span className="font-bold text-emerald-800">Terakreditasi "A" (BAN-PDM)</span> | NPSN: 20276180
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-snug">
                    Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451
                  </p>
                  <p className="text-[9px] text-emerald-900 font-semibold">
                    Telp: (021) 29378301 · Website: smpitpondokduta.sch.id · Email: info@smpitpondokduta.sch.id
                  </p>
                </div>
              </div>

              <div className="text-center pb-2 pt-1 border-b border-slate-200 space-y-0.5">
                <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-slate-900 m-0">
                  HASIL WAWANCARA ORANG TUA MURID BARU (TP {tahunPelajaran})
                </h2>
                <div className="text-[11px] text-slate-600 font-mono font-bold">
                  Nomor: {nomorSuratWawancara}
                </div>
                <p className="text-[10px] text-slate-500 m-0 font-medium">
                  Tanggal Pelaksanaan Wawancara: {hasilWawancaraOrtu?.tanggalWawancara || data.tanggalDiterima || '-'}
                </p>
              </div>

              {/* Biodata Box */}
              <div className="border border-slate-300 rounded-xl p-3 sm:p-4 bg-slate-50 text-xs space-y-1.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Murid:</span> <span className="font-semibold text-slate-900">{hasilWawancaraOrtu?.namaSiswa || data.namaLengkap}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Panggilan:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaPanggilan || data.namaPanggilan || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Asal Sekolah:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.sekolahAsal || data.asalSekolah || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Pewawancara:</span> <span className="font-semibold text-slate-900">{hasilWawancaraOrtu?.namaPewawancara || 'Tim Pewawancara OTM'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Ayah:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaAyah || data.namaAyah || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Ibu:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaIbu || data.namaIbu || '-'}</span></div>
                </div>
              </div>

              {/* Tabel Hasil Wawancara Orang Tua (Ukuran Penuh Kertas F4) */}
              {rawWawancaraAnswers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-400 text-xs">
                    <thead>
                      <tr className="bg-slate-200 text-slate-800">
                        <th className="border border-slate-400 p-2 text-center w-[35%]">Pertanyaan / Topik</th>
                        <th className="border border-slate-400 p-2 text-center w-[30%]">Data Awal / Jawaban Ortu (Ref)</th>
                        <th className="border border-slate-400 p-2 text-center w-[35%]">Hasil Wawancara / Catatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {renderWawancaraTableRows(rawWawancaraAnswers)}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 space-y-1.5">
                  <div className="font-bold text-slate-900">Ringkasan Hasil Wawancara Orang Tua (OTM):</div>
                  <p>
                    Orang tua / wali dari <strong>{data.namaLengkap}</strong> ({data.noPendaftaran}) telah mengikuti tahapan Wawancara Orang Tua Calon Murid Baru SMPIT Pondok Duta dan menyetujui seluruh komitmen pendidikan serta tata tertib sekolah.
                  </p>
                  {hasilWawancaraOrtu?.catatanKhusus && hasilWawancaraOrtu.catatanKhusus !== '-' && (
                    <p className="font-medium text-emerald-900">
                      Catatan Pewawancara: {hasilWawancaraOrtu.catatanKhusus}
                    </p>
                  )}
                </div>
              )}

              {renderWawancaraSignatureBlock()}
            </div>

            {/* ================================================================= */}
            {/* LAMPIRAN 2 (Halaman Terakhir): LEMBAR OBSERVASI CALON MURID BARU  */}
            {/* ================================================================= */}
            <div
              className={`a4-page-slice bg-white p-7 sm:p-10 shadow-md border border-slate-200 rounded-2xl space-y-4 ${
                activeTab !== 'all' && activeTab !== 'observasi_murid' ? 'hidden' : ''
              }`}
              style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
            >
              {/* Kop Surat Resmi dengan Logo Sekolah */}
              <div className="border-b-4 border-double border-emerald-900 pb-3 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-4 text-center sm:text-left">
                <div className="w-16 h-16 sm:w-18 sm:h-18 shrink-0 p-1 bg-white border border-emerald-200 rounded-2xl flex items-center justify-center shadow-2xs">
                  <img
                    src={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
                    alt="Logo Resmi SMPIT Pondok Duta"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10.5px] sm:text-xs font-bold tracking-widest text-emerald-800 uppercase">
                      YAYASAN PERGURUAN ISLAM PONDOK DUTA
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-900 text-white font-mono text-[9.5px] font-bold uppercase">
                      LAMPIRAN 2 BUKU INDUK • OBSERVASI MURID
                    </span>
                  </div>
                  <div className="text-base sm:text-xl font-black text-slate-900 uppercase tracking-wide">
                    SMPIT PONDOK DUTA
                  </div>
                  <p className="text-[10px] text-slate-600 font-medium">
                    <span className="font-bold text-emerald-800">Terakreditasi "A" (BAN-PDM)</span> | NPSN: 20276180
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-snug">
                    Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451
                  </p>
                </div>
              </div>

              <div className="text-center py-1 space-y-0.5 border-b border-slate-200 pb-2">
                <div className="font-extrabold text-sm sm:text-base underline uppercase tracking-wide text-slate-900">
                  LEMBAR OBSERVASI CALON MURID BARU (TP {tahunPelajaran})
                </div>
                <div className="text-[11px] text-slate-600 font-mono font-bold">
                  Nomor: {nomorSuratObservasi}
                </div>
              </div>

              {/* Info Siswa */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Nomor Pendaftaran: </span>
                  <strong className="font-mono text-emerald-900">{observasiSiswa?.noPendaftaran || data.noPendaftaran || '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">NISN Calon Murid: </span>
                  <strong className="font-mono text-slate-900">{observasiSiswa?.nisn || data.nisn || '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Tanggal Observasi: </span>
                  <strong>{observasiSiswa?.tanggalObservasi || data.tanggalDiterima || '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Nama Calon Murid: </span>
                  <strong className="text-slate-900">{observasiSiswa?.namaSiswa || data.namaLengkap}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Asal SD/MI: </span>
                  <strong className="text-slate-900">{observasiSiswa?.asalSekolah || data.asalSekolah || '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Guru / Penguji Siswa: </span>
                  <strong className="text-slate-900">{observasiSiswa?.namaPenguji || 'Tim Penguji TKM & Observasi'}</strong>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-slate-500 block text-[10px]">Batas Maksimal Daftar Ulang: </span>
                  <strong className={observasiSiswa?.rekomendasi === 'Tidak Diterima' ? 'text-slate-400' : 'text-emerald-800'}>
                    {observasiSiswa?.rekomendasi === 'Tidak Diterima'
                      ? '- (Tidak Diterima)'
                      : (observasiSiswa?.tanggalMaksimalDaftarUlang || '20 - 25 Januari 2027')}
                  </strong>
                </div>
              </div>

              {/* Rubrik Table */}
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-center w-10">No</th>
                    <th className="border border-slate-300 p-2 text-left w-52">Komponen Observasi Siswa</th>
                    <th className="border border-slate-300 p-2 text-center w-24">Skor (0-100)</th>
                    <th className="border border-slate-300 p-2 text-left">Catatan &amp; Rubrik Evaluasi Penguji</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">1</td>
                    <td className="border border-slate-300 p-2 font-semibold">Tahsin &amp; Tajwid Al-Qur&apos;an</td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-700">
                      {observasiSiswa?.nilaiTahsin !== undefined ? observasiSiswa.nilaiTahsin : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">{observasiSiswa?.catatanTahsin || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">2</td>
                    <td className="border border-slate-300 p-2 font-semibold">
                      Tahfidz (Hafalan Al-Qur&apos;an)
                      <span className="block text-[10px] text-slate-500 font-normal">
                        Diuji: {observasiSiswa?.juzDiuji || 'Juz 30'}
                      </span>
                    </td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-700">
                      {observasiSiswa?.nilaiTahfidz !== undefined ? observasiSiswa.nilaiTahfidz : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">{observasiSiswa?.catatanTahfidz || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">3</td>
                    <td className="border border-slate-300 p-2 font-semibold">Karakter, Adab &amp; Kemandirian</td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-700">
                      {observasiSiswa?.nilaiKarakterAdab !== undefined ? observasiSiswa.nilaiKarakterAdab : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">{observasiSiswa?.catatanKarakterAdab || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">4</td>
                    <td className="border border-slate-300 p-2 font-semibold">Potensi Akademik Dasar</td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-700">
                      {observasiSiswa?.nilaiAkademikDasar !== undefined ? observasiSiswa.nilaiAkademikDasar : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">{observasiSiswa?.catatanAkademikDasar || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-2 text-center">5</td>
                    <td className="border border-slate-300 p-2 font-semibold">Psikotes &amp; Potensi Belajar</td>
                    <td className="border border-slate-300 p-2 text-center font-bold text-emerald-700">
                      {observasiSiswa?.nilaiPsikotes !== undefined ? observasiSiswa.nilaiPsikotes : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">{observasiSiswa?.catatanPsikotes || '-'}</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={2} className="border border-slate-300 p-2 text-right">TOTAL SKOR / RATA-RATA:</td>
                    <td className="border border-slate-300 p-2 text-center text-emerald-900">
                      {observasiSiswa ? `${observasiSiswa.totalSkor} / ${observasiSiswa.rataRata}` : '-'}
                    </td>
                    <td className="border border-slate-300 p-2">
                      Rekomendasi Penguji:{' '}
                      <span className="uppercase text-emerald-800">
                        {observasiSiswa?.rekomendasi || data.statusKelulusan || 'Diterima'}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Catatan Penguji */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-slate-800 block">Catatan Khusus Penguji Siswa:</span>
                <p className="text-slate-700">{observasiSiswa?.catatanPenguji || '-'}</p>
              </div>

              {/* Pengesahan Dokumen Resmi via QR Code */}
              <div
                data-pdf-keep-together="true"
                className="pdf-signature-block pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 break-inside-avoid"
              >
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {qrCodeUrl ? (
                    <div className="p-1 bg-white rounded-xl border border-slate-300 shadow-2xs shrink-0">
                      <img src={qrCodeUrl} alt="QR Code Verifikasi Resmi" className="w-18 h-18 sm:w-20 sm:h-20 object-contain" />
                    </div>
                  ) : null}
                  <div className="text-left space-y-0.5">
                    <span className="text-[11px] font-bold text-slate-900 block">
                      Verifikasi Dokumen Evaluasi
                    </span>
                    <p className="text-[10px] text-slate-600 leading-snug max-w-[260px]">
                      Pindai QR Code untuk memvalidasi keaslian hasil lembar observasi resmi SPMB SMPIT Pondok Duta.
                    </p>
                    <div className="text-[9.5px] font-mono text-emerald-800 font-bold">
                      Ref: OBS-PD/{observasiSiswa?.noPendaftaran || data.noPendaftaran}/{new Date().getFullYear()}
                    </div>
                  </div>
                </div>

                <div className="text-center sm:text-right shrink-0">
                  <div className="text-xs font-bold text-slate-800">
                    Depok, {observasiSiswa?.tanggalObservasi || data.tanggalDiterima || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-0.5">
                    Tim Penguji SPMB SMPIT Pondok Duta
                  </div>
                </div>
              </div>

              <div className="pt-1.5 text-right text-[10px] text-slate-400 font-medium border-t border-slate-100">
                Lampiran 2 &bull; Lembar Observasi Calon Murid Baru ({data.namaLengkap})
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
              </div>
            </div>

            {/* ================================================================= */}
            {/* LAMPIRAN 1 (Kertas F4 Full-Width Flow): HASIL WAWANCARA ORANG TUA */}
            {/* ================================================================= */}
            <div
              data-pdf-flow="true"
              className={`a4-page-slice a4-page-top bg-white p-7 sm:p-10 shadow-md border border-slate-200 rounded-2xl space-y-4 ${
                activeTab !== 'all' && activeTab !== 'wawancara_ortu' ? 'hidden' : ''
              }`}
              style={{ fontFamily: "'Plus Jakarta Sans', Arial, Helvetica, sans-serif" }}
            >
              {/* Kop Surat Resmi dengan Logo Sekolah */}
              <div className="border-b-4 border-double border-emerald-900 pb-3 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-4 text-center sm:text-left">
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 p-1 bg-white border border-emerald-200 rounded-2xl flex items-center justify-center shadow-2xs">
                  <img
                    src={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
                    alt="Logo Resmi SMPIT Pondok Duta"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] sm:text-xs font-bold tracking-widest text-emerald-800 uppercase">
                      YAYASAN PERGURUAN ISLAM PONDOK DUTA
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-900 text-white font-mono text-[9.5px] font-bold uppercase">
                      LAMPIRAN 1 BUKU INDUK • WAWANCARA ORTU
                    </span>
                  </div>
                  <div className="text-base sm:text-xl font-black text-slate-900 uppercase tracking-wide">
                    SMPIT PONDOK DUTA
                  </div>
                  <p className="text-[10px] text-slate-600 font-medium">
                    <span className="font-bold text-emerald-800">Terakreditasi "A" (BAN-PDM)</span> | NPSN: 20276180
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-snug">
                    Perumahan Pondok Duta, Jl. Duta Plaza No. 1, Kel. Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451
                  </p>
                  <p className="text-[9px] text-emerald-900 font-semibold">
                    Telp: (021) 29378301 · Website: smpitpondokduta.sch.id · Email: info@smpitpondokduta.sch.id
                  </p>
                </div>
              </div>

              <div className="text-center pb-2 pt-1 border-b border-slate-200 space-y-0.5">
                <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-slate-900 m-0">
                  HASIL WAWANCARA ORANG TUA MURID BARU (TP {tahunPelajaran})
                </h2>
                <div className="text-[11px] text-slate-600 font-mono font-bold">
                  Nomor: {nomorSuratWawancara}
                </div>
                <p className="text-[10px] text-slate-500 m-0 font-medium">
                  Tanggal Pelaksanaan Wawancara: {hasilWawancaraOrtu?.tanggalWawancara || data.tanggalDiterima || '-'}
                </p>
              </div>

              {/* Biodata Box */}
              <div className="border border-slate-300 rounded-xl p-3 sm:p-4 bg-slate-50 text-xs space-y-1.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Murid:</span> <span className="font-semibold text-slate-900">{hasilWawancaraOrtu?.namaSiswa || data.namaLengkap}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Panggilan:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaPanggilan || data.namaPanggilan || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Asal Sekolah:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.sekolahAsal || data.asalSekolah || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Pewawancara:</span> <span className="font-semibold text-slate-900">{hasilWawancaraOrtu?.namaPewawancara || 'Tim Pewawancara OTM'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Ayah:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaAyah || data.namaAyah || '-'}</span></div>
                  <div className="flex"><span className="w-28 sm:w-32 font-bold text-slate-700 shrink-0">Nama Ibu:</span> <span className="text-slate-900">{hasilWawancaraOrtu?.namaIbu || data.namaIbu || '-'}</span></div>
                </div>
              </div>

              {/* Tabel Hasil Wawancara Orang Tua (Ukuran Penuh Kertas F4) */}
              {rawWawancaraAnswers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-400 text-xs">
                    <thead>
                      <tr className="bg-slate-200 text-slate-800">
                        <th className="border border-slate-400 p-2 text-center w-[35%]">Pertanyaan / Topik</th>
                        <th className="border border-slate-400 p-2 text-center w-[30%]">Data Awal / Jawaban Ortu (Ref)</th>
                        <th className="border border-slate-400 p-2 text-center w-[35%]">Hasil Wawancara / Catatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {renderWawancaraTableRows(rawWawancaraAnswers)}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 space-y-1.5">
                  <div className="font-bold text-slate-900">Ringkasan Hasil Wawancara Orang Tua (OTM):</div>
                  <p>
                    Orang tua / wali dari <strong>{data.namaLengkap}</strong> ({data.noPendaftaran}) telah mengikuti tahapan Wawancara Orang Tua Calon Murid Baru SMPIT Pondok Duta dan menyetujui seluruh komitmen pendidikan serta tata tertib sekolah.
                  </p>
                  {hasilWawancaraOrtu?.catatanKhusus && hasilWawancaraOrtu.catatanKhusus !== '-' && (
                    <p className="font-medium text-emerald-900">
                      Catatan Pewawancara: {hasilWawancaraOrtu.catatanKhusus}
                    </p>
                  )}
                </div>
              )}

              {renderWawancaraSignatureBlock()}
            </div>

            {/* ================================================================= */}
            {/* LAMPIRAN 2 (Kertas F4 Full-Width Flow): MENGIKUTI LEMBAR OBSERVASI RESMI */}
            {/* ================================================================= */}
            <ObservasiSiswaOfficialDocument
              data={effectiveObservasiData}
              qrCodeUrl={qrCodeUrl}
              logoUrl={logoBase64 || LOGO_PONDOK_DUTA_BASE64}
              tahunPelajaran={tahunPelajaran}
              id="lampiran-observasi-siswa"
              dataPdfFlow={true}
              badgeLabel="LAMPIRAN 2 BUKU INDUK • OBSERVASI MURID"
              footerNote={`Lampiran 2 • Lembar Observasi Calon Murid Baru (${data.namaLengkap})`}
              className={`a4-page-slice a4-page-top space-y-5 text-slate-900 text-xs bg-white p-6 sm:p-10 rounded-2xl shadow-md border border-slate-200 ${
                activeTab !== 'all' && activeTab !== 'observasi_murid' ? 'hidden' : ''
              }`}
            />

          </div>
        </div>

        {/* Modal Bottom Action Bar (No Print - Single Unduh PDF button) */}
        <div className="no-print px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] truncate">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              Buku Induk + Lampiran Wawancara Ortu &amp; Observasi: <strong>{data.namaLengkap}</strong> (NIS: {data.nis || '-'})
            </span>
          </div>
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Menyiapkan PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Unduh PDF</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
