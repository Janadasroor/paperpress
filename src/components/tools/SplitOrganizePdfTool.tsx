import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FolderArchive,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  burstPdfToZip,
  organizePdf,
  renderPdfThumbnails,
  type PageOrganizeSpec,
  type PdfThumbnail,
} from '../../lib/pdfEngine';
import { downloadBlob, formatBytes, parsePageRanges } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface PageCardState {
  thumb: PdfThumbnail;
  selected: boolean;
  rotation: number;
}

interface SplitOrganizePdfToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const SplitOrganizePdfTool: React.FC<SplitOrganizePdfToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.split;
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageCardState[]>([]);
  const [rangeInput, setRangeInput] = useState('');
  const [loadingPages, setLoadingPages] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState<{ blob: Blob; filename: string; label: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File) => {
    setError(null);
    setResult(null);
    setFile(selected);
    setPages([]);
    setLoadingPages(true);
    setProgress({ current: 0, total: 1 });
    try {
      const thumbs = await renderPdfThumbnails(selected, 210, (current, total) => {
        setProgress({ current, total });
      });
      setPages(thumbs.map((thumb) => ({ thumb, selected: true, rotation: 0 })));
      setRangeInput(`1-${thumbs.length}`);
    } catch {
      setError('Could not render pages from this PDF. Ensure it is a valid, unlocked PDF.');
      setFile(null);
    } finally {
      setLoadingPages(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      const sample = await createSamplePdf('Quarterly-Field-Report.pdf');
      await loadFile(sample);
    } finally {
      setLoadingSample(false);
    }
  };

  const applyRangeSelection = () => {
    const picked = new Set(parsePageRanges(rangeInput, pages.length));
    setPages((prev) =>
      prev.map((p) => ({ ...p, selected: picked.has(p.thumb.pageNumber) }))
    );
    setResult(null);
  };

  const togglePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, selected: !p.selected } : p))
    );
    setResult(null);
  };

  const rotatePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
    setResult(null);
  };

  const movePage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
    setResult(null);
  };

  const selectedSpecs: PageOrganizeSpec[] = pages
    .filter((p) => p.selected)
    .map((p) => ({
      originalPageNumber: p.thumb.pageNumber,
      rotation: p.rotation,
    }));

  const handleExportPdf = async () => {
    if (!file || selectedSpecs.length === 0) return;
    setBusy(true);
    setError(null);
    setProgress({ current: 0, total: selectedSpecs.length });
    try {
      const res = await organizePdf(file, selectedSpecs, (c, t) =>
        setProgress({ current: c, total: t })
      );
      setResult({
        blob: res.blob,
        filename: res.filename,
        label: `${res.pageCount} selected ${res.pageCount === 1 ? 'page' : 'pages'} saved as PDF`,
      });
      onComplete({
        toolId: 'split-pdf',
        toolName: 'Split & Organize PDF',
        inputName: file.name,
        outputName: res.filename,
        inputBytes: file.size,
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build organized PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleBurstZip = async () => {
    if (!file || selectedSpecs.length === 0) return;
    setBusy(true);
    setError(null);
    setProgress({ current: 0, total: selectedSpecs.length });
    try {
      const res = await burstPdfToZip(file, selectedSpecs, (c, t) =>
        setProgress({ current: c, total: t })
      );
      setResult({
        blob: res.blob,
        filename: res.filename,
        label: `${selectedSpecs.length} separate PDF files packed into ZIP`,
      });
      onComplete({
        toolId: 'split-pdf',
        toolName: 'Split PDF to ZIP',
        inputName: file.name,
        outputName: res.filename,
        inputBytes: file.size,
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split pages into ZIP.');
    } finally {
      setBusy(false);
    }
  };

  if (!file) {
    return (
      <div className="space-y-4">
        <FileDropzone
          accept=".pdf,application/pdf"
          title={c.dropTitle}
          subtitle={c.dropSub}
          onFiles={(files) => loadFile(files[0])}
          sampleLabel={c.sample}
          onLoadSample={handleLoadSample}
          loadingSample={loadingSample}
        />
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file.name}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {selectedSpecs.length} of {pages.length} pages selected · {formatBytes(file.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFile(null);
              setPages([]);
              setResult(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.workspace.changeFile}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <input
            type="text"
            dir="ltr"
            value={rangeInput}
            onChange={(e) => setRangeInput(e.target.value)}
            placeholder="e.g. 1-3, 5"
            aria-label="Page range"
            className="min-h-[42px] w-40 rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono text-slate-900 focus:border-[#C83226] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={applyRangeSelection}
            className="min-h-[42px] rounded-lg border border-slate-300 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {c.applyRange}
          </button>
          <button
            type="button"
            onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: true })))}
            className="min-h-[42px] rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {c.selectAll}
          </button>
          <button
            type="button"
            onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: !x.selected })))}
            className="min-h-[42px] rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {c.invert}
          </button>
          <button
            type="button"
            onClick={() =>
              setPages((p) =>
                p.map((x) => (x.selected ? { ...x, rotation: (x.rotation + 90) % 360 } : x))
              )
            }
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {c.rotateSelected}
          </button>
        </div>
      </div>

      {loadingPages && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label={c.rendering}
        />
      )}

      {!loadingPages && pages.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {pages.map((p, idx) => (
              <div
                key={`${p.thumb.pageNumber}-${idx}`}
                className={`flex flex-col rounded-xl border p-3 transition-colors ${
                  p.selected
                    ? 'border-[#C83226] bg-white dark:border-[#E04F43] dark:bg-slate-900'
                    : 'border-slate-200 bg-slate-50/70 opacity-60 dark:border-slate-800 dark:bg-slate-900/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => togglePage(idx)}
                  className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
                >
                  <img
                    src={p.thumb.dataUrl}
                    alt={`Page ${p.thumb.pageNumber}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-150"
                    style={{ transform: `rotate(${p.rotation}deg)` }}
                  />
                  <span
                    className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-md border text-xs ${
                      p.selected
                        ? 'border-[#C83226] bg-[#C83226] text-white'
                        : 'border-slate-300 bg-white/90 text-transparent dark:border-slate-600 dark:bg-slate-900/90'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>

                <div className="mt-2.5 flex items-center justify-between gap-1">
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    P.{p.thumb.pageNumber}
                    {p.rotation > 0 ? ` · ${p.rotation}°` : ''}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePage(idx, -1)}
                      aria-label="Move page earlier"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => movePage(idx, 1)}
                      aria-label="Move page later"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => rotatePage(idx)}
                      aria-label="Rotate page 90 degrees"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={selectedSpecs.length === 0 || busy}
              onClick={handleExportPdf}
              className="min-h-[46px] rounded-lg bg-[#C83226] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              {busy ? c.busy : `${c.exportPdf} (${selectedSpecs.length})`}
            </button>
            <button
              type="button"
              disabled={selectedSpecs.length === 0 || busy}
              onClick={handleBurstZip}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <FolderArchive className="h-4 w-4" />
              {c.burstZip}
            </button>
          </div>
        </>
      )}

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label={c.busy}
        />
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {result.label}
              </h4>
              <p className="text-xs font-mono text-slate-500 tabular-nums dark:text-slate-400">
                {result.filename} · {formatBytes(result.blob.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.filename)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            {t.workspace.download}
          </button>
        </div>
      )}
    </div>
  );
};
