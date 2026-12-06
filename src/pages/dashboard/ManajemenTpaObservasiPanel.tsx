import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  getDynamicBankSoal,
  saveDynamicBankSoal,
  resetDynamicBankSoal,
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
  RefreshCw,
  Database,
  UserCheck,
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
  if (isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function parseToLocalInputValue(raw?: string): string {
  if (!raw || !raw.trim()) return '';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return toLocalDateTimeInputValue(d);
}

function getDefaultLockedJadwal(): JadwalTpaConfig {
  return {
    aktif: false,
    waktuBuka: '',
    waktuTutup: '',
  };
}

function extractJadwalFromWs(ws?: WawancaraSiswaData | null): JadwalTpaConfig {
  if (!ws) return getDefaultLockedJadwal();
  return {
    aktif: Boolean(ws.jadwalTpaAktif),
    waktuBuka: parseToLocalInputValue(ws.jadwalTpaWaktuBuka),
    waktuTutup: parseToLocalInputValue(ws.jadwalTpaWaktuTutup),
    updatedAt: ws.jadwalTpaUpdatedAt,
  };
}

function evaluateStudentScheduleState(ws: WawancaraSiswaData | null | undefined, nowMs: number) {
  const aktif = Boolean(ws?.jadwalTpaAktif);
  const openMs = ws?.jadwalTpaWaktuBuka ? new Date(ws.jadwalTpaWaktuBuka).getTime() : 0;
  const closeMs = ws?.jadwalTpaWaktuTutup ? new Date(ws.jadwalTpaWaktuTutup).getTime() : 0;
  const hasValid = aktif && openMs > 0 && !isNaN(openMs) && closeMs > 0 && !isNaN(closeMs) && closeMs > openMs;
  if (!hasValid) return 'LOCKED_DEFAULT' as const;
  if (nowMs < openMs) return 'BEFORE' as const;
  if (nowMs > closeMs) return 'CLOSED' as const;
  return 'OPEN' as const;
}

export const ManajemenTpaObservasiPanel: React.FC<ManajemenTpaObservasiPanelProps> = ({
  students,
  activePengujiName,
  selectedStudentId,
  onRefreshObservasi,
}) => {
  const [subMenu, setSubMenu] = useState<'JADWAL' | 'BLOKIR' | 'EDIT_SOAL'>('JADWAL');

  // 1. State Data Wawancara / TPA seluruh siswa dari database
  const [wsList, setWsList] = useState<WawancaraSiswaData[]>(() =>
    gasService.getAllWawancaraSiswa()
  );

  // 2. State Jadwal Buka & Tutup Soal TPA KHUSUS untuk murid yang sedang dipilih
  const [jadwal, setJadwal] = useState<JadwalTpaConfig>(() => {
    if (!selectedStudentId) return getDefaultLockedJadwal();
    const initialWs = gasService.getWawancaraSiswa(selectedStudentId);
    return extractJadwalFromWs(initialWs);
  });
  const [savingJadwal, setSavingJadwal] = useState(false);
  const [lockingStudentId, setLockingStudentId] = useState<string | null>(null);
  const isJadwalDirtyRef = useRef(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // 3. State Bank Soal TPA
  const [soalList, setSoalList] = useState<SoalTesPotensiItem[]>(() => getDynamicBankSoal());
  const [filterMapel, setFilterMapel] = useState<'SEMUA' | MapelTesPotensi>('SEMUA');
  const [searchSoal, setSearchSoal] = useState('');
  const [editingSoal, setEditingSoal] = useState<SoalTesPotensiItem | null>(null);
  const [isAddingNewSoal, setIsAddingNewSoal] = useState(false);

  // 4. State Sanksi / Blokir Murid
  const [searchMurid, setSearchMurid] = useState('');
  const [alasanBlokirMap, setAlasanBlokirMap] = useState<Record<string, string>>({});
  const [processingBlockId, setProcessingBlockId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Muat ulang jadwal KHUSUS murid terpilih setiap kali admin berpindah murid (tidak tercampur dengan murid sebelumnya)
  useEffect(() => {
    isJadwalDirtyRef.current = false;
    if (!selectedStudentId) {
      setJadwal(getDefaultLockedJadwal());
      return;
    }
    const latestWs = gasService.getWawancaraSiswa(selectedStudentId);
    setJadwal(extractJadwalFromWs(latestWs));
  }, [selectedStudentId]);

  useEffect(() => {
    const refreshData = () => {
      setSoalList(getDynamicBankSoal());
      const latestAll = gasService.getAllWawancaraSiswa();
      setWsList(latestAll);
      if (selectedStudentId && !isJadwalDirtyRef.current) {
        const targetWs = latestAll.find(
          (w) => (w.noPendaftaran || '').trim().toUpperCase() === selectedStudentId.trim().toUpperCase()
        );
        setJadwal(extractJadwalFromWs(targetWs));
      }
    };
    window.addEventListener('spmb_tpa_updated', refreshData);
    window.addEventListener('spmb_db_updated', refreshData);
    return () => {
      window.removeEventListener('spmb_tpa_updated', refreshData);
      window.removeEventListener('spmb_db_updated', refreshData);
    };
  }, [selectedStudentId]);

  const activeTargetStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return (
      students.find((s) => s.id.trim().toUpperCase() === selectedStudentId.trim().toUpperCase()) ||
      null
    );
  }, [students, selectedStudentId]);

  // Hitung status waktu real-time khusus untuk murid terpilih (Default: TERKUNCI hingga Admin mengatur & mengaktifkan jadwal waktu)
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
    };
  }, [jadwal, nowMs]);

  // Handler Simpan Jadwal Buka & Tutup KHUSUS 1 Murid ke Database Google Sheets
  const handleSaveJadwal = async () => {
    if (!activeTargetStudent) {
      showAppAlert({
        title: 'Pilih Murid Terlebih Dahulu',
        message: 'Silakan pilih nama calon murid di bagian atas halaman Observasi Murid sebelum mengatur jadwal waktu soal TPA.',
        variant: 'warning',
      });
      return;
    }

    if (jadwal.aktif && (!jadwal.waktuBuka || !jadwal.waktuTutup)) {
      showAppAlert({
        title: 'Waktu Buka & Tutup Wajib Diisi',
        message:
          'Untuk membuka akses soal TPA kepada murid terpilih, silakan isi Tanggal & Jam Waktu Dibuka serta Waktu Ditutup terlebih dahulu.',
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

    setSavingJadwal(true);
    try {
      const res = await gasService.setJadwalTpaSiswa({
        noPendaftaran: activeTargetStudent.id,
        namaLengkap: activeTargetStudent.nama,
        aktif: jadwal.aktif,
        waktuBuka: jadwal.waktuBuka,
        waktuTutup: jadwal.waktuTutup,
        diaturOleh: activePengujiName || 'Penguji Observasi Murid',
      });
      isJadwalDirtyRef.current = false;
      setWsList(gasService.getAllWawancaraSiswa());
      setJadwal(extractJadwalFromWs(res.data));
      onRefreshObservasi?.();

      showAppAlert({
        title: jadwal.aktif
          ? `Jadwal TPA Diaktifkan untuk ${activeTargetStudent.nama}`
          : `Soal TPA Dikunci untuk ${activeTargetStudent.nama}`,
        message: jadwal.aktif
          ? `Soal TPA khusus murid ${activeTargetStudent.nama} (${activeTargetStudent.id}) dibuka pada ${new Date(
              jadwal.waktuBuka
            ).toLocaleString('id-ID')} s/d ${new Date(jadwal.waktuTutup).toLocaleString('id-ID')}.`
          : `Akses soal TPA khusus murid ${activeTargetStudent.nama} (${activeTargetStudent.id}) kini dikunci.`,
        subMessage: res.syncedCloud
          ? 'Jadwal tersimpan di Database Google Sheets (Sheet Wawancara_Siswa) dan otomatis tersinkron ke perangkat murid tersebut tanpa mempengaruhi murid lain.'
          : 'Jadwal tersimpan secara lokal (cek koneksi internet/GAS untuk sinkronisasi ke perangkat murid).',
        variant: jadwal.aktif ? 'success' : 'warning',
      });
    } finally {
      setSavingJadwal(false);
    }
  };

  const handleKunciSoalSekarang = async () => {
    if (!activeTargetStudent) {
      showAppAlert({
        title: 'Pilih Murid Terlebih Dahulu',
        message: 'Silakan pilih calon murid terlebih dahulu untuk mengunci soal TPA-nya.',
        variant: 'warning',
      });
      return;
    }
    setSavingJadwal(true);
    try {
      const res = await gasService.setJadwalTpaSiswa({
        noPendaftaran: activeTargetStudent.id,
        namaLengkap: activeTargetStudent.nama,
        aktif: false,
        waktuBuka: '',
        waktuTutup: '',
        diaturOleh: activePengujiName || 'Penguji Observasi Murid',
      });
      isJadwalDirtyRef.current = false;
      setWsList(gasService.getAllWawancaraSiswa());
      setJadwal(extractJadwalFromWs(res.data));
      onRefreshObservasi?.();

      showAppAlert({
        title: `Soal TPA Dikunci (${activeTargetStudent.nama})`,
        message: `Akses soal Tes Potensi Murid khusus untuk ${activeTargetStudent.nama} (${activeTargetStudent.id}) telah dikunci dan disinkronkan ke database.`,
        variant: 'warning',
      });
    } finally {
      setSavingJadwal(false);
    }
  };

  const handleQuickPresetDuration = async (minutes: number) => {
    if (!activeTargetStudent) {
      showAppAlert({
        title: 'Pilih Murid Terlebih Dahulu',
        message: 'Silakan pilih nama calon murid di bagian atas halaman Observasi Murid sebelum membuka durasi ujian TPA.',
        variant: 'warning',
      });
      return;
    }

    const start = new Date();
    const end = new Date(start.getTime() + minutes * 60 * 1000);
    const localBuka = toLocalDateTimeInputValue(start);
    const localTutup = toLocalDateTimeInputValue(end);

    setSavingJadwal(true);
    try {
      const res = await gasService.setJadwalTpaSiswa({
        noPendaftaran: activeTargetStudent.id,
        namaLengkap: activeTargetStudent.nama,
        aktif: true,
        waktuBuka: start.toISOString(),
        waktuTutup: end.toISOString(),
        diaturOleh: activePengujiName || 'Penguji Observasi Murid',
      });
      isJadwalDirtyRef.current = false;
      setWsList(gasService.getAllWawancaraSiswa());
      setJadwal({
        aktif: true,
        waktuBuka: localBuka,
        waktuTutup: localTutup,
        updatedAt: res.data.jadwalTpaUpdatedAt,
      });
      onRefreshObservasi?.();

      showAppAlert({
        title: `Ujian TPA Dibuka ${minutes} Menit — ${activeTargetStudent.nama}`,
        message: `Soal TPA khusus murid ${activeTargetStudent.nama} (${activeTargetStudent.id}) telah dibuka sekarang dan otomatis terkunci dalam ${minutes} menit.`,
        subMessage: res.syncedCloud
          ? 'Pengaturan langsung tersimpan di Database Google Sheets dan otomatis membuka layar ujian murid tersebut (murid lain tetap terkunci).'
          : 'Tersimpan di perangkat ini. Pastikan koneksi internet & URL Database aktif agar tersinkron ke perangkat murid.',
        variant: 'success',
      });
    } finally {
      setSavingJadwal(false);
    }
  };

  const handleQuickLockOtherStudent = async (noPendaftaran: string, namaLengkap: string) => {
    setLockingStudentId(noPendaftaran);
    try {
      await gasService.setJadwalTpaSiswa({
        noPendaftaran,
        namaLengkap,
        aktif: false,
        waktuBuka: '',
        waktuTutup: '',
        diaturOleh: activePengujiName || 'Penguji Observasi Murid',
      });
      const updatedAll = gasService.getAllWawancaraSiswa();
      setWsList(updatedAll);
      if (selectedStudentId && selectedStudentId.trim().toUpperCase() === noPendaftaran.trim().toUpperCase()) {
        isJadwalDirtyRef.current = false;
        setJadwal(getDefaultLockedJadwal());
      }
      onRefreshObservasi?.();
    } finally {
      setLockingStudentId(null);
    }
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
          {!activeTargetStudent ? (
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center gap-3">
              <UserCheck className="w-5 h-5 shrink-0 text-amber-700" />
              <div>
                <div className="font-black text-sm">Pilih Calon Murid Terlebih Dahulu</div>
                <p className="text-xs mt-0.5 text-amber-800">
                  Pengaturan waktu buka &amp; tutup soal TPA kini berlaku <strong>khusus per murid</strong> dan tersimpan di database agar tidak saling tercampur dengan murid lain. Silakan pilih murid pada daftar di bagian atas halaman ini.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase">
                      <Database className="w-3 h-3" />
                      <span>Khusus Murid: {activeTargetStudent.nama} ({activeTargetStudent.id})</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900">
                      Pengaturan Waktu Buka &amp; Tutup Soal TPA (Per Murid)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Posisi default setiap murid adalah <strong>Terkunci</strong>. Jadwal ini tersimpan di database Google Sheets khusus untuk <strong>{activeTargetStudent.nama}</strong> dan tidak mengubah jadwal murid lainnya.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={jadwal.aktif}
                      onChange={(e) => {
                        isJadwalDirtyRef.current = true;
                        setJadwal({ ...jadwal, aktif: e.target.checked });
                      }}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span className="font-extrabold text-indigo-950">
                      {jadwal.aktif ? 'Jadwal Ujian Aktif (Dibuka)' : 'Aktifkan & Buka Jadwal Waktu'}
                    </span>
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
                      onChange={(e) => {
                        isJadwalDirtyRef.current = true;
                        setJadwal({ ...jadwal, waktuBuka: e.target.value, aktif: true });
                      }}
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
                      onChange={(e) => {
                        isJadwalDirtyRef.current = true;
                        setJadwal({ ...jadwal, waktuTutup: e.target.value, aktif: true });
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Tombol Preset Durasi Cepat & Kunci Kembali */}
                <div className="space-y-1.5 pt-1">
                  <span className="block text-[11px] font-bold text-slate-500">
                    Atau Buka Ujian Sekarang untuk {activeTargetStudent.nama} dengan Durasi Cepat:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={savingJadwal}
                      onClick={() => handleQuickPresetDuration(60)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      Buka Sekarang (60 Menit)
                    </button>
                    <button
                      type="button"
                      disabled={savingJadwal}
                      onClick={() => handleQuickPresetDuration(90)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      Buka Sekarang (90 Menit)
                    </button>
                    <button
                      type="button"
                      disabled={savingJadwal}
                      onClick={() => handleQuickPresetDuration(120)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-800 border border-indigo-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      Buka Sekarang (120 Menit)
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={savingJadwal}
                    onClick={handleKunciSoalSekarang}
                    className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-800 border border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Kunci Soal Murid Ini</span>
                  </button>

                  <button
                    type="button"
                    disabled={savingJadwal}
                    onClick={handleSaveJadwal}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs inline-flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    {savingJadwal ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>
                      {savingJadwal ? 'Menyimpan ke Database...' : 'Simpan Jadwal ke Database'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Pratinjau Hitung Mundur yang Tampil di Layar Siswa Terpilih */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white space-y-4">
                <div className="flex items-center justify-between gap-2 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4" />
                    <span>Pratinjau Layar: {activeTargetStudent.nama}</span>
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
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-1">
                  <div className="text-[11px] text-slate-300">{liveCountdownInfo.label}</div>
                  <div className="text-xl sm:text-2xl font-black font-mono tracking-wider text-white tabular-nums">
                    {liveCountdownInfo.status === 'OPEN' || liveCountdownInfo.status === 'BEFORE'
                      ? formatDurationMs(liveCountdownInfo.ms)
                      : liveCountdownInfo.status === 'CLOSED'
                      ? 'WAKTU UJIAN BERAKHIR (TERKUNCI)'
                      : 'SOAL TERKUNCI (BELUM DIJADWALKAN)'}
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>Murid Terpilih:</span>
                    <strong className="text-white">{activeTargetStudent.id}</strong>
                  </div>
                  <div className="flex justify-between">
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
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Waktu Ditutup:</span>
                    <strong className="text-white">
                      {jadwal.aktif && jadwal.waktuTutup
                        ? new Date(jadwal.waktuTutup).toLocaleString('id-ID')
                        : 'Belum diatur (Terkunci)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Ringkasan Jadwal TPA Per Murid di Database */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black text-slate-800">
                  Ringkasan Status Jadwal TPA Per Murid (Database Terpisah per Murid)
                </div>
                <div className="text-[11px] text-slate-500">
                  Setiap murid memiliki jadwal buka/tutup masing-masing yang tersimpan di Sheet Wawancara_Siswa.
                </div>
              </div>
              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                {
                  studentMonitoringRows.filter(
                    (r) => evaluateStudentScheduleState(r.ws, nowMs) === 'OPEN'
                  ).length
                }{' '}
                Murid Sedang Terbuka
              </span>
            </div>
            <div className="overflow-x-auto max-h-60 overflow-y-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="sticky top-0 bg-slate-100 text-slate-700 font-black uppercase">
                  <tr>
                    <th className="px-3 py-2 border-b border-slate-200">Calon Murid</th>
                    <th className="px-3 py-2 border-b border-slate-200">Status Jadwal TPA</th>
                    <th className="px-3 py-2 border-b border-slate-200">Waktu Buka – Tutup</th>
                    <th className="px-3 py-2 border-b border-slate-200 text-right">Aksi Cepat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentMonitoringRows.map((row) => {
                    const stState = evaluateStudentScheduleState(row.ws, nowMs);
                    const isSelectedRow =
                      selectedStudentId &&
                      row.id.trim().toUpperCase() === selectedStudentId.trim().toUpperCase();
                    return (
                      <tr
                        key={row.id}
                        className={isSelectedRow ? 'bg-indigo-50/70' : 'hover:bg-slate-50'}
                      >
                        <td className="px-3 py-2">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{row.nama}</span>
                            {isSelectedRow && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-black">
                                DIPILIH
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">{row.id}</div>
                        </td>
                        <td className="px-3 py-2">
                          {stState === 'OPEN' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-black text-[10px]">
                              <Unlock className="w-3 h-3" />
                              TERBUKA
                            </span>
                          ) : stState === 'BEFORE' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-black text-[10px]">
                              <Clock className="w-3 h-3" />
                              MENUNGGU BUKA
                            </span>
                          ) : stState === 'CLOSED' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-black text-[10px]">
                              <Lock className="w-3 h-3" />
                              WAKTU HABIS
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px]">
                              <Lock className="w-3 h-3" />
                              TERKUNCI
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {row.ws?.jadwalTpaAktif && row.ws?.jadwalTpaWaktuBuka && row.ws?.jadwalTpaWaktuTutup
                            ? `${new Date(row.ws.jadwalTpaWaktuBuka).toLocaleString('id-ID')} — ${new Date(
                                row.ws.jadwalTpaWaktuTutup
                              ).toLocaleString('id-ID')}`
                            : 'Belum diatur (Default Terkunci)'}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {row.ws?.jadwalTpaAktif ? (
                            <button
                              type="button"
                              disabled={lockingStudentId === row.id}
                              onClick={() => handleQuickLockOtherStudent(row.id, row.nama)}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Lock className="w-3 h-3" />
                              <span>{lockingStudentId === row.id ? 'Mengunci...' : 'Kunci'}</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">Terkunci</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
