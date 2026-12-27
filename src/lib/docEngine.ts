import JSZip from 'jszip';
import mammoth from 'mammoth';
import { marked } from 'marked';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as XLSX from 'xlsx';
import {
  canvasToBlobSafe,
  clampCanvasDimensions,
  decodeImageFile,
  readFileAsArrayBuffer,
  releaseCanvas,
  stripExt,
} from './format';

export interface DocxConversionResult {
  html: string;
  markdown: string;
  plainText: string;
  warnings: string[];
}

export interface SpreadsheetData {
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: string[][];
}

export interface ConvertedImageResult {
  blob: Blob;
  url: string;
  filename: string;
  originalSize: number;
  newSize: number;
  width: number;
  height: number;
}

/**
 * Sanitizes HTML before rendering in preview panels by stripping dangerous tags and event attributes.
 */
export function sanitizePreviewHtml(rawHtml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');
  const blockedTags = doc.querySelectorAll('script, iframe, object, embed, link, meta, style');
  blockedTags.forEach((el) => el.remove());

  const all = doc.body.querySelectorAll('*');
  all.forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || val.startsWith('javascript:')) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return doc.body.innerHTML;
}

function htmlToSimpleMarkdown(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  function walk(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(walk).join('');

    switch (tag) {
      case 'h1':
        return `# ${inner.trim()}\n\n`;
      case 'h2':
        return `## ${inner.trim()}\n\n`;
      case 'h3':
        return `### ${inner.trim()}\n\n`;
      case 'h4':
        return `#### ${inner.trim()}\n\n`;
      case 'p':
        return inner.trim() ? `${inner.trim()}\n\n` : '';
      case 'strong':
      case 'b':
        return `**${inner}**`;
      case 'em':
      case 'i':
        return `*${inner}*`;
      case 'code':
        return `\`${inner}\``;
      case 'pre':
        return `\`\`\`\n${inner.trim()}\n\`\`\`\n\n`;
      case 'li':
        return `- ${inner.trim()}\n`;
      case 'ul':
      case 'ol':
        return `${inner}\n`;
      case 'br':
        return '\n';
      case 'tr': {
        const cells = Array.from(el.querySelectorAll('th, td')).map((c) =>
          (c.textContent || '').trim().replace(/\|/g, '\\|')
        );
        return `| ${cells.join(' | ')} |\n`;
      }
      case 'table':
        return `${inner}\n`;
      default:
        return inner;
    }
  }

  return walk(doc.body)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function convertDocx(file: File): Promise<DocxConversionResult> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const [htmlRes, textRes] = await Promise.all([
    mammoth.convertToHtml({ arrayBuffer }),
    mammoth.extractRawText({ arrayBuffer }),
  ]);

  const cleanHtml = sanitizePreviewHtml(htmlRes.value);
  const markdown = htmlToSimpleMarkdown(cleanHtml);
  return {
    html: cleanHtml,
    markdown,
    plainText: textRes.value.trim(),
    warnings: htmlRes.messages.map((m) => m.message),
  };
}

export function renderMarkdownToHtml(markdown: string): string {
  const raw = marked.parse(markdown, { async: false }) as string;
  return sanitizePreviewHtml(raw);
}

