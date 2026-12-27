import React, { useEffect, useMemo, useState } from 'react';
import {
  AppWindow,
  ArrowLeft,
  ChevronRight,
  Combine,
  FileCode2,
  FileDown,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileType2,
  Image as ImageIcon,
  Languages,
  Layers,
  Moon,
  Scissors,
  Search,
  Stamp,
  Sun,
  Trash2,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS, type ToolCategory, type ToolId } from './data/tools';
import {
  addHistoryEntry,
  clearHistory,
  formatBytes,
  formatRelativeTime,
  getSavedHistory,
  type ActivityEntry,
} from './lib/format';
import { useLanguage } from './i18n/LanguageContext';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { OfflineSetupView } from './components/OfflineSetupView';
import { CompressPdfTool } from './components/tools/CompressPdfTool';
import { MergePdfTool } from './components/tools/MergePdfTool';
import { SplitOrganizePdfTool } from './components/tools/SplitOrganizePdfTool';
import { StampPdfTool } from './components/tools/StampPdfTool';
import { ImagesToPdfTool } from './components/tools/ImagesToPdfTool';
import { PdfToImagesTool } from './components/tools/PdfToImagesTool';
import { PdfToTextTool } from './components/tools/PdfToTextTool';
import { DocxConverterTool } from './components/tools/DocxConverterTool';
import { MarkdownConverterTool } from './components/tools/MarkdownConverterTool';
import { SpreadsheetConverterTool } from './components/tools/SpreadsheetConverterTool';
import { ImageConverterTool } from './components/tools/ImageConverterTool';
import { HtmlAppRunnerTool } from './components/tools/HtmlAppRunnerTool';

type SectionView = 'all' | 'pdf' | 'converters' | 'apps' | 'offline';

function getToolIcon(id: ToolId) {
  switch (id) {
    case 'compress-pdf':
      return FileDown;
    case 'merge-pdf':
      return Combine;
    case 'split-pdf':
      return Scissors;
    case 'stamp-pdf':
      return Stamp;
    case 'images-to-pdf':
      return FileImage;
    case 'pdf-to-images':
      return Layers;
    case 'pdf-to-text':
      return FileText;
    case 'docx-converter':
      return FileType2;
    case 'markdown-converter':
      return FileCode2;
    case 'spreadsheet-converter':
      return FileSpreadsheet;
    case 'image-converter':
      return ImageIcon;
    case 'html-app-runner':
      return AppWindow;
  }
}

