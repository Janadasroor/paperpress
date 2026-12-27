import React, { useState } from 'react';
import { Download, FileText, RotateCcw } from 'lucide-react';
import {
  buildStandaloneHtmlDocument,
  convertDocx,
  htmlToPdf,
  type DocxConversionResult,
} from '../../lib/docEngine';
import { downloadBlob, formatBytes, stripExt } from '../../lib/format';
import { createSampleDocxFile } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';

interface DocxConverterToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const DocxConverterTool: React.FC<DocxConverterToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.docx;
  const [file, setFile] = useState<File | null>(null);
  const [converted, setConverted] = useState<DocxConversionResult | null>(null);
  const [previewTab, setPreviewTab] = useState<'formatted' | 'markdown' | 'text'>('formatted');
  const [busy, setBusy] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File) => {
    setBusy(true);
    setError(null);
    setConverted(null);
    try {
      const res = await convertDocx(selected);
      setFile(selected);
      setConverted(res);
    } catch {
      setError('Could not read this .docx document. Ensure it is a valid Word OpenXML (.docx) file.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      const sample = await createSampleDocxFile();
      await loadFile(sample);
    } finally {
      setLoadingSample(false);
    }
  };

  const exportFormat = async (target: 'pdf' | 'html' | 'md' | 'txt') => {
    if (!file || !converted) return;
    const base = stripExt(file.name);

    if (target === 'pdf') {
      setExportingPdf(true);
      try {
        const res = await htmlToPdf(base, converted.html, 'a4');
        downloadBlob(res.blob, res.filename);
        onComplete({
          toolId: 'docx-converter',
          toolName: 'Word to PDF',
          inputName: file.name,
          outputName: res.filename,
          inputBytes: file.size,
          outputBytes: res.blob.size,
        });
      } finally {
        setExportingPdf(false);
      }
      return;
    }

    if (target === 'html') {
      const blob = buildStandaloneHtmlDocument(base, converted.html);
      downloadBlob(blob, `${base}.html`);
      onComplete({
        toolId: 'docx-converter',
        toolName: 'Word to HTML',
        inputName: file.name,
        outputName: `${base}.html`,
        inputBytes: file.size,
        outputBytes: blob.size,
      });
      return;
    }

    if (target === 'md') {
      const blob = new Blob([converted.markdown], { type: 'text/markdown;charset=utf-8' });
      downloadBlob(blob, `${base}.md`);
      onComplete({
        toolId: 'docx-converter',
        toolName: 'Word to Markdown',
        inputName: file.name,
        outputName: `${base}.md`,
        inputBytes: file.size,
        outputBytes: blob.size,
      });
      return;
    }

    const blob = new Blob([converted.plainText], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${base}.txt`);
    onComplete({
      toolId: 'docx-converter',
      toolName: 'Word to Text',
      inputName: file.name,
      outputName: `${base}.txt`,
      inputBytes: file.size,
      outputBytes: blob.size,
    });
  };

  if (!file) {
    return (
      <div className="space-y-4">
        <FileDropzone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          title={c.dropTitle}
          subtitle={c.dropSub}
          onFiles={(files) => loadFile(files[0])}
          sampleLabel={c.sample}
          onLoadSample={handleLoadSample}
          loadingSample={loadingSample}
        />
        {busy && <p className="text-sm text-slate-500">Reading Word document...</p>}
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
              {formatBytes(file.size)} · Ready to export
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setConverted(null);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      {/* Export Buttons Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {c.exportTitle}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={exportingPdf}
            onClick={() => exportFormat('pdf')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C83226] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B22B20] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            {exportingPdf ? c.buildingPdf : c.exportPdf}
          </button>
          <button
            type="button"
            onClick={() => exportFormat('html')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            HTML
          </button>
          <button
            type="button"
            onClick={() => exportFormat('md')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Markdown (.md)
          </button>
          <button
            type="button"
            onClick={() => exportFormat('txt')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            TXT
          </button>
        </div>
      </div>

      {/* Document Preview */}
      {converted && (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  ['formatted', c.formattedTab],
                  ['markdown', c.markdownTab],
                  ['text', c.textTab],
                ] as const
              ).map(([tab, lbl]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPreviewTab(tab)}
                  className={`min-h-[34px] rounded-md px-3 text-xs font-medium ${
                    previewTab === tab
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[460px] overflow-y-auto p-6">
            {previewTab === 'formatted' ? (
              <div
                className="doc-prose text-sm text-slate-800 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: converted.html }}
              />
            ) : (
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {previewTab === 'markdown' ? converted.markdown : converted.plainText}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
