import React, { useMemo, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  buildStandaloneHtmlDocument,
  htmlToPdf,
  renderMarkdownToHtml,
} from '../../lib/docEngine';
import { downloadBlob, stripExt } from '../../lib/format';
import { createSampleMarkdownText } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';

interface MarkdownConverterToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const MarkdownConverterTool: React.FC<MarkdownConverterToolProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const c = t.toolCopy.markdown;
  const [title, setTitle] = useState('Field-Operations-Handbook');
  const [markdown, setMarkdown] = useState(() => createSampleMarkdownText());
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewHtml = useMemo(() => renderMarkdownToHtml(markdown), [markdown]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    setTitle(stripExt(f.name));
    setMarkdown(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const res = await htmlToPdf(title || 'document', previewHtml, pageSize);
      downloadBlob(res.blob, res.filename);
      onComplete({
        toolId: 'markdown-converter',
        toolName: 'Markdown to PDF',
        inputName: `${title || 'document'}.md`,
        outputName: res.filename,
        inputBytes: new Blob([markdown]).size,
        outputBytes: res.blob.size,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleExportHtml = () => {
    const cleanTitle = title.trim() || 'document';
    const blob = buildStandaloneHtmlDocument(cleanTitle, previewHtml);
    downloadBlob(blob, `${cleanTitle}.html`);
    onComplete({
      toolId: 'markdown-converter',
      toolName: 'Markdown to HTML',
      inputName: `${cleanTitle}.md`,
      outputName: `${cleanTitle}.html`,
      inputBytes: new Blob([markdown]).size,
      outputBytes: blob.size,
    });
  };

  return (
    <div className="space-y-5">
      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,text/markdown,text/plain"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            {c.importBtn}
          </button>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Output filename"
            placeholder="Document filename"
            className="min-h-[42px] w-48 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#C83226] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['a4', 'letter'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setPageSize(sz)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium uppercase ${
                  pageSize === sz
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportHtml}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {c.exportHtml}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPdf}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#C83226] px-5 text-xs font-semibold text-white hover:bg-[#B22B20] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? c.exportingPdf : c.exportPdf}
          </button>
        </div>
      </div>

      {/* Split Editor & Live Preview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {c.sourceLabel}
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            rows={18}
            spellCheck={false}
            className="flex-1 resize-none rounded-b-xl bg-transparent p-4 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none dark:text-slate-200"
          />
        </div>

        <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {c.previewLabel}
          </div>
          <div
            className="doc-prose max-h-[470px] flex-1 overflow-y-auto p-6 text-sm text-slate-800 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </div>
      </div>
    </div>
  );
};
