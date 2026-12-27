import React, { useEffect, useState } from 'react';
import { Download, FolderArchive, Trash2 } from 'lucide-react';
import {
  convertImageFile,
  zipConvertedImages,
  type ConvertedImageResult,
} from '../../lib/docEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSampleImages } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';

interface ImageConverterToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const ImageConverterTool: React.FC<ImageConverterToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.imgOpt;
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [results, setResults] = useState<ConvertedImageResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.url));
    };
  }, [results]);

  const addFiles = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('Please pick PNG, JPEG, WebP, or GIF images.');
      return;
    }
    setError(null);
    setFiles((prev) => [...prev, ...valid]);
    setResults([]);
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      const sample = await createSampleImages();
      addFiles(sample);
    } finally {
      setLoadingSample(false);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.url));
    setResults([]);
    try {
      const out: ConvertedImageResult[] = [];
      for (const f of files) {
        out.push(await convertImageFile(f, { format, quality, maxWidth }));
      }
      setResults(out);
      const totalIn = out.reduce((s, x) => s + x.originalSize, 0);
      const totalOut = out.reduce((s, x) => s + x.newSize, 0);
      onComplete({
        toolId: 'image-converter',
        toolName: 'Image Optimizer',
        inputName: `${files.length} ${files.length === 1 ? 'image' : 'images'}`,
        outputName: out.length === 1 ? out[0].filename : `${out.length} optimized images`,
        inputBytes: totalIn,
        outputBytes: totalOut,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image conversion failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleZipDownload = async () => {
    if (results.length === 0) return;
    const zipped = await zipConvertedImages(results);
    downloadBlob(zipped.blob, zipped.filename);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        compact={files.length > 0}
        title={files.length > 0 ? c.dropTitleMore : c.dropTitleEmpty}
        subtitle={c.dropSub}
        onFiles={addFiles}
        sampleLabel={files.length === 0 ? c.sample : undefined}
        onLoadSample={files.length === 0 ? handleLoadSample : undefined}
        loadingSample={loadingSample}
      />

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {c.targetFormat}
              </span>
              <div className="mt-2 flex gap-1.5">
                {(
                  [
                    ['image/webp', 'WebP'],
                    ['image/jpeg', 'JPEG'],
                    ['image/png', 'PNG'],
                  ] as const
                ).map(([fmt, lbl]) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setFormat(fmt);
                      setResults([]);
                    }}
                    className={`min-h-[40px] flex-1 rounded-md border text-xs font-medium ${
                      format === fmt
                        ? 'border-[#C83226] bg-[#C83226]/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>{c.quality}</span>
                <span className="font-mono tabular-nums">
                  {format === 'image/png' ? '100%' : `${Math.round(quality * 100)}%`}
                </span>
              </div>
              <input
                type="range"
                disabled={format === 'image/png'}
                min={0.35}
                max={0.96}
                step={0.03}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-[#C83226] disabled:opacity-40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {c.maxWidth}
              </label>
              <select
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="mt-2 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value={0}>{c.keepOriginal}</option>
                <option value={1920}>1920 px (Full HD)</option>
                <option value={1280}>1280 px (Web)</option>
                <option value={800}>800 px</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">{files.length}</span>
              <button
                type="button"
                onClick={() => {
                  setFiles([]);
                  setResults([]);
                }}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-red-600 dark:text-slate-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.workspace.clearAll}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleConvert}
                className="min-h-[44px] rounded-lg bg-[#C83226] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B22B20] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {busy ? c.busy : `${c.action} (${files.length})`}
              </button>
              {results.length > 1 && (
                <button
                  type="button"
                  onClick={handleZipDownload}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap shrink-0"
                >
                  <FolderArchive className="h-4 w-4" />
                  {c.downloadZip}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item, idx) => {
            const pct =
              item.originalSize > 0
                ? ((item.originalSize - item.newSize) / item.originalSize) * 100
                : 0;
            return (
              <div
                key={`${item.filename}-${idx}`}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={item.url}
                    alt={item.filename}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.filename}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {formatBytes(item.originalSize)} → {formatBytes(item.newSize)}
                      {pct > 1 ? ` (-${pct.toFixed(0)}%)` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(item.blob, item.filename)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.workspace.save}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