export function buildStandaloneHtmlDocument(title: string, bodyHtml: string): Blob {
  const escapedTitle = title.replace(/[<>&"]/g, (c) =>
    c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : '&quot;'
  );
  const fullHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapedTitle}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.65; color: #0f172a; background: #ffffff; }
  h1, h2, h3 { line-height: 1.25; color: #0f172a; }
  pre { background: #f1f5f9; padding: 14px 16px; border-radius: 8px; overflow-x: auto; font-size: 13px; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
  th { background: #f8fafc; font-weight: 600; }
  blockquote { border-left: 2px solid #94a3b8; margin: 16px 0; padding-left: 16px; color: #475569; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
  return new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
}

/**
 * Strips characters outside WinAnsi Latin-1 range so pdf-lib StandardFonts never throw on emojis/symbols.
 */
function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

interface PdfBlock {
  kind: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'code' | 'table-row' | 'hr';
  text: string;
  cells?: string[];
  isHeader?: boolean;
}

function extractBlocksFromHtml(html: string): PdfBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocks: PdfBlock[] = [];

  function walk(el: Element) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const txt = (el.textContent || '').trim();
      if (txt) blocks.push({ kind: tag, text: txt });
      return;
    }
    if (tag === 'h4' || tag === 'h5' || tag === 'h6') {
      const txt = (el.textContent || '').trim();
      if (txt) blocks.push({ kind: 'h3', text: txt });
      return;
    }
    if (tag === 'p' || tag === 'blockquote') {
      const txt = (el.textContent || '').trim();
      if (txt) blocks.push({ kind: 'p', text: txt });
      return;
    }
    if (tag === 'pre') {
      const txt = (el.textContent || '').trim();
      if (txt) blocks.push({ kind: 'code', text: txt });
      return;
    }
    if (tag === 'li') {
      const txt = (el.textContent || '').trim();
      if (txt) blocks.push({ kind: 'li', text: txt });
      return;
    }
    if (tag === 'hr') {
      blocks.push({ kind: 'hr', text: '' });
      return;
    }
    if (tag === 'tr') {
      const cellEls = Array.from(el.querySelectorAll('th, td'));
      if (cellEls.length > 0) {
        blocks.push({
          kind: 'table-row',
          text: '',
          cells: cellEls.map((c) => (c.textContent || '').trim()),
          isHeader: cellEls[0].tagName.toLowerCase() === 'th',
        });
      }
      return;
    }
    for (const child of Array.from(el.children)) {
      walk(child);
    }
  }

  if (doc.body.children.length === 0) {
    const raw = (doc.body.textContent || '').trim();
    if (raw) {
      raw.split(/\n{2,}/).forEach((para) => {
        if (para.trim()) blocks.push({ kind: 'p', text: para.trim() });
      });
    }
  } else {
    walk(doc.body);
  }
  return blocks;
}

/**
 * Generates a clean multi-page typeset PDF directly in the browser from structured HTML content.
 */
export async function htmlToPdf(
  title: string,
  htmlContent: string,
  pageSize: 'a4' | 'letter' = 'a4'
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await doc.embedFont(StandardFonts.Courier);

  const pageWidth = pageSize === 'a4' ? 595.28 : 612;
  const pageHeight = pageSize === 'a4' ? 841.89 : 792;
  const marginX = 52;
  const marginTop = 56;
  const marginBottom = 52;
  const maxWidth = pageWidth - marginX * 2;

  let page = doc.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight - marginTop;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < marginBottom) {
      page = doc.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - marginTop;
    }
  };

  const wrapLines = (
    text: string,
    font: typeof fontRegular,
    size: number,
    widthLimit: number
  ): string[] => {
    const safe = sanitizeWinAnsi(text);
    const words = safe.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= widthLimit) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [''];
  };

  const blocks = extractBlocksFromHtml(htmlContent);

  for (const block of blocks) {
    if (block.kind === 'hr') {
      ensureSpace(16);
      page.drawLine({
        start: { x: marginX, y: cursorY - 6 },
        end: { x: pageWidth - marginX, y: cursorY - 6 },
        thickness: 0.75,
        color: rgb(0.82, 0.85, 0.89),
      });
      cursorY -= 18;
      continue;
    }

    if (block.kind === 'table-row' && block.cells && block.cells.length > 0) {
      const colCount = Math.min(block.cells.length, 6);
      const colW = maxWidth / colCount;
      const font = block.isHeader ? fontBold : fontRegular;
      const size = 9.5;
      const rowHeight = 20;
      ensureSpace(rowHeight + 4);

      if (block.isHeader) {
        page.drawRectangle({
          x: marginX,
          y: cursorY - rowHeight + 4,
          width: maxWidth,
          height: rowHeight,
          color: rgb(0.95, 0.96, 0.98),
        });
      }

      for (let c = 0; c < colCount; c++) {
        let cellText = sanitizeWinAnsi(block.cells[c] || '');
        while (cellText.length > 3 && font.widthOfTextAtSize(cellText, size) > colW - 8) {
          cellText = cellText.slice(0, -2) + '.';
        }
        page.drawText(cellText, {
          x: marginX + c * colW + 4,
          y: cursorY - 11,
          size,
          font,
          color: rgb(0.1, 0.14, 0.2),
        });
      }

      page.drawLine({
        start: { x: marginX, y: cursorY - rowHeight + 4 },
        end: { x: pageWidth - marginX, y: cursorY - rowHeight + 4 },
        thickness: 0.5,
        color: rgb(0.86, 0.88, 0.92),
      });

      cursorY -= rowHeight;
      continue;
    }

    if (block.kind === 'code') {
      const codeLines = sanitizeWinAnsi(block.text).split('\n');
      const size = 9;
      const lineH = 13;
      ensureSpace(Math.min(codeLines.length, 6) * lineH + 16);
      for (const rawLine of codeLines) {
        ensureSpace(lineH + 4);
        const clipped = rawLine.slice(0, 92);
        page.drawText(clipped, {
          x: marginX + 8,
          y: cursorY - size,
          size,
          font: fontMono,
          color: rgb(0.2, 0.25, 0.33),
        });
        cursorY -= lineH;
      }
      cursorY -= 8;
      continue;
    }

    const isHeading = block.kind === 'h1' || block.kind === 'h2' || block.kind === 'h3';
    const font = isHeading ? fontBold : fontRegular;
    const size =
      block.kind === 'h1' ? 20 : block.kind === 'h2' ? 14.5 : block.kind === 'h3' ? 12 : 10.5;
    const lineH = size * 1.48;
    const indent = block.kind === 'li' ? 14 : 0;
    const prefix = block.kind === 'li' ? '* ' : '';
    const lines = wrapLines(`${prefix}${block.text}`, font, size, maxWidth - indent);

    if (isHeading) {
      cursorY -= block.kind === 'h1' ? 4 : 8;
      ensureSpace(lineH * 2);
    }

    for (const line of lines) {
      ensureSpace(lineH + 4);
      page.drawText(line, {
        x: marginX + indent,
        y: cursorY - size,
        size,
        font,
        color: isHeading ? rgb(0.06, 0.09, 0.16) : rgb(0.18, 0.23, 0.3),
      });
      cursorY -= lineH;
    }
    cursorY -= isHeading ? 6 : 7;
  }

  // Add subtle footer page numbers
  const allPages = doc.getPages();
  allPages.forEach((p, idx) => {
    const label = `${idx + 1} / ${allPages.length}`;
    const w = fontRegular.widthOfTextAtSize(label, 9);
    p.drawText(label, {
      x: (pageWidth - w) / 2,
      y: 26,
      size: 9,
      font: fontRegular,
      color: rgb(0.5, 0.54, 0.6),
    });
  });

  doc.setTitle(sanitizeWinAnsi(title));
  doc.setProducer('PaperPress');
  const bytes = await doc.save({ useObjectStreams: true });
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    filename: `${stripExt(title) || 'document'}.pdf`,
    pageCount: allPages.length,
  };
}

