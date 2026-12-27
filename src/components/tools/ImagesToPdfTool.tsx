import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Download, Trash2 } from 'lucide-react';
import { imagesToPdf, type ImagesToPdfOptions } from '../../lib/pdfEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSampleImages } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
}

interface ImagesToPdfToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const ImagesToPdfTool: React.FC<ImagesToPdfToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.img2pdf;
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [options, setOptions] = useState<ImagesToPdfOptions>({
    pageSize: 'a4',
    orientation: 'portrait',
    margin: 28,
  });
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  const addFiles = (files: File[]) => {
    setError(null);
    setResult(null);
    const valid = files.filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('Please choose PNG, JPG, WebP, or GIF image files.');
      return;
    }
    const next = valid.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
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

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
    setResult(null);
  };

  const remove = (id: string) => {
    setImages((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setResult(null);
  };

  const handleConvert = async () => {
    if (images.length === 0) return;
    setBusy(true);
    setError(null);
    setProgress({ current: 0, total: images.length });
    try {
      const res = await imagesToPdf(
        images.map((i) => i.file),
        options,
        (c, t) => setProgress({ current: c, total: t })
      );
      setResult(res);
      onComplete({
        toolId: 'images-to-pdf',
        toolName: 'Images to PDF',
        inputName: `${images.length} ${images.length === 1 ? 'image' : 'images'}`,
        outputName: res.filename,
        inputBytes: images.reduce((s, i) => s + i.file.size, 0),
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF from images.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        compact={images.length > 0}
        title={images.length > 0 ? c.dropTitleMore : c.dropTitleEmpty}
        subtitle={c.dropSub}
        onFiles={addFiles}
        sampleLabel={images.length === 0 ? c.sample : undefined}
        onLoadSample={images.length === 0 ? handleLoadSample : undefined}
        loadingSample={loadingSample}
      />

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="space-y-5">
          {/* Page Layout Controls */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {c.pageSize}
              </span>
              <div className="mt-2 flex gap-1.5">
                {(
                  [
                    ['a4', 'A4'],
                    ['letter', 'Letter'],
                    ['fit', 'Fit'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setOptions({ ...options, pageSize: val });
                      setResult(null);
                    }}
                    className={`min-h-[38px] flex-1 rounded-md border text-xs font-medium ${
                      options.pageSize === val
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
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {c.orientation}
              </span>
              <div className="mt-2 flex gap-1.5">
                {(['portrait', 'landscape'] as const).map((orient) => (
                  <button
                    key={orient}
                    type="button"
                    disabled={options.pageSize === 'fit'}
                    onClick={() => {
                      setOptions({ ...options, orientation: orient });
                      setResult(null);
                    }}
                    className={`min-h-[38px] flex-1 rounded-md border text-xs font-medium capitalize disabled:opacity-40 ${
                      options.orientation === orient
                        ? 'border-[#C83226] bg-[#C83226]/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {orient}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {c.margin}
              </span>
              <div className="mt-2 flex gap-1.5">
                {[
                  [0, '0'],
                  [28, '28pt'],
                  [52, '52pt'],
                ].map(([m, lbl]) => (
                  <button
                    key={String(m)}
                    type="button"
                    disabled={options.pageSize === 'fit'}
                    onClick={() => {
                      setOptions({ ...options, margin: Number(m) });
                      setResult(null);
                    }}
                    className={`min-h-[38px] flex-1 rounded-md border text-xs font-medium disabled:opacity-40 ${
                      options.margin === m
                        ? 'border-[#C83226] bg-[#C83226]/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Image Queue */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {c.pagesLabel} ({images.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  images.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                  setImages([]);
                  setResult(null);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                {t.workspace.clearAll}
              </button>
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {images.map((item, idx) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-400 tabular-nums w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-12 w-12 rounded-md border border-slate-200 object-cover shrink-0 dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.file.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                      aria-label="Move earlier"
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => move(idx, 1)}
                      aria-label="Move later"
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label="Remove image"
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end border-t border-slate-200 p-4 dark:border-slate-800">
              <button
                type="button"
                disabled={busy}
                onClick={handleConvert}
                className="min-h-[46px] rounded-lg bg-[#C83226] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B22B20] disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                {busy ? c.busy : `${c.action} (${images.length})`}
              </button>
            </div>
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
