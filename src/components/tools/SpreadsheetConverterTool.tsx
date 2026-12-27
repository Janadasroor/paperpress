import React, { useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import {
  exportSpreadsheet,
  parseSpreadsheetFile,
  type SpreadsheetData,
} from '../../lib/docEngine';
import { downloadBlob, formatBytes } from '../../lib/format';
import { createSampleSpreadsheetFile } from '../../lib/sampleFiles';
import { useLanguage } from '../../i18n/LanguageContext';
import { FileDropzone } from '../FileDropzone';

interface SpreadsheetConverterToolProps {
  onComplete: (entry: {
    toolId: string;
    toolName: string;
    inputName: string;
    outputName: string;
    inputBytes: number;
    outputBytes: number;
  }) => void;
}

export const SpreadsheetConverterTool: React.FC<SpreadsheetConverterToolProps> = ({
  onComplete,
}) => {
  const { t } = useLanguage();
  const c = t.toolCopy.sheets;
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<SpreadsheetData | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (selected: File, sheetName?: string) => {
    setError(null);
    try {
      const parsed = await parseSpreadsheetFile(selected, sheetName);
      setFile(selected);
      setData(parsed);
    } catch {
      setError('Could not parse this file. Supported formats: .xlsx, .xls, .csv, and .json.');
    }
  };

  const handleLoadSample = async () => {
    const sample = createSampleSpreadsheetFile();
    await loadFile(sample);
  };

  const handleExport = async (target: 'xlsx' | 'csv' | 'json' | 'html' | 'pdf') => {
    if (!file || !data) return;
    setExporting(target);
    try {
      const res = await exportSpreadsheet(data, file.name, target);
      downloadBlob(res.blob, res.filename);
      onComplete({
        toolId: 'spreadsheet-converter',
        toolName: `Convert to ${target.toUpperCase()}`,
        inputName: file.name,
        outputName: res.filename,
        inputBytes: file.size,
        outputBytes: res.blob.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(null);
    }
  };

  if (!file || !data) {
    return (
      <div className="space-y-4">
        <FileDropzone
          accept=".xlsx,.xls,.csv,.json,text/csv,application/json"
          title={c.dropTitle}
          subtitle={c.dropSub}
          onFiles={(files) => loadFile(files[0])}
          sampleLabel={c.sample}
          onLoadSample={handleLoadSample}
        />
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
      </div>
    );
  }

  const previewRows = data.rows.slice(0, 50);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <FileSpreadsheet className="h-5 w-5 text-slate-600 dark:text-slate-300 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file.name}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {data.rows.length} rows · {data.headers.length} columns · {formatBytes(file.size)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setData(null);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.workspace.changeFile}
        </button>
      </div>

      {/* Export Options */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {c.convertTitle}
          </h3>

          {data.sheetNames.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">{c.worksheet}</span>
              <select
                value={data.activeSheet}
                onChange={(e) => loadFile(file, e.target.value)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {data.sheetNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2.5">
          {(
            [
              ['xlsx', 'Excel (.xlsx)'],
              ['csv', 'CSV (.csv)'],
              ['json', 'JSON (.json)'],
              ['pdf', 'PDF Table (.pdf)'],
              ['html', 'HTML Table (.html)'],
            ] as const
          ).map(([target, label], idx) => (
            <button
              key={target}
              type="button"
              disabled={exporting !== null}
              onClick={() => handleExport(target)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${
                idx === 0
                  ? 'bg-[#C83226] text-white hover:bg-[#B22B20]'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Download className="h-4 w-4" />
              {exporting === target ? 'Exporting...' : label}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table Preview */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-4 py-3 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Showing {previewRows.length} of {data.rows.length} rows
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                {data.headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-2.5 font-semibold text-slate-700 whitespace-nowrap dark:text-slate-200"
                  >
                    {header || `Column ${idx + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {previewRows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  {data.headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-4 py-2.5 text-slate-700 tabular-nums whitespace-nowrap dark:text-slate-300"
                    >
                      {row[cIdx] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
