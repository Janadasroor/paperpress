import React, { useState } from 'react';
import { Check, Copy, Download, FileText, RotateCcw } from 'lucide-react';
import { pdfToText, type ExtractedPdfPageText } from '../../lib/pdfEngine';
import { downloadBlob, formatBytes, stripExt } from '../../lib/format';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';
import { ProgressBar } from '../ProgressBar';

interface PdfToTextToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const PdfToTextTool: React.FC<PdfToTextToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.pdf2txt;
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<ExtractedPdfPageText[]>([]);
  const [plainText, setPlainText] = useState('');
  const [markdown, setMarkdown] = useState('');
  const [viewMode, setViewMode] = useState<'txt' | 'md'>('txt');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File) => {
    setFile(selected);
    setBusy(true);
    setError(null);
    setPages([]);
    setProgress({ current: 0, total: 1 });
    try {
      const res = await pdfToText(selected, (c, t) => setProgress({ current: c, total: t }));
      setPages(res.pages);
      setPlainText(res.plainText);
      setMarkdown(res.markdown);
      const bytes = new Blob([res.plainText]).size;
      onComplete({
        toolId: 'pdf-to-text',
        toolName: 'PDF to Text',
        inputName: selected.name,
        outputName: `${stripExt(selected.name)}.txt`,
        inputBytes: selected.size,
        outputBytes: bytes,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not extract text from this PDF.');
      setFile(null);
    } finally {
      setBusy(false);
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

  const activeText = viewMode === 'md' ? markdown : plainText;
  const wordCount = activeText.trim() ? activeText.trim().split(/\s+/).length : 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownload = (ext: 'txt' | 'md') => {
    if (!file) return;
    const content = ext === 'md' ? markdown : plainText;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${stripExt(file.name)}.${ext}`);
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
              {pages.length} pages · {wordCount.toLocaleString()} words · {formatBytes(file.size)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setPages([]);
            setPlainText('');
            setMarkdown('');
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      {busy && (
        <ProgressBar
          current={progress.current}
          total={progress.total}
          label="Extracting..."
        />
      )}

      {!busy && pages.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('txt')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                  viewMode === 'txt'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.plainTab}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('md')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                  viewMode === 'md'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {c.mdTab}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.workspace.copied : t.workspace.copyText}
              </button>
              <button
                type="button"
                onClick={() => handleDownload('txt')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#C83226] px-4 text-xs font-semibold text-white hover:bg-[#B22B20] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                {c.downloadTxt}
              </button>
              <button
                type="button"
                onClick={() => handleDownload('md')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                {c.downloadMd}
              </button>
            </div>
          </div>

          <div className="p-4">
            <textarea
              readOnly
              value={activeText || 'No selectable text layer was found (this PDF may be an image-only scan).'}
              rows={15}
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            />
          </div>
        </div>
      )}
    </div>
  );
};
