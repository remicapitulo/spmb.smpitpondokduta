import React, { useState, useEffect, useMemo } from 'react';
import {
  getDynamicBankSoal,
  saveDynamicBankSoal,
  resetDynamicBankSoal,
  getJadwalTesPotensi,
  saveJadwalTesPotensi,
  JadwalTpaConfig,
  SoalTesPotensiItem,
  MapelTesPotensi,
  KelompokTesPotensi,
} from '../../data/bankSoalTesPotensi';
import { gasService } from '../../services/gasService';
import { WawancaraSiswaData } from '../../types';
import { showAppAlert, showAppConfirm } from '../../components/AppDialogModal';
import {
  Edit3,
  Clock,
  ShieldAlert,
  Save,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Search,
  Lock,
  Unlock,
  CalendarClock,
  Play,
  X,
} from 'lucide-react';

interface StudentListItem {
  id: string;
  nama: string;
  sekolah?: string;
}

interface ManajemenTpaObservasiPanelProps {
  students: StudentListItem[];
  activePengujiName: string;
  selectedStudentId?: string;
  onRefreshObservasi?: () => void;
}

function formatDurationMs(ms: number): string {
  if (ms <= 0) return '00 : 00 : 00';
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
}

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const ManajemenTpaObservasiPanel: React.FC<ManajemenTpaObservasiPanelProps> = ({
  students,
  activePengujiName,
  selectedStudentId,
  onRefreshObservasi,
}) => {
  const [subMenu, setSubMenu] = useState<'JADWAL' | 'BLOKIR' | 'EDIT_SOAL'>('JADWAL');

  // 1. State Jadwal Buka & Tutup Soal TPA
  const [jadwal, setJadwal] = useState<JadwalTpaConfig>(() => getJadwalTesPotensi());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // 2. State Bank Soal TPA
  const [soalList, setSoalList] = useState<SoalTesPotensiItem[]>(() => getDynamicBankSoal());
  const [filterMapel, setFilterMapel] = useState<'SEMUA' | MapelTesPotensi>('SEMUA');
  const [searchSoal, setSearchSoal] = useState('');
  const [editingSoal, setEditingSoal] = useState<SoalTesPotensiItem | null>(null);
  const [isAddingNewSoal, setIsAddingNewSoal] = useState(false);

  // 3. State Sanksi / Blokir Murid
  const [wsList, setWsList] = useState<WawancaraSiswaData[]>(() =>
    gasService.getAllWawancaraSiswa()
  );
  const [searchMurid, setSearchMurid] = useState('');
  const [alasanBlokirMap, setAlasanBlokirMap] = useState<Record<string, string>>({});
  const [processingBlockId, setProcessingBlockId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const refreshData = () => {
      setSoalList(getDynamicBankSoal());
      setJadwal(getJadwalTesPotensi());
      setWsList(gasService.getAllWawancaraSiswa());
    };
    window.addEventListener('spmb_tpa_updated', refreshData);
    window.addEventListener('spmb_db_updated', refreshData);
    return () => {
      window.removeEventListener('spmb_tpa_updated', refreshData);
      window.removeEventListener('spmb_db_updated', refreshData);
    };
  }, []);

