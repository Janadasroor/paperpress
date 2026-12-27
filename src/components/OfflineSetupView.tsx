import React, { useCallback, useEffect, useState } from 'react';
import { HardDrive, RefreshCw, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';
import { PWAInstallButton } from './PWAInstallButton';

export const OfflineSetupView: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const { t } = useLanguage();
  const g = t.offlineGuide;

  const [swActive, setSwActive] = useState<boolean | null>(null);
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [checking, setChecking] = useState(false);

  const inspectOfflineCache = useCallback(async () => {
    setChecking(true);
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        setSwActive(regs.some((r) => Boolean(r.active || r.waiting || r.installing)));
      } else {
        setSwActive(false);
      }

      if ('caches' in window) {
        const keys = await caches.keys();
        let entries = 0;
        for (const k of keys) {
          const c = await caches.open(k);
          const reqs = await c.keys();
          entries += reqs.length;
        }
        setCacheCount(entries);
      }
    } catch {
      setSwActive(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    inspectOfflineCache();
  }, [inspectOfflineCache]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          {g.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {g.subtitle}
        </p>
      </div>

      {/* Live Device Cache & Install Check */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {g.deviceTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{g.deviceSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={checking}
              onClick={inspectOfflineCache}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              {g.recheck}
            </button>
            <PWAInstallButton variant="accent" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <WifiOff className="h-3.5 w-3.5" />
              <span>{g.connectionLabel}</span>
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isOnline ? g.onlineReady : g.currentlyOffline}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <HardDrive className="h-3.5 w-3.5" />
              <span>{g.swLabel}</span>
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {swActive === null
                ? g.checking
                : swActive
                ? `${g.swActivePrefix}${cacheCount}${g.swActiveSuffix}`
                : g.swHttpsNote}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Smartphone className="h-3.5 w-3.5" />
              <span>{g.installLabel}</span>
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isInstalled
                ? g.installedStandalone
                : isInstallable
                ? g.readyToInstall
                : isIOS
                ? g.iosHint
                : g.browserMenuHint}
            </div>
          </div>
        </div>
      </div>

      {/* How to install on Phone & PC */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {g.stepAndroidTitle}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {g.stepAndroidDesc}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {g.stepDesktopTitle}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {g.stepDesktopDesc}
          </p>
        </div>
      </div>
    </div>
  );
};
