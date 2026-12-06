import { TesPotensiAdminSummary } from '../utils/tesPotensiSummary';

export interface StructuredAiRekomendasi {
  rangkumanHolistik: string;
  estimasiIqRentang: string;
  estimasiIqKategori: string;
  pencapaianIqPenjelasan: string;
  statusInklusi: string;
  levelInklusi: string;
  analisisInklusi: string;
  gayaBelajarUtama: string;
  caraBelajarTerbaik: string;
  metodeBelajarMurid: string;
  kekuranganDanPerbaikan: string[];
  rekomendasiPenempatan: string;
}

export interface GenerateCatatanRekomendasiInput {
  namaSiswa: string;
  noPendaftaran: string;
  asalSekolah?: string;
  rekomendasi?: string;
  totalSkor: number | null;
  rataRata: number | null;
  nilaiTahsin: number | '';
  catatanTahsin: string;
  nilaiTahfidz: number | '';
  juzDiuji: string;
  catatanTahfidz: string;
  nilaiKarakterAdab: number | '';
  catatanKarakterAdab: string;
  nilaiAkademikDasar: number | '';
  catatanAkademikDasar: string;
  nilaiPsikotes: number | '';
  catatanPsikotes: string;
  tesPotensiSummary?: TesPotensiAdminSummary | null;
}

export interface GenerateCatatanRekomendasiResult {
  catatanRekomendasi: string;
  structured: StructuredAiRekomendasi;
}

const toNumOrNull = (val: number | ''): number | null =>
  typeof val === 'number' && !Number.isNaN(val) ? val : null;

export async function generateCatatanRekomendasiAi(
  input: GenerateCatatanRekomendasiInput,
  signal?: AbortSignal
): Promise<GenerateCatatanRekomendasiResult> {
  const summary = input.tesPotensiSummary;

  const payload = {
    namaSiswa: input.namaSiswa,
    noPendaftaran: input.noPendaftaran,
    asalSekolah: input.asalSekolah || '',
    rekomendasi: input.rekomendasi || '',
    totalSkor: input.totalSkor,
    rataRata: input.rataRata,
    tahsin: {
      nilai: toNumOrNull(input.nilaiTahsin),
      catatan: input.catatanTahsin,
    },
    tahfidz: {
      nilai: toNumOrNull(input.nilaiTahfidz),
      juz: input.juzDiuji,
      catatan: input.catatanTahfidz,
    },
    karakter: {
      nilai: toNumOrNull(input.nilaiKarakterAdab),
      catatan: input.catatanKarakterAdab,
    },
    akademik: {
      nilai: toNumOrNull(input.nilaiAkademikDasar),
      catatan: input.catatanAkademikDasar,
      totalBenar: summary?.hasAkademik ? summary.totalBenarAkademik : undefined,
      totalSoal: summary?.hasAkademik ? summary.totalSoalAkademik : undefined,
      mapel: summary?.hasAkademik
        ? summary.mapel.map((m) => ({
            label: m.key,
            nilai: m.nilai,
            benar: m.benar,
            total: m.total,
          }))
        : undefined,
    },
    psikotes: {
      nilai: toNumOrNull(input.nilaiPsikotes),
      catatan: input.catatanPsikotes,
      benar: summary?.hasPsikotes ? summary.benarPsikotes : undefined,
      totalSoal: summary?.hasPsikotes ? summary.totalSoalPsikotes : undefined,
    },
  };

  const postToEndpoint = async (url: string) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });

  let response = await postToEndpoint('/api/ai/catatan-rekomendasi');

  // Fallback langsung ke endpoint Netlify Function jika rewrite /api belum ter-mapping
  if (response.status === 404 || response.status === 405) {
    const netlifyResponse = await postToEndpoint('/.netlify/functions/catatan-rekomendasi');
    if (netlifyResponse.status !== 404) {
      response = netlifyResponse;
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.success || !data?.catatanRekomendasi) {
    throw new Error(
      data?.error ||
        `Gagal menghasilkan Catatan Rekomendasi AI (status ${response.status}). Silakan coba lagi.`
    );
  }

  return {
    catatanRekomendasi: data.catatanRekomendasi,
    structured: data.structured,
  };
}

const STRUCTURED_CACHE_PREFIX = 'spmb_ai_rekom_structured_';

export function saveCachedStructuredRekomendasi(
  studentId: string,
  structured: StructuredAiRekomendasi
): void {
  if (!studentId || typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      `${STRUCTURED_CACHE_PREFIX}${studentId.trim().toUpperCase()}`,
      JSON.stringify(structured)
    );
  } catch {
    // ignore storage quota errors
  }
}