<<<<<<< HEAD
  // Hitung status waktu real-time (Default: TERKUNCI hingga Admin mengatur & mengaktifkan jadwal waktu)
  const liveCountdownInfo = useMemo(() => {
    const openMs = jadwal.waktuBuka ? new Date(jadwal.waktuBuka).getTime() : 0;
    const closeMs = jadwal.waktuTutup ? new Date(jadwal.waktuTutup).getTime() : 0;
    const hasValidWindow =
      jadwal.aktif && openMs > 0 && !isNaN(openMs) && closeMs > 0 && !isNaN(closeMs) && closeMs > openMs;

    if (!hasValidWindow) {
      return {
        label: 'Posisi Default: Soal TPA Terkunci (Menunggu Jadwal Pengawas)',
        ms: 0,
        status: 'LOCKED_DEFAULT' as const,
      };
    }
    if (nowMs < openMs) {
      return {
        label: 'Terkunci — Menunggu Waktu Buka Ujian',
        ms: openMs - nowMs,
        status: 'BEFORE' as const,
      };
    }
    if (nowMs > closeMs) {
      return {
        label: 'Terkunci — Waktu Pengerjaan Telah Berakhir',
        ms: 0,
        status: 'CLOSED' as const,
      };
    }
    return {
      label: 'Ujian Terbuka — Estimasi Waktu Tersisa di Layar Siswa',
      ms: Math.max(0, closeMs - nowMs),
      status: 'OPEN' as const,
=======
  // Hitung status waktu real-time
  const liveCountdownInfo = useMemo(() => {
    if (!jadwal.aktif) {
      return { label: 'Jadwal Tidak Dibatasi (Soal Selalu Terbuka)', ms: 0, status: 'IDLE' };
    }
    const openMs = jadwal.waktuBuka ? new Date(jadwal.waktuBuka).getTime() : 0;
    const closeMs = jadwal.waktuTutup ? new Date(jadwal.waktuTutup).getTime() : 0;
    if (openMs && nowMs < openMs) {
      return {
        label: 'Menunggu Waktu Buka',
        ms: openMs - nowMs,
        status: 'BEFORE',
      };
    }
    if (closeMs && nowMs > closeMs) {
      return {
        label: 'Waktu Pengerjaan Telah Ditutup',
        ms: 0,
        status: 'CLOSED',
      };
    }
    return {
      label: 'Sedang Berlangsung — Estimasi Waktu Tersisa di Layar Siswa',
      ms: closeMs ? Math.max(0, closeMs - nowMs) : 0,
      status: 'OPEN',
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
    };
  }, [jadwal, nowMs]);

  // Handler Simpan Jadwal Buka & Tutup
  const handleSaveJadwal = () => {
    if (jadwal.aktif && (!jadwal.waktuBuka || !jadwal.waktuTutup)) {
      showAppAlert({
        title: 'Waktu Buka & Tutup Wajib Diisi',
<<<<<<< HEAD
        message:
          'Untuk membuka akses soal TPA kepada murid, silakan isi Tanggal & Jam Waktu Dibuka serta Waktu Ditutup terlebih dahulu.',
=======
        message: 'Silakan tentukan tanggal dan jam Waktu Dibuka serta Waktu Ditutup terlebih dahulu.',
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
        variant: 'warning',
      });
      return;
    }
    if (
      jadwal.aktif &&
      new Date(jadwal.waktuTutup).getTime() <= new Date(jadwal.waktuBuka).getTime()
    ) {
      showAppAlert({
        title: 'Rentang Waktu Tidak Valid',
        message: 'Waktu Ditutup harus lebih akhir daripada Waktu Dibuka.',
        variant: 'warning',
      });
      return;
    }
    saveJadwalTesPotensi(jadwal);
    showAppAlert({
<<<<<<< HEAD
      title: jadwal.aktif ? 'Jadwal Ujian TPA Diaktifkan' : 'Soal TPA Dikunci Kembali',
=======
      title: 'Jadwal Waktu Soal TPA Disimpan',
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
      message: jadwal.aktif
        ? `Soal TPA dijadwalkan buka pada ${new Date(jadwal.waktuBuka).toLocaleString(
            'id-ID'
          )} dan tutup pada ${new Date(jadwal.waktuTutup).toLocaleString('id-ID')}.`
<<<<<<< HEAD
        : 'Akses pengerjaan soal TPA kini berada pada posisi Terkunci. Murid tidak dapat mengerjakan soal hingga pengawas mengatur dan mengaktifkan kembali jadwal waktu.',
      subMessage: jadwal.aktif
        ? 'Hitung mundur estimasi waktu tersisa langsung tampil secara real-time di layar siswa.'
        : 'Seluruh layar ujian murid telah dikunci.',
      variant: jadwal.aktif ? 'success' : 'warning',
    });
  };

  const handleKunciSoalSekarang = () => {
    const lockedCfg: JadwalTpaConfig = {
      ...jadwal,
      aktif: false,
    };
    setJadwal(lockedCfg);
    saveJadwalTesPotensi(lockedCfg);
    showAppAlert({
      title: 'Soal TPA Dikunci',
      message:
        'Akses soal Tes Potensi Murid telah dikunci. Murid tidak dapat melihat maupun mengerjakan soal hingga jadwal dibuka kembali oleh pengawas.',
      variant: 'warning',
=======
        : 'Pembatasan waktu soal TPA dinonaktifkan (soal dapat diakses kapan saja).',
      subMessage: 'Hitung mundur estimasi waktu tersisa langsung tampil secara real-time di layar siswa.',
      variant: 'success',
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
    });
  };

  const handleQuickPresetDuration = (minutes: number) => {
    const start = new Date();
    const end = new Date(start.getTime() + minutes * 60 * 1000);
    const nextCfg: JadwalTpaConfig = {
      ...jadwal,
      aktif: true,
      waktuBuka: toLocalDateTimeInputValue(start),
      waktuTutup: toLocalDateTimeInputValue(end),
    };
    setJadwal(nextCfg);
    saveJadwalTesPotensi(nextCfg);
    showAppAlert({
      title: `Ujian TPA Dibuka (${minutes} Menit)`,
<<<<<<< HEAD
      message: `Soal TPA telah dibuka mulai sekarang dan akan otomatis terkunci kembali dalam ${minutes} menit.`,
=======
      message: `Soal TPA telah dibuka mulai sekarang dan akan otomatis tertutup dalam ${minutes} menit.`,
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
      subMessage: 'Layar siswa kini menampilkan hitung mundur waktu tersisa secara langsung.',
      variant: 'success',
    });
  };

  // Handler Blokir / Buka Blokir Murid Mencontek
  const handleToggleBlokirMurid = async (
    noPendaftaran: string,
    namaLengkap: string,
    makeBlocked: boolean
  ) => {
    const customReason =
      (alasanBlokirMap[noPendaftaran] || '').trim() ||
      'Terdeteksi mencontek / melanggar tata tertib saat mengerjakan soal Tes Potensi Murid (TPA).';

    if (makeBlocked) {
      const confirmed = await showAppConfirm({
        title: 'Blokir Murid (Sanksi Mencontek)?',
        message: `Apakah Anda yakin ingin memblokir akses ujian TPA untuk murid ${namaLengkap} (${noPendaftaran})?`,
        subMessage: `Alasan Sanksi: "${customReason}". Layar soal murid akan langsung terkunci.`,
        variant: 'danger',
        confirmText: 'Ya, Blokir Murid Sekarang',
        cancelText: 'Batal',
      });
      if (!confirmed) return;
    }

    setProcessingBlockId(noPendaftaran);
    await gasService.setBlokirTpaSiswa({
      noPendaftaran,
      namaLengkap,
      isBlocked: makeBlocked,
      alasan: customReason,
      diblokirOleh: activePengujiName || 'Penguji Observasi Murid',
    });
    setWsList(gasService.getAllWawancaraSiswa());
    setProcessingBlockId(null);
    onRefreshObservasi?.();

    showAppAlert({
      title: makeBlocked ? 'Murid Berhasil Diblokir' : 'Blokir Murid Dibuka',
      message: makeBlocked
        ? `Akses pengerjaan soal TPA untuk ${namaLengkap} (${noPendaftaran}) telah diblokir.`
        : `Blokir ujian TPA untuk ${namaLengkap} (${noPendaftaran}) telah dibuka kembali.`,
      variant: makeBlocked ? 'warning' : 'success',
    });
  };

  // Filter daftar soal untuk diedit
  const filteredSoal = useMemo(() => {
    return soalList.filter((s) => {
      const matchMapel = filterMapel === 'SEMUA' || s.mapel === filterMapel;
      if (!matchMapel) return false;
      if (!searchSoal.trim()) return true;
      const q = searchSoal.toLowerCase();
      return (
        s.pertanyaanHtml.toLowerCase().includes(q) ||
        s.mapel.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        String(s.nomorUrut).includes(q)
      );
    });
  }, [soalList, filterMapel, searchSoal]);

  const handleOpenAddSoal = () => {
    const defaultMapel: MapelTesPotensi =
      filterMapel === 'SEMUA' ? 'Matematika' : filterMapel;
    const defaultKelompok: KelompokTesPotensi =
      defaultMapel === 'Psikotes' ? 'PSIKOTES' : 'AKADEMIK';
    setIsAddingNewSoal(true);
    setEditingSoal({
      id: `SOAL-CUSTOM-${Date.now()}`,
      nomorUrut: soalList.length + 1,
      kodeMapel:
        defaultMapel === 'Matematika'
          ? 'mtk'
          : defaultMapel === 'Bahasa Indonesia'
          ? 'bindo'
          : defaultMapel === 'IPA'
          ? 'ipa'
          : defaultMapel === 'Bahasa Inggris'
          ? 'bing'
          : 'psikotes',
      kelompok: defaultKelompok,
      mapel: defaultMapel,
      bobot: defaultKelompok === 'PSIKOTES' ? 4 : 2,
      pertanyaanHtml: '<p>Tuliskan pertanyaan soal baru di sini...</p>',
      pilihan: [
        '<p>Pilihan Jawaban A</p>',
        '<p>Pilihan Jawaban B</p>',
        '<p>Pilihan Jawaban C</p>',
        '<p>Pilihan Jawaban D</p>',
      ],
      kunciIndex: 0,
    });
  };

  const handleSaveEditedSoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSoal) return;

    const kelompok: KelompokTesPotensi =
      editingSoal.mapel === 'Psikotes' ? 'PSIKOTES' : 'AKADEMIK';
    const updatedItem: SoalTesPotensiItem = {
      ...editingSoal,
      kelompok,
      bobot: kelompok === 'PSIKOTES' ? 4 : 2,
    };

    let nextList: SoalTesPotensiItem[];
    if (isAddingNewSoal) {
      nextList = [...soalList, updatedItem];
    } else {
      nextList = soalList.map((s) => (s.id === updatedItem.id ? updatedItem : s));
    }

    saveDynamicBankSoal(nextList);
    setSoalList(getDynamicBankSoal());
    setEditingSoal(null);
    setIsAddingNewSoal(false);

    showAppAlert({
      title: isAddingNewSoal ? 'Soal Baru Ditambahkan' : 'Perubahan Soal TPA Disimpan',
      message: `Soal ${updatedItem.mapel} berhasil disimpan dan langsung diperbarui pada layar ujian siswa.`,
      variant: 'success',
    });
  };

  const handleDeleteSoal = async (soal: SoalTesPotensiItem) => {
    const ok = await showAppConfirm({
      title: 'Hapus Soal Ini?',
      message: `Apakah Anda yakin ingin menghapus Soal No. ${soal.nomorUrut} (${soal.mapel})?`,
      variant: 'danger',
      confirmText: 'Ya, Hapus Soal',
      cancelText: 'Batal',
    });
    if (!ok) return;
    const nextList = soalList.filter((s) => s.id !== soal.id);
    saveDynamicBankSoal(nextList);
    setSoalList(getDynamicBankSoal());
  };

  const handleResetBankSoal = async () => {
    const ok = await showAppConfirm({
      title: 'Kembalikan ke Bank Soal Standar?',
      message:
        'Seluruh perubahan kustom pada soal akan dikembalikan ke 85 Soal Standar (Matematika 15, B. Indonesia 15, IPA 15, B. Inggris 15, Psikotes 25). Lanjutkan?',
      variant: 'warning',
      confirmText: 'Ya, Reset ke Default',
      cancelText: 'Batal',
    });
    if (!ok) return;
    const def = resetDynamicBankSoal();
    setSoalList(def);
    showAppAlert({
      title: 'Bank Soal Dikembalikan ke Standar',
      message: '85 Soal TPA telah dikembalikan ke pengaturan awal.',
      variant: 'success',
    });
  };

  // Gabungkan daftar siswa dengan status pengerjaan & blokir TPA
  const studentMonitoringRows = useMemo(() => {
    const q = searchMurid.trim().toLowerCase();
    return students
      .filter((st) => {
        if (!q) return true;
        return (
          (st.nama || '').toLowerCase().includes(q) ||
          (st.id || '').toLowerCase().includes(q) ||
          (st.sekolah || '').toLowerCase().includes(q)
        );
      })
      .map((st) => {
        const ws = wsList.find(
          (w) => (w.noPendaftaran || '').trim().toUpperCase() === st.id.trim().toUpperCase()
        );
        const totalDijawab = ws?.jawabanTesPotensi
          ? Object.keys(ws.jawabanTesPotensi).length
          : 0;
        return {
          ...st,
          ws,
          totalDijawab,
          isBlocked: Boolean(ws?.isBlockedTpa),
        };
      });
  }, [students, wsList, searchMurid]);

  const currentSelectedStudentRow = useMemo(() => {
    if (!selectedStudentId) return null;
    return studentMonitoringRows.find(
      (r) => r.id.trim().toUpperCase() === selectedStudentId.trim().toUpperCase()
    );
  }, [studentMonitoringRows, selectedStudentId]);

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="p-6 sm:p-7 rounded-3xl bg-white border-2 border-indigo-200/90 shadow-sm space-y-6">
      {/* HEADER PANEL MANAJEMEN TPA & PENGAWASAN UJIAN */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-100 text-indigo-800 text-[11px] font-black uppercase tracking-wider">
            PANEL KONTROL PENGUJI • TES POTENSI MURID (TPA &amp; PSIKOTES)
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
            Manajemen Soal TPA, Jadwal Waktu Ujian &amp; Sanksi Blokir Murid
          </h3>
          <p className="text-xs text-slate-500">
            Atur jadwal buka/tutup soal beserta hitung mundur layar siswa, perbaiki/edit butir soal TPA, atau berikan sanksi blokir bagi murid yang mencontek.
          </p>
        </div>

        {/* 3 TOMBOL MENU UTAMA SESUAI PERMINTAAN */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSubMenu('JADWAL')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition border ${
              subMenu === 'JADWAL'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>1. Waktu Buka &amp; Tutup Soal</span>
          </button>

          <button
            type="button"
            onClick={() => setSubMenu('BLOKIR')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition border ${
              subMenu === 'BLOKIR'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-rose-50/70 hover:bg-rose-100 text-rose-800 border-rose-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>
              2. Sanksi Blokir Murid (
              {studentMonitoringRows.filter((r) => r.isBlocked).length} Diblokir)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubMenu('EDIT_SOAL')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition border ${
              subMenu === 'EDIT_SOAL'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>3. Edit Soal TPA ({soalList.length} Soal)</span>
          </button>
        </div>
      </div>

      {/* AKSI CEPAT BLOKIR MURID YANG SEDANG DIPILIH DI OBSERVASI MURID */}
      {currentSelectedStudentRow && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            currentSelectedStudentRow.isBlocked
              ? 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                currentSelectedStudentRow.isBlocked
                  ? 'bg-rose-600 text-white'
                  : 'bg-indigo-100 text-indigo-700'
              }`}
            >
              {currentSelectedStudentRow.isBlocked ? (
                <Lock className="w-5 h-5" />
              ) : (
                <ShieldAlert className="w-5 h-5" />
              )}
            </div>
            <div className="text-xs">
              <div className="font-black text-slate-900">
                Status Ujian TPA Murid Terpilih: {currentSelectedStudentRow.nama} (
                {currentSelectedStudentRow.id})
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                Progres: <strong>{currentSelectedStudentRow.totalDijawab} Soal Terjawab</strong> •
                Akademik: <strong>{currentSelectedStudentRow.ws?.nilaiAkademikTotal ?? 0}/100</strong> •
                Psikotes: <strong>{currentSelectedStudentRow.ws?.nilaiPsikotes ?? 0}/100</strong> •
                Status:{' '}
                {currentSelectedStudentRow.isBlocked ? (
                  <strong className="text-rose-700">DIBLOKIR (SANKSI MENCONTEK)</strong>
                ) : (
                  <strong className="text-emerald-700">AKTIF / NORMAL</strong>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentSelectedStudentRow.isBlocked ? (
              <button
                type="button"
                disabled={processingBlockId === currentSelectedStudentRow.id}
                onClick={() =>
                  handleToggleBlokirMurid(
                    currentSelectedStudentRow.id,
                    currentSelectedStudentRow.nama,
                    false
                  )
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Buka Blokir Murid</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={processingBlockId === currentSelectedStudentRow.id}
                onClick={() =>
                  handleToggleBlokirMurid(
                    currentSelectedStudentRow.id,
                    currentSelectedStudentRow.nama,
                    true
                  )
                }
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Blokir Murid (Sanksi Mencontek)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-MENU 1: PEMBERIAN WAKTU SOAL KAPAN DIBUKA & KAPAN DITUTUP          */}
      {/* ===================================================================== */}
      {subMenu === 'JADWAL' && (
        <div className="space-y-5 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
<<<<<<< HEAD
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
=======
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    Pengaturan Waktu Buka &amp; Tutup Soal TPA
                  </h4>
                  <p className="text-[11px] text-slate-500">
<<<<<<< HEAD
                    Posisi default soal TPA adalah <strong>Terkunci</strong>. Murid hanya dapat mengerjakan soal setelah jadwal diatur dan diaktifkan.
=======
                    Tentukan kapan soal mulai dapat diakses dan kapan otomatis ditutup.
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={jadwal.aktif}
                    onChange={(e) => setJadwal({ ...jadwal, aktif: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
<<<<<<< HEAD
                  <span className="font-extrabold text-indigo-950">
                    {jadwal.aktif ? 'Jadwal Ujian Aktif (Dibuka)' : 'Aktifkan & Buka Jadwal Waktu'}
                  </span>
=======
                  <span className="font-extrabold text-indigo-950">Aktifkan Jadwal Waktu</span>
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Waktu Soal Dibuka (Mulai Ujian):
                  </label>
                  <input
                    type="datetime-local"
                    value={jadwal.waktuBuka}
<<<<<<< HEAD
                    onChange={(e) => setJadwal({ ...jadwal, waktuBuka: e.target.value, aktif: true })}
=======
                    onChange={(e) => setJadwal({ ...jadwal, waktuBuka: e.target.value })}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Waktu Soal Ditutup (Batas Akhir):
                  </label>
                  <input
                    type="datetime-local"
                    value={jadwal.waktuTutup}
<<<<<<< HEAD
                    onChange={(e) => setJadwal({ ...jadwal, waktuTutup: e.target.value, aktif: true })}
=======
                    onChange={(e) => setJadwal({ ...jadwal, waktuTutup: e.target.value })}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                  />
                </div>
              </div>

<<<<<<< HEAD
              {/* Tombol Preset Durasi Cepat & Kunci Kembali */}
=======
              {/* Tombol Preset Durasi Cepat */}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
              <div className="space-y-1.5 pt-1">
                <span className="block text-[11px] font-bold text-slate-500">
                  Atau Buka Ujian Sekarang dengan Durasi Cepat:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickPresetDuration(60)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Buka Sekarang (60 Menit)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPresetDuration(90)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Buka Sekarang (90 Menit)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPresetDuration(120)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Buka Sekarang (120 Menit)
                  </button>
                </div>
              </div>

<<<<<<< HEAD
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleKunciSoalSekarang}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Kunci Soal TPA Sekarang</span>
                </button>

=======
              <div className="pt-2 flex justify-end">
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                <button
                  type="button"
                  onClick={handleSaveJadwal}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Jadwal Buka &amp; Tutup Soal</span>
                </button>
              </div>
            </div>

            {/* Pratinjau Hitung Mundur yang Tampil di Layar Siswa */}
            <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white space-y-4">
<<<<<<< HEAD
              <div className="flex items-center justify-between gap-2 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4" />
                  <span>Pratinjau Tampilan Waktu di Layar Siswa</span>
                </div>
                {liveCountdownInfo.status === 'OPEN' ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px]">
                    TERBUKA
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[10px] inline-flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    TERKUNCI
                  </span>
                )}
=======
              <div className="flex items-center gap-2 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                <CalendarClock className="w-4 h-4" />
                <span>Pratinjau Tampilan Waktu di Layar Siswa</span>
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
              </div>

              <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-1">
                <div className="text-[11px] text-slate-300">{liveCountdownInfo.label}</div>
<<<<<<< HEAD
                <div className="text-xl sm:text-2xl font-black font-mono tracking-wider text-white tabular-nums">
                  {liveCountdownInfo.status === 'OPEN' || liveCountdownInfo.status === 'BEFORE'
                    ? formatDurationMs(liveCountdownInfo.ms)
                    : liveCountdownInfo.status === 'CLOSED'
                    ? 'WAKTU UJIAN BERAKHIR (TERKUNCI)'
                    : 'SOAL TERKUNCI (BELUM DIJADWALKAN)'}
=======
                <div className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-white">
                  {jadwal.aktif ? formatDurationMs(liveCountdownInfo.ms) : 'TANPA BATAS WAKTU'}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div className="flex justify-between">
<<<<<<< HEAD
                  <span>Status Akses Murid:</span>
                  <strong
                    className={
                      liveCountdownInfo.status === 'OPEN' ? 'text-emerald-300' : 'text-rose-300'
                    }
                  >
                    {liveCountdownInfo.status === 'OPEN'
                      ? 'Dapat Mengerjakan Soal'
                      : 'Terkunci (Tidak Dapat Mengerjakan)'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Waktu Dibuka:</span>
                  <strong className="text-white">
                    {jadwal.aktif && jadwal.waktuBuka
                      ? new Date(jadwal.waktuBuka).toLocaleString('id-ID')
                      : 'Belum diatur (Terkunci)'}
=======
                  <span>Waktu Dibuka:</span>
                  <strong className="text-white">
                    {jadwal.waktuBuka
                      ? new Date(jadwal.waktuBuka).toLocaleString('id-ID')
                      : 'Belum diatur'}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Waktu Ditutup:</span>
                  <strong className="text-white">
<<<<<<< HEAD
                    {jadwal.aktif && jadwal.waktuTutup
                      ? new Date(jadwal.waktuTutup).toLocaleString('id-ID')
                      : 'Belum diatur (Terkunci)'}
=======
                    {jadwal.waktuTutup
                      ? new Date(jadwal.waktuTutup).toLocaleString('id-ID')
                      : 'Belum diatur'}
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-MENU 2: SANKSI BLOKIR MURID YANG MENCONTEK                        */}
      {/* ===================================================================== */}
      {subMenu === 'BLOKIR' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-black text-slate-900">
                Daftar Pengawasan Ujian &amp; Pemberian Sanksi Blokir Murid
              </h4>
              <p className="text-[11px] text-slate-500">
                Klik tombol <strong>Blokir Murid</strong> untuk langsung mengunci layar ujian murid yang terdeteksi mencontek.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchMurid}
                onChange={(e) => setSearchMurid(e.target.value)}
                placeholder="Cari nama atau no. pendaftaran..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 text-[11px] font-black uppercase">
                  <th className="p-3 border-b border-slate-200">Murid</th>
                  <th className="p-3 border-b border-slate-200">Progres &amp; Skor CBT</th>
                  <th className="p-3 border-b border-slate-200">Status Ujian</th>
                  <th className="p-3 border-b border-slate-200">Catatan / Alasan Sanksi</th>
                  <th className="p-3 border-b border-slate-200 text-right">Aksi Sanksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {studentMonitoringRows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.isBlocked ? 'bg-rose-50/70' : 'hover:bg-slate-50/80'}
                  >
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{row.nama}</div>
                      <div className="text-[11px] text-slate-500">
                        {row.id} • {row.sekolah || '-'}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-slate-800">
                        {row.totalDijawab} Soal Dijawab
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Akademik: <strong>{row.ws?.nilaiAkademikTotal ?? 0}</strong> | Psikotes:{' '}
                        <strong>{row.ws?.nilaiPsikotes ?? 0}</strong>
                      </div>
                    </td>
                    <td className="p-3">
                      {row.isBlocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black">
                          <Lock className="w-3 h-3" />
                          DIBLOKIR
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3" />
                          AKTIF
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={
                          alasanBlokirMap[row.id] !== undefined
                            ? alasanBlokirMap[row.id]
                            : row.ws?.alasanBlokirTpa || ''
                        }
                        onChange={(e) =>
                          setAlasanBlokirMap((prev) => ({ ...prev, [row.id]: e.target.value }))
                        }
                        placeholder="Contoh: Terdeteksi mencontek saat ujian..."
                        className="w-full min-w-[200px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                    </td>
                    <td className="p-3 text-right">
                      {row.isBlocked ? (
                        <button
                          type="button"
                          disabled={processingBlockId === row.id}
                          onClick={() => handleToggleBlokirMurid(row.id, row.nama, false)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Buka Blokir</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={processingBlockId === row.id}
                          onClick={() => handleToggleBlokirMurid(row.id, row.nama, true)}
                          className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Blokir Murid</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-MENU 3: EDIT SOAL TPA (AKADEMIK & PSIKOTES)                        */}
      {/* ===================================================================== */}
      {subMenu === 'EDIT_SOAL' && (
        <div className="space-y-4 text-xs">
          {/* Toolbar Filter & Pencarian Soal */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  'SEMUA',
                  'Matematika',
                  'Bahasa Indonesia',
                  'IPA',
                  'Bahasa Inggris',
                  'Psikotes',
                ] as const
              ).map((mp) => (
                <button
                  key={mp}
                  type="button"
                  onClick={() => setFilterMapel(mp)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition ${
                    filterMapel === mp
                      ? 'bg-slate-900 text-white'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {mp === 'SEMUA'
                    ? `Semua (${soalList.length})`
                    : `${mp} (${soalList.filter((s) => s.mapel === mp).length})`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchSoal}
                  onChange={(e) => setSearchSoal(e.target.value)}
                  placeholder="Cari isi soal..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenAddSoal}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Soal</span>
              </button>

              <button
                type="button"
                onClick={handleResetBankSoal}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                title="Kembalikan seluruh soal ke 85 Soal Standar"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-[11px] font-semibold flex items-center justify-between gap-2">
            <span>
              Standar Bank Soal Guru/Admin: seluruh <strong>Kunci Jawaban Benar</strong> ditempatkan pada <strong>Pilihan A</strong>. Pada halaman pengerjaan <strong>Siswa</strong>, urutan opsi A–D diacak otomatis.
            </span>
          </div>

          {/* Daftar Soal */}
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredSoal.map((soal, idx) => (
              <div
                key={soal.id}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/90 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-black text-[11px]">
                      No. {idx + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 font-bold text-[11px]">
                      {soal.kelompok} • {soal.mapel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                      Kunci: Pilihan {optionLabels[soal.kunciIndex] || 'A'}
                    </span>
                  </div>

                  <div
                    className="prose prose-sm max-w-none text-slate-800 text-xs [&_img]:max-h-36 [&_img]:w-auto [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_img]:bg-white [&_img]:p-1.5 [&_img]:object-contain [&_p]:my-1"
                    dangerouslySetInnerHTML={{ __html: soal.pertanyaanHtml }}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {soal.pilihan.map((opt, oIdx) => {
                      const hasImg = /<img\b/i.test(opt);
                      return (
                        <div
                          key={`${soal.id}-o-${oIdx}`}
                          className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${
                            soal.kunciIndex === oIdx
                              ? 'bg-emerald-50 border-emerald-400 font-bold text-emerald-950'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="font-black shrink-0">{optionLabels[oIdx]}.</span>
                          {hasImg ? (
                            <div
                              className="flex-1 h-20 flex items-center justify-center rounded-lg bg-white p-1.5 [&_p]:m-0 [&_p]:flex [&_p]:items-center [&_p]:justify-center [&_p]:w-full [&_p]:h-full [&_img]:max-h-16 [&_img]:max-w-[140px] [&_img]:w-auto [&_img]:h-auto [&_img]:object-contain"
                              dangerouslySetInnerHTML={{ __html: opt }}
                            />
                          ) : (
                            <div
                              className="[&_p]:m-0"
                              dangerouslySetInnerHTML={{ __html: opt }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingNewSoal(false);
                      setEditingSoal({ ...soal, pilihan: [...soal.pilihan] });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Soal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSoal(soal)}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL FORM EDIT / TAMBAH SOAL TPA */}
      {editingSoal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedSoal}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-black text-slate-900">
                {isAddingNewSoal ? 'Tambah Soal TPA Baru' : `Edit Soal TPA (${editingSoal.mapel})`}
              </h4>
              <button
                type="button"
                onClick={() => setEditingSoal(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mata Pelajaran:</label>
                <select
                  value={editingSoal.mapel}
                  onChange={(e) => {
                    const mp = e.target.value as MapelTesPotensi;
                    setEditingSoal({
                      ...editingSoal,
                      mapel: mp,
                      kelompok: mp === 'Psikotes' ? 'PSIKOTES' : 'AKADEMIK',
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                >
                  <option value="Matematika">Akademik — Matematika</option>
                  <option value="Bahasa Indonesia">Akademik — Bahasa Indonesia</option>
                  <option value="IPA">Akademik — IPA</option>
                  <option value="Bahasa Inggris">Akademik — Bahasa Inggris</option>
                  <option value="Psikotes">Kelompok 2 — Psikotes</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Kunci Jawaban Benar:
                </label>
                <select
                  value={editingSoal.kunciIndex}
                  onChange={(e) =>
                    setEditingSoal({ ...editingSoal, kunciIndex: Number(e.target.value) })
                  }
                  className="w-full p-2.5 rounded-xl border border-emerald-400 bg-emerald-50 font-black text-emerald-950"
                >
                  <option value={0}>Pilihan A</option>
                  <option value={1}>Pilihan B</option>
                  <option value={2}>Pilihan C</option>
                  <option value={3}>Pilihan D</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Teks / HTML Pertanyaan Soal:
              </label>
              <textarea
                rows={4}
                value={editingSoal.pertanyaanHtml}
                onChange={(e) =>
                  setEditingSoal({ ...editingSoal, pertanyaanHtml: e.target.value })
                }
                className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs"
              />
              <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Pratinjau Pertanyaan:
                </div>
                <div
                  className="prose prose-sm max-w-none text-xs [&_img]:max-h-36"
                  dangerouslySetInnerHTML={{ __html: editingSoal.pertanyaanHtml }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block font-bold text-slate-700">
                Pilihan Jawaban (A, B, C, D):
              </label>
              {editingSoal.pilihan.map((opt, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-black shrink-0 mt-1 ${
                      editingSoal.kunciIndex === idx
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {optionLabels[idx]}
                  </span>
                  <textarea
                    rows={2}
                    value={opt}
                    onChange={(e) => {
                      const nextOpts = [...editingSoal.pilihan];
                      nextOpts[idx] = e.target.value;
                      setEditingSoal({ ...editingSoal, pilihan: nextOpts });
                    }}
                    className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingSoal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Soal</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
