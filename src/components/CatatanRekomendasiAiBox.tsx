import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, RefreshCw, AlertCircle, Brain, ShieldAlert, BookOpenCheck, CheckCircle2 } from 'lucide-react';
import {
  generateCatatanRekomendasiAi,
  GenerateCatatanRekomendasiInput,
  getCachedStructuredRekomendasi,
  parseStructuredFromCatatanText,
  saveCachedStructuredRekomendasi,
  StructuredAiRekomendasi,
} from '../services/aiRekomendasiService';

interface Props {
  studentId: string;
  value: string;
  onChange: (nextVal: string) => void;
  assessmentInput: GenerateCatatanRekomendasiInput;
}

export const CatatanRekomendasiAiBox: React.FC<Props> = ({
  studentId,
  value,
  onChange,
  assessmentInput,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [structured, setStructured] = useState<StructuredAiRekomendasi | null>(() =>
    getCachedStructuredRekomendasi(studentId)
  );
  const [lastSignature, setLastSignature] = useState<string>('');
  const autoTriggeredStudentsRef = useRef<Set<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);

  const filledScoresCount = [
    assessmentInput.nilaiTahsin,
    assessmentInput.nilaiTahfidz,
    assessmentInput.nilaiKarakterAdab,
    assessmentInput.nilaiAkademikDasar,
    assessmentInput.nilaiPsikotes,
  ].filter((v) => typeof v === 'number' && !Number.isNaN(v)).length;

  const hasAnyContent =
    filledScoresCount > 0 ||
    [
      assessmentInput.catatanTahsin,
      assessmentInput.catatanTahfidz,
      assessmentInput.catatanKarakterAdab,
      assessmentInput.catatanAkademikDasar,
      assessmentInput.catatanPsikotes,
    ].some((s) => s.trim().length > 0);

  const currentSignature = JSON.stringify([
    studentId,
    assessmentInput.nilaiTahsin,
    assessmentInput.nilaiTahfidz,
    assessmentInput.juzDiuji,
    assessmentInput.nilaiKarakterAdab,
    assessmentInput.nilaiAkademikDasar,
    assessmentInput.nilaiPsikotes,
    assessmentInput.rekomendasi,
    assessmentInput.tesPotensiSummary?.nilaiAkademikTotal ?? null,
    assessmentInput.tesPotensiSummary?.nilaiPsikotes ?? null,
  ]);

  // Muat kembali ringkasan kartu dari cache/teks saat berpindah murid atau selesai menyimpan
  useEffect(() => {
    setStructured(getCachedStructuredRekomendasi(studentId));
    setErrorMsg('');
    setLastSignature('');
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsGenerating(false);
    }
  }, [studentId]);

  const handleGenerate = async () => {
    if (!hasAnyContent || isGenerating) return;
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setErrorMsg('');
    try {
      const result = await generateCatatanRekomendasiAi(assessmentInput, controller.signal);
      if (controller.signal.aborted) return;
      onChange(result.catatanRekomendasi);
      setStructured(result.structured);
      saveCachedStructuredRekomendasi(studentId, result.structured);
      setLastSignature(currentSignature);
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal membuat Catatan Rekomendasi AI. Silakan coba lagi.'
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  // Otomatis membuat Catatan Rekomendasi AI saat seluruh/sebagian penilaian sudah terisi namun catatan masih kosong
  useEffect(() => {
    if (!studentId) return;
    if (value.trim().length > 0) return;
    if (filledScoresCount < 2) return;
    if (isGenerating) return;
    if (autoTriggeredStudentsRef.current.has(studentId)) return;

    autoTriggeredStudentsRef.current.add(studentId);
    const timer = window.setTimeout(() => {
      handleGenerate();
    }, 350);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, filledScoresCount, value]);

  const displayStructured = useMemo(
    () => (value.trim() ? parseStructuredFromCatatanText(value, structured) : null),
    [value, structured]
  );

  const isDataChangedSinceGeneration =
    Boolean(lastSignature) && lastSignature !== currentSignature;

  const isInklusiIndicated =
    displayStructured &&
    displayStructured.statusInklusi.toLowerCase().includes('indikasi inklusi');

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <label className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Catatan Rekomendasi</span>
          </label>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
            Rangkuman otomatis lintas disiplin (HRD Pendidikan · Psikolog Pendidikan · Pakar Akademisi) dari
            Tahsin, Tahfidz, Karakter, Akademik &amp; Psikotes — mencakup cara &amp; metode belajar,
            estimasi IQ, skrining inklusi &amp; level, serta aspek perbaikan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={!hasAnyContent || isGenerating}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>
            {isGenerating
              ? 'Menganalisis 5 Aspek...'
              : value.trim()
              ? 'Perbarui Rangkuman AI'
              : 'Buat Catatan Rekomendasi AI'}
          </span>
        </button>
      </div>

      {/* Ringkasan Cepat Profil AI (Tetap tampil baik saat baru dibuat maupun setelah disimpan/dimuat ulang) */}
      {displayStructured && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-indigo-50/75 border border-indigo-200/90 p-3 space-y-1 transition-colors">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-800/85">
              <Brain className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Estimasi Pencapaian IQ</span>
            </div>
            <div className="text-sm font-bold text-slate-900 tabular-nums">
              {displayStructured.estimasiIqRentang}
            </div>
            <div className="text-[11px] text-slate-600">{displayStructured.estimasiIqKategori}</div>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-1 transition-colors ${
              isInklusiIndicated
                ? 'bg-amber-50/75 border-amber-200/90'
                : 'bg-sky-50/75 border-sky-200/90'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                isInklusiIndicated ? 'text-amber-800/85' : 'text-sky-800/85'
              }`}
            >
              {isInklusiIndicated ? (
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              )}
              <span>Skrining Inklusi</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{displayStructured.statusInklusi}</div>
            <div className="text-[11px] text-slate-600">{displayStructured.levelInklusi}</div>
          </div>

          <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/90 p-3 space-y-1 transition-colors">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800/85">
              <BookOpenCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Gaya &amp; Cara Belajar</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{displayStructured.gayaBelajarUtama}</div>
            <div className="text-[11px] text-slate-600 line-clamp-1">
              {displayStructured.rekomendasiPenempatan}
            </div>
          </div>
        </div>
      )}

      {isDataChangedSinceGeneration && !isGenerating && (
        <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-center justify-between gap-2">
          <span>
            Skor penilaian baru saja diubah. Klik <strong>Perbarui Rangkuman AI</strong> agar
            Catatan Rekomendasi selaras dengan nilai terbaru.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">{errorMsg}</div>
        </div>
      )}

      <div className="space-y-1">
        <textarea
          rows={11}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isGenerating}
          placeholder={
            hasAnyContent
              ? 'Catatan Rekomendasi akan otomatis dirangkum oleh AI (HRD Pendidikan · Psikolog Pendidikan · Pakar Akademisi), dan tetap dapat Anda edit secara manual...'
              : 'Isi penilaian Tahsin, Tahfidz, Karakter, Akademik, atau Psikotes terlebih dahulu agar AI dapat menyusun Catatan Rekomendasi terpadu...'
          }
          className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 disabled:bg-slate-100 disabled:text-slate-500"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            Catatan ini otomatis tercetak pada Lembar Observasi Siswa dan tetap dapat disesuaikan
            oleh penguji.
          </span>
          <span className="tabular-nums font-medium">
            {filledScoresCount}/5 komponen skor terisi
          </span>
        </div>
      </div>
    </div>
  );
};
