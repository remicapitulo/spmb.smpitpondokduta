import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface MapelItemPayload {
  label: string;
  nilai: number;
  benar: number;
  total: number;
}

interface CatatanRekomendasiRequest {
  namaSiswa?: string;
  noPendaftaran?: string;
  asalSekolah?: string;
  rekomendasi?: string;
  totalSkor?: number | null;
  rataRata?: number | null;
  tahsin?: { nilai?: number | null; catatan?: string };
  tahfidz?: { nilai?: number | null; juz?: string; catatan?: string };
  karakter?: { nilai?: number | null; catatan?: string };
  akademik?: {
    nilai?: number | null;
    catatan?: string;
    totalBenar?: number;
    totalSoal?: number;
    mapel?: MapelItemPayload[];
  };
  psikotes?: {
    nilai?: number | null;
    catatan?: string;
    benar?: number;
    totalSoal?: number;
  };
}

interface StructuredAiRekomendasi {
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

const SYSTEM_INSTRUCTION = `Anda adalah Tim Panel Asesmen Pendidikan Terpadu untuk penerimaan murid baru SMP Islam Terpadu (SMPIT Pondok Duta) yang menggabungkan 3 keahlian sekaligus:
1. HRD Pendidikan (Penilai Potensi, Karakter, Adab, Motivasi, dan Kesiapan Adaptasi).
2. Psikolog Pendidikan & Perkembangan Anak (Analis Kognitif, Estimasi Indikatif IQ, Gaya Belajar, dan Skrining Pendidikan Inklusif).
3. Pakar Akademisi SMP (Analis Kemampuan Al-Qur'an Tahsin-Tahfidz serta Literasi-Numerasi Matematika, Bahasa Indonesia, IPA, dan Bahasa Inggris).

Tugas Anda:
Merangkum keseluruhan hasil penilaian 5 komponen murid (Tahsin, Tahfidz, Karakter/Adab, Akademik Dasar beserta rincian mata pelajaran, dan Psikotes) menjadi satu kesatuan "Catatan Rekomendasi" yang objektif, tajam, empatik, praktis, dan langsung dapat dijadikan rujukan oleh guru, wali kelas, tim BK, serta pimpinan sekolah.

Pedoman Profesional Analisis:
- Gunakan bahasa Indonesia formal yang hangat, jernih, lugas, dan profesional. Hindari simbol markdown (seperti **, ##, atau bullet markdown) di dalam teks nilai field.
- Estimasi Pencapaian IQ: Berikan estimasi rentang IQ indikatif yang wajar dan proporsional berdasarkan kombinasi skor Psikotes dan Akademik Dasar (misalnya: >=90 sangat tinggi/superior 120-129+, 80-89 di atas rata-rata 110-119, 65-79 rata-rata 95-109, 50-64 rata-rata bawah 85-94, <50 di bawah rata-rata <85). Selalu sertakan catatan singkat bahwa angka ini merupakan estimasi indikatif berbasis hasil tes SPMB (bukan diagnosis klinis resmi).
- Skrining Anak Inklusi & Level Inklusi:
  * "Non-Inklusi (Reguler)" dengan level "Tidak Termasuk Inklusi (Reguler)" bila skor Psikotes, Akademik, dan Karakter menunjukkan murid mampu mengikuti kelas reguler secara mandiri (umumnya Psikotes >= 65 dan Akademik >= 60 tanpa catatan hambatan perkembangan berat).
  * "Indikasi Inklusi" dengan level:
    - "Level 1 (Ringan - Akomodasi Minimal)" bila terdapat kesenjangan belajar spesifik / butuh remedial terarah & pendampingan ringan di kelas reguler (misal Psikotes 50-64 atau Akademik 45-59 atau catatan fokus/bacaan ringan).
    - "Level 2 (Sedang - Modifikasi Kurikulum & Pendampingan GPK Berkala)" bila terdapat hambatan belajar/kognitif/konsentrasi/adaptasi yang cukup jelas di beberapa aspek (misal Psikotes 35-49 atau Akademik < 45 disertai catatan hambatan belajar/komunikasi).
    - "Level 3 (Tinggi - Program Pembelajaran Individual Penuh & Rujukan Klinis)" bila skor Psikotes < 35 atau terdapat indikasi hambatan perkembangan/perilaku berat yang membutuhkan pendampingan intensif serta asesmen psikolog klinis sebelum penempatan kelas.
  * Jelaskan alasan objektif penetapan status inklusi tersebut secara santun dan konstruktif.
- Cara Belajar Terbaik & Metode Belajar Murid: Berikan strategi konkret yang selaras dengan profil kekuatan dan kelemahan murid (misalnya kekuatan di Tahfidz/auditori vs kekuatan di Matematika/visual-logis vs kebutuhan bimbingan bertahap/kinestetik).
- Kekurangan yang Harus Diperbaiki: Sebutkan 3 sampai 5 poin perbaikan yang spesifik dan dapat langsung ditindaklanjuti berdasarkan komponen nilai terendah dan catatan penguji (bukan kalimat generik).
- Jaga panjang tiap bagian tetap padat dan terstruktur agar nyaman dibaca oleh guru maupun dicetak pada lembar observasi PDF.`;

function buildPromptFromPayload(body: CatatanRekomendasiRequest): string {
  const mapelText =
    body.akademik?.mapel && body.akademik.mapel.length > 0
      ? body.akademik.mapel
          .map((m) => `  - ${m.label}: skor ${m.nilai}/100 (benar ${m.benar}/${m.total})`)
          .join('\n')
      : '  - Belum ada rincian per mata pelajaran';

  const fmtVal = (val: number | null | undefined) =>
    typeof val === 'number' && !Number.isNaN(val) ? `${val}/100` : 'Belum dinilai';

  return `Berikut data lengkap hasil asesmen dan observasi calon murid baru SMPIT Pondok Duta:

IDENTITAS CALON MURID:
- Nama: ${body.namaSiswa || '-'}
- No. Pendaftaran: ${body.noPendaftaran || '-'}
- Asal Sekolah: ${body.asalSekolah || '-'}
- Total Skor: ${body.totalSkor ?? '-'} | Rata-Rata: ${body.rataRata ?? '-'}
- Keputusan Penguji Saat Ini: ${body.rekomendasi || 'Belum dipilih'}

1. TAHSIN & TAJWID AL-QUR'AN:
- Skor: ${fmtVal(body.tahsin?.nilai)}
- Catatan Penguji: ${body.tahsin?.catatan?.trim() || 'Tidak ada catatan khusus'}

2. TAHFIDZ (HAFALAN AL-QUR'AN):
- Skor: ${fmtVal(body.tahfidz?.nilai)}
- Juz Diuji: ${body.tahfidz?.juz?.trim() || 'Tidak dicatat'}
- Catatan Penguji: ${body.tahfidz?.catatan?.trim() || 'Tidak ada catatan khusus'}

3. KARAKTER, ADAB & KEMANDIRIAN:
- Skor: ${fmtVal(body.karakter?.nilai)}
- Catatan Penguji: ${body.karakter?.catatan?.trim() || 'Tidak ada catatan khusus'}

4. AKADEMIK DASAR (LOGIKA, LITERASI & NUMERASI):
- Skor Akhir: ${fmtVal(body.akademik?.nilai)}
- Ketepatan Sistem CBT: ${
    body.akademik?.totalSoal
      ? `Benar ${body.akademik.totalBenar ?? 0} dari ${body.akademik.totalSoal} soal`
      : 'Dinilai manual / belum CBT'
  }
- Rincian Per Mata Pelajaran:
${mapelText}
- Catatan Akademik: ${body.akademik?.catatan?.trim() || 'Tidak ada catatan khusus'}

5. PSIKOTES & POTENSI BELAJAR:
- Skor Akhir: ${fmtVal(body.psikotes?.nilai)}
- Ketepatan Sistem CBT: ${
    body.psikotes?.totalSoal
      ? `Benar ${body.psikotes.benar ?? 0} dari ${body.psikotes.totalSoal} soal`
      : 'Dinilai manual / belum CBT'
  }
- Catatan Psikotes: ${body.psikotes?.catatan?.trim() || 'Tidak ada catatan khusus'}

Susunlah analisis terpadu (HRD + Psikolog + Pakar Akademisi) dalam format JSON sesuai skema yang ditentukan.`;
}

function formatStructuredCatatan(data: StructuredAiRekomendasi): string {
  const perbaikanLines = (data.kekuranganDanPerbaikan || [])
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `- ${item.replace(/^[-•*]\s*/, '')}`)
    .join('\n');