export async function parseSpreadsheetFile(
  file: File,
  preferredSheet?: string
): Promise<SpreadsheetData> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const keySet = new Set<string>();
    arr.forEach((item) => {
      if (item && typeof item === 'object') {
        Object.keys(item).forEach((k) => keySet.add(k));
      }
    });
    const headers = Array.from(keySet);
    const rows = arr.map((item) =>
      headers.map((h) => {
        const v = item && typeof item === 'object' ? (item as Record<string, unknown>)[h] : '';
        return v === null || v === undefined ? '' : String(v);
      })
    );
    return {
      sheetNames: ['Data'],
      activeSheet: 'Data',
      headers,
      rows,
    };
  }

  const buffer = await readFileAsArrayBuffer(file);
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetNames = wb.SheetNames;
  const activeSheet =
    preferredSheet && sheetNames.includes(preferredSheet) ? preferredSheet : sheetNames[0];
  const sheet = wb.Sheets[activeSheet];
  const aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });

  const normalized = aoa.map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? '')) : []));
  const headers = normalized.length > 0 ? normalized[0] : [];
  const rows = normalized.length > 1 ? normalized.slice(1) : [];

  return {
    sheetNames,
    activeSheet,
    headers,
    rows,
  };
}

export async function exportSpreadsheet(
  data: SpreadsheetData,
  baseName: string,
  target: 'xlsx' | 'csv' | 'json' | 'html' | 'pdf'
): Promise<{ blob: Blob; filename: string }> {
  const cleanBase = stripExt(baseName) || 'spreadsheet';
  const aoa = [data.headers, ...data.rows];

  if (target === 'xlsx') {
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, data.activeSheet || 'Sheet1');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return {
      blob: new Blob([out], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      filename: `${cleanBase}.xlsx`,
    };
  }

  if (target === 'csv') {
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const csv = XLSX.utils.sheet_to_csv(ws);
    return {
      blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      filename: `${cleanBase}.csv`,
    };
  }

  if (target === 'json') {
    const objects = data.rows.map((row) => {
      const obj: Record<string, string> = {};
      data.headers.forEach((h, i) => {
        obj[h || `col_${i + 1}`] = row[i] ?? '';
      });
      return obj;
    });
    return {
      blob: new Blob([JSON.stringify(objects, null, 2)], { type: 'application/json;charset=utf-8' }),
      filename: `${cleanBase}.json`,
    };
  }

  // Build HTML table for HTML or PDF export
  const escape = (s: string) =>
    s.replace(/[<>&"]/g, (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : '&quot;'));
  const tableHtml = `<h1>${escape(cleanBase)}</h1><table><thead><tr>${data.headers
    .map((h) => `<th>${escape(h)}</th>`)
    .join('')}</tr></thead><tbody>${data.rows
    .map((r) => `<tr>${data.headers.map((_, i) => `<td>${escape(r[i] ?? '')}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

  if (target === 'html') {
    return {
      blob: buildStandaloneHtmlDocument(cleanBase, tableHtml),
      filename: `${cleanBase}.html`,
    };
  }

  const pdfRes = await htmlToPdf(cleanBase, tableHtml, 'a4');
  return {
    blob: pdfRes.blob,
    filename: `${cleanBase}.pdf`,
  };
}

export async function convertImageFile(
  file: File,
  options: {
    format: 'image/webp' | 'image/jpeg' | 'image/png';
    quality: number;
    maxWidth: number; // 0 = keep original
  }
): Promise<ConvertedImageResult> {
  const decoded = await decodeImageFile(file);
  try {
    let targetW = decoded.width;
    let targetH = decoded.height;

    if (options.maxWidth > 0 && targetW > options.maxWidth) {
      const ratio = options.maxWidth / targetW;
      targetW = Math.round(options.maxWidth);
      targetH = Math.round(targetH * ratio);
    }

    const clamped = clampCanvasDimensions(targetW, targetH);
    const canvas = document.createElement('canvas');
    canvas.width = clamped.width;
    canvas.height = clamped.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (options.format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);
    }

    const blob = await canvasToBlobSafe(canvas, options.format, options.quality);
    const outW = canvas.width;
    const outH = canvas.height;
    releaseCanvas(canvas);

    const ext =
      blob.type === 'image/webp'
        ? 'webp'
        : blob.type === 'image/jpeg'
        ? 'jpg'
        : blob.type === 'image/png'
        ? 'png'
        : options.format === 'image/webp'
        ? 'webp'
        : options.format === 'image/jpeg'
        ? 'jpg'
        : 'png';

    return {
      blob,
      url: URL.createObjectURL(blob),
      filename: `${stripExt(file.name)}.${ext}`,
      originalSize: file.size,
      newSize: blob.size,
      width: outW,
      height: outH,
    };
  } finally {
    decoded.cleanup();
  }
}

export async function zipConvertedImages(
  items: ConvertedImageResult[]
): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  items.forEach((item) => zip.file(item.filename, item.blob));
  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, filename: 'converted-images.zip' };
}
