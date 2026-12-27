import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isIOS: boolean;
  isInIframe: boolean;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isClassicIOS = /iphone|ipad|ipod/.test(ua);
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isClassicIOS || isIPadOS;
}

function detectInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

let state: PWAInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: detectStandalone(),
  isIOS: detectIOS(),
  isInIframe: detectInIframe(),
};

const listeners = new Set<() => void>();
let initialized = false;

function notify() {
  listeners.forEach((fn) => fn());
}

export function initPWAInstallListener() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    state = { ...state, deferredPrompt: e as BeforeInstallPromptEvent };
    notify();
  };

  const handleAppInstalled = () => {
    state = { ...state, isInstalled: true, deferredPrompt: null };
    notify();
  };

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  const handleDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      state = { ...state, isInstalled: true, deferredPrompt: null };
      notify();
    }
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', handleDisplayModeChange);
  }
}

// Capture beforeinstallprompt immediately on module load before React mounts
initPWAInstallListener();

export function usePWAInstall() {
  const [snapshot, setSnapshot] = useState<PWAInstallSnapshot>(state);

  useEffect(() => {
    initPWAInstallListener();
    const update = () => setSnapshot(state);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = state.deferredPrompt;
    if (!promptEvent) return 'unavailable';
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      state = {
        ...state,
        deferredPrompt: null,
        isInstalled: outcome === 'accepted' ? true : state.isInstalled,
      };
      notify();
      return outcome;
    } catch {
      state = { ...state, deferredPrompt: null };
      notify();
      return 'unavailable';
    }
  };

  return {
    isInstallable: !!snapshot.deferredPrompt,
    isInstalled: snapshot.isInstalled,
    isIOS: snapshot.isIOS,
    isInIframe: snapshot.isInIframe,
    install,
  };
}
