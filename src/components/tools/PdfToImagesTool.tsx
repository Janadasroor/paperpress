import React, { useEffect, useState } from 'react';
import { Download, FileText, FolderArchive, RotateCcw } from 'lucide-react';
import {
  getPdfInfo,
  pdfToImages,
  zipRenderedImages,
  type RenderedPdfImage,
} from '../../lib/pdfEngine';
import { downloadBlob, formatBytes, parsePageRanges } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface PdfToImagesToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const PdfToImagesTool: React.FC<PdfToImagesToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.pdf2img;
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [scale, setScale] = useState(2);
  const [rangeText, setRangeText] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [images, setImages] = useState<RenderedPdfImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, [images]);

  const loadFile = async (selected: File) => {
    setError(null);
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
    try {
      const info = await getPdfInfo(selected);
      setFile(selected);
      setPageCount(info.pageCount);
      setRangeText(`1-${info.pageCount}`);
    } catch {
      setError('Could not read this PDF file.');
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

  const handleRender = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
    const pageNumbers = parsePageRanges(rangeText, pageCount);
    setProgress({ current: 0, total: pageNumbers.length || pageCount });
    try {
      const rendered = await pdfToImages(
        file,
        {
          format,
          scale,
          quality: 0.9,
          pageNumbers,
        },
        (c, t) => setProgress({ current: c, total: t })
      );
      setImages(rendered);
      const totalOut = rendered.reduce((sum, r) => sum + r.blob.size, 0);
      onComplete({
        toolId: 'pdf-to-images',
        toolName: 'PDF to Images',
        inputName: file.name,
        outputName: `${rendered.length} rendered ${rendered.length === 1 ? 'image' : 'images'}`,
        inputBytes: file.size,
        outputBytes: totalOut,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render PDF pages.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadZip = async () => {
    if (!file || images.length === 0) return;
    const zipped = await zipRenderedImages(images, file.name);
    downloadBlob(zipped.blob, zipped.filename);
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="h-5 w-5 text-slate-600 dark:text-slate-300 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file.name}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatBytes(file.size)} · {pageCount} pages
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            images.forEach((img) => URL.revokeObjectURL(img.url));
            setImages([]);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {c.format}
            </span>
            <div className="mt-2 flex gap-1.5">
              {(
                [
                  ['image/png', 'PNG'],
                  ['image/jpeg', 'JPEG'],
                  ['image/webp', 'WebP'],
                ] as const
              ).map(([fmt, lbl]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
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
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {c.scale}
            </span>
            <div className="mt-2 flex gap-1.5">
              {[
                [1, '1x'],
                [1.5, '1.5x'],
                [2, '2x'],
                [3, '3x'],
              ].map(([val, lbl]) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => setScale(Number(val))}
                  className={`min-h-[40px] flex-1 rounded-md border text-xs font-medium ${
                    scale === val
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {c.pages}
            </label>
            <input
              type="text"
              dir="ltr"
              value={rangeText}
              onChange={(e) => setRangeText(e.target.value)}
              placeholder={`1-${pageCount}`}
              className="mt-2 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-[#C83226] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={handleRender}
            className="min-h-[46px] rounded-lg bg-[#C83226] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B22B20] disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            {busy ? c.busy : c.action}
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0"
            >
              <FolderArchive className="h-4 w-4" />
              {c.downloadZip} ({images.length})
            </button>
          )}
        </div>
      </div>

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label={c.busy}
        />
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => (
            <div
              key={img.pageNumber}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                <img
                  src={img.url}
                  alt={`Rendered page ${img.pageNumber}`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Page {img.pageNumber}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    {img.width}×{img.height} · {formatBytes(img.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(img.blob, img.filename)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.workspace.save}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
