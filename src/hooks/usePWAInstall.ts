import { useEffect, useState, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface RelatedApplication {
  id?: string;
  platform: string;
  url?: string;
  version?: string;
}

declare global {
  interface Window {
    __pwaDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
  interface Navigator {
    getInstalledRelatedApps?: () => Promise<RelatedApplication[]>;
  }
}

const INSTALLED_STORAGE_KEY = 'spmb_pwa_installed_on_device';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return typeof window !== 'undefined' && window.__pwaDeferredPrompt ? window.__pwaDeferredPrompt : null;
  });
  const [isInstalled, setIsInstalled] = useState(false);
  const [isAppInstalledOnDevice, setIsAppInstalledOnDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.__pwaDeferredPrompt) return false;
    try {
      return localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [checkingInstalledApp, setCheckingInstalledApp] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let cancelled = false;

    // Check if running in standalone mode (already inside installed PWA)
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
        document.referrer.startsWith('android-app://');
      setIsInstalled(standalone);
      if (standalone) {
        setIsAppInstalledOnDevice(true);
        try {
          localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
        } catch {
          // ignore storage errors
        }
      }
      return standalone;
    };
    const isCurrentlyStandalone = checkStandalone();

    // Check if running inside an iframe (e.g., AI Studio Preview window)
    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    // Detect device platforms (iOS, Android, Tablet, Desktop)
    const ua = window.navigator.userAgent.toLowerCase();
    const isIpadOS = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
    const iosDetected = (/iphone|ipad|ipod/.test(ua) || isIpadOS) && !(window as unknown as { MSStream?: boolean }).MSStream;
    const androidDetected = /android/.test(ua);
    const tabletDetected =
      /ipad|tablet|playbook|silk/.test(ua) ||
      isIpadOS ||
      (androidDetected && !/mobile/.test(ua)) ||
      (window.innerWidth >= 600 && window.innerWidth <= 1024 && window.navigator.maxTouchPoints > 0);

    setIsIOS(iosDetected);
    setIsAndroid(androidDetected);
    setIsTablet(tabletDetected);

    // Deteksi apakah aplikasi PWA sudah terinstal di perangkat meskipun dibuka lewat browser biasa
    if (!isCurrentlyStandalone && typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
      setCheckingInstalledApp(true);
      navigator
        .getInstalledRelatedApps()
        .then((apps) => {
          if (cancelled) return;
          if (Array.isArray(apps) && apps.length > 0) {
            setIsAppInstalledOnDevice(true);
            try {
              localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
            } catch {
              // ignore
            }
          }
        })
        .catch(() => {
          // Ignore unsupported browser context errors
        })
        .finally(() => {
          if (!cancelled) setCheckingInstalledApp(false);
        });
    }

    // Sync with global prompt if already captured before component mounted
    if (window.__pwaDeferredPrompt) {
      setDeferredPrompt(window.__pwaDeferredPrompt);
      setIsAppInstalledOnDevice(false);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__pwaDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      setIsAppInstalledOnDevice(false);
      try {
        localStorage.removeItem(INSTALLED_STORAGE_KEY);
      } catch {
        // ignore
      }
    };

    const handleGlobalPromptAvailable = () => {
      if (window.__pwaDeferredPrompt) {
        setDeferredPrompt(window.__pwaDeferredPrompt);
        setIsAppInstalledOnDevice(false);
      }
    };

    const handleAppInstalled = () => {
      window.__pwaDeferredPrompt = null;
      setIsAppInstalledOnDevice(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // ignore
      }
      // Note: do NOT force isInstalled (standalone) true while still in browser tab;
      // checkStandalone() verifies whether this window is actually standalone.
      checkStandalone();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pwa-install-available', handleGlobalPromptAvailable);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('pwa-installed', handleAppInstalled);

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        setIsAppInstalledOnDevice(true);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pwa-install-available', handleGlobalPromptAvailable);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('pwa-installed', handleAppInstalled);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange);
      }
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    const activePrompt = deferredPrompt || (typeof window !== 'undefined' ? window.__pwaDeferredPrompt : null);
    if (!activePrompt) return false;
    try {
      await activePrompt.prompt();
      const { outcome } = await activePrompt.userChoice;
      if (outcome === 'accepted') {
        window.__pwaDeferredPrompt = null;
        setIsAppInstalledOnDevice(true);
        setDeferredPrompt(null);
        try {
          localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
        } catch {
          // ignore
        }
        return true;
      }
    } catch (err) {
      console.warn('PWA install prompt error:', err);
    }
    return false;
  }, [deferredPrompt]);

  /**
   * Mencoba langsung membuka aplikasi PWA yang sudah terinstal di perangkat menggunakan
   * custom protocol handler `web+spmbpd://` (terdaftar lewat manifest.json `protocol_handlers`).
   * Mengembalikan `true` jika fokus jendela berpindah (aplikasi PWA / dialog OS terbuka),
   * atau `false` jika browser belum mendaftarkan protocol handler (misal iOS atau PWA versi lama).
   */
  const openInstalledPWA = useCallback(async (subtab: string = 'wawancara-siswa'): Promise<boolean> => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;

    const protocolUrl = `web+spmbpd://open?tab=dashboard-siswa&subtab=${encodeURIComponent(subtab)}`;

    return new Promise<boolean>((resolve) => {
      let launched = false;
      let settled = false;

      const finish = (didLaunch: boolean) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('blur', onBlurOrHide);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.clearTimeout(timerId);
        resolve(didLaunch);
      };

      const onBlurOrHide = () => {
        launched = true;
        finish(true);
      };

      const onVisibilityChange = () => {
        if (document.hidden) {
          launched = true;
          finish(true);
        }
      };

      window.addEventListener('blur', onBlurOrHide);
      document.addEventListener('visibilitychange', onVisibilityChange);

      const timerId = window.setTimeout(() => {
        finish(launched);
      }, 1100);

      try {
        const link = document.createElement('a');
        link.href = protocolUrl;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch {
        finish(false);
      }
    });
  }, []);

  // Download a 1-click Desktop Shortcut (.url) launcher for Windows/Mac/Desktop
  const downloadDesktopShortcut = useCallback(() => {
    if (typeof window === 'undefined') return;
    const appUrl = window.location.origin + '/';
    const shortcutContent = `[InternetShortcut]\r\nURL=${appUrl}\r\nIconFile=${appUrl}favicon.ico\r\nIconIndex=0\r\n`;
    const blob = new Blob([shortcutContent], { type: 'application/internet-shortcut' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SPMB SMPIT Pondok Duta.url';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const hasPrompt = Boolean(deferredPrompt || (typeof window !== 'undefined' && window.__pwaDeferredPrompt));

  return {
    isInstallable: hasPrompt,
    isInstalled,
    isAppInstalledOnDevice: isInstalled || isAppInstalledOnDevice,
    checkingInstalledApp,
    isIOS,
    isAndroid,
    isTablet,
    isInIframe,
    install,
    openInstalledPWA,
    downloadDesktopShortcut,
  };
}
