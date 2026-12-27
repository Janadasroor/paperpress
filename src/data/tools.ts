export type ToolId =
  | 'compress-pdf'
  | 'merge-pdf'
  | 'split-pdf'
  | 'stamp-pdf'
  | 'images-to-pdf'
  | 'pdf-to-images'
  | 'pdf-to-text'
  | 'docx-converter'
  | 'markdown-converter'
  | 'spreadsheet-converter'
  | 'image-converter'
  | 'html-app-runner';

export type ToolCategory = 'pdf-optimize' | 'pdf-convert' | 'doc-convert' | 'html-apps';

export interface ToolDefinition {
  id: ToolId;
  category: ToolCategory;
  name: string;
  shortName: string;
  description: string;
  formats: string;
}

export const TOOL_CATEGORIES: { id: ToolCategory; label: string; description: string }[] = [
  {
    id: 'pdf-optimize',
    label: 'PDF Optimize & Organize',
    description: 'Shrink file sizes, combine documents, rearrange or split pages, and add stamps.',
  },
  {
    id: 'pdf-convert',
    label: 'PDF Conversions',
    description: 'Turn photos into PDFs, render PDF pages as crisp images, or extract clean text.',
  },
  {
    id: 'doc-convert',
    label: 'Documents, Sheets & Images',
    description: 'Convert Word files, Markdown notes, Excel spreadsheets, CSV, JSON, and photos.',
  },
  {
    id: 'html-apps',
    label: 'Offline Apps',
    description: 'Load, sandbox, save, and launch standalone .app applications offline.',
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    id: 'compress-pdf',
    category: 'pdf-optimize',
    name: 'Compress PDF',
    shortName: 'Compress PDF',
    description: 'Reduce PDF size for email or storage with custom DPI, quality, or lossless cleanup.',
    formats: 'PDF · Smaller PDF',
  },
  {
    id: 'merge-pdf',
    category: 'pdf-optimize',
    name: 'Merge PDF',
    shortName: 'Merge PDF',
    description: 'Combine multiple PDF documents into one ordered file right on your device.',
    formats: 'Multiple PDFs · Single PDF',
  },
  {
    id: 'split-pdf',
    category: 'pdf-optimize',
    name: 'Split & Organize PDF',
    shortName: 'Split & Rotate',
    description: 'Preview every page, pick ranges, rotate or delete pages, or burst into a ZIP archive.',
    formats: 'PDF · Extracted PDF / ZIP',
  },
  {
    id: 'stamp-pdf',
    category: 'pdf-optimize',
    name: 'Watermark & Page Numbers',
    shortName: 'Watermark & Stamp',
    description: 'Add diagonal text watermarks and automatic page numbering across every page.',
    formats: 'PDF · Stamped PDF',
  },
  {
    id: 'images-to-pdf',
    category: 'pdf-convert',
    name: 'Images to PDF',
    shortName: 'Images to PDF',
    description: 'Turn receipts, scans, and photos into a clean A4, Letter, or full-bleed PDF.',
    formats: 'JPG · PNG · WebP · PDF',
  },
  {
    id: 'pdf-to-images',
    category: 'pdf-convert',
    name: 'PDF to Images',
    shortName: 'PDF to Images',
    description: 'Render PDF pages into high-resolution PNG, JPEG, or WebP images and ZIP them.',
    formats: 'PDF · PNG / JPG / WebP',
  },
  {
    id: 'pdf-to-text',
    category: 'pdf-convert',
    name: 'PDF to Text & Markdown',
    shortName: 'PDF to Text',
    description: 'Extract readable text page-by-page to copy cleanly or export as TXT or Markdown.',
    formats: 'PDF · TXT / MD',
  },
  {
    id: 'docx-converter',
    category: 'doc-convert',
    name: 'Word (DOCX) Converter',
    shortName: 'Word (DOCX)',
    description: 'Open Microsoft Word .docx documents offline and convert to PDF, HTML, Markdown, or TXT.',
    formats: 'DOCX · PDF / HTML / MD / TXT',
  },
  {
    id: 'markdown-converter',
    category: 'doc-convert',
    name: 'Markdown & Text to PDF',
    shortName: 'Markdown to PDF',
    description: 'Write or upload Markdown and plain text with live preview and export to PDF or HTML.',
    formats: 'MD / TXT · PDF / HTML',
  },
  {
    id: 'spreadsheet-converter',
    category: 'doc-convert',
    name: 'Spreadsheet Converter',
    shortName: 'XLSX / CSV / JSON',
    description: 'Inspect tables and convert offline between Excel (.xlsx), CSV, JSON, HTML, and PDF.',
    formats: 'XLSX · CSV · JSON · PDF',
  },
  {
    id: 'image-converter',
    category: 'doc-convert',
    name: 'Image Converter & Compressor',
    shortName: 'Image Optimizer',
    description: 'Batch convert and resize photos between WebP, JPEG, and PNG to save device storage.',
    formats: 'PNG · JPG · WebP · ZIP',
  },
  {
    id: 'html-app-runner',
    category: 'html-apps',
    name: 'App Runner',
    shortName: 'App Runner',
    description: 'Load any .app file, run it in a secure sandbox, edit code, and save offline.',
    formats: '.APP · Standalone App',
  },
];
