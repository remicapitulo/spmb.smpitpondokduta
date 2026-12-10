import React, { useEffect, useState } from 'react';
import { Database, Loader2, ShieldCheck } from 'lucide-react';

interface LoadingTask {
  id: number;
  title: string;
  subtitle: string;
}

const DEFAULT_TITLE = 'Menyimpan Data ke Database...';
const DEFAULT_SUBTITLE =
  'Mohon tunggu sebentar. Jangan mengklik layar atau menekan tombol keyboard agar perangkat tidak hang.';

let nextTokenId = 1;
let activeTasks: LoadingTask[] = [];
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

export function startGlobalLoading(
  title: string = DEFAULT_TITLE,
  subtitle: string = DEFAULT_SUBTITLE
): number {
  const id = nextTokenId++;
  activeTasks = [...activeTasks, { id, title, subtitle }];
  notifyListeners();
  return id;
}

export function updateGlobalLoading(
  tokenId: number,
  title?: string,
  subtitle?: string
): void {
  let changed = false;
  activeTasks = activeTasks.map((task) => {
    if (task.id !== tokenId) return task;
    changed = true;
    return {
      ...task,
      title: title !== undefined ? title : task.title,
      subtitle: subtitle !== undefined ? subtitle : task.subtitle,
    };
  });
  if (changed) notifyListeners();
}

export function stopGlobalLoading(tokenId: number): void {
  const prevLen = activeTasks.length;
  activeTasks = activeTasks.filter((t) => t.id !== tokenId);
  if (activeTasks.length !== prevLen) {
    notifyListeners();
  }
}

export async function withGlobalLoading<T>(
  title: string,
  fn: (update: (nextTitle: string, nextSubtitle?: string) => void) => Promise<T>,
  subtitle: string = DEFAULT_SUBTITLE
): Promise<T> {
  const tokenId = startGlobalLoading(title, subtitle);
  try {
    return await fn((nextTitle, nextSubtitle) => {
      updateGlobalLoading(tokenId, nextTitle, nextSubtitle);
    });
  } finally {
    stopGlobalLoading(tokenId);
  }
}

export function isGlobalLoadingActive(): boolean {
  return activeTasks.length > 0;
}

const activeScrollLocks = new Set<string>();

export function acquireBodyScrollLock(lockId: string): void {
  if (typeof document === 'undefined') return;
  activeScrollLocks.add(lockId);
  document.body.style.overflow = 'hidden';
}

export function releaseBodyScrollLock(lockId: string): void {
  if (typeof document === 'undefined') return;
  activeScrollLocks.delete(lockId);
  if (activeScrollLocks.size === 0) {
    document.body.style.overflow = '';
  }
}

export const GlobalLoadingHost: React.FC = () => {
  const [currentTask, setCurrentTask] = useState<LoadingTask | null>(
    () => activeTasks[activeTasks.length - 1] || null
  );

  useEffect(() => {
    const sync = () => {
      // Tampilkan task terbaru (atau task induk terluar bila memiliki pesan spesifik)
      setCurrentTask(activeTasks.length > 0 ? activeTasks[activeTasks.length - 1] : null);
    };
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const isVisible = Boolean(currentTask);

  // Kunci seluruh input keyboard, klik, dan scroll selama proses simpan/kirim berlangsung
  useEffect(() => {
    if (!isVisible) return;

    // Lepaskan fokus tombol/input yang sedang aktif agar penekanan Enter/Space tidak memicu submit ganda
    try {
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && typeof activeEl.blur === 'function') {
        activeEl.blur();
      }
    } catch {
      // Abaikan
    }

    acquireBodyScrollLock('global-loading');

    const blockKeyboard = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    const blockWheelAndTouch = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };

    window.addEventListener('keydown', blockKeyboard, true);
    window.addEventListener('keyup', blockKeyboard, true);
    window.addEventListener('keypress', blockKeyboard, true);
    window.addEventListener('wheel', blockWheelAndTouch, { capture: true, passive: false });

    return () => {
      releaseBodyScrollLock('global-loading');
      window.removeEventListener('keydown', blockKeyboard, true);
      window.removeEventListener('keyup', blockKeyboard, true);
      window.removeEventListener('keypress', blockKeyboard, true);
      window.removeEventListener('wheel', blockWheelAndTouch, { capture: true });
    };
  }, [isVisible]);

  if (!currentTask) return null;

  const stopInteraction = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-busy="true"
      className="fixed inset-0 z-[10050] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 cursor-wait select-none"
      onClick={stopInteraction}
      onMouseDown={stopInteraction}
      onMouseUp={stopInteraction}
      onTouchStart={stopInteraction}
      onContextMenu={stopInteraction}
    >
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200/90 ring-4 ring-emerald-500/20 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700" />
        <div className="px-6 py-7 flex flex-col items-center text-center space-y-4">
          {/* Animasi Spinner Tengah Layar */}
          <div className="relative flex items-center justify-center w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
            <div className="absolute inset-0 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span>Sedang Memproses Database</span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug pt-0.5">
              {currentTask.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {currentTask.subtitle}
            </p>
          </div>

          <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] font-semibold text-emerald-700">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>Layar &amp; keyboard dikunci sementara hingga proses selesai</span>
          </div>
        </div>
      </div>
    </div>
  );
};
