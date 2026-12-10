import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  getDynamicBankSoal,
  JadwalTpaConfig,
  KelompokTesPotensi,
  SoalTesPotensiItem,
} from '../../data/bankSoalTesPotensi';
import { WawancaraSiswaData } from '../../types';
import { gasService } from '../../services/gasService';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useAntiInspectProtection } from '../../hooks/useAntiInspectProtection';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { acquireBodyScrollLock, releaseBodyScrollLock } from '../../components/GlobalLoadingOverlay';
import {
  Brain,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  ListChecks,
  Save,
  RotateCcw,
  ZoomIn,
  X,
  Clock,
  ShieldAlert,
  Lock,
  CalendarClock,
  Maximize2,
  ShieldCheck,
  Smartphone,
  Monitor,
  AlertTriangle,
  Play,
  Keyboard,
  MousePointerClick,
  EyeOff,
  Download,
  RefreshCw,
} from 'lucide-react';

interface TesPotensiMuridPanelProps {
  wawancaraSiswaForm: Partial<WawancaraSiswaData>;
  setWawancaraSiswaForm: React.Dispatch<React.SetStateAction<Partial<WawancaraSiswaData>>>;
  onSaveTesPotensi: (updatedForm: Partial<WawancaraSiswaData>) => Promise<void>;
  saving: boolean;
  initialKelompok?: KelompokTesPotensi;
  isAdminPreview?: boolean;
  onRefreshSchedule?: () => Promise<void>;
  syncingSchedule?: boolean;
}

const MAX_LOCKDOWN_VIOLATIONS = 3;
const EXAM_START_STORAGE_KEY = 'spmb_tpm_exam_start_map_v1';

