import React, { useCallback, useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Code2,
  Download,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  RotateCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  createBlankHtmlAppTemplate,
  createSampleCalculatorApp,
  createSampleSketchpadApp,
  deleteOfflineApp,
  listSavedApps,
  saveOfflineApp,
  validateHtmlAppFile,
  type SavedHtmlApp,
} from '../../lib/appStore';
import { downloadBlob, formatBytes, formatRelativeTime, stripExt } from '../../lib/format';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';

interface ActiveAppState {
  id: string;
  name: string;
  extension: 'app' | 'html';
  html: string;
  saved: boolean;
}

interface HtmlAppRunnerToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const HtmlAppRunnerTool: React.FC<HtmlAppRunnerToolProps> = ({ onComplete }) => {
  const { lang, t } = useLanguage();
  const copy = t.appRunner;

  const [savedApps, setSavedApps] = useState<SavedHtmlApp[]>([]);
  const [activeApp, setActiveApp] = useState<ActiveAppState | null>(null);
  const [draftCode, setDraftCode] = useState('');
  const [viewMode, setViewMode] = useState<'run' | 'source'>('run');
  const [runKey, setRunKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshLibrary = useCallback(async () => {
    const items = await listSavedApps();
    setSavedApps(items);
  }, []);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const openAppData = (app: ActiveAppState) => {
    setError(null);
    setActiveApp(app);
    setDraftCode(app.html);
    setViewMode('run');
    setRunKey((k) => k + 1);
  };

  const handleLoadFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);

    const check = validateHtmlAppFile(file);
    if (check === 'too-large') {
      setError(copy.errorTooLarge);
      return;
    }
    if (check === 'invalid-ext') {
      setError(copy.errorInvalidFile);
      return;
    }

