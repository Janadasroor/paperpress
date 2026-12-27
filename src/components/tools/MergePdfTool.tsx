import React, { useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Download, FileText, Plus, Trash2 } from 'lucide-react';
import { getPdfInfo, mergePdfs } from '../../lib/pdfEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
}

interface MergePdfToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const MergePdfTool: React.FC<MergePdfToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.merge;
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const addFiles = async (files: File[]) => {
    setError(null);
    setResult(null);
    const loaded: QueuedPdf[] = [];
    for (const f of files) {
      try {
        const info = await getPdfInfo(f);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file: f,
          pageCount: info.pageCount,
        });
      } catch {
        setError(`Skipped "${f.name}" because it could not be opened as an unlocked PDF.`);
      }
    }
    setItems((prev) => [...prev, ...loaded]);
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      const a = await createSamplePdf('Part-1-Overview.pdf');
      const b = await createSamplePdf('Part-2-Appendix.pdf');
      await addFiles([a, b]);
    } finally {
      setLoadingSample(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
    setResult(null);
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setResult(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) return;
    setBusy(true);
    setError(null);
    setProgress({ current: 0, total: items.length });
    try {
      const res = await mergePdfs(
        items.map((i) => i.file),
        (current, total) => setProgress({ current, total })
      );
      setResult(res);
      const totalInputBytes = items.reduce((sum, i) => sum + i.file.size, 0);
      onComplete({
        toolId: 'merge-pdf',
        toolName: 'Merge PDF',
        inputName: `${items.length} PDF files`,
        outputName: res.filename,
        inputBytes: totalInputBytes,
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setBusy(false);
    }
  };

  const totalPages = items.reduce((acc, item) => acc + item.pageCount, 0);
  const totalBytes = items.reduce((acc, item) => acc + item.file.size, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".pdf,application/pdf"
        multiple
        compact={items.length > 0}
        title={items.length > 0 ? c.dropTitleMore : c.dropTitleEmpty}
        subtitle={c.dropSub}
        onFiles={addFiles}
        sampleLabel={items.length === 0 ? c.sample : undefined}
        onLoadSample={items.length === 0 ? handleLoadSample : undefined}
        loadingSample={loadingSample}
      />

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {c.queueTitle}
              <span className="ms-2 font-mono text-xs font-normal text-slate-500 tabular-nums dark:text-slate-400">
                {items.length} · {totalPages}p · {formatBytes(totalBytes)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setResult(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              {t.workspace.clearAll}
            </button>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-slate-400 tabular-nums w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.file.name}
                    </p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move up"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move down"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label="Remove file"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {items.length < 2 ? c.needTwo : c.orderNote}
            </p>
            <button
              type="button"
              disabled={items.length < 2 || busy}
              onClick={handleMerge}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C83226] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              {busy ? c.busy : `${c.actionPrefix} (${items.length})`}
            </button>
          </div>
        </div>
      )}

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label={c.busy}
        />
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {c.readyTitle}
              </h4>
              <p className="text-xs font-mono text-slate-500 tabular-nums dark:text-slate-400">
                {result.filename} · {result.pageCount}p · {formatBytes(result.blob.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.filename)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            {c.download}
          </button>
        </div>
      )}
    </div>
  );
};
