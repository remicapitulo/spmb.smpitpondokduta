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