export default function App() {
  const { lang, t, toggleLang } = useLanguage();
  const [section, setSection] = useState<SectionView>('all');
  const [activeToolId, setActiveToolId] = useState<ToolId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState<ActivityEntry[]>(() => getSavedHistory());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('paperpress_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('paperpress_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  const activeTool = useMemo(
    () => (activeToolId ? TOOLS.find((item) => item.id === activeToolId) ?? null : null),
    [activeToolId]
  );

  const visibleCategories: ToolCategory[] = useMemo(() => {
    if (section === 'pdf') return ['pdf-optimize', 'pdf-convert'];
    if (section === 'converters') return ['pdf-convert', 'doc-convert'];
    return ['pdf-optimize', 'pdf-convert', 'doc-convert', 'html-apps'];
  }, [section]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (!visibleCategories.includes(tool.category)) return false;
      if (!q) return true;
      const loc = t.tools[tool.id];
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q) ||
        loc.formats.toLowerCase().includes(q) ||
        tool.name.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, visibleCategories, t.tools]);

  const handleRecordComplete = (entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => {
    setHistory(addHistoryEntry(entry));
  };

  const openSection = (next: SectionView) => {
    setSection(next);
    if (next === 'apps') {
      setActiveToolId('html-app-runner');
    } else {
      setActiveToolId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTool = (id: ToolId) => {
    setActiveToolId(id);
    if (id === 'html-app-runner') {
      setSection('apps');
    } else if (section === 'offline' || section === 'apps') {
      setSection('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'compress-pdf':
        return <CompressPdfTool onComplete={handleRecordComplete} />;
      case 'merge-pdf':
        return <MergePdfTool onComplete={handleRecordComplete} />;
      case 'split-pdf':
        return <SplitOrganizePdfTool onComplete={handleRecordComplete} />;
      case 'stamp-pdf':
        return <StampPdfTool onComplete={handleRecordComplete} />;
      case 'images-to-pdf':
        return <ImagesToPdfTool onComplete={handleRecordComplete} />;
      case 'pdf-to-images':
        return <PdfToImagesTool onComplete={handleRecordComplete} />;
      case 'pdf-to-text':
        return <PdfToTextTool onComplete={handleRecordComplete} />;
      case 'docx-converter':
        return <DocxConverterTool onComplete={handleRecordComplete} />;
      case 'markdown-converter':
        return <MarkdownConverterTool onComplete={handleRecordComplete} />;
      case 'spreadsheet-converter':
        return <SpreadsheetConverterTool onComplete={handleRecordComplete} />;
      case 'image-converter':
        return <ImageConverterTool onComplete={handleRecordComplete} />;
      case 'html-app-runner':
        return <HtmlAppRunnerTool onComplete={handleRecordComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0F1420]/95">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => openSection('all')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6 shrink-0"
              viewBox="0 0 32 32"
              fill="none"
            >
              <rect width="32" height="32" rx="7" fill="#111827" />
              <path
                d="M9 7h9l5 5v13a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 8 25V8.5A1.5 1.5 0 0 1 9.5 7z"
                fill="#F8FAFC"
              />
              <rect x="10.5" y="13.5" width="8.5" height="2" rx="0.5" fill="#C83226" />
              <rect x="10.5" y="17.5" width="10.5" height="1.5" rx="0.5" fill="#94A3B8" />
              <rect x="10.5" y="20.5" width="7.5" height="1.5" rx="0.5" fill="#CBD5E1" />
            </svg>
            <span>{t.brand}</span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                ['all', t.nav.all],
                ['pdf', t.nav.pdf],
                ['converters', t.nav.converters],
                ['apps', t.nav.apps],
                ['offline', t.nav.offline],
              ] as const
            ).map(([key, label]) => {
              const isCurrent =
                key === 'apps'
                  ? activeToolId === 'html-app-runner'
                  : !activeToolId && section === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => openSection(key)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'text-[#C83226] underline decoration-[#C83226] decoration-2 underline-offset-8 dark:text-[#F06458] dark:decoration-[#F06458]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton onOpenOfflineGuide={() => openSection('offline')} />
          </div>
        </div>
      </header>

      {/* Main Responsive Layout: Sidebar (Desktop) + Workspace Canvas */}
      <div className="mx-auto flex max-w-[1440px] pb-20 md:pb-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-e lg:border-slate-200 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-[#0F1420] min-h-[calc(100vh-3.5rem)]">
          <div className="p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeToolId) setActiveToolId(null);
                  if (section === 'offline' || section === 'apps') setSection('all');
                }}
                placeholder={t.sidebar.searchPlaceholder}
                aria-label={t.sidebar.searchPlaceholder}
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 ps-8 pe-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#C83226] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
            {TOOL_CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <div className="px-2.5 pb-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
                  {t.categories[cat.id].label}
                </div>
                <ul className="space-y-0.5">
                  {TOOLS.filter((item) => item.category === cat.id).map((tool) => {
                    const Icon = getToolIcon(tool.id);
                    const active = activeToolId === tool.id;
                    return (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => openTool(tool.id)}
                          className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#C83226]/10 text-[#C83226] dark:bg-[#C83226]/20 dark:text-[#F87166]'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{t.tools[tool.id].shortName}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Sidebar Footer Utilities: Language + Dark Mode */}
          <div className="space-y-1 border-t border-slate-200 p-3 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleLang}
              className="flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2">
                <Languages className="h-4 w-4 text-[#C83226]" />
                {t.sidebar.switchLang}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {darkMode ? t.sidebar.lightMode : t.sidebar.darkMode}
              </span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-5xl">
            {section === 'offline' && !activeTool ? (
              <div className="space-y-4">
                <div className="flex justify-end lg:hidden">
                  <button
                    type="button"
                    onClick={toggleLang}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Languages className="h-3.5 w-3.5 text-[#C83226]" />
                    {lang === 'en' ? 'العربية' : 'English'}
                  </button>
                </div>
                <OfflineSetupView />
              </div>
            ) : activeTool ? (
              /* Active Tool Workspace */
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveToolId(null);
                      if (section === 'apps') setSection('all');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                    {t.workspace.backToTools}
                  </button>

                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.tools[activeTool.id].formats}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.workspace.localProcessing}</span>
                    <button
                      type="button"
                      onClick={toggleLang}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Languages className="h-3.5 w-3.5 text-[#C83226]" />
                      {lang === 'en' ? 'عربي' : 'EN'}
                    </button>
                  </div>
                </div>

                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                    {t.tools[activeTool.id].name}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                    {t.tools[activeTool.id].description}
                  </p>
                </div>

                {renderActiveTool()}
              </div>
            ) : (
              /* Studio Directory View */
              <div className="space-y-10">
                {/* Editorial Hero Banner */}
                <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-end dark:border-slate-800">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{t.hero.kicker1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.hero.kicker2}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.hero.kicker3}</span>
                    </div>
                    <h1
                      className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
                      style={{ textWrap: 'balance' }}
                    >
                      {section === 'pdf'
                        ? t.hero.titlePdf
                        : section === 'converters'
                        ? t.hero.titleConverters
                        : t.hero.titleAll}
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                      {t.hero.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openTool('compress-pdf')}
                      className="min-h-[44px] rounded-lg bg-[#C83226] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] whitespace-nowrap shrink-0"
                    >
                      {t.hero.primaryCta}
                    </button>
                    <button
                      type="button"
                      onClick={() => openTool('html-app-runner')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <AppWindow className="h-4 w-4 text-[#C83226]" />
                      {t.hero.secondaryCta}
                    </button>
                    <button
                      type="button"
                      onClick={toggleLang}
                      aria-label={t.sidebar.switchLang}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
                    >
                      <Languages className="h-4 w-4 text-[#C83226]" />
                      {lang === 'en' ? 'العربية' : 'EN'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDarkMode((d) => !d)}
                      aria-label="Toggle color theme"
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                  </div>
                </section>

                {/* Mobile & Tablet Search Input */}
                <div className="relative lg:hidden">
                  <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.hero.mobileSearch}
                    aria-label={t.hero.mobileSearch}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#C83226] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                {/* Categorized Tool Grids */}
                {filteredTools.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {t.hero.noMatches} &ldquo;{searchQuery}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-3 text-xs font-semibold text-[#C83226] hover:underline"
                    >
                      {t.hero.clearSearch}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-9">
                    {TOOL_CATEGORIES.filter((cat) => visibleCategories.includes(cat.id)).map(
                      (cat) => {
                        const catTools = filteredTools.filter((item) => item.category === cat.id);
                        if (catTools.length === 0) return null;
                        return (
                          <section key={cat.id}>
                            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                                {t.categories[cat.id].label}
                              </h2>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {t.categories[cat.id].description}
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                              {catTools.map((tool) => {
                                const Icon = getToolIcon(tool.id);
                                const loc = t.tools[tool.id];
                                return (
                                  <button
                                    key={tool.id}
                                    type="button"
                                    onClick={() => openTool(tool.id)}
                                    className="group flex min-h-[132px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-start transition-colors hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-600"
                                  >
                                    <div>
                                      <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800 transition-colors group-hover:bg-[#C83226] group-hover:text-white dark:bg-slate-800 dark:text-slate-200">
                                          <Icon className="h-4 w-4" />
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 dark:text-slate-600 dark:group-hover:text-slate-300" />
                                      </div>

                                      <h3 className="mt-3.5 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                                        {loc.name}
                                      </h3>
                                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        {loc.description}
                                      </p>
                                    </div>

                                    <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                      {loc.formats}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        );
                      }
                    )}
                  </div>
                )}

                {/* Local Activity Log (stored only in localStorage) */}
                {history.length > 0 && (
                  <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {t.history.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.history.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          clearHistory();
                          setHistory([]);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.history.clearLog}
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-start text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <th className="px-5 py-2.5 text-start font-medium">{t.history.colTool}</th>
                            <th className="px-5 py-2.5 text-start font-medium">{t.history.colOutput}</th>
                            <th className="px-5 py-2.5 text-end font-medium">{t.history.colSize}</th>
                            <th className="px-5 py-2.5 text-end font-medium">{t.history.colWhen}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {history.slice(0, 6).map((item) => (
                            <tr
                              key={item.id}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                            >
                              <td className="px-5 py-2.5 font-medium text-slate-900 whitespace-nowrap dark:text-slate-100">
                                {item.toolName}
                              </td>
                              <td className="max-w-[240px] truncate px-5 py-2.5 text-slate-600 dark:text-slate-300">
                                {item.outputName}
                              </td>
                              <td
                                dir="ltr"
                                className="px-5 py-2.5 text-end font-mono text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-300"
                              >
                                {formatBytes(item.inputBytes)} → {formatBytes(item.outputBytes)}
                              </td>
                              <td className="px-5 py-2.5 text-end text-slate-400 whitespace-nowrap">
                                {formatRelativeTime(item.timestamp)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

              </div>
            )}

            {/* Quiet Footer */}
            <footer className="mt-10 flex items-center justify-center border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {t.footer.tagline}
              </span>
            </footer>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Thumb-Zone Navigation (5 tabs) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden dark:border-slate-800 dark:bg-[#0F1420]/95"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          {(
            [
              { id: 'all' as const, label: t.nav.mobileAll, icon: Wrench },
              { id: 'pdf' as const, label: t.nav.mobilePdf, icon: FileDown },
              { id: 'converters' as const, label: t.nav.mobileConvert, icon: FileSpreadsheet },
              { id: 'apps' as const, label: t.nav.mobileApps, icon: AppWindow },
              { id: 'offline' as const, label: t.nav.mobileOffline, icon: WifiOff },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active =
              id === 'apps'
                ? activeToolId === 'html-app-runner'
                : !activeToolId && section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => openSection(id)}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  active
                    ? 'text-[#C83226] dark:text-[#F06458]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Real browser offline notice */}
      <OfflineIndicator />
    </div>
  );
}