  return [
    `1. Rangkuman Penilaian Holistik (Tahsin, Tahfidz, Karakter, Akademik & Psikotes):`,
    data.rangkumanHolistik.trim(),
    ``,
    `2. Estimasi Pencapaian IQ & Potensi Kognitif:`,
    `${data.estimasiIqRentang.trim()} (${data.estimasiIqKategori.trim()}). ${data.pencapaianIqPenjelasan.trim()}`,
    ``,
    `3. Skrining Kebutuhan Khusus / Inklusi:`,
    `Status: ${data.statusInklusi.trim()} | Level: ${data.levelInklusi.trim()}.`,
    data.analisisInklusi.trim(),
    ``,
    `4. Cara Belajar yang Baik untuk Murid (${data.gayaBelajarUtama.trim()}):`,
    data.caraBelajarTerbaik.trim(),
    ``,
    `5. Rekomendasi Metode Belajar Murid:`,
    data.metodeBelajarMurid.trim(),
    ``,
    `6. Kekurangan & Aspek yang Harus Diperbaiki:`,
    perbaikanLines || '- Mempertahankan konsistensi belajar harian dan pendampingan berkala.',
    ``,
    `7. Rekomendasi Penempatan & Pembinaan:`,
    data.rekomendasiPenempatan.trim(),
  ].join('\n');
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.code;
      const isRetryable = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/catatan-rekomendasi', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.status(500).json({
          error:
            'Kunci layanan AI (GEMINI_API_KEY) belum tersedia. Silakan periksa pengaturan di panel Settings > Secrets.',
        });
      }

      const body = (req.body || {}) as CatatanRekomendasiRequest;
      const hasAnyScore = [
        body.tahsin?.nilai,
        body.tahfidz?.nilai,
        body.karakter?.nilai,
        body.akademik?.nilai,
        body.psikotes?.nilai,
      ].some((v) => typeof v === 'number' && !Number.isNaN(v));

      const hasAnyNote = [
        body.tahsin?.catatan,
        body.tahfidz?.catatan,
        body.karakter?.catatan,
        body.akademik?.catatan,
        body.psikotes?.catatan,
      ].some((s) => typeof s === 'string' && s.trim().length > 0);

      if (!hasAnyScore && !hasAnyNote) {
        return res.status(400).json({
          error:
            'Minimal satu skor atau catatan penilaian (Tahsin, Tahfidz, Karakter, Akademik, atau Psikotes) harus diisi terlebih dahulu sebelum membuat Catatan Rekomendasi AI.',
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: buildPromptFromPayload(body),
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                rangkumanHolistik: {
                  type: Type.STRING,
                  description:
                    'Rangkuman terpadu 2-3 kalimat yang menyatukan seluruh hasil Tahsin, Tahfidz, Karakter, Akademik, dan Psikotes.',
                },
                estimasiIqRentang: {
                  type: Type.STRING,
                  description: 'Estimasi rentang angka IQ indikatif, contoh: "IQ 100 - 109".',
                },
                estimasiIqKategori: {
                  type: Type.STRING,
                  description:
                    'Kategori IQ indikatif, contoh: "Rata-Rata", "Di Atas Rata-Rata", "Rata-Rata Bawah", "Superior".',
                },
                pencapaianIqPenjelasan: {
                  type: Type.STRING,
                  description:
                    'Penjelasan singkat pencapaian kognitif & estimasi IQ indikatif beserta penegasan bahwa ini skrining awal berbasis tes SPMB.',
                },
                statusInklusi: {
                  type: Type.STRING,
                  description: 'Salah satu dari: "Non-Inklusi (Reguler)" atau "Indikasi Inklusi".',
                },
                levelInklusi: {
                  type: Type.STRING,
                  description:
                    'Jika non-inklusi: "Tidak Termasuk Inklusi (Reguler)". Jika inklusi: "Level 1 (Ringan)", "Level 2 (Sedang)", atau "Level 3 (Tinggi)".',
                },
                analisisInklusi: {
                  type: Type.STRING,
                  description:
                    'Penjelasan objektif dan santun mengenai status inklusi, alasan berdasarkan data penilaian, serta apakah perlu observasi/asesmen lanjutan.',
                },
                gayaBelajarUtama: {
                  type: Type.STRING,
                  description:
                    'Label singkat gaya belajar yang dominan cocok, contoh: "Visual-Auditori Terstruktur".',
                },
                caraBelajarTerbaik: {
                  type: Type.STRING,
                  description:
                    'Penjelasan praktis cara belajar terbaik yang cocok bagi murid agar potensi akademik dan Al-Qurannya optimal.',
                },
                metodeBelajarMurid: {
                  type: Type.STRING,
                  description:
                    'Rekomendasi metode belajar konkret untuk diterapkan guru di kelas dan orang tua di rumah.',
                },
                kekuranganDanPerbaikan: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Daftar 3 sampai 5 kekurangan spesifik murid yang harus diperbaiki beserta langkah pembinaannya.',
                },
                rekomendasiPenempatan: {
                  type: Type.STRING,
                  description:
                    'Saran penempatan kelas/program pembinaan (misal kelas reguler, matrikulasi tahsin/numerasi, program tahfidz unggulan, atau pendampingan BK).',
                },
              },
              required: [
                'rangkumanHolistik',
                'estimasiIqRentang',
                'estimasiIqKategori',
                'pencapaianIqPenjelasan',
                'statusInklusi',
                'levelInklusi',
                'analisisInklusi',
                'gayaBelajarUtama',
                'caraBelajarTerbaik',
                'metodeBelajarMurid',
                'kekuranganDanPerbaikan',
                'rekomendasiPenempatan',
              ],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'AI tidak mengembalikan teks rekomendasi. Silakan coba beberapa saat lagi.',
        });
      }

      let parsed: StructuredAiRekomendasi;
      try {
        parsed = JSON.parse(rawText) as StructuredAiRekomendasi;
      } catch {
        return res.status(502).json({
          error: 'Format hasil analisis AI tidak valid. Silakan klik buat ulang rekomendasi.',
        });
      }

      const catatanRekomendasi = formatStructuredCatatan(parsed);

      return res.json({
        success: true,
        structured: parsed,
        catatanRekomendasi,
      });
    } catch (err: any) {
      console.error('Error generating AI Catatan Rekomendasi:', err);
      const status = Number(err?.status || err?.code) || 500;
      const msg = String(err?.message || '');

      if (status === 400 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
        return res.status(status === 403 ? 403 : 400).json({
          error:
            'Akses layanan AI ditolak atau API key tidak valid. Silakan periksa API key pada panel Settings > Secrets.',
        });
      }
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error:
            'Batas permintaan AI sementara tercapai (kuota penuh). Tunggu sebentar lalu coba lagi, atau periksa kuota di Settings > Secrets.',
        });
      }

      return res.status(500).json({
        error: `Gagal membuat Catatan Rekomendasi AI: ${msg || 'Terjadi kendala pada server.'}`,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
<<<<<<< HEAD
        hmr: false,
        watch: null,
=======
        hmr: process.env.DISABLE_HMR !== 'true',
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SPMB SMPIT Pondok Duta server running on http://0.0.0.0:${PORT}`);
  });
}

createApp();
