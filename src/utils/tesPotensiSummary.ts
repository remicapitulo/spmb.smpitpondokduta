import {
  getDynamicBankSoal,
  SoalTesPotensiItem,
} from '../data/bankSoalTesPotensi';
import { WawancaraSiswaData } from '../types';

export type KategoriHasilTes =
  | 'Sangat Baik'
  | 'Baik'
  | 'Cukup'
  | 'Perlu Pendampingan';

export interface RincianMapelAkademik {
  key: 'Matematika' | 'Bahasa Indonesia' | 'IPA' | 'Bahasa Inggris';
  shortLabel: string;
  nilai: number;
  benar: number;
  dijawab: number;
  total: number;
}

export interface TesPotensiAdminSummary {
  hasAkademik: boolean;
  hasPsikotes: boolean;
  nilaiAkademikTotal: number;
  totalBenarAkademik: number;
  totalDijawabAkademik: number;
  totalSoalAkademik: number;
  mapel: RincianMapelAkademik[];
  nilaiPsikotes: number;
  benarPsikotes: number;
  dijawabPsikotes: number;
  totalSoalPsikotes: number;
  kategoriAkademik: KategoriHasilTes;
  kategoriPsikotes: KategoriHasilTes;
  waktuSelesai?: string;
  autoCatatanAkademik: string;
  autoCatatanPsikotes: string;
}

export function getKategoriNilaiTes(nilai: number): KategoriHasilTes {
  if (nilai >= 85) return 'Sangat Baik';
  if (nilai >= 75) return 'Baik';
  if (nilai >= 60) return 'Cukup';
  return 'Perlu Pendampingan';
}

export function buildCatatanAkademikOtomatis(params: {
  nilaiTotal: number;
  totalBenar?: number;
  totalSoal?: number;
  mapel?: RincianMapelAkademik[];
}): string {
  const { nilaiTotal, totalBenar, totalSoal, mapel } = params;
  const kategori = getKategoriNilaiTes(nilaiTotal);

  let narasiCapaian = '';
  if (nilaiTotal >= 85) {
    narasiCapaian =
      'Penguasaan materi dasar akademik tergolong sangat baik, konsisten, dan siap mengikuti kurikulum SMPIT.';
  } else if (nilaiTotal >= 75) {
    narasiCapaian =
      'Penguasaan materi dasar akademik tergolong baik dan telah memenuhi standar kesiapan belajar tingkat SMP.';
  } else if (nilaiTotal >= 60) {
    narasiCapaian =
      'Pemahaman dasar akademik cukup memadai, namun masih memerlukan penguatan konsep pada beberapa mata pelajaran.';
  } else {
    narasiCapaian =
      'Kemampuan akademik dasar masih memerlukan pendampingan belajar dan penguatan fondasi materi secara terstruktur.';
  }

  if (!mapel || mapel.length === 0) {
    return `Hasil Tes Akademik: ${nilaiTotal}/100 (${kategori}). ${narasiCapaian}`;
  }

  const rincianText = mapel
    .map((m) => `${m.shortLabel} ${m.nilai} (${m.benar}/${m.total})`)
    .join(', ');

  const sortedDesc = [...mapel].sort((a, b) => b.nilai - a.nilai);
  const unggul = sortedDesc.filter((m) => m.nilai >= 75).slice(0, 2);
  const perluPenguatan = [...mapel]
    .sort((a, b) => a.nilai - b.nilai)
    .filter((m) => m.nilai < 70)
    .slice(0, 2);

  const detailTambahan: string[] = [];
  if (unggul.length > 0) {
    detailTambahan.push(`Menonjol pada ${unggul.map((m) => m.key).join(' & ')}.`);
  }
  if (perluPenguatan.length > 0) {
    detailTambahan.push(
      `Perlu penguatan pada ${perluPenguatan.map((m) => m.key).join(' & ')}.`
    );
  }

  const headerBenar =
    totalBenar !== undefined && totalSoal
      ? `; benar ${totalBenar}/${totalSoal} soal`
      : '';

  return [
    `Hasil Tes Akademik Sistem: ${nilaiTotal}/100 (${kategori}${headerBenar}).`,
    `Rincian: ${rincianText}.`,
    narasiCapaian,
    ...detailTambahan,
  ]
    .filter(Boolean)
    .join(' ');
}

