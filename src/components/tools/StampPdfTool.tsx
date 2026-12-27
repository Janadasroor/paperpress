import React, { useState } from 'react';
import { CheckCircle2, Download, FileText, RotateCcw } from 'lucide-react';
import { getPdfInfo, stampPdf, type StampOptions } from '../../lib/pdfEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface StampPdfToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const StampPdfTool: React.FC<StampPdfToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.stamp;
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [options, setOptions] = useState<StampOptions>({
    watermarkText: 'CONFIDENTIAL',
    watermarkOpacity: 0.2,
    watermarkSize: 44,
    watermarkAngle: 35,
    watermarkColor: 'red',
    addPageNumbers: true,
    pageNumberPosition: 'bottom-center',
    pageNumberFormat: 'full',
  });
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File) => {
    setError(null);
    setResult(null);
    try {
      const info = await getPdfInfo(selected);
      setFile(selected);
      setPageCount(info.pageCount);
    } catch {
      setError('Could not open this PDF file.');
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

  const handleStamp = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setProgress({ current: 0, total: pageCount });
    try {
      const res = await stampPdf(file, options, (c, t) => setProgress({ current: c, total: t }));
      setResult(res);
      onComplete({
        toolId: 'stamp-pdf',
        toolName: 'Watermark & Stamp',
        inputName: file.name,
        outputName: res.filename,
        inputBytes: file.size,
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stamp PDF.');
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

  const previewColor =
    options.watermarkColor === 'red'
      ? 'text-[#C83226]'
      : options.watermarkColor === 'blue'
      ? 'text-blue-700'
      : 'text-slate-600';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="h-5 w-5 text-slate-600 dark:text-slate-300 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file.name}
            </p>
            <p className="text-xs font-mono text-slate-500 tabular-nums dark:text-slate-400">
              {formatBytes(file.size)} · {pageCount} pages
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setResult(null);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {c.watermarkLabel}
            </label>
            <input
              type="text"
              value={options.watermarkText}
              onChange={(e) => {
                setOptions({ ...options, watermarkText: e.target.value });
                setResult(null);
              }}
              placeholder="e.g. DRAFT, CONFIDENTIAL, INTERNAL"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#C83226] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{c.opacity}</span>
                <span className="font-mono tabular-nums">
                  {Math.round(options.watermarkOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.65}
                step={0.05}
                value={options.watermarkOpacity}
                onChange={(e) =>
                  setOptions({ ...options, watermarkOpacity: Number(e.target.value) })
                }
                className="mt-2 w-full accent-[#C83226]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{c.fontSize}</span>
                <span className="font-mono tabular-nums">{options.watermarkSize} pt</span>
              </div>
              <input
                type="range"
                min={20}
                max={72}
                step={2}
                value={options.watermarkSize}
                onChange={(e) => setOptions({ ...options, watermarkSize: Number(e.target.value) })}
                className="mt-2 w-full accent-[#C83226]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{c.angle}</span>
                <span className="font-mono tabular-nums">{options.watermarkAngle}°</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={5}
                value={options.watermarkAngle}
                onChange={(e) => setOptions({ ...options, watermarkAngle: Number(e.target.value) })}
                className="mt-2 w-full accent-[#C83226]"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {c.inkColor}
            </span>
            <div className="mt-2 flex gap-2">
              {(['red', 'slate', 'blue'] as const).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setOptions({ ...options, watermarkColor: color })}
                  className={`min-h-[38px] rounded-lg border px-3.5 text-xs font-medium capitalize transition-colors ${
                    options.watermarkColor === color
                      ? 'border-[#C83226] bg-[#C83226]/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {color === 'red' ? 'Red' : color === 'blue' ? 'Blue' : 'Slate'}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={options.addPageNumbers}
                onChange={(e) => setOptions({ ...options, addPageNumbers: e.target.checked })}
                className="h-4 w-4 accent-[#C83226]"
              />
              <span>{c.addNumbers}</span>
            </label>

            {options.addPageNumbers && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{c.position}</span>
                  <div className="mt-1.5 flex gap-1.5">
                    {(
                      [
                        ['bottom-left', 'L'],
                        ['bottom-center', 'C'],
                        ['bottom-right', 'R'],
                      ] as const
                    ).map(([pos, lbl]) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setOptions({ ...options, pageNumberPosition: pos })}
                        className={`min-h-[36px] flex-1 rounded-md border text-xs font-medium ${
                          options.pageNumberPosition === pos
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{c.style}</span>
                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOptions({ ...options, pageNumberFormat: 'full' })}
                      className={`min-h-[36px] flex-1 rounded-md border text-xs font-medium ${
                        options.pageNumberFormat === 'full'
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Page 1 of {pageCount}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOptions({ ...options, pageNumberFormat: 'short' })}
                      className={`min-h-[36px] flex-1 rounded-md border text-xs font-medium ${
                        options.pageNumberFormat === 'short'
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      1 / {pageCount}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={busy || (!options.watermarkText.trim() && !options.addPageNumbers)}
            onClick={handleStamp}
            className="min-h-[46px] rounded-lg bg-[#C83226] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            {busy ? c.busy : c.action}
          </button>
        </div>

        {/* Live Layout Preview */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/50">
          <span className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            {c.preview}
          </span>
          <div className="relative flex aspect-[1/1.41] w-52 flex-col justify-between overflow-hidden rounded-md border border-slate-200 bg-white p-5 shadow-xs">
            <div className="space-y-2">
              <div className="h-2.5 w-2/3 rounded-xs bg-slate-200" />
              <div className="h-1.5 w-full rounded-xs bg-slate-100" />
              <div className="h-1.5 w-5/6 rounded-xs bg-slate-100" />
              <div className="h-1.5 w-4/5 rounded-xs bg-slate-100" />
            </div>

            {options.watermarkText.trim() && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                <span
                  className={`font-display font-bold tracking-wider uppercase whitespace-nowrap ${previewColor}`}
                  style={{
                    opacity: options.watermarkOpacity,
                    fontSize: `${Math.max(11, options.watermarkSize * 0.36)}px`,
                    transform: `rotate(${-options.watermarkAngle}deg)`,
                  }}
                >
                  {options.watermarkText}
                </span>
              </div>
            )}

            <div
              className={`font-mono text-[9px] text-slate-500 ${
                options.pageNumberPosition === 'bottom-left'
                  ? 'text-left'
                  : options.pageNumberPosition === 'bottom-right'
                  ? 'text-right'
                  : 'text-center'
              }`}
            >
              {options.addPageNumbers
                ? options.pageNumberFormat === 'full'
                  ? `Page 1 of ${pageCount}`
                  : `1 / ${pageCount}`
                : '\u00A0'}
            </div>
          </div>
        </div>
      </div>

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label="Stamping PDF pages..."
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
