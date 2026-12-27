import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../i18n/LanguageContext';

interface PWAInstallButtonProps {
  onOpenOfflineGuide?: () => void;
  variant?: 'default' | 'accent';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onOpenOfflineGuide,
  variant = 'default',
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!showInstallModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowInstallModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInstallModal]);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted' || outcome === 'dismissed') {
        return;
      }
    }
    // Always respond visually with a guided install modal when the browser hasn't provided a native prompt
    setShowInstallModal(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback: ignore if clipboard blocked
    }
  };

  const buttonClasses =
    variant === 'accent'
      ? 'inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#C83226] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B22B20] whitespace-nowrap shrink-0'
      : 'inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={handleInstallClick} className={buttonClasses}>
        <Download className="h-3.5 w-3.5" />
        {t.header.installApp}
      </button>

      {showInstallModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowInstallModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-modal-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3
                id="pwa-install-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {isIOS ? t.header.iosModalTitle : t.header.installModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200">
                <p>{t.header.iframeNotice}</p>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-950 hover:bg-amber-100/60 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-100"
                >
                  {copiedUrl ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedUrl ? t.header.copiedAppUrl : t.header.copyAppUrl}
                </button>
              </div>
            )}

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">1.</span>
                  <span>
                    {t.header.iosStep1Prefix}{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      <Share className="h-3.5 w-3.5" /> {t.header.iosStep1Bold}
                    </strong>{' '}
                    {t.header.iosStep1Suffix}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">2.</span>
                  <span>
                    {t.header.iosStep2Prefix}{' '}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      {t.header.iosStep2Bold}
                    </strong>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">3.</span>
                  <span>{t.header.iosStep3}</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">1.</span>
                  <span>{t.header.desktopStep1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">2.</span>
                  <span>{t.header.desktopStep2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#C83226]">3.</span>
                  <span>{t.header.desktopStep3}</span>
                </li>
              </ol>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              {onOpenOfflineGuide && (
                <button
                  type="button"
                  onClick={() => {
                    setShowInstallModal(false);
                    onOpenOfflineGuide();
                  }}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {t.header.openOfflineGuide}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="min-h-[42px] rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap"
              >
                {t.header.gotIt}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 start-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-md md:bottom-4 dark:border-amber-700/70 dark:bg-amber-950/95 dark:text-amber-100"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};