export function buildCatatanPsikotesOtomatis(params: {
  nilaiPsikotes: number;
  benarPsikotes?: number;
  totalSoalPsikotes?: number;
}): string {
  const { nilaiPsikotes, benarPsikotes, totalSoalPsikotes } = params;
  const kategori = getKategoriNilaiTes(nilaiPsikotes);

  let narasi = '';
  if (nilaiPsikotes >= 85) {
    narasi =
      'Potensi kognitif, daya nalar logika, analisis verbal-numerik, dan ketelitian spasial sangat baik serta siap mengikuti pembelajaran secara mandiri.';
  } else if (nilaiPsikotes >= 75) {
    narasi =
      'Daya tangkap, penalaran logis, serta kemampuan analisis verbal dan numerik tergolong baik dengan konsentrasi belajar yang memadai.';
  } else if (nilaiPsikotes >= 60) {
    narasi =
      'Potensi belajar dan penalaran berada pada kategori cukup; disarankan pembiasaan latihan logika, konsentrasi, dan ketelitian secara bertahap.';
  } else {
    narasi =
      'Daya nalar logika, pemecahan masalah, dan fokus belajar masih memerlukan bimbingan terarah serta pendampingan adaptasi belajar.';
  }

  const headerBenar =
    benarPsikotes !== undefined && totalSoalPsikotes
      ? `; benar ${benarPsikotes}/${totalSoalPsikotes} soal`
      : '';

  return `Hasil Psikotes Sistem: ${nilaiPsikotes}/100 (${kategori}${headerBenar}). ${narasi}`;
}