export function getCachedStructuredRekomendasi(
  studentId: string
): StructuredAiRekomendasi | null {
  if (!studentId || typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(
      `${STRUCTURED_CACHE_PREFIX}${studentId.trim().toUpperCase()}`
    );
    if (!raw) return null;
    return JSON.parse(raw) as StructuredAiRekomendasi;
  } catch {
    return null;
  }
}

/**
 * Mengekstrak kembali informasi kartu ringkasan (Estimasi IQ, Skrining Inklusi, Gaya & Cara Belajar)
 * langsung dari teks Catatan Rekomendasi yang tersimpan di database, sehingga kartu tidak hilang
 * setelah disimpan, di-refresh, atau dibuka dari perangkat lain.
 */
export function parseStructuredFromCatatanText(
  text: string,
  fallback?: StructuredAiRekomendasi | null
): StructuredAiRekomendasi | null {
  const raw = (text || '').trim();
  if (!raw) return null;

  // 1. Ekstrak Estimasi IQ dari Bagian 2
  const sec2Match = raw.match(
    /2\.\s*Estimasi Pencapaian IQ\s*&\s*Potensi Kognitif\s*:\s*\n?([^\n]+)/i
  );
  let estimasiIqRentang = fallback?.estimasiIqRentang || '';
  let estimasiIqKategori = fallback?.estimasiIqKategori || '';
  let pencapaianIqPenjelasan = fallback?.pencapaianIqPenjelasan || '';

  if (sec2Match && sec2Match[1]) {
    const line2 = sec2Match[1].trim();
    const iqHeaderMatch = line2.match(/^([^()]+?)\s*\(([^)]+)\)\.\s*(.*)$/);
    if (iqHeaderMatch) {
      estimasiIqRentang = iqHeaderMatch[1].trim();
      estimasiIqKategori = iqHeaderMatch[2].trim();
      pencapaianIqPenjelasan = iqHeaderMatch[3].trim();
    } else {
      const simpleIqMatch = line2.match(/^(IQ\s*[0-9\s\-–<>+]+)\s*(?:\(([^)]+)\))?/i);
      if (simpleIqMatch) {
        estimasiIqRentang = simpleIqMatch[1].trim();
        if (simpleIqMatch[2]) {
          estimasiIqKategori = simpleIqMatch[2].trim();
        }
      }
    }
  }

  // 2. Ekstrak Skrining Inklusi & Level dari Bagian 3
  const statusLevelMatch = raw.match(
    /Status\s*:\s*([^|\n]+?)\s*\|\s*Level\s*:\s*([^\n]+)/i
  );
  let statusInklusi = fallback?.statusInklusi || '';
  let levelInklusi = fallback?.levelInklusi || '';

  if (statusLevelMatch) {
    statusInklusi = statusLevelMatch[1].trim();
    levelInklusi = statusLevelMatch[2].trim().replace(/\.\s*$/, '');
  }

  // 3. Ekstrak Gaya Belajar Utama dari judul Bagian 4
  const gayaMatch = raw.match(
    /4\.\s*Cara Belajar yang Baik untuk Murid\s*\(([^)]+)\)\s*:/i
  );
  const gayaBelajarUtama = gayaMatch?.[1]?.trim() || fallback?.gayaBelajarUtama || '';

  // 4. Ekstrak Rekomendasi Penempatan dari Bagian 7
  const sec7Match = raw.match(
    /7\.\s*Rekomendasi Penempatan\s*&\s*Pembinaan\s*:\s*\n?([\s\S]+)$/i
  );
  const rekomendasiPenempatan =
    sec7Match?.[1]?.trim() || fallback?.rekomendasiPenempatan || '';

  if (!estimasiIqRentang && !statusInklusi && !gayaBelajarUtama) {
    return fallback || null;
  }

  return {
    rangkumanHolistik: fallback?.rangkumanHolistik || '',
    estimasiIqRentang: estimasiIqRentang || '-',
    estimasiIqKategori: estimasiIqKategori || 'Estimasi Indikatif SPMB',
    pencapaianIqPenjelasan,
    statusInklusi: statusInklusi || 'Non-Inklusi (Reguler)',
    levelInklusi: levelInklusi || 'Tidak Termasuk Inklusi (Reguler)',
    analisisInklusi: fallback?.analisisInklusi || '',
    gayaBelajarUtama: gayaBelajarUtama || 'Terstruktur & Bertahap',
    caraBelajarTerbaik: fallback?.caraBelajarTerbaik || '',
    metodeBelajarMurid: fallback?.metodeBelajarMurid || '',
    kekuranganDanPerbaikan: fallback?.kekuranganDanPerbaikan || [],
    rekomendasiPenempatan: rekomendasiPenempatan || '-',
  };
}