function readExamStartMs(sessionKey: string): number {
  if (!sessionKey || typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(EXAM_START_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Record<string, number>;
    const val = Number(parsed?.[sessionKey] || 0);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function writeExamStartMs(sessionKey: string, startedAtMs: number): void {
  if (!sessionKey || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(EXAM_START_STORAGE_KEY);
    const parsed: Record<string, number> = raw ? JSON.parse(raw) : {};
    parsed[sessionKey] = startedAtMs;
    const keys = Object.keys(parsed);
    if (keys.length > 50) {
      for (const oldKey of keys.slice(0, keys.length - 50)) {
        delete parsed[oldKey];
      }
    }
    window.localStorage.setItem(EXAM_START_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser
  }
}

export function hitungSkorTesPotensi(
  jawabanMap: Record<string, number> = {},
  customSoalList?: SoalTesPotensiItem[]
) {
  const allSoal = customSoalList || getDynamicBankSoal();
  const soalAkademik = allSoal.filter((s) => s.kelompok === 'AKADEMIK');
  const mtkList = soalAkademik.filter((s) => s.mapel === 'Matematika');
  const bindoList = soalAkademik.filter((s) => s.mapel === 'Bahasa Indonesia');
  const ipaList = soalAkademik.filter((s) => s.mapel === 'IPA');
  const bingList = soalAkademik.filter((s) => s.mapel === 'Bahasa Inggris');
  const psikoList = allSoal.filter((s) => s.kelompok === 'PSIKOTES');

  let benarMatematika = 0;
  let benarBahasaIndonesia = 0;
  let benarIpa = 0;
  let benarBahasaInggris = 0;
  let benarPsikotes = 0;

  let dijawabMatematika = 0;
  let dijawabBahasaIndonesia = 0;
  let dijawabIpa = 0;
  let dijawabBahasaInggris = 0;
  let dijawabPsikotes = 0;

  for (const s of mtkList) {
    if (jawabanMap[s.id] !== undefined) {
      dijawabMatematika++;
      if (jawabanMap[s.id] === s.kunciIndex) benarMatematika++;
    }
  }

  for (const s of bindoList) {
    if (jawabanMap[s.id] !== undefined) {
      dijawabBahasaIndonesia++;
      if (jawabanMap[s.id] === s.kunciIndex) benarBahasaIndonesia++;
    }
  }

  for (const s of ipaList) {
    if (jawabanMap[s.id] !== undefined) {
      dijawabIpa++;
      if (jawabanMap[s.id] === s.kunciIndex) benarIpa++;
    }
  }

  for (const s of bingList) {
    if (jawabanMap[s.id] !== undefined) {
      dijawabBahasaInggris++;
      if (jawabanMap[s.id] === s.kunciIndex) benarBahasaInggris++;
    }
  }

  for (const s of psikoList) {
    if (jawabanMap[s.id] !== undefined) {
      dijawabPsikotes++;
      if (jawabanMap[s.id] === s.kunciIndex) benarPsikotes++;
    }
  }

  const totalBenarAkademik =
    benarMatematika + benarBahasaIndonesia + benarIpa + benarBahasaInggris;
  const totalDijawabAkademik =
    dijawabMatematika + dijawabBahasaIndonesia + dijawabIpa + dijawabBahasaInggris;

  const nilaiAkademikTotal =
    soalAkademik.length > 0
      ? Math.round((totalBenarAkademik / soalAkademik.length) * 100)
      : 0;

  const nilaiMatematika =
    mtkList.length > 0 ? Math.round((benarMatematika / mtkList.length) * 100) : 0;
  const nilaiBahasaIndonesia =
    bindoList.length > 0 ? Math.round((benarBahasaIndonesia / bindoList.length) * 100) : 0;
  const nilaiIpa = ipaList.length > 0 ? Math.round((benarIpa / ipaList.length) * 100) : 0;
  const nilaiBahasaInggris =
    bingList.length > 0 ? Math.round((benarBahasaInggris / bingList.length) * 100) : 0;

  const nilaiPsikotes =
    psikoList.length > 0 ? Math.round((benarPsikotes / psikoList.length) * 100) : 0;

  const statusTesAkademik: 'BELUM' | 'PROSES' | 'SELESAI' =
    totalDijawabAkademik === 0
      ? 'BELUM'
      : totalDijawabAkademik >= soalAkademik.length
      ? 'SELESAI'
      : 'PROSES';

  const statusTesPsikotes: 'BELUM' | 'PROSES' | 'SELESAI' =
    dijawabPsikotes === 0
      ? 'BELUM'
      : dijawabPsikotes >= psikoList.length
      ? 'SELESAI'
      : 'PROSES';

  return {
    benarMatematika,
    totalMatematika: mtkList.length,
    dijawabMatematika,
    nilaiMatematika,

    benarBahasaIndonesia,
    totalBahasaIndonesia: bindoList.length,
    dijawabBahasaIndonesia,
    nilaiBahasaIndonesia,

    benarIpa,
    totalIpa: ipaList.length,
    dijawabIpa,
    nilaiIpa,

    benarBahasaInggris,
    totalBahasaInggris: bingList.length,
    dijawabBahasaInggris,
    nilaiBahasaInggris,

    totalBenarAkademik,
    totalSoalAkademik: soalAkademik.length,
    totalDijawabAkademik,
    nilaiAkademikTotal,
    statusTesAkademik,

    benarPsikotes,
    totalSoalPsikotes: psikoList.length,
    dijawabPsikotes,
    nilaiPsikotes,
    statusTesPsikotes,
  };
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

// Acak urutan pilihan jawaban (A, B, C, D) secara deterministik per siswa & per soal
// sehingga kunci jawaban pada layar siswa tersebar acak (tidak selalu di A)
// namun tetap konsisten saat halaman dimuat ulang selama siswa mengerjakan ujian.
function getShuffledOptionOrder(seedKey: string, optionCount: number): number[] {
  const indices = Array.from({ length: optionCount }, (_, i) => i);
  if (optionCount <= 1) return indices;

  // Hash FNV-1a 32-bit
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // PRNG Mulberry32
  let state = hash >>> 0;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

export const TesPotensiMuridPanel: React.FC<TesPotensiMuridPanelProps> = ({
  wawancaraSiswaForm,
  setWawancaraSiswaForm,
  onSaveTesPotensi,
  saving,
  initialKelompok = 'AKADEMIK',
  isAdminPreview = false,
  onRefreshSchedule,
  syncingSchedule = false,
}) => {
  const { isInstalled, isAppInstalledOnDevice, isInstallable, isIOS, isAndroid, install } = usePWAInstall();

  const [bankSoal, setBankSoal] = useState<SoalTesPotensiItem[]>(() => getDynamicBankSoal());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Jadwal TPA dibaca KHUSUS dari data database siswa ini sendiri (Wawancara_Siswa), tidak berbagi global antar siswa
  const jadwalTpa: JadwalTpaConfig = useMemo(
    () => ({
      aktif: Boolean(wawancaraSiswaForm.jadwalTpaAktif),
      waktuBuka: wawancaraSiswaForm.jadwalTpaWaktuBuka || '',
      waktuTutup: wawancaraSiswaForm.jadwalTpaWaktuTutup || '',
      updatedAt: wawancaraSiswaForm.jadwalTpaUpdatedAt,
    }),
    [
      wawancaraSiswaForm.jadwalTpaAktif,
      wawancaraSiswaForm.jadwalTpaWaktuBuka,
      wawancaraSiswaForm.jadwalTpaWaktuTutup,
      wawancaraSiswaForm.jadwalTpaUpdatedAt,
    ]
  );

  const [activeKelompok, setActiveKelompok] = useState<KelompokTesPotensi>(initialKelompok);
  const [filterMapelAkademik, setFilterMapelAkademik] = useState<
    'SEMUA' | 'Matematika' | 'Bahasa Indonesia' | 'IPA' | 'Bahasa Inggris'
  >('SEMUA');
  const [viewMode, setViewMode] = useState<'SINGLE' | 'LIST'>('SINGLE');
  const [activeSoalIndex, setActiveSoalIndex] = useState<number>(0);
  const [zoomedImageSrc, setZoomedImageSrc] = useState<string | null>(null);

  // State Mode Konfirmasi, PWA Gate, dan Lockdown Fullscreen
  const [adminSimulatedPwa, setAdminSimulatedPwa] = useState<boolean>(false);
  const [isExamStarted, setIsExamStarted] = useState<boolean>(false);
  const [isFullscreenActive, setIsFullscreenActive] = useState<boolean>(false);
  const [violationCount, setViolationCount] = useState<number>(0);
  const [activeViolationReason, setActiveViolationReason] = useState<string | null>(null);
  const [showFinishConfirmModal, setShowFinishConfirmModal] = useState<boolean>(false);

  const lastViolationTsRef = useRef<number>(0);
  const examStartGraceUntilRef = useRef<number>(0);
  const isSubmittingFinishRef = useRef<boolean>(false);

  const canAccessPwaExam = isInstalled || (isAdminPreview && adminSimulatedPwa);

  // Kunci sesi jadwal per murid agar waktu mulai ujian tercatat per sesi jadwal aktif
  const scheduleSessionKey = useMemo(() => {
    if (!jadwalTpa.aktif || !jadwalTpa.waktuBuka || !jadwalTpa.waktuTutup) return '';
    const studentKey = (
      wawancaraSiswaForm.noPendaftaran ||
      wawancaraSiswaForm.namaLengkap ||
      'SISWA-SPMB'
    )
      .trim()
      .toUpperCase();
    return `${studentKey}::${jadwalTpa.waktuBuka}::${jadwalTpa.waktuTutup}::${jadwalTpa.updatedAt || ''}`;
  }, [
    jadwalTpa.aktif,
    jadwalTpa.waktuBuka,
    jadwalTpa.waktuTutup,
    jadwalTpa.updatedAt,
    wawancaraSiswaForm.noPendaftaran,
    wawancaraSiswaForm.namaLengkap,
  ]);

  // Waktu mulai ujian (ms): hanya terisi SETELAH murid klik tombol "Kerjakan Tes Sekarang"
  const [localExamStartMs, setLocalExamStartMs] = useState<number>(0);
  const [previewExamStartMs, setPreviewExamStartMs] = useState<number>(0);

  // Sinkronkan waktu mulai dari penyimpanan lokal / database saat sesi jadwal berubah
  useEffect(() => {
    setPreviewExamStartMs(0);
    if (!scheduleSessionKey) {
      setLocalExamStartMs(0);
      return;
    }
    const storedMs = readExamStartMs(scheduleSessionKey);
    const formStartMs =
      wawancaraSiswaForm.jadwalTpaStartScheduleKey === scheduleSessionKey &&
      wawancaraSiswaForm.waktuMulaiTesPotensi
        ? new Date(wawancaraSiswaForm.waktuMulaiTesPotensi).getTime()
        : 0;
    const validFormMs = Number.isFinite(formStartMs) && formStartMs > 0 ? formStartMs : 0;
    const resolvedMs =
      storedMs > 0 && validFormMs > 0
        ? Math.min(storedMs, validFormMs)
        : storedMs || validFormMs;
    if (resolvedMs > 0 && storedMs === 0) {
      writeExamStartMs(scheduleSessionKey, resolvedMs);
    }
    setLocalExamStartMs(resolvedMs);
  }, [
    scheduleSessionKey,
    wawancaraSiswaForm.jadwalTpaStartScheduleKey,
    wawancaraSiswaForm.waktuMulaiTesPotensi,
  ]);

  const effectiveExamStartMs =
    isAdminPreview && adminSimulatedPwa ? previewExamStartMs : localExamStartMs;

  useEffect(() => {
    const syncTpaConfig = () => {
      setBankSoal(getDynamicBankSoal());
    };
    window.addEventListener('spmb_tpa_updated', syncTpaConfig);
    window.addEventListener('spmb_db_updated', syncTpaConfig);
    window.addEventListener('storage', syncTpaConfig);
    return () => {
      window.removeEventListener('spmb_tpa_updated', syncTpaConfig);
      window.removeEventListener('spmb_db_updated', syncTpaConfig);
      window.removeEventListener('storage', syncTpaConfig);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const soalKelompokAkademik = useMemo(
    () => bankSoal.filter((s) => s.kelompok === 'AKADEMIK'),
    [bankSoal]
  );
  const soalKelompokPsikotes = useMemo(
    () => bankSoal.filter((s) => s.kelompok === 'PSIKOTES'),
    [bankSoal]
  );

  const jawabanMap: Record<string, number> = useMemo(
    () => wawancaraSiswaForm.jawabanTesPotensi || {},
    [wawancaraSiswaForm.jawabanTesPotensi]
  );

  const skor = useMemo(
    () => hitungSkorTesPotensi(jawabanMap, bankSoal),
    [jawabanMap, bankSoal]
  );

  // Evaluasi status jadwal waktu buka & tutup soal TPA
  // Waktu mundur HANYA mulai berjalan setelah murid menekan tombol "Kerjakan Tes Sekarang"
  const scheduleStatus = useMemo(() => {
    const openTime = jadwalTpa.waktuBuka ? new Date(jadwalTpa.waktuBuka).getTime() : 0;
    const closeTime = jadwalTpa.waktuTutup ? new Date(jadwalTpa.waktuTutup).getTime() : 0;
    const hasValidSchedule =
      jadwalTpa.aktif &&
      openTime > 0 &&
      !isNaN(openTime) &&
      closeTime > 0 &&
      !isNaN(closeTime) &&
      closeTime > openTime;

    if (!hasValidSchedule) {
      return {
        state: 'NOT_SCHEDULED' as const,
        remainingMs: 0,
        allocatedDurationMs: 0,
        untilOpenMs: 0,
        examStartMs: 0,
        examEndMs: 0,
        effectiveEndMs: 0,
      };
    }

    const allocatedDurationMs = Math.max(0, closeTime - openTime);

    // Jika murid sudah menekan tombol "Kerjakan Tes Sekarang" pada sesi jadwal ini
    if (effectiveExamStartMs > 0) {
      const examEndMs = effectiveExamStartMs + allocatedDurationMs;
      if (nowMs >= examEndMs) {
        return {
          state: 'CLOSED' as const,
          remainingMs: 0,
          allocatedDurationMs,
          untilOpenMs: 0,
          examStartMs: effectiveExamStartMs,
          examEndMs,
          effectiveEndMs: examEndMs,
        };
      }
      return {
        state: 'OPEN_COUNTDOWN' as const,
        remainingMs: Math.max(0, examEndMs - nowMs),
        allocatedDurationMs,
        untilOpenMs: 0,
        examStartMs: effectiveExamStartMs,
        examEndMs,
        effectiveEndMs: examEndMs,
      };
    }

    // Murid belum menekan tombol "Kerjakan Tes Sekarang"
    if (nowMs < openTime) {
      return {
        state: 'BEFORE_OPEN' as const,
        remainingMs: 0,
        allocatedDurationMs,
        untilOpenMs: openTime - nowMs,
        examStartMs: 0,
        examEndMs: 0,
        effectiveEndMs: closeTime,
      };
    }
    if (nowMs > closeTime) {
      return {
        state: 'CLOSED' as const,
        remainingMs: 0,
        allocatedDurationMs,
        untilOpenMs: 0,
        examStartMs: 0,
        examEndMs: 0,
        effectiveEndMs: closeTime,
      };
    }

    // Jadwal sudah dibuka, menunggu murid menekan "Kerjakan Tes Sekarang" (timer belum berjalan)
    return {
      state: 'READY_TO_START' as const,
      remainingMs: allocatedDurationMs,
      allocatedDurationMs,
      untilOpenMs: 0,
      examStartMs: 0,
      examEndMs: 0,
      effectiveEndMs: closeTime,
    };
  }, [jadwalTpa, nowMs, effectiveExamStartMs]);

  const isBlockedBySanction = Boolean(wawancaraSiswaForm.isBlockedTpa);
  const isLockedBySchedule =
    scheduleStatus.state === 'NOT_SCHEDULED' ||
    scheduleStatus.state === 'BEFORE_OPEN' ||
    scheduleStatus.state === 'CLOSED';
  const isAnsweringDisabled = isBlockedBySanction || isLockedBySchedule;

  // Daftar soal aktif sesuai Kelompok & Sub-Mapel yang dipilih
  const filteredSoalList: SoalTesPotensiItem[] = useMemo(() => {
    if (activeKelompok === 'PSIKOTES') {
      return soalKelompokPsikotes;
    }
    if (filterMapelAkademik === 'SEMUA') {
      const mtk = soalKelompokAkademik.filter((s) => s.mapel === 'Matematika');
      const bindo = soalKelompokAkademik.filter((s) => s.mapel === 'Bahasa Indonesia');
      const ipa = soalKelompokAkademik.filter((s) => s.mapel === 'IPA');
      const bing = soalKelompokAkademik.filter((s) => s.mapel === 'Bahasa Inggris');
      return [...mtk, ...bindo, ...ipa, ...bing];
    }
    return soalKelompokAkademik.filter((s) => s.mapel === filterMapelAkademik);
  }, [activeKelompok, filterMapelAkademik, soalKelompokAkademik, soalKelompokPsikotes]);

  const safeIndex = Math.min(
    Math.max(0, activeSoalIndex),
    Math.max(0, filteredSoalList.length - 1)
  );
  const currentSoal = filteredSoalList[safeIndex];

  const handleSelectKelompok = (kel: KelompokTesPotensi) => {
    setActiveKelompok(kel);
    setActiveSoalIndex(0);
  };

  const handleSelectMapel = (
    mapel: 'SEMUA' | 'Matematika' | 'Bahasa Indonesia' | 'IPA' | 'Bahasa Inggris'
  ) => {
    setFilterMapelAkademik(mapel);
    setActiveSoalIndex(0);
  };

  const handleChooseOption = (soalId: string, optionIdx: number) => {
    if (isAnsweringDisabled) return;
    const nextJawaban = {
      ...jawabanMap,
      [soalId]: optionIdx,
    };
    const nextSkor = hitungSkorTesPotensi(nextJawaban, bankSoal);
    setWawancaraSiswaForm((prev) => ({
      ...prev,
      jawabanTesPotensi: nextJawaban,
      nilaiAkademikTotal: nextSkor.nilaiAkademikTotal,
      nilaiMatematika: nextSkor.nilaiMatematika,
      nilaiBahasaIndonesia: nextSkor.nilaiBahasaIndonesia,
      nilaiIpa: nextSkor.nilaiIpa,
      nilaiBahasaInggris: nextSkor.nilaiBahasaInggris,
      benarMatematika: nextSkor.benarMatematika,
      benarBahasaIndonesia: nextSkor.benarBahasaIndonesia,
      benarIpa: nextSkor.benarIpa,
      benarBahasaInggris: nextSkor.benarBahasaInggris,
      nilaiPsikotes: nextSkor.nilaiPsikotes,
      benarPsikotes: nextSkor.benarPsikotes,
      statusTesAkademik: nextSkor.statusTesAkademik,
      statusTesPsikotes: nextSkor.statusTesPsikotes,
    }));
  };

  const handleClearSingleAnswer = (soalId: string) => {
    if (isAnsweringDisabled) return;
    const nextJawaban = { ...jawabanMap };
    delete nextJawaban[soalId];
    const nextSkor = hitungSkorTesPotensi(nextJawaban, bankSoal);
    setWawancaraSiswaForm((prev) => ({
      ...prev,
      jawabanTesPotensi: nextJawaban,
      nilaiAkademikTotal: nextSkor.nilaiAkademikTotal,
      nilaiMatematika: nextSkor.nilaiMatematika,
      nilaiBahasaIndonesia: nextSkor.nilaiBahasaIndonesia,
      nilaiIpa: nextSkor.nilaiIpa,
      nilaiBahasaInggris: nextSkor.nilaiBahasaInggris,
      benarMatematika: nextSkor.benarMatematika,
      benarBahasaIndonesia: nextSkor.benarBahasaIndonesia,
      benarIpa: nextSkor.benarIpa,
      benarBahasaInggris: nextSkor.benarBahasaInggris,
      nilaiPsikotes: nextSkor.nilaiPsikotes,
      benarPsikotes: nextSkor.benarPsikotes,
      statusTesAkademik: nextSkor.statusTesAkademik,
      statusTesPsikotes: nextSkor.statusTesPsikotes,
    }));
  };

  const enterLockdownFullscreen = useCallback(async () => {
    examStartGraceUntilRef.current = Date.now() + 1400;
    try {
      const docEl = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
        msRequestFullscreen?: () => Promise<void> | void;
      };
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        } else if (docEl.msRequestFullscreen) {
          await docEl.msRequestFullscreen();
        }
      }
      setIsFullscreenActive(true);
    } catch {
      // Fallback tetap mengunci penuh via overlay fixed inset-0 apabila browser membatasi fullscreen iframe
      setIsFullscreenActive(Boolean(document.fullscreenElement));
    }

    // Aktifkan Keyboard Lock API pada Chromium Desktop/PWA untuk menangkap tombol sistem (Escape, Alt, Meta, Tab)
    try {
      const navWithKeyboard = navigator as Navigator & {
        keyboard?: { lock?: (keys?: string[]) => Promise<void>; unlock?: () => void };
      };
      if (navWithKeyboard.keyboard?.lock) {
        await navWithKeyboard.keyboard.lock([
          'Escape',
          'Tab',
          'AltLeft',
          'AltRight',
          'MetaLeft',
          'MetaRight',
          'F11',
          'F12',
        ]);
      }
    } catch {
      // Abaikan jika browser/OS tidak mendukung Keyboard Lock API
    }
  }, []);

  const releaseLockdownFullscreen = useCallback(async () => {
    try {
      const navWithKeyboard = navigator as Navigator & {
        keyboard?: { unlock?: () => void };
      };
      navWithKeyboard.keyboard?.unlock?.();
    } catch {
      // Abaikan
    }
    try {
      const doc = document as Document & {
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Abaikan
    }
    setIsFullscreenActive(false);
  }, []);

  const triggerLockdownViolation = useCallback(
    (reason: string) => {
      if (!isExamStarted || isSubmittingFinishRef.current || isBlockedBySanction) return;
      const now = Date.now();
      if (now < examStartGraceUntilRef.current) return;
      if (now - lastViolationTsRef.current < 1500) return;
      lastViolationTsRef.current = now;

      setViolationCount((prev) => {
        const nextCount = prev + 1;
        setActiveViolationReason(reason);

        // Otomatis blokir murid pada pelanggaran ke-3 (kecuali saat mode simulasi admin)
        if (nextCount >= MAX_LOCKDOWN_VIOLATIONS && !(isAdminPreview && adminSimulatedPwa)) {
          const noPend = wawancaraSiswaForm.noPendaftaran || '';
          const nama = wawancaraSiswaForm.namaLengkap || 'Calon Murid';
          const alasanAuto = `Diblokir otomatis oleh Sistem Mode Ujian Terkunci (${nextCount}x pelanggaran): ${reason}`;
          if (noPend) {
            gasService
              .setBlokirTpaSiswa({
                noPendaftaran: noPend,
                namaLengkap: nama,
                isBlocked: true,
                alasan: alasanAuto,
                diblokirOleh: 'Sistem Pengawas Ujian (Lockdown)',
              })
              .catch(() => {});
          }
          setWawancaraSiswaForm((prevForm) => ({
            ...prevForm,
            isBlockedTpa: true,
            alasanBlokirTpa: alasanAuto,
            diblokirOleh: 'Sistem Pengawas Ujian (Lockdown)',
            waktuBlokirTpa: new Date().toLocaleString('id-ID'),
          }));
          setIsExamStarted(false);
          releaseLockdownFullscreen();
        }
        return nextCount;
      });
    },
    [
      isExamStarted,
      isBlockedBySanction,
      isAdminPreview,
      adminSimulatedPwa,
      wawancaraSiswaForm.noPendaftaran,
      wawancaraSiswaForm.namaLengkap,
      setWawancaraSiswaForm,
      releaseLockdownFullscreen,
    ]
  );

  // Kunci klik kanan khusus pada halaman ujian, serta kunci ketat View Source, DevTools, Copy/Paste/Cut/Print selama ujian aktif
  useAntiInspectProtection({
    lockContextMenu: true,
    strictExamMode: isExamStarted,
    onViolation: isExamStarted ? triggerLockdownViolation : undefined,
  });

  // Kunci body scroll, cegah pindah tab/layar, cegah keluar fullscreen, cegah tombol Back & Refresh selama ujian aktif
  useEffect(() => {
    if (!isExamStarted) return;

    acquireBodyScrollLock('tpm-lockdown');

    // Jebak tombol Back browser/Android agar tidak bisa keluar dari layar ujian
    try {
      window.history.pushState({ tpaLockdown: true }, '', window.location.href);
    } catch {
      // Abaikan
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerLockdownViolation('Murid terdeteksi berpindah tab atau meminimalkan layar ujian.');
      }
    };

    const handleWindowBlur = () => {
      triggerLockdownViolation(
        'Murid terdeteksi berpindah layar atau membuka jendela/aplikasi lain.'
      );
    };

    const handleFullscreenChange = () => {
      const inFs = Boolean(document.fullscreenElement);
      setIsFullscreenActive(inFs);
      if (!inFs && !isSubmittingFinishRef.current) {
        triggerLockdownViolation('Murid keluar dari mode Layar Penuh (Full Screen) saat ujian.');
      }
    };

    const handlePopState = () => {
      try {
        window.history.pushState({ tpaLockdown: true }, '', window.location.href);
      } catch {
        // Abaikan
      }
      triggerLockdownViolation('Percobaan menekan tombol Kembali (Back) selama ujian berlangsung.');
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isSubmittingFinishRef.current) return;
      e.preventDefault();
      e.returnValue =
        'Ujian Tes Potensi Murid sedang berlangsung. Anda dilarang menutup atau memuat ulang halaman.';
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      releaseBodyScrollLock('tpm-lockdown');
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isExamStarted, triggerLockdownViolation]);

  // Lepaskan fullscreen & keyboard lock saat komponen unmount atau murid diblokir
  useEffect(() => {
    if (isBlockedBySanction && isExamStarted) {
      setIsExamStarted(false);
      releaseLockdownFullscreen();
    }
  }, [isBlockedBySanction, isExamStarted, releaseLockdownFullscreen]);

  useEffect(() => {
    return () => {
      releaseLockdownFullscreen();
    };
  }, [releaseLockdownFullscreen]);

  // Aktivasi Keyboard untuk menjawab (A/B/C/D atau 1/2/3/4) dan navigasi Panah Kiri/Kanan saat ujian berlangsung
  useEffect(() => {
    if (!isExamStarted || activeViolationReason || showFinishConfirmModal || zoomedImageSrc) {
      return;
    }

    const handleExamKeyNav = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isAnsweringDisabled) return;

      const key = (e.key || '').toLowerCase();
      if (viewMode === 'SINGLE' && currentSoal) {
        const optionOrder = getShuffledOptionOrder(
          `${(
            wawancaraSiswaForm.noPendaftaran ||
            wawancaraSiswaForm.namaLengkap ||
            'SISWA-SPMB'
          )
            .trim()
            .toUpperCase()}::${currentSoal.id}`,
          currentSoal.pilihan.length
        );
        const mapKeyToIdx: Record<string, number> = {
          a: 0,
          '1': 0,
          b: 1,
          '2': 1,
          c: 2,
          '3': 2,
          d: 3,
          '4': 3,
        };
        if (key in mapKeyToIdx) {
          const displayIdx = mapKeyToIdx[key];
          if (displayIdx < optionOrder.length) {
            e.preventDefault();
            handleChooseOption(currentSoal.id, optionOrder[displayIdx]);
          }
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActiveSoalIndex((i) => Math.min(filteredSoalList.length - 1, i + 1));
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setActiveSoalIndex((i) => Math.max(0, i - 1));
          return;
        }
      }
    };

    window.addEventListener('keydown', handleExamKeyNav);
    return () => window.removeEventListener('keydown', handleExamKeyNav);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isExamStarted,
    activeViolationReason,
    showFinishConfirmModal,
    zoomedImageSrc,
    isAnsweringDisabled,
    viewMode,
    currentSoal?.id,
    filteredSoalList.length,
    jawabanMap,
  ]);

  const handleStartExamNow = async () => {
    if (isBlockedBySanction || isLockedBySchedule || !canAccessPwaExam) return;

    // Mulai hitung mundur tepat saat murid menekan "Kerjakan Tes Sekarang"
    if (effectiveExamStartMs <= 0 && scheduleSessionKey) {
      const startedAtMs = Date.now();
      setNowMs(startedAtMs);
      if (isAdminPreview && adminSimulatedPwa) {
        setPreviewExamStartMs(startedAtMs);
      } else {
        writeExamStartMs(scheduleSessionKey, startedAtMs);
        setLocalExamStartMs(startedAtMs);
        const startedAtIso = new Date(startedAtMs).toISOString();
        setWawancaraSiswaForm((prev) => ({
          ...prev,
          waktuMulaiTesPotensi: startedAtIso,
          jadwalTpaStartScheduleKey: scheduleSessionKey,
        }));
        if (wawancaraSiswaForm.noPendaftaran) {
          gasService
            .saveWawancaraSiswa(
              {
                ...wawancaraSiswaForm,
                noPendaftaran: wawancaraSiswaForm.noPendaftaran,
                waktuMulaiTesPotensi: startedAtIso,
                jadwalTpaStartScheduleKey: scheduleSessionKey,
              } as WawancaraSiswaData,
              { silent: true }
            )
            .catch(() => {});
        }
      }
    }

    isSubmittingFinishRef.current = false;
    setActiveViolationReason(null);
    setShowFinishConfirmModal(false);
    setIsExamStarted(true);
    await enterLockdownFullscreen();
  };

  const handleSubmitTes = async (exitLockdownAfterSave = false) => {
    if (isBlockedBySanction) return;
    const nextSkor = hitungSkorTesPotensi(jawabanMap, bankSoal);
    const updatedPayload: Partial<WawancaraSiswaData> = {
      ...wawancaraSiswaForm,
      jawabanTesPotensi: jawabanMap,
      nilaiAkademikTotal: nextSkor.nilaiAkademikTotal,
      nilaiMatematika: nextSkor.nilaiMatematika,
      nilaiBahasaIndonesia: nextSkor.nilaiBahasaIndonesia,
      nilaiIpa: nextSkor.nilaiIpa,
      nilaiBahasaInggris: nextSkor.nilaiBahasaInggris,
      benarMatematika: nextSkor.benarMatematika,
      benarBahasaIndonesia: nextSkor.benarBahasaIndonesia,
      benarIpa: nextSkor.benarIpa,
      benarBahasaInggris: nextSkor.benarBahasaInggris,
      nilaiPsikotes: nextSkor.nilaiPsikotes,
      benarPsikotes: nextSkor.benarPsikotes,
      statusTesAkademik: nextSkor.statusTesAkademik,
      statusTesPsikotes: nextSkor.statusTesPsikotes,
      waktuSelesaiTesPotensi: new Date().toLocaleString('id-ID'),
    };
    setWawancaraSiswaForm(updatedPayload);
    if (exitLockdownAfterSave) {
      isSubmittingFinishRef.current = true;
      setShowFinishConfirmModal(false);
      await onSaveTesPotensi(updatedPayload);
      setIsExamStarted(false);
      await releaseLockdownFullscreen();
      isSubmittingFinishRef.current = false;
    } else {
      await onSaveTesPotensi(updatedPayload);
    }
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target && target.tagName === 'IMG') {
      const img = target as HTMLImageElement;
      if (img.src) {
        e.stopPropagation();
        setZoomedImageSrc(img.src);
      }
    }
  };

  const optionLabels = ['A', 'B', 'C', 'D', 'E'];

  const studentShuffleSeed = useMemo(() => {
    const rawId =
      (wawancaraSiswaForm.noPendaftaran || wawancaraSiswaForm.namaLengkap || 'SISWA-SPMB')
        .trim()
        .toUpperCase();
    return rawId || 'SISWA-SPMB';
  }, [wawancaraSiswaForm.noPendaftaran, wawancaraSiswaForm.namaLengkap]);

  const getOptionOrderForSoal = (soal: SoalTesPotensiItem): number[] =>
    getShuffledOptionOrder(`${studentShuffleSeed}::${soal.id}`, soal.pilihan.length);

  // LAYAR SANKSI BLOKIR APABILA MURID DIBLOKIR KARENA MENCONTEK
  if (isBlockedBySanction) {
    return (
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-rose-950 via-red-900 to-slate-950 text-white border-2 border-rose-500 shadow-2xl space-y-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border-2 border-rose-400/50 flex items-center justify-center mx-auto text-rose-300">
          <ShieldAlert className="w-11 h-11" />
        </div>

        <div className="space-y-2 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-500 text-white text-xs font-black tracking-wider uppercase">
            <Lock className="w-3.5 h-3.5" />
            SANKSI PELANGGARAN TATA TERTIB UJIAN
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Akses Tes Potensi Murid Diblokir
          </h3>
          <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
            Mohon maaf, akses pengerjaan soal Tes Potensi Murid untuk peserta{' '}
            <strong className="text-white underline">
              {wawancaraSiswaForm.namaLengkap || 'Calon Murid'}
            </strong>{' '}
            ({wawancaraSiswaForm.noPendaftaran || '-'}) telah <strong>diblokir sementara/permanen</strong> oleh Tim Penguji Observasi Murid.
          </p>
        </div>

        <div className="max-w-xl mx-auto p-5 rounded-2xl bg-black/35 border border-rose-400/30 text-left space-y-2.5 text-xs">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-2">
            <span className="text-rose-200 font-semibold">Alasan Sanksi / Blokir:</span>
            <span className="font-bold text-white text-right">
              {wawancaraSiswaForm.alasanBlokirTpa ||
                'Terdeteksi melakukan kecurangan / mencontek saat mengerjakan soal TPA.'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
            <span className="text-rose-200 font-semibold">Diblokir Oleh Penguji:</span>
            <span className="font-bold text-white">
              {wawancaraSiswaForm.diblokirOleh || 'Tim Penguji Observasi Murid'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-rose-200 font-semibold">Waktu Pemblokiran:</span>
            <span className="font-bold text-rose-200">
              {wawancaraSiswaForm.waktuBlokirTpa || '-'}
            </span>
          </div>
        </div>

        <p className="text-xs text-rose-200 max-w-lg mx-auto">
          Silakan menghadap langsung kepada Ustadz/Ustadzah Penguji Observasi Murid di ruang ujian untuk klarifikasi dan pembukaan blokir ujian.
        </p>
      </div>
    );
  }

  const renderSoalCard = (soal: SoalTesPotensiItem, displayNumber: number, isListMode = false) => {
    const optionOrder = getOptionOrderForSoal(soal);
    const selectedOrigIdx = jawabanMap[soal.id];
    const isAnswered = selectedOrigIdx !== undefined;
    const selectedDisplayIdx = isAnswered ? optionOrder.indexOf(selectedOrigIdx) : -1;

    return (
      <article
        key={soal.id}
        className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 space-y-4"
        onClick={handleContainerClick}
      >
        {/* Header Soal: Rapi & Ringkas seperti Tampilan Admin */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold tabular-nums">
              No. {displayNumber}
            </span>
            <span className="font-semibold text-slate-600">
              {soal.kelompok === 'AKADEMIK' ? `Akademik · ${soal.mapel}` : 'Psikotes'}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {isAnswered ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Terjawab: {selectedDisplayIdx >= 0 ? optionLabels[selectedDisplayIdx] : '-'}
                </span>
              </span>
            ) : (
              <span className="text-slate-400 font-medium">Belum dijawab</span>
            )}
            {isAnswered && !isAnsweringDisabled && (
              <button
                type="button"
                onClick={() => handleClearSingleAnswer(soal.id)}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 font-medium transition-colors cursor-pointer"
                title="Batalkan pilihan jawaban soal ini"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Isi Pertanyaan */}
        <div
          className="prose prose-sm max-w-none text-slate-800 text-sm sm:text-[15px] leading-relaxed [&_p]:my-1.5 [&_p:first-child]:mt-0 [&_img]:max-h-72 [&_img]:w-auto [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_img]:my-3 [&_img]:p-2 [&_img]:bg-white [&_img]:object-contain [&_img]:cursor-zoom-in [&_table]:border-collapse [&_table]:w-full [&_table]:my-2 [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-50 [&_th]:p-2"
          dangerouslySetInnerHTML={{ __html: soal.pertanyaanHtml }}
        />

        {/* Pilihan Jawaban 2 Kolom (A | B, C | D) — Mudah Dibaca & Diacak Otomatis per Siswa */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {optionOrder.map((origIdx, displayIdx) => {
            const opsiHtml = soal.pilihan[origIdx];
            const isSelected = selectedOrigIdx === origIdx;
            const label = optionLabels[displayIdx] || String(displayIdx + 1);
            const hasImageOption = /<img\b/i.test(opsiHtml);
            return (
              <button
                key={`${soal.id}-opt-${displayIdx}-${origIdx}`}
                type="button"
                disabled={isAnsweringDisabled}
                onClick={() => handleChooseOption(soal.id, origIdx)}
                className={`w-full min-h-[48px] text-left px-3.5 py-3 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50/70'
                }`}
              >
                <span
                  className={`font-bold text-sm leading-relaxed shrink-0 w-5 ${
                    isSelected
                      ? 'text-emerald-700'
                      : 'text-slate-900 group-hover:text-emerald-700'
                  }`}
                >
                  {label}.
                </span>
                {hasImageOption ? (
                  <div
                    className={`flex-1 min-w-0 h-28 flex items-center justify-center rounded-lg bg-white p-2 border ${
                      isSelected ? 'border-emerald-200/80' : 'border-transparent'
                    } [&_p]:m-0 [&_p]:flex [&_p]:items-center [&_p]:justify-center [&_p]:w-full [&_p]:h-full [&_img]:max-h-24 [&_img]:max-w-[180px] [&_img]:w-auto [&_img]:h-auto [&_img]:object-contain [&_img]:mx-auto`}
                    dangerouslySetInnerHTML={{ __html: opsiHtml }}
                  />
                ) : (
                  <div
                    className={`flex-1 min-w-0 text-sm leading-relaxed [&_p]:m-0 ${
                      isSelected ? 'font-semibold text-emerald-950' : 'text-slate-700'
                    }`}
                    dangerouslySetInnerHTML={{ __html: opsiHtml }}
                  />
                )}
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Navigasi Prev / Next pada Mode Per Soal */}
        {!isListMode && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setActiveSoalIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              Soal {safeIndex + 1} / {filteredSoalList.length}
            </span>

            {safeIndex < filteredSoalList.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setActiveSoalIndex((i) => Math.min(filteredSoalList.length - 1, i + 1))
                }
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>Selanjutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowFinishConfirmModal(true)}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Selesai &amp; Serahkan</span>
              </button>
            )}
          </div>
        )}
      </article>
    );
  };

  // =========================================================================
  // GERBANG 1: WAJIB APLIKASI SPMB TERINSTAL (TOLAK BROWSER BIASA)
  // =========================================================================
  if (!canAccessPwaExam) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 pb-5 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Akses Browser Biasa Ditolak · Mode Keamanan Ujian
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Wajib Menggunakan Aplikasi SPMB Terinstal
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Soal <strong>Tes Potensi Murid</strong> tidak dapat dibuka melalui browser biasa
              (Chrome, Safari, Edge, maupun Firefox). Demi keamanan ujian, perangkat Anda wajib
              menginstal <strong>Aplikasi SPMB SMPIT Pondok Duta</strong> terlebih dahulu, lalu
              buka kembali tes langsung dari ikon aplikasi di Layar Utama / Desktop.
            </p>
          </div>
        </div>

        {/* Langkah Instalasi Cepat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Smartphone className="w-4 h-4 text-emerald-700" />
              <span>Pengguna HP / Tablet (Android &amp; iOS)</span>
            </div>
            {isIOS ? (
              <ol className="text-xs text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
                <li>
                  Ketuk ikon <strong>Bagikan (Share)</strong> pada bilah Safari.
                </li>
                <li>
                  Pilih menu <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Tutup browser Safari, lalu buka aplikasi dari ikon{' '}
                  <strong>SPMB PD</strong> di Layar Utama.
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
                <li>
                  Ketuk tombol <strong>Install Aplikasi SPMB</strong> di bawah ini (atau menu titik
                  tiga browser &rarr; <em>Instal aplikasi</em>).
                </li>
                <li>Tunggu ikon <strong>SPMB PD</strong> muncul di Layar Utama perangkat.</li>
                <li>
                  Tutup tab browser biasa, lalu buka soal dari aplikasi yang sudah terinstal.
                </li>
              </ol>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Monitor className="w-4 h-4 text-emerald-700" />
              <span>Pengguna Laptop / Komputer (Windows &amp; Mac)</span>
            </div>
            <ol className="text-xs text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
              <li>
                Klik tombol <strong>Install Aplikasi SPMB</strong> di bawah, atau klik ikon{' '}
                <strong>Install</strong> di ujung kanan address bar Chrome/Edge.
              </li>
              <li>
                Buka aplikasi <strong>SPMB SMPIT Pondok Duta</strong> yang terpasang di Desktop /
                Start Menu / Applications.
              </li>
              <li>
                Login kembali di jendela aplikasi tersebut untuk membuka menu Tes Potensi Murid.
              </li>
            </ol>
          </div>
        </div>

        {/* Tombol Cerdas Install / Buka Aplikasi PWA Terinstal */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            {isAppInstalledOnDevice ? (
              <PWAInstallButton
                variant="hero"
                smartLaunchWhenInstalled
                launchSubtab="wawancara-siswa"
              />
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => install()}
                className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Install Aplikasi SPMB Sekarang</span>
              </button>
            ) : (
              <PWAInstallButton
                variant="hero"
                smartLaunchWhenInstalled
                launchSubtab="wawancara-siswa"
              />
            )}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-700">
                {isAppInstalledOnDevice
                  ? 'Status: Aplikasi PWA terdeteksi sudah terinstal — klik untuk langsung membuka aplikasi.'
                  : 'Status: Aplikasi PWA belum terinstal — klik untuk menampilkan popup instalasi.'}
              </span>
              <span className="text-[11px] text-slate-500">
                {isAndroid
                  ? 'Perangkat terdeteksi: Android'
                  : isIOS
                  ? 'Perangkat terdeteksi: iOS / iPadOS'
                  : 'Perangkat terdeteksi: Desktop / Browser Web'}
              </span>
            </div>
          </div>

          {/* Akses Pratinjau Khusus Admin (Murid TIDAK pernah melihat tombol ini) */}
          {isAdminPreview && (
            <button
              type="button"
              onClick={() => setAdminSimulatedPwa(true)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Mode Pratinjau Admin (Uji Konfirmasi &amp; Full Screen)</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // GERBANG 2: MENU KONFIRMASI SEBELUM SOAL MUNCUL
  // =========================================================================
  const totalTerjawabSemua = skor.totalDijawabAkademik + skor.dijawabPsikotes;
  const totalSoalSemua = skor.totalSoalAkademik + skor.totalSoalPsikotes;

  if (!isExamStarted) {
    return (
      <div className="space-y-5">
        {/* Banner Status Jadwal Ujian (Selalu Tampil) */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            scheduleStatus.state === 'OPEN_COUNTDOWN'
              ? scheduleStatus.remainingMs > 0 && scheduleStatus.remainingMs <= 5 * 60 * 1000
                ? 'bg-rose-950 text-white border-rose-700'
                : 'bg-slate-900 text-white border-slate-800'
              : scheduleStatus.state === 'READY_TO_START'
              ? 'bg-slate-900 text-white border-slate-800'
              : scheduleStatus.state === 'BEFORE_OPEN'
              ? 'bg-amber-50 text-amber-950 border-amber-300'
              : 'bg-rose-50 text-rose-950 border-rose-300'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                scheduleStatus.state === 'OPEN_COUNTDOWN' ||
                scheduleStatus.state === 'READY_TO_START'
                  ? 'bg-white/10 text-emerald-300'
                  : scheduleStatus.state === 'BEFORE_OPEN'
                  ? 'bg-amber-200/70 text-amber-800'
                  : 'bg-rose-200/70 text-rose-800'
              }`}
            >
              {scheduleStatus.state === 'NOT_SCHEDULED' ? (
                <Lock className="w-5 h-5" />
              ) : (
                <Clock className="w-5 h-5" />
              )}
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-bold flex items-center gap-2">
                <CalendarClock className="w-4 h-4 opacity-75 shrink-0" />
                <span>
                  {scheduleStatus.state === 'READY_TO_START' && 'Jadwal Ujian Siap Dimulai'}
                  {scheduleStatus.state === 'OPEN_COUNTDOWN' && 'Waktu Ujian Sedang Berlangsung'}
                  {scheduleStatus.state === 'NOT_SCHEDULED' &&
                    'Soal Tes Potensi Murid (TPA) Masih Terkunci'}
                  {scheduleStatus.state === 'BEFORE_OPEN' &&
                    'Soal Tes Potensi Belum Dibuka oleh Pengawas'}
                  {scheduleStatus.state === 'CLOSED' &&
                    'Waktu Pengerjaan Soal Tes Potensi Telah Ditutup'}
                </span>
              </div>
              <div className="text-xs opacity-80">
                {scheduleStatus.state === 'NOT_SCHEDULED' ? (
                  <span>
                    Menunggu Admin / Pengawas Observasi Murid mengatur dan mengaktifkan jadwal waktu
                    pengerjaan soal.
                  </span>
                ) : scheduleStatus.state === 'OPEN_COUNTDOWN' ? (
                  <>
                    Mulai Mengerjakan:{' '}
                    <strong className="font-semibold">
                      {new Date(scheduleStatus.examStartMs).toLocaleString('id-ID')}
                    </strong>{' '}
                    · Selesai Pukul:{' '}
                    <strong className="font-semibold">
                      {new Date(scheduleStatus.examEndMs).toLocaleString('id-ID')}
                    </strong>
                  </>
                ) : (
                  <>
                    Dibuka:{' '}
                    <strong className="font-semibold">
                      {jadwalTpa.waktuBuka
                        ? new Date(jadwalTpa.waktuBuka).toLocaleString('id-ID')
                        : '-'}
                    </strong>{' '}
                    · Batas Mulai:{' '}
                    <strong className="font-semibold">
                      {jadwalTpa.waktuTutup
                        ? new Date(jadwalTpa.waktuTutup).toLocaleString('id-ID')
                        : '-'}
                    </strong>
                    {scheduleStatus.state === 'READY_TO_START' && (
                      <div className="text-[11px] text-emerald-300/95 mt-0.5">
                        Waktu mundur baru mulai dihitung setelah Ananda klik tombol Kerjakan Tes
                        Sekarang.
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            {scheduleStatus.state === 'READY_TO_START' && (
              <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[11px] font-medium text-emerald-300">
                  Durasi Pengerjaan
                </div>
                <div className="text-lg sm:text-xl font-bold font-mono tabular-nums tracking-wide text-white">
                  {formatDurationMs(scheduleStatus.allocatedDurationMs)}
                </div>
                <div className="text-[10px] text-slate-300">
                  Belum berjalan · Klik mulai
                </div>
              </div>
            )}
            {scheduleStatus.state === 'OPEN_COUNTDOWN' && (
              <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[11px] font-medium text-emerald-300">
                  Sisa Waktu Pengerjaan
                </div>
                <div className="text-lg sm:text-xl font-bold font-mono tabular-nums tracking-wide text-white">
                  {formatDurationMs(scheduleStatus.remainingMs)}
                </div>
              </div>
            )}
            {scheduleStatus.state === 'BEFORE_OPEN' && (
              <div className="px-4 py-2 rounded-xl bg-amber-100 border border-amber-300">
                <div className="text-[11px] font-medium text-amber-800">Dibuka Dalam</div>
                <div className="text-lg font-bold font-mono tabular-nums text-amber-950">
                  {formatDurationMs(scheduleStatus.untilOpenMs)}
                </div>
              </div>
            )}
            {(scheduleStatus.state === 'NOT_SCHEDULED' || scheduleStatus.state === 'CLOSED') && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                <Lock className="w-4 h-4" />
                <span>
                  {scheduleStatus.state === 'NOT_SCHEDULED' ? 'Soal Terkunci' : 'Waktu Habis'}
                </span>
              </span>
            )}
          </div>
        </div>

        {isLockedBySchedule ? (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="text-base sm:text-lg font-bold text-slate-900">
              {scheduleStatus.state === 'NOT_SCHEDULED'
                ? 'Soal Tes Potensi Murid (TPA) Masih Terkunci'
                : scheduleStatus.state === 'BEFORE_OPEN'
                ? 'Soal Tes Potensi Belum Dapat Diakses'
                : 'Waktu Pengerjaan Soal Telah Berakhir'}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              {scheduleStatus.state === 'NOT_SCHEDULED'
                ? 'Soal Tes Potensi Akademik (Matematika, IPA, Bahasa Indonesia, Bahasa Inggris) dan Psikotes secara default berada dalam posisi terkunci. Murid baru dapat memulai ujian setelah Admin atau Pengawas Observasi Murid mengatur dan mengaktifkan jadwal waktu pengerjaan.'
                : scheduleStatus.state === 'BEFORE_OPEN'
                ? `Halaman soal akan otomatis terbuka pada ${new Date(
                    jadwalTpa.waktuBuka
                  ).toLocaleString('id-ID')}. Pastikan Ananda sudah siap sebelum waktu dimulai.`
                : `Batas waktu pengerjaan soal telah berakhir pada ${new Date(
                    scheduleStatus.effectiveEndMs || jadwalTpa.waktuTutup
                  ).toLocaleString('id-ID')}.`}
            </p>
            {onRefreshSchedule && (
              <div className="pt-2 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={syncingSchedule}
                  onClick={() => onRefreshSchedule()}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingSchedule ? 'animate-spin' : ''}`} />
                  <span>
                    {syncingSchedule ? 'Memeriksa Jadwal dari Database...' : 'Periksa Status Jadwal Sekarang'}
                  </span>
                </button>
                <span className="text-[11px] text-slate-400">
                  Halaman ini juga otomatis mengecek pembaruan jadwal dari Pengawas setiap beberapa detik.
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-6">
            {/* Header Menu Konfirmasi */}
            <div className="space-y-3 border-b border-slate-100 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Konfirmasi Kesiapan Ujian · Aplikasi SPMB Terverifikasi</span>
                </span>
                {totalTerjawabSemua > 0 && (
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Progres tersimpan: {totalTerjawabSemua} / {totalSoalSemua} soal terjawab
                  </span>
                )}
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                Apakah anda sudah siap mengerjakan soal Tes Potensi Murid yang terdiri dari
                Akademik (Matematika, IPA, Bahasa Indonesia dan Bahasa Inggris) dan Psikotes?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Pastikan perangkat terhubung dengan internet yang stabil, baterai mencukupi, dan
                Ananda berada di tempat yang tenang sebelum memulai tes.
              </p>
            </div>

            {/* Ringkasan 2 Kelompok Soal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    1. Kelompok Akademik ({soalKelompokAkademik.length} Soal)
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Matematika · IPA · Bahasa Indonesia · Bahasa Inggris
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-700 text-white flex items-center justify-center shrink-0">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    2. Kelompok Psikotes ({soalKelompokPsikotes.length} Soal)
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Logika · Penalaran Verbal · Numerik · Figural
                  </div>
                </div>
              </div>
            </div>

            {/* Ketentuan Mode Full Screen & Penguncian Ujian */}
            <div className="p-4 sm:p-5 rounded-xl bg-slate-900 text-slate-100 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>Tata Tertib Mode Ujian Terkunci (Lockdown)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <Maximize2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Layar otomatis masuk mode <strong>Full Screen</strong> dan seluruh menu navigasi
                    portal dikunci hingga tes selesai diserahkan.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="flex items-center gap-0.5 text-emerald-400 shrink-0 mt-0.5">
                    <MousePointerClick className="w-4 h-4" />
                    <Keyboard className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    Hanya <strong>Mouse &amp; Keyboard</strong> (tombol A–D &amp; panah navigasi)
                    yang aktif untuk mengerjakan soal.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Dilarang pindah layar, pindah tab, atau keluar dari Full Screen.</strong>{' '}
                    Pelanggaran mencapai <strong>{MAX_LOCKDOWN_VIOLATIONS} kali</strong> akan
                    otomatis memblokir akses tes.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <EyeOff className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    Klik kanan, salin-tempel (<em>copy-paste</em>), <em>View Page Source</em>, dan{' '}
                    <em>Developer Tools</em> dikunci di semua browser.
                  </span>
                </div>
              </div>
            </div>

            {/* Tombol Utama Mulai Ujian */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <p className="text-xs text-slate-500">
                Dengan menekan tombol di samping, Ananda menyetujui tata tertib ujian dan siap
                masuk ke mode Layar Penuh.
              </p>
              <button
                type="button"
                onClick={handleStartExamNow}
                className="px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {scheduleStatus.state === 'OPEN_COUNTDOWN'
                    ? 'Lanjutkan Tes Sekarang'
                    : 'Kerjakan Tes Sekarang'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // GERBANG 3: MODE UJIAN FULL SCREEN LOCKDOWN (LAYAR PENUH TERKUNCI)
  // =========================================================================
  return (
    <div className="fixed inset-0 z-[9999] bg-slate-100 flex flex-col overflow-hidden select-none">
      {/* Top Bar Lockdown Terkunci (Seluruh Menu Portal & Browser Chrome Disembunyikan) */}
      <header className="bg-slate-950 text-white border-b border-slate-800 px-4 sm:px-6 py-3 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                Mode Ujian Terkunci · Tes Potensi Murid SMPIT Pondok Duta
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {wawancaraSiswaForm.namaLengkap || 'Calon Murid'} (
                {wawancaraSiswaForm.noPendaftaran || '-'}) ·{' '}
                {isFullscreenActive ? 'Layar Penuh Aktif' : 'Layar Terkunci'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {jadwalTpa.aktif && scheduleStatus.state === 'OPEN_COUNTDOWN' && (
              <div
                className={`px-3 py-1.5 rounded-lg border font-mono text-xs sm:text-sm font-bold tabular-nums inline-flex items-center gap-1.5 ${
                  scheduleStatus.remainingMs <= 5 * 60 * 1000
                    ? 'bg-rose-900/70 border-rose-500 text-rose-100'
                    : 'bg-white/10 border-white/15 text-emerald-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDurationMs(scheduleStatus.remainingMs)}</span>
              </div>
            )}

            <div
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                violationCount > 0
                  ? 'bg-rose-950 border-rose-500 text-rose-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              Pelanggaran: {violationCount}/{MAX_LOCKDOWN_VIOLATIONS}
            </div>

            {!isFullscreenActive && (
              <button
                type="button"
                onClick={enterLockdownFullscreen}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Layar Penuh</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFinishConfirmModal(true)}
              disabled={saving}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Menyimpan...' : 'Selesai & Serahkan'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Area Konten Soal (Scrollable di dalam Layar Penuh Terkunci) */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto space-y-5">
      {/* BANNER JADWAL WAKTU BUKA / TUTUP & ESTIMASI SISA WAKTU */}
      {jadwalTpa.aktif && (
        <div
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            scheduleStatus.state === 'OPEN_COUNTDOWN'
              ? scheduleStatus.remainingMs > 0 && scheduleStatus.remainingMs <= 5 * 60 * 1000
                ? 'bg-rose-950 text-white border-rose-700'
                : 'bg-slate-900 text-white border-slate-800'
              : scheduleStatus.state === 'BEFORE_OPEN'
              ? 'bg-amber-50 text-amber-950 border-amber-300'
              : 'bg-rose-50 text-rose-950 border-rose-300'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                scheduleStatus.state === 'OPEN_COUNTDOWN'
                  ? 'bg-white/10 text-emerald-300'
                  : scheduleStatus.state === 'BEFORE_OPEN'
                  ? 'bg-amber-200/70 text-amber-800'
                  : 'bg-rose-200/70 text-rose-800'
              }`}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-bold flex items-center gap-2">
                <CalendarClock className="w-4 h-4 opacity-75 shrink-0" />
                <span>
                  {scheduleStatus.state === 'OPEN_COUNTDOWN' &&
                    'Waktu Ujian Sedang Berlangsung'}
                  {scheduleStatus.state === 'BEFORE_OPEN' &&
                    'Soal Tes Potensi Belum Dibuka oleh Penguji'}
                  {scheduleStatus.state === 'CLOSED' &&
                    'Waktu Pengerjaan Soal Tes Potensi Telah Ditutup'}
                </span>
              </div>
              <div className="text-xs opacity-80">
                {scheduleStatus.state === 'OPEN_COUNTDOWN' && scheduleStatus.examStartMs > 0 ? (
                  <>
                    Mulai Mengerjakan:{' '}
                    <strong className="font-semibold">
                      {new Date(scheduleStatus.examStartMs).toLocaleString('id-ID')}
                    </strong>{' '}
                    · Selesai Pukul:{' '}
                    <strong className="font-semibold">
                      {new Date(scheduleStatus.examEndMs).toLocaleString('id-ID')}
                    </strong>
                  </>
                ) : (
                  <>
                    Dibuka:{' '}
                    <strong className="font-semibold">
                      {jadwalTpa.waktuBuka
                        ? new Date(jadwalTpa.waktuBuka).toLocaleString('id-ID')
                        : '-'}
                    </strong>{' '}
                    · Ditutup:{' '}
                    <strong className="font-semibold">
                      {scheduleStatus.effectiveEndMs
                        ? new Date(scheduleStatus.effectiveEndMs).toLocaleString('id-ID')
                        : jadwalTpa.waktuTutup
                        ? new Date(jadwalTpa.waktuTutup).toLocaleString('id-ID')
                        : '-'}
                    </strong>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            {scheduleStatus.state === 'OPEN_COUNTDOWN' && (
              <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">
                <div className="text-[11px] font-medium text-emerald-300">
                  Sisa Waktu Pengerjaan
                </div>
                <div className="text-lg sm:text-xl font-bold font-mono tabular-nums tracking-wide text-white">
                  {formatDurationMs(scheduleStatus.remainingMs)}
                </div>
              </div>
            )}
            {scheduleStatus.state === 'BEFORE_OPEN' && (
              <div className="px-4 py-2 rounded-xl bg-amber-100 border border-amber-300">
                <div className="text-[11px] font-medium text-amber-800">Dibuka Dalam</div>
                <div className="text-lg font-bold font-mono tabular-nums text-amber-950">
                  {formatDurationMs(scheduleStatus.untilOpenMs)}
                </div>
              </div>
            )}
            {scheduleStatus.state === 'CLOSED' && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                <Lock className="w-4 h-4" />
                <span>Waktu Habis</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* HEADER UJIAN & PEMILIHAN 2 KELOMPOK (BERSIH & PROFESIONAL) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Tes Potensi Calon Murid SMPIT Pondok Duta
            </h3>
            <p className="text-xs text-slate-500">
              Kelompok 1: Akademik ({soalKelompokAkademik.length} Soal) · Kelompok 2: Psikotes ({soalKelompokPsikotes.length} Soal)
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFinishConfirmModal(true)}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan & Serahkan Hasil'}</span>
          </button>
        </div>

        {/* 2 Tab Kelompok Utama */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectKelompok('AKADEMIK')}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-4 ${
              activeKelompok === 'AKADEMIK'
                ? 'bg-emerald-50/70 border-emerald-600 text-slate-900'
                : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  activeKelompok === 'AKADEMIK'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-500'
                }`}
              >
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  1. Tes Potensi Akademik
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">
                  Matematika · B. Indonesia · IPA · B. Inggris
                </div>
              </div>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <div
                className={`text-xs font-bold ${
                  activeKelompok === 'AKADEMIK' ? 'text-emerald-800' : 'text-slate-700'
                }`}
              >
                {skor.totalDijawabAkademik}/{skor.totalSoalAkademik} Terjawab
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {skor.totalDijawabAkademik === skor.totalSoalAkademik && skor.totalSoalAkademik > 0
                  ? 'Selesai dikerjakan'
                  : 'Progres pengerjaan'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectKelompok('PSIKOTES')}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-4 ${
              activeKelompok === 'PSIKOTES'
                ? 'bg-indigo-50/70 border-indigo-600 text-slate-900'
                : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  activeKelompok === 'PSIKOTES'
                    ? 'bg-indigo-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-500'
                }`}
              >
                <Brain className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  2. Tes Potensi Psikotes
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">
                  Logika · Verbal · Numerik · Figural
                </div>
              </div>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <div
                className={`text-xs font-bold ${
                  activeKelompok === 'PSIKOTES' ? 'text-indigo-800' : 'text-slate-700'
                }`}
              >
                {skor.dijawabPsikotes}/{skor.totalSoalPsikotes} Terjawab
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {skor.dijawabPsikotes === skor.totalSoalPsikotes && skor.totalSoalPsikotes > 0
                  ? 'Selesai dikerjakan'
                  : 'Progres pengerjaan'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* JIKA SOAL BELUM DIJADWALKAN, BELUM DIBUKA, ATAU SUDAH DITUTUP BERDASARKAN JADWAL */}
      {isLockedBySchedule ? (
        <div className="p-8 rounded-2xl bg-white border border-rose-300 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-900">
            {scheduleStatus.state === 'NOT_SCHEDULED'
              ? 'Soal Tes Potensi Murid Telah Dikunci oleh Pengawas'
              : scheduleStatus.state === 'BEFORE_OPEN'
              ? 'Soal Tes Potensi Belum Dapat Diakses'
              : 'Waktu Pengerjaan Soal Telah Berakhir'}
          </h4>
          <p className="text-xs text-slate-600 max-w-xl mx-auto leading-relaxed">
            {scheduleStatus.state === 'NOT_SCHEDULED'
              ? 'Pengawas ujian telah mengunci akses soal Tes Potensi Murid. Silakan klik tombol di bawah untuk menyimpan jawaban terakhir dan keluar dari layar ujian.'
              : scheduleStatus.state === 'BEFORE_OPEN'
              ? `Halaman soal akan otomatis terbuka pada ${new Date(
                  jadwalTpa.waktuBuka
                ).toLocaleString('id-ID')}. Pastikan Ananda sudah siap sebelum waktu dimulai.`
              : `Batas waktu pengerjaan soal telah berakhir pada ${new Date(
                  scheduleStatus.effectiveEndMs || jadwalTpa.waktuTutup
                ).toLocaleString('id-ID')}. Silakan klik tombol di bawah untuk menyerahkan jawaban terakhir Ananda.`}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => handleSubmitTes(true)}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Jawaban & Keluar'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* TOOLBAR FILTER MAPEL & MODE TAMPILAN (RAPI SATU BARIS SEPERTI ADMIN) */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {activeKelompok === 'AKADEMIK' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: 'SEMUA',
                      label: `Semua (${skor.totalDijawabAkademik}/${skor.totalSoalAkademik})`,
                    },
                    {
                      id: 'Matematika',
                      label: `Matematika (${skor.dijawabMatematika}/${skor.totalMatematika})`,
                    },
                    {
                      id: 'Bahasa Indonesia',
                      label: `B. Indonesia (${skor.dijawabBahasaIndonesia}/${skor.totalBahasaIndonesia})`,
                    },
                    {
                      id: 'IPA',
                      label: `IPA (${skor.dijawabIpa}/${skor.totalIpa})`,
                    },
                    {
                      id: 'Bahasa Inggris',
                      label: `B. Inggris (${skor.dijawabBahasaInggris}/${skor.totalBahasaInggris})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMapel(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors cursor-pointer ${
                      filterMapelAkademik === item.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 px-1 text-xs text-slate-600">
                <span className="font-bold text-slate-900">Psikotes</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {skor.dijawabPsikotes}/{skor.totalSoalPsikotes} terjawab
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline text-slate-500">
                  Klik gambar untuk memperbesar
                </span>
              </div>
            )}

            {/* Segmented Control Mode Tampilan */}
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('SINGLE')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  viewMode === 'SINGLE'
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Per Soal</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  viewMode === 'LIST'
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>Semua Soal ({filteredSoalList.length})</span>
              </button>
            </div>
          </div>

          {/* LAYOUT PENGERJAAN SOAL + PANEL NAVIGASI NOMOR SOAL */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Kolom Kiri: Area Soal */}
            <div className="lg:col-span-8 space-y-4">
              {viewMode === 'SINGLE' && currentSoal ? (
                renderSoalCard(currentSoal, safeIndex + 1, false)
              ) : (
                <div className="space-y-4">
                  {filteredSoalList.map((soal, idx) => renderSoalCard(soal, idx + 1, true))}
                </div>
              )}
            </div>

            {/* Kolom Kanan: Navigasi Nomor Soal & Ringkasan Hasil */}
            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
              {/* Peta Nomor Soal */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Navigasi Nomor Soal</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {activeKelompok === 'AKADEMIK'
                        ? filterMapelAkademik === 'SEMUA'
                          ? 'Akademik · Semua Mapel'
                          : `Akademik · ${filterMapelAkademik}`
                        : 'Kelompok Psikotes'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    {filteredSoalList.filter((s) => jawabanMap[s.id] !== undefined).length} /{' '}
                    {filteredSoalList.length}
                  </span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-6 gap-1.5 max-h-80 overflow-y-auto pr-0.5">
                  {filteredSoalList.map((soal, idx) => {
                    const answeredOrigIdx = jawabanMap[soal.id];
                    const isAnswered = answeredOrigIdx !== undefined;
                    const optionOrder = getOptionOrderForSoal(soal);
                    const answeredDisplayIdx = isAnswered
                      ? optionOrder.indexOf(answeredOrigIdx)
                      : -1;
                    const isCurrent = viewMode === 'SINGLE' && safeIndex === idx;
                    return (
                      <button
                        key={soal.id}
                        type="button"
                        onClick={() => {
                          setViewMode('SINGLE');
                          setActiveSoalIndex(idx);
                        }}
                        className={`h-9 rounded-lg font-semibold text-xs tabular-nums flex flex-col items-center justify-center transition-colors cursor-pointer border ${
                          isCurrent
                            ? 'bg-slate-900 text-white border-slate-900'
                            : isAnswered
                            ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                        title={`${soal.mapel} - Soal ${idx + 1}`}
                      >
                        <span className="leading-none">{idx + 1}</span>
                        {isAnswered && answeredDisplayIdx >= 0 && (
                          <span className="text-[9px] leading-none mt-0.5 opacity-90">
                            {optionLabels[answeredDisplayIdx]}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                    Sudah Dijawab
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-900 inline-block" />
                    Aktif
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-white border border-slate-300 inline-block" />
                    Belum
                  </span>
                </div>
              </div>

              {/* Progres Pengerjaan (Tanpa Menampilkan Nilai / Skor ke Murid) */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                  Progres Pengerjaan Tes
                </h4>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="pb-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">1. Akademik</span>
                      <span className="font-semibold text-emerald-700 tabular-nums">
                        {skor.totalDijawabAkademik} / {skor.totalSoalAkademik} terjawab
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-600 tabular-nums">
                      <div className="flex justify-between">
                        <span>Matematika</span>
                        <strong className="text-slate-900">
                          {skor.dijawabMatematika}/{skor.totalMatematika}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>B. Indonesia</span>
                        <strong className="text-slate-900">
                          {skor.dijawabBahasaIndonesia}/{skor.totalBahasaIndonesia}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>IPA</span>
                        <strong className="text-slate-900">
                          {skor.dijawabIpa}/{skor.totalIpa}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>B. Inggris</span>
                        <strong className="text-slate-900">
                          {skor.dijawabBahasaInggris}/{skor.totalBahasaInggris}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex items-center justify-between">
                    <span className="font-bold text-slate-900">2. Psikotes</span>
                    <span className="font-semibold text-indigo-700 tabular-nums">
                      {skor.dijawabPsikotes} / {skor.totalSoalPsikotes} terjawab
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFinishConfirmModal(true)}
                  disabled={saving}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Menyimpan Jawaban...' : 'Simpan & Serahkan Jawaban'}</span>
                </button>
              </div>
            </aside>
          </div>
        </>
      )}
        </div>
      </div>

      {/* OVERLAY PERINGATAN PELANGGARAN PINDAH LAYAR / TAB / FULL SCREEN / DEVTOOLS */}
      {activeViolationReason && (
        <div className="fixed inset-0 z-[10010] bg-rose-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-rose-500 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                Peringatan Pelanggaran ke-{violationCount} dari {MAX_LOCKDOWN_VIOLATIONS}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Aktivitas Dilarang Terdeteksi!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeViolationReason}
              </p>
              <p className="text-xs text-rose-700 font-semibold pt-1">
                {violationCount >= MAX_LOCKDOWN_VIOLATIONS
                  ? 'Batas pelanggaran tercapai! Pada akun murid, akses ujian otomatis diblokir.'
                  : `Sisa toleransi sebelum blokir otomatis: ${Math.max(
                      0,
                      MAX_LOCKDOWN_VIOLATIONS - violationCount
                    )} kali lagi.`}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                setActiveViolationReason(null);
                await enterLockdownFullscreen();
              }}
              className="w-full py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Kembali ke Layar Penuh &amp; Lanjutkan Tes</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI SELESAI & SERAHKAN HASIL */}
      {showFinishConfirmModal && (
        <div className="fixed inset-0 z-[10005] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">
                Selesai &amp; Serahkan Jawaban Tes?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Jawaban yang telah Ananda kerjakan akan disimpan dan diserahkan ke Tim Penguji, lalu
                mode Layar Penuh Terkunci akan ditutup.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-600">Kelompok 1 (Akademik):</span>
                <strong className="text-slate-900">
                  {skor.totalDijawabAkademik} / {skor.totalSoalAkademik} soal terjawab
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Kelompok 2 (Psikotes):</span>
                <strong className="text-slate-900">
                  {skor.dijawabPsikotes} / {skor.totalSoalPsikotes} soal terjawab
                </strong>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowFinishConfirmModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
              >
                Lanjutkan Mengerjakan
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmitTes(true)}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Menyimpan...' : 'Ya, Serahkan & Keluar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Perbesar Gambar Soal */}
      {zoomedImageSrc && (
        <div
          className="fixed inset-0 z-[10002] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomedImageSrc(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-3xl p-4 sm:p-6 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <ZoomIn className="w-4 h-4 text-emerald-600" />
                <span>Pratinjau Gambar Soal</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedImageSrc(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-center max-h-[75vh] overflow-auto p-2">
              <img
                src={zoomedImageSrc}
                alt="Gambar Soal"
                className="max-w-full max-h-[70vh] object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
