import { useEffect } from 'react';

interface AntiInspectOptions {
  /** Mode ketat saat ujian berlangsung (ikut memblokir copy/paste/cut/select/refresh/tab-shortcut) */
  strictExamMode?: boolean;
<<<<<<< HEAD
  /** Kunci menu klik kanan (contextmenu) — aktifkan hanya pada halaman ujian */
  lockContextMenu?: boolean;
=======
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
  /** Callback saat percobaan membuka DevTools / View Source terdeteksi */
  onViolation?: (reason: string) => void;
}

/**
<<<<<<< HEAD
 * Mengunci akses View Page Source (Ctrl+U / Cmd+Option+U) dan shortcut Developer Tools
 * (F12, Ctrl+Shift+I/J/C/K, Cmd+Option+I/J/C) pada semua browser.
 * Penguncian klik kanan (contextmenu) hanya aktif apabila `lockContextMenu` atau `strictExamMode` bernilai true.
 */
export function useAntiInspectProtection(options: AntiInspectOptions = {}) {
  const { strictExamMode = false, lockContextMenu = false, onViolation } = options;
  const shouldLockContextMenu = Boolean(lockContextMenu || strictExamMode);
=======
 * Mengunci akses menu klik kanan (Inspect), View Page Source (Ctrl+U / Cmd+Option+U),
 * dan shortcut Developer Tools (F12, Ctrl+Shift+I/J/C/K, Cmd+Option+I/J/C) pada semua browser.
 */
export function useAntiInspectProtection(options: AntiInspectOptions = {}) {
  const { strictExamMode = false, onViolation } = options;
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      if (strictExamMode) {
        onViolation?.('Klik kanan / menu inspeksi dinonaktifkan selama ujian.');
      }
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = (e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Blokir F12 (Developer Tools di semua browser)
      if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        onViolation?.('Percobaan membuka Developer Tools (F12) terdeteksi.');
        return false;
      }

      // Blokir View Page Source (Ctrl+U di Windows/Linux, Cmd+Option+U di Mac)
      if (ctrlOrMeta && key === 'u') {
        e.preventDefault();
        e.stopPropagation();
        onViolation?.('Percobaan membuka View Page Source (Ctrl/Cmd+U) terdeteksi.');
        return false;
      }

      // Blokir Developer Tools Shortcuts (Ctrl+Shift+I / J / C / K / E, Cmd+Option+I / J / C)
      if (
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c', 'k', 'e', 'm'].includes(key)) ||
        (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
        onViolation?.('Percobaan membuka Developer Tools / Inspect Element terdeteksi.');
        return false;
      }

      // Blokir Simpan Halaman (Ctrl+S / Cmd+S)
      if (ctrlOrMeta && key === 's') {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Tambahan kunci ketat selama Mode Ujian Fullscreen berlangsung
      if (strictExamMode) {
        // Blokir Copy, Cut, Paste, Select All, Print, Find, New Tab, New Window, Close Tab, Address Bar, Reload
        if (
          ctrlOrMeta &&
          ['c', 'v', 'x', 'a', 'p', 'f', 'g', 'h', 't', 'n', 'w', 'l', 'r', 'o'].includes(key)
        ) {
          e.preventDefault();
          e.stopPropagation();
          if (['c', 'v', 'x', 'p'].includes(key)) {
            onViolation?.('Shortcut salin/tempel/cetak dilarang selama ujian.');
          }
          return false;
        }

        // Blokir F5 (Reload), F11 (keluar fullscreen manual), PrintScreen, Alt+Left/Right (navigasi history)
        if (
          e.key === 'F5' ||
          e.key === 'F11' ||
          e.key === 'PrintScreen' ||
          (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || key === 'tab'))
        ) {
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'PrintScreen') {
            onViolation?.('Percobaan tangkapan layar (PrintScreen) dilarang selama ujian.');
          }
          return false;
        }
      }

      return undefined;
    };

    const handleCopyCutPaste = (e: ClipboardEvent) => {
      if (!strictExamMode) return;
      e.preventDefault();
      onViolation?.('Aktivitas salin/tempel dinonaktifkan selama ujian.');
    };

    const handleDragStart = (e: DragEvent) => {
      if (!strictExamMode) return;
      e.preventDefault();
    };

<<<<<<< HEAD
    if (shouldLockContextMenu) {
      window.addEventListener('contextmenu', handleContextMenu, { capture: true });
    }
=======
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
    window.addEventListener('keydown', handleKeyDown, { capture: true });

    if (strictExamMode) {
      window.addEventListener('copy', handleCopyCutPaste, { capture: true });
      window.addEventListener('cut', handleCopyCutPaste, { capture: true });
      window.addEventListener('paste', handleCopyCutPaste, { capture: true });
      window.addEventListener('dragstart', handleDragStart, { capture: true });
    }

    // Deteksi panel DevTools terbuka (docked) hanya saat tidak berada di dalam iframe
    let devToolsInterval: number | null = null;
    let isInIframe = false;
    try {
      isInIframe = window.self !== window.top;
    } catch {
      isInIframe = true;
    }

    if (strictExamMode && !isInIframe) {
      devToolsInterval = window.setInterval(() => {
        const widthDiff = Math.abs(window.outerWidth - window.innerWidth);
        const heightDiff = Math.abs(window.outerHeight - window.innerHeight);
        if (widthDiff > 180 || heightDiff > 180) {
          onViolation?.('Panel Developer Tools / jendela inspeksi terdeteksi terbuka.');
        }
      }, 1500);
    }

    return () => {
<<<<<<< HEAD
      if (shouldLockContextMenu) {
        window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
      }
=======
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      if (strictExamMode) {
        window.removeEventListener('copy', handleCopyCutPaste, { capture: true });
        window.removeEventListener('cut', handleCopyCutPaste, { capture: true });
        window.removeEventListener('paste', handleCopyCutPaste, { capture: true });
        window.removeEventListener('dragstart', handleDragStart, { capture: true });
      }
      if (devToolsInterval !== null) {
        window.clearInterval(devToolsInterval);
      }
    };
<<<<<<< HEAD
  }, [strictExamMode, shouldLockContextMenu, onViolation]);
=======
  }, [strictExamMode, onViolation]);
>>>>>>> 9493a3ca0d9ca2fc035b3f5dbce2d79fa9982a3f
}
