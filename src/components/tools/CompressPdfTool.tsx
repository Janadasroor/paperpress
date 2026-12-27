import React, { useState } from 'react';
import { CheckCircle2, Download, FileText, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  compressPdf,
  getPdfInfo,
  type CompressOptions,
  type CompressResult,
} from '../../lib/pdfEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface CompressPdfToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

type PresetKey = 'balanced' | 'smallest' | 'high' | 'structural';

const PRESETS: Record<
  PresetKey,
  { label: string; summary: string; options: CompressOptions }
> = {
  balanced: {
    label: 'Balanced',
    summary: '130 DPI · 70% JPEG quality · Great for reports & scans',
    options: { mode: 'reencode', dpi: 130, quality: 0.7, grayscale: false },
  },
  smallest: {
    label: 'Smallest (Email)',
    summary: '96 DPI · 50% JPEG quality · Maximum size reduction',
    options: { mode: 'reencode', dpi: 96, quality: 0.5, grayscale: false },
  },
  high: {
    label: 'High Clarity',
    summary: '180 DPI · 84% JPEG quality · Crisp charts & small print',
    options: { mode: 'reencode', dpi: 180, quality: 0.84, grayscale: false },
  },
  structural: {
    label: 'Lossless Cleanup',
    summary: 'Keeps selectable text vectors · Strips unused PDF objects',
    options: { mode: 'structural', dpi: 150, quality: 0.8, grayscale: false },
  },
};

export const CompressPdfTool: React.FC<CompressPdfToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.compress;
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [preset, setPreset] = useState<PresetKey>('balanced');
  const [options, setOptions] = useState<CompressOptions>(PRESETS.balanced.options);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File) => {
    setError(null);
    setResult(null);
    try {
      const info = await getPdfInfo(selected);
      setFile(selected);
      setPageCount(info.pageCount);
    } catch {
      setError('Could not read this PDF file. Please verify it is a valid, unlocked PDF.');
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

  const applyPreset = (key: PresetKey) => {
    setPreset(key);
    setOptions({ ...PRESETS[key].options });
    setResult(null);
  };

  const handleCompress = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress({ current: 0, total: pageCount });
    try {
      const res = await compressPdf(file, options, (current, total) => {
        setProgress({ current, total });
      });
      setResult(res);
      onComplete({
        toolId: 'compress-pdf',
        toolName: 'Compress PDF',
        inputName: file.name,
        outputName: res.filename,
        inputBytes: res.originalSize,
        outputBytes: res.compressedSize,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed on this PDF.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPageCount(0);
    setResult(null);
    setError(null);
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
      {/* Loaded File Summary Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums dark:text-slate-400">
              {formatBytes(file.size)} · {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      {/* Compression Presets */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {c.level}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {PRESETS[preset].summary}
            </p>
          </div>
          {options.mode === 'reencode' && (
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showAdvanced ? c.hideAdvanced : c.showAdvanced}
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => {
            const active = preset === key;
            const label =
              key === 'balanced'
                ? c.balanced
                : key === 'smallest'
                ? c.smallest
                : key === 'high'
                ? c.high
                : c.structural;
            const desc =
              key === 'balanced'
                ? c.balancedDesc
                : key === 'smallest'
                ? c.smallestDesc
                : key === 'high'
                ? c.highDesc
                : c.structuralDesc;
            return (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`min-h-[56px] rounded-lg border p-3.5 text-start transition-colors ${
                  active
                    ? 'border-[#C83226] bg-[#C83226]/5 text-slate-900 dark:border-[#E04F43] dark:bg-[#C83226]/15 dark:text-white'
                    : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold">{label}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{desc}</div>
              </button>
            );
          })}
        </div>

        {showAdvanced && options.mode === 'reencode' && (
          <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-3 dark:border-slate-800">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>{c.dpi}</span>
                <span className="font-mono tabular-nums">{options.dpi} DPI</span>
              </div>
              <input
                type="range"
                min={72}
                max={220}
                step={8}
                value={options.dpi}
                onChange={(e) => {
                  setOptions({ ...options, dpi: Number(e.target.value) });
                  setResult(null);
                }}
                className="mt-2 w-full accent-[#C83226]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>{c.quality}</span>
                <span className="font-mono tabular-nums">{Math.round(options.quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={0.92}
                step={0.03}
                value={options.quality}
                onChange={(e) => {
                  setOptions({ ...options, quality: Number(e.target.value) });
                  setResult(null);
                }}
                className="mt-2 w-full accent-[#C83226]"
              />
            </div>

            <div className="flex items-center">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={options.grayscale}
                  onChange={(e) => {
                    setOptions({ ...options, grayscale: e.target.checked });
                    setResult(null);
                  }}
                  className="h-4 w-4 rounded border-slate-300 accent-[#C83226]"
                />
                <span>{c.grayscale}</span>
              </label>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={handleCompress}
            className="min-h-[46px] rounded-lg bg-[#C83226] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {busy ? c.busy : c.action}
          </button>
        </div>
      </div>

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label={c.progress}
        />
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {/* Compression Result Card */}
      {result && (
        <div className="rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-900/60 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {c.doneTitle}
                </h4>
                <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {formatBytes(result.originalSize)} → {formatBytes(result.compressedSize)}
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

          <div className="mt-4 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{c.original}</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBytes(result.originalSize)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{c.compressed}</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                {formatBytes(result.compressedSize)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{c.reduction}</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {result.savedPercent > 0 ? `-${result.savedPercent.toFixed(1)}%` : '0.0%'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