export function extractTesPotensiSummary(
  ws: WawancaraSiswaData | null | undefined,
  bankSoalInput?: SoalTesPotensiItem[]
): TesPotensiAdminSummary {
  const bankSoal = bankSoalInput || getDynamicBankSoal();
  const soalAkademik = bankSoal.filter((s) => s.kelompok === 'AKADEMIK');
  const soalPsikotes = bankSoal.filter((s) => s.kelompok === 'PSIKOTES');

  const mtkList = soalAkademik.filter((s) => s.mapel === 'Matematika');
  const bindoList = soalAkademik.filter((s) => s.mapel === 'Bahasa Indonesia');
  const ipaList = soalAkademik.filter((s) => s.mapel === 'IPA');
  const bingList = soalAkademik.filter((s) => s.mapel === 'Bahasa Inggris');

  const jawabanMap = ws?.jawabanTesPotensi || {};
  const answeredKeys = Object.keys(jawabanMap);
  const hasAnswersInMap = answeredKeys.length > 0;

  const evalList = (list: SoalTesPotensiItem[]) => {
    let benar = 0;
    let dijawab = 0;
    for (const s of list) {
      const ans = jawabanMap[s.id];
      if (ans !== undefined && ans !== null) {
        dijawab += 1;
        if (ans === s.kunciIndex) benar += 1;
      }
    }
    const nilai = list.length > 0 ? Math.round((benar / list.length) * 100) : 0;
    return { benar, dijawab, total: list.length, nilai };
  };

  let mtk = evalList(mtkList);
  let bindo = evalList(bindoList);
  let ipa = evalList(ipaList);
  let bing = evalList(bingList);
  let psiko = evalList(soalPsikotes);

  const hasAkademikFromAnswers =
    mtk.dijawab + bindo.dijawab + ipa.dijawab + bing.dijawab > 0;
  const hasPsikotesFromAnswers = psiko.dijawab > 0;

  const hasAkademikFromFields =
    ws?.statusTesAkademik === 'SELESAI' ||
    ws?.statusTesAkademik === 'PROSES' ||
    (ws?.nilaiAkademikTotal !== undefined && ws?.nilaiAkademikTotal !== null && (
      ws.nilaiAkademikTotal > 0 ||
      (ws.nilaiMatematika ?? 0) > 0 ||
      (ws.nilaiBahasaIndonesia ?? 0) > 0 ||
      (ws.nilaiIpa ?? 0) > 0 ||
      (ws.nilaiBahasaInggris ?? 0) > 0 ||
      Boolean(ws.waktuSelesaiTesPotensi)
    ));

  const hasPsikotesFromFields =
    ws?.statusTesPsikotes === 'SELESAI' ||
    ws?.statusTesPsikotes === 'PROSES' ||
    (ws?.nilaiPsikotes !== undefined && ws?.nilaiPsikotes !== null && (
      ws.nilaiPsikotes > 0 ||
      (ws.benarPsikotes ?? 0) > 0 ||
      Boolean(ws.waktuSelesaiTesPotensi)
    ));

  // Jika jawabanMap kosong (mis. data hasil sinkronisasi cloud/sheet), gunakan angka tersimpan di WawancaraSiswaData
  if (!hasAnswersInMap && ws) {
    if (hasAkademikFromFields) {
      const nMtk = Number(ws.nilaiMatematika ?? 0);
      const nBindo = Number(ws.nilaiBahasaIndonesia ?? 0);
      const nIpa = Number(ws.nilaiIpa ?? 0);
      const nBing = Number(ws.nilaiBahasaInggris ?? 0);
      mtk = {
        nilai: nMtk,
        benar: ws.benarMatematika ?? Math.round((nMtk / 100) * mtkList.length),
        dijawab: mtkList.length,
        total: mtkList.length,
      };
      bindo = {
        nilai: nBindo,
        benar: ws.benarBahasaIndonesia ?? Math.round((nBindo / 100) * bindoList.length),
        dijawab: bindoList.length,
        total: bindoList.length,
      };
      ipa = {
        nilai: nIpa,
        benar: ws.benarIpa ?? Math.round((nIpa / 100) * ipaList.length),
        dijawab: ipaList.length,
        total: ipaList.length,
      };
      bing = {
        nilai: nBing,
        benar: ws.benarBahasaInggris ?? Math.round((nBing / 100) * bingList.length),
        dijawab: bingList.length,
        total: bingList.length,
      };
    }
    if (hasPsikotesFromFields) {
      const nPsiko = Number(ws.nilaiPsikotes ?? 0);
      psiko = {
        nilai: nPsiko,
        benar: ws.benarPsikotes ?? Math.round((nPsiko / 100) * soalPsikotes.length),
        dijawab: soalPsikotes.length,
        total: soalPsikotes.length,
      };
    }
  }

  const hasAkademik = hasAkademikFromAnswers || hasAkademikFromFields;
  const hasPsikotes = hasPsikotesFromAnswers || hasPsikotesFromFields;

  const totalBenarAkademik = mtk.benar + bindo.benar + ipa.benar + bing.benar;
  const totalDijawabAkademik = mtk.dijawab + bindo.dijawab + ipa.dijawab + bing.dijawab;
  const totalSoalAkademik = soalAkademik.length;

  const nilaiAkademikTotal = hasAkademikFromAnswers
    ? totalSoalAkademik > 0
      ? Math.round((totalBenarAkademik / totalSoalAkademik) * 100)
      : 0
    : hasAkademikFromFields
    ? Number(ws?.nilaiAkademikTotal ?? 0)
    : 0;

  const nilaiPsikotes = hasPsikotesFromAnswers
    ? psiko.nilai
    : hasPsikotesFromFields
    ? Number(ws?.nilaiPsikotes ?? 0)
    : 0;

  const mapel: RincianMapelAkademik[] = [
    { key: 'Matematika', shortLabel: 'Matematika', ...mtk },
    { key: 'Bahasa Indonesia', shortLabel: 'B. Indonesia', ...bindo },
    { key: 'IPA', shortLabel: 'IPA', ...ipa },
    { key: 'Bahasa Inggris', shortLabel: 'B. Inggris', ...bing },
  ];

  const kategoriAkademik = getKategoriNilaiTes(nilaiAkademikTotal);
  const kategoriPsikotes = getKategoriNilaiTes(nilaiPsikotes);

  const autoCatatanAkademik = hasAkademik
    ? buildCatatanAkademikOtomatis({
        nilaiTotal: nilaiAkademikTotal,
        totalBenar: totalBenarAkademik,
        totalSoal: totalSoalAkademik,
        mapel,
      })
    : '';

  const autoCatatanPsikotes = hasPsikotes
    ? buildCatatanPsikotesOtomatis({
        nilaiPsikotes,
        benarPsikotes: psiko.benar,
        totalSoalPsikotes: psiko.total,
      })
    : '';

  return {
    hasAkademik,
    hasPsikotes,
    nilaiAkademikTotal,
    totalBenarAkademik,
    totalDijawabAkademik,
    totalSoalAkademik,
    mapel,
    nilaiPsikotes,
    benarPsikotes: psiko.benar,
    dijawabPsikotes: psiko.dijawab,
    totalSoalPsikotes: psiko.total,
    kategoriAkademik,
    kategoriPsikotes,
    waktuSelesai: ws?.waktuSelesaiTesPotensi,
    autoCatatanAkademik,
    autoCatatanPsikotes,
  };
}