    const htmlText = await file.text();
    const isDotApp = file.name.toLowerCase().endsWith('.app');
    openAppData({
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      extension: isDotApp ? 'app' : 'html',
      html: htmlText,
      saved: false,
    });
  };

  const handleLoadSample = (kind: 'calc' | 'sketch' | 'blank') => {
    const sample =
      kind === 'calc'
        ? createSampleCalculatorApp(lang)
        : kind === 'sketch'
        ? createSampleSketchpadApp(lang)
        : createBlankHtmlAppTemplate(lang);
    openAppData({
      id: `sample-${kind}-${Date.now()}`,
      name: sample.name,
      extension: sample.extension,
      html: sample.html,
      saved: false,
    });
    if (kind === 'blank') {
      setViewMode('source');
    }
  };

  const handleLaunchSaved = (item: SavedHtmlApp) => {
    openAppData({
      id: item.id,
      name: item.name,
      extension: item.extension,
      html: item.html,
      saved: true,
    });
  };

  const handleSaveCurrent = async () => {
    if (!activeApp) return;
    const htmlToSave = viewMode === 'source' ? draftCode : activeApp.html;
    const cleanName = activeApp.name.trim() || `offline-app.${activeApp.extension}`;
    const ext: 'app' | 'html' = cleanName.toLowerCase().endsWith('.html') ? 'html' : 'app';
    const record: SavedHtmlApp = {
      id: activeApp.id,
      name: cleanName,
      extension: ext,
      html: htmlToSave,
      byteSize: new Blob([htmlToSave]).size,
      updatedAt: Date.now(),
    };
    await saveOfflineApp(record);
    setActiveApp({ ...activeApp, name: cleanName, extension: ext, html: htmlToSave, saved: true });
    await refreshLibrary();
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteOfflineApp(id);
    if (activeApp?.id === id) {
      setActiveApp((prev) => (prev ? { ...prev, saved: false } : null));
    }
    await refreshLibrary();
  };

  const handleApplySource = () => {
    if (!activeApp) return;
    setActiveApp({ ...activeApp, html: draftCode, saved: false });
    setViewMode('run');
    setRunKey((k) => k + 1);
  };

  const handleExport = (targetExt: 'app' | 'html', appSource?: { name: string; html: string }) => {
    const name = appSource?.name ?? activeApp?.name ?? 'offline-app';
    const html = appSource?.html ?? (viewMode === 'source' ? draftCode : activeApp?.html ?? '');
    if (!html) return;
    const filename = `${stripExt(name)}.${targetExt}`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    downloadBlob(blob, filename);
    onComplete({
      toolId: 'html-app-runner',
      toolName: t.tools['html-app-runner'].shortName,
      inputName: name,
      outputName: filename,
      inputBytes: blob.size,
      outputBytes: blob.size,
    });
  };

  return (
    <div className="space-y-6">
      {/* Active Sandboxed App Runner */}
      {activeApp ? (
        <div
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 flex flex-col bg-white dark:bg-[#0B0F17]'
              : 'overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          }
        >
          {/* App Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <input
                type="text"
                value={activeApp.name}
                onChange={(e) =>
                  setActiveApp({ ...activeApp, name: e.target.value, saved: false })
                }
                placeholder={copy.appNamePlaceholder}
                aria-label={copy.appNamePlaceholder}
                className="min-h-[38px] w-44 max-w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs font-medium text-slate-900 focus:border-[#C83226] focus:bg-white focus:outline-none sm:w-56 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              {/* Live vs Source Segmented Control */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (viewMode === 'source' && draftCode !== activeApp.html) {
                      handleApplySource();
                    } else {
                      setViewMode('run');
                    }
                  }}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap ${
                    viewMode === 'run'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  {copy.runningMode}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('source')}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap ${
                    viewMode === 'source'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  {copy.sourceMode}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSaveCurrent}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeApp.saved
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-[#C83226] text-white hover:bg-[#B22B20]'
                }`}
              >
                {activeApp.saved ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <BookmarkPlus className="h-3.5 w-3.5" />
                )}
                {activeApp.saved ? copy.savedBadge : copy.saveToLibrary}
              </button>

              <button
                type="button"
                onClick={() => handleExport('app')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                {copy.exportDotApp}
              </button>

              <button
                type="button"
                onClick={() => setRunKey((k) => k + 1)}
                aria-label={copy.reloadApp}
                title={copy.reloadApp}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label={isFullscreen ? copy.exitFullscreen : copy.fullscreen}
                title={isFullscreen ? copy.exitFullscreen : copy.fullscreen}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(false);
                  setActiveApp(null);
                }}
                aria-label={copy.closeApp}
                title={copy.closeApp}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Stage: Sandboxed Iframe OR Live HTML Source Editor */}
          {viewMode === 'run' ? (
            <div className={isFullscreen ? 'flex-1 bg-white' : 'h-[560px] w-full bg-white'}>
              {/* Isolated sandbox omits allow-same-origin and allow-top-navigation so loaded HTML/.app cannot access PaperPress data */}
              <iframe
                key={runKey}
                title={activeApp.name}
                srcDoc={activeApp.html}
                sandbox="allow-scripts allow-forms allow-modals allow-downloads allow-pointer-lock"
                referrerPolicy="no-referrer"
                className="h-full w-full border-0 bg-white"
              />
            </div>
          ) : (
            <div className={`flex flex-col ${isFullscreen ? 'flex-1' : 'h-[560px]'}`}>
              <textarea
                dir="ltr"
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value)}
                spellCheck={false}
                className="flex-1 resize-none bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={handleApplySource}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#C83226] px-4 text-xs font-semibold text-white hover:bg-[#B22B20] whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  {copy.runChanges}
                </button>
              </div>
            </div>
          )}

          {/* Isolation Notice */}
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{copy.sandboxNotice}</span>
          </div>
        </div>
      ) : (
        /* File Picker & Built-In .app Starters */
        <div className="space-y-4">
          <FileDropzone
            accept=".app,.html,.htm,text/html,application/octet-stream,*/*"
            title={copy.dropTitle}
            subtitle={copy.dropSubtitle}
            onFiles={handleLoadFiles}
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLoadSample('calc')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 text-[#C83226]" />
              {copy.loadSampleCalc}
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('sketch')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 text-[#C83226]" />
              {copy.loadSampleSketch}
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('blank')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              {copy.newBlankApp}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {/* Saved Offline Apps Library (IndexedDB) */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {copy.savedLibrary}
          </h3>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {savedApps.length} {copy.savedCountSuffix}
          </span>
        </div>

        {savedApps.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500 dark:text-slate-400">{copy.savedEmpty}</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {savedApps.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    .{item.extension} · {formatBytes(item.byteSize)} ·{' '}
                    {formatRelativeTime(item.updatedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLaunchSaved(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {copy.openApp}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('app', { name: item.name, html: item.html })}
                    aria-label={copy.exportDotApp}
                    title={copy.exportDotApp}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    aria-label={copy.deleteApp}
                    title={copy.deleteApp}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
