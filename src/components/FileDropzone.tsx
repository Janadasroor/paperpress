import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  onFiles: (files: File[]) => void;
  sampleLabel?: string;
  onLoadSample?: () => void;
  loadingSample?: boolean;
  compact?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  accept,
  multiple = false,
  title,
  subtitle,
  onFiles,
  sampleLabel,
  onLoadSample,
  loadingSample = false,
  compact = false,
}) => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles(multiple ? files : [files[0]]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileList(e.dataTransfer.files);
      }}
      className={`rounded-xl border border-dashed transition-colors ${
        isDragging
          ? 'border-[#C83226] bg-[#C83226]/5 dark:border-[#E04F43] dark:bg-[#C83226]/10'
          : 'border-slate-300 bg-white hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
      } ${compact ? 'p-5' : 'px-6 py-10 sm:py-12'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFileList(e.target.files)}
      />

      <div className="flex flex-col items-center text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <Upload className="h-5 w-5" />
        </div>

        <h3 className="mt-3.5 text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="min-h-[44px] rounded-lg bg-[#C83226] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B22B20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83226] whitespace-nowrap shrink-0"
          >
            {multiple ? t.workspace.selectFiles : t.workspace.selectFile}
          </button>

          {onLoadSample && sampleLabel && (
            <button
              type="button"
              disabled={loadingSample}
              onClick={onLoadSample}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {loadingSample ? t.workspace.generatingSample : sampleLabel}
            </button>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
          {t.workspace.privacyFooter}
        </p>
      </div>
    </div>
  );
};
