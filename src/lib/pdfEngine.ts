import JSZip from 'jszip';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { stripExt } from './format';

// Point PDF.js to the locally bundled worker (100% offline, zero external CDN requests)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export interface PdfInfo {
  pageCount: number;
  byteSize: number;
}

export interface PdfThumbnail {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export interface CompressOptions {
  mode: 'reencode' | 'structural';
  dpi: number; // e.g., 72, 110, 144, 180
  quality: number; // 0.35 to 0.92
  grayscale: boolean;
}

export interface CompressResult {
  blob: Blob;
  filename: string;
  originalSize: number;
  compressedSize: number;
  pageCount: number;
  savedPercent: number;
}

export interface PageOrganizeSpec {
  originalPageNumber: number; // 1-based
  rotation: number; // 0, 90, 180, 270
}

export interface StampOptions {
  watermarkText: string;
  watermarkOpacity: number;
  watermarkSize: number;
  watermarkAngle: number;
  watermarkColor: 'slate' | 'red' | 'blue';
  addPageNumbers: boolean;
  pageNumberPosition: 'bottom-center' | 'bottom-right' | 'bottom-left';
  pageNumberFormat: 'short' | 'full';
}

export interface ImagesToPdfOptions {
  pageSize: 'a4' | 'letter' | 'fit';
  orientation: 'portrait' | 'landscape';
  margin: number; // points
}

export interface PdfToImageOptions {
  format: 'image/png' | 'image/jpeg' | 'image/webp';
  scale: number; // 1.0 to 3.0
  quality: number;
  pageNumbers?: number[];
}

export interface RenderedPdfImage {
  pageNumber: number;
  blob: Blob;
  url: string;
  filename: string;
  width: number;
  height: number;
}

export interface ExtractedPdfPageText {
  pageNumber: number;
  text: string;
}

async function openPdfJsDoc(bytes: Uint8Array) {
  const loadingTask = pdfjsLib.getDocument({
    data: bytes.slice(),
    useWorkerFetch: false,
  });
  const doc = await loadingTask.promise;
  return {
    doc,
    destroy: () => loadingTask.destroy(),
  };
}

export async function getPdfInfo(file: File): Promise<PdfInfo> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return {
    pageCount: pdfDoc.getPageCount(),
    byteSize: file.size,
  };
}

export async function renderPdfThumbnails(
  file: File,
  maxWidth = 220,
  onProgress?: (current: number, total: number) => void
): Promise<PdfThumbnail[]> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { doc, destroy } = await openPdfJsDoc(bytes);
  const total = doc.numPages;
  const thumbs: PdfThumbnail[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await doc.getPage(i);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(1.2, maxWidth / Math.max(baseViewport.width, 1));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }

    thumbs.push({
      pageNumber: i,
      dataUrl: canvas.toDataURL('image/jpeg', 0.72),
      width: canvas.width,
      height: canvas.height,
    });
    page.cleanup();
    onProgress?.(i, total);
  }

  await destroy();
  return thumbs;
}

export async function compressPdf(
  file: File,
  options: CompressOptions,
  onProgress?: (current: number, total: number) => void
): Promise<CompressResult> {
  const arrayBuffer = await file.arrayBuffer();
  const originalSize = file.size;

  if (options.mode === 'structural') {
    const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const outDoc = await PDFDocument.create();
    const indices = srcDoc.getPageIndices();
    const copiedPages = await outDoc.copyPages(srcDoc, indices);
    copiedPages.forEach((p, idx) => {
      outDoc.addPage(p);
      onProgress?.(idx + 1, indices.length);
    });
    // Strip bloated metadata fields
    outDoc.setProducer('PaperPress');
    outDoc.setCreator('PaperPress');
    const saved = await outDoc.save({ useObjectStreams: true, addDefaultPage: false });
    const blob = new Blob([new Uint8Array(saved)], { type: 'application/pdf' });
    const savedPercent = originalSize > 0 ? ((originalSize - blob.size) / originalSize) * 100 : 0;
    return {
      blob,
      filename: `${stripExt(file.name)}-optimized.pdf`,
      originalSize,
      compressedSize: blob.size,
      pageCount: indices.length,
      savedPercent,
    };
  }

  // Visual re-encode compression via PDF.js canvas rendering + JPEG re-embedding
  const bytes = new Uint8Array(arrayBuffer);
  const { doc: srcJsDoc, destroy } = await openPdfJsDoc(bytes);
  const total = srcJsDoc.numPages;
  const outDoc = await PDFDocument.create();
  const scale = Math.max(0.5, options.dpi / 72);

  for (let i = 1; i <= total; i++) {
    const page = await srcJsDoc.getPage(i);
    const ptViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(renderViewport.width));
    canvas.height = Math.max(1, Math.round(renderViewport.height));
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

      if (options.grayscale) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        for (let p = 0; p < data.length; p += 4) {
          const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          data[p] = lum;
          data[p + 1] = lum;
          data[p + 2] = lum;
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }

    const jpegBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode PDF page image'))),
        'image/jpeg',
        options.quality
      );
    });
    const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
    const embedded = await outDoc.embedJpg(jpegBytes);

    const newPage = outDoc.addPage([ptViewport.width, ptViewport.height]);
    newPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: ptViewport.width,
      height: ptViewport.height,
    });

    page.cleanup();
    onProgress?.(i, total);
  }

  await destroy();
  outDoc.setProducer('PaperPress');
  outDoc.setCreator('PaperPress');
  const savedBytes = await outDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(savedBytes)], { type: 'application/pdf' });
  const savedPercent = originalSize > 0 ? ((originalSize - blob.size) / originalSize) * 100 : 0;

  return {
    blob,
    filename: `${stripExt(file.name)}-compressed.pdf`,
    originalSize,
    compressedSize: blob.size,
    pageCount: total,
    savedPercent,
  };
}

export async function mergePdfs(
  files: File[],
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; pageCount: number; filename: string }> {
  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < files.length; i++) {
    const buf = await files[i].arrayBuffer();
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((p) => merged.addPage(p));
    totalPages += copied.length;
    onProgress?.(i + 1, files.length);
  }

  merged.setProducer('PaperPress');
  const bytes = await merged.save({ useObjectStreams: true });
  const firstBase = files.length > 0 ? stripExt(files[0].name) : 'document';
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    pageCount: totalPages,
    filename: `${firstBase}-merged.pdf`,
  };
}

export async function organizePdf(
  file: File,
  specs: PageOrganizeSpec[],
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  const srcDoc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const outDoc = await PDFDocument.create();

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const [copied] = await outDoc.copyPages(srcDoc, [spec.originalPageNumber - 1]);
    if (spec.rotation % 360 !== 0) {
      const existing = copied.getRotation().angle;
      copied.setRotation(degrees((existing + spec.rotation) % 360));
    }
    outDoc.addPage(copied);
    onProgress?.(i + 1, specs.length);
  }

  outDoc.setProducer('PaperPress');
  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    filename: `${stripExt(file.name)}-organized.pdf`,
    pageCount: specs.length,
  };
}

export async function burstPdfToZip(
  file: File,
  specs: PageOrganizeSpec[],
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string }> {
  const srcDoc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const zip = new JSZip();
  const base = stripExt(file.name);

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(srcDoc, [spec.originalPageNumber - 1]);
    if (spec.rotation % 360 !== 0) {
      const existing = copied.getRotation().angle;
      copied.setRotation(degrees((existing + spec.rotation) % 360));
    }
    single.addPage(copied);
    const bytes = await single.save({ useObjectStreams: true });
    const padNum = String(i + 1).padStart(2, '0');
    zip.file(`${base}-page-${padNum}.pdf`, bytes);
    onProgress?.(i + 1, specs.length);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  return {
    blob,
    filename: `${base}-pages.zip`,
  };
}

export async function stampPdf(
  file: File,
  options: StampOptions,
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();

  const colorMap = {
    slate: rgb(0.28, 0.33, 0.41),
    red: rgb(0.78, 0.2, 0.15),
    blue: rgb(0.15, 0.39, 0.72),
  };
  const wmColor = colorMap[options.watermarkColor];

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();

    if (options.watermarkText.trim()) {
      const text = options.watermarkText.trim();
      const textWidth = fontBold.widthOfTextAtSize(text, options.watermarkSize);
      const rad = (options.watermarkAngle * Math.PI) / 180;
      const cx = width / 2;
      const cy = height / 2;
      const x = cx - (textWidth / 2) * Math.cos(rad);
      const y = cy - (textWidth / 2) * Math.sin(rad);

      page.drawText(text, {
        x,
        y,
        size: options.watermarkSize,
        font: fontBold,
        color: wmColor,
        opacity: options.watermarkOpacity,
        rotate: degrees(options.watermarkAngle),
      });
    }

    if (options.addPageNumbers) {
      const label =
        options.pageNumberFormat === 'full'
          ? `Page ${idx + 1} of ${pages.length}`
          : `${idx + 1} / ${pages.length}`;
      const size = 10;
      const tw = fontRegular.widthOfTextAtSize(label, size);
      let x = (width - tw) / 2;
      if (options.pageNumberPosition === 'bottom-right') x = width - tw - 36;
      if (options.pageNumberPosition === 'bottom-left') x = 36;

      page.drawText(label, {
        x,
        y: 24,
        size,
        font: fontRegular,
        color: rgb(0.35, 0.38, 0.44),
      });
    }

    onProgress?.(idx + 1, pages.length);
  });

  doc.setProducer('PaperPress');
  const bytes = await doc.save({ useObjectStreams: true });
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    filename: `${stripExt(file.name)}-stamped.pdf`,
    pageCount: pages.length,
  };
}

async function normalizeImageForPdf(file: File): Promise<{ bytes: Uint8Array; isPng: boolean }> {
  const mime = file.type.toLowerCase();
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: false };
  }
  if (mime === 'image/png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: true };
  }
  // Convert WebP / GIF / BMP / SVG to PNG via browser canvas
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
  }
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image conversion failed'))),
      'image/jpeg',
      0.92
    );
  });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), isPng: false };
}

export async function imagesToPdf(
  files: File[],
  options: ImagesToPdfOptions,
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string; pageCount: number }> {
  const doc = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const normalized = await normalizeImageForPdf(files[i]);
    const embedded = normalized.isPng
      ? await doc.embedPng(normalized.bytes)
      : await doc.embedJpg(normalized.bytes);

    let pageW = embedded.width;
    let pageH = embedded.height;

    if (options.pageSize === 'a4') {
      pageW = 595.28;
      pageH = 841.89;
    } else if (options.pageSize === 'letter') {
      pageW = 612;
      pageH = 792;
    }

    if (options.pageSize !== 'fit' && options.orientation === 'landscape') {
      [pageW, pageH] = [pageH, pageW];
    }

    const page = doc.addPage([pageW, pageH]);
    const margin = options.pageSize === 'fit' ? 0 : options.margin;
    const availW = Math.max(10, pageW - margin * 2);
    const availH = Math.max(10, pageH - margin * 2);
    const ratio = Math.min(availW / embedded.width, availH / embedded.height);
    const drawW = embedded.width * ratio;
    const drawH = embedded.height * ratio;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });

    onProgress?.(i + 1, files.length);
  }

  doc.setProducer('PaperPress');
  const bytes = await doc.save({ useObjectStreams: true });
  const base = files.length === 1 ? stripExt(files[0].name) : 'images-bundle';
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    filename: `${base}.pdf`,
    pageCount: files.length,
  };
}

export async function pdfToImages(
  file: File,
  options: PdfToImageOptions,
  onProgress?: (current: number, total: number) => void
): Promise<RenderedPdfImage[]> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { doc, destroy } = await openPdfJsDoc(bytes);
  const targets =
    options.pageNumbers && options.pageNumbers.length > 0
      ? options.pageNumbers.filter((n) => n >= 1 && n <= doc.numPages)
      : Array.from({ length: doc.numPages }, (_, i) => i + 1);

  const ext =
    options.format === 'image/png' ? 'png' : options.format === 'image/webp' ? 'webp' : 'jpg';
  const base = stripExt(file.name);
  const results: RenderedPdfImage[] = [];

  for (let idx = 0; idx < targets.length; idx++) {
    const pageNum = targets[idx];
    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale: options.scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to render image'))),
        options.format,
        options.quality
      );
    });
    const pad = String(pageNum).padStart(2, '0');
    results.push({
      pageNumber: pageNum,
      blob,
      url: URL.createObjectURL(blob),
      filename: `${base}-page-${pad}.${ext}`,
      width: canvas.width,
      height: canvas.height,
    });
    page.cleanup();
    onProgress?.(idx + 1, targets.length);
  }

  await destroy();
  return results;
}

export async function zipRenderedImages(
  images: RenderedPdfImage[],
  baseName: string
): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  for (const img of images) {
    zip.file(img.filename, img.blob);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  return {
    blob,
    filename: `${stripExt(baseName)}-images.zip`,
  };
}

export async function pdfToText(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<{ pages: ExtractedPdfPageText[]; plainText: string; markdown: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { doc, destroy } = await openPdfJsDoc(bytes);
  const total = doc.numPages;
  const pages: ExtractedPdfPageText[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();

    let lastY: number | null = null;
    const lines: string[] = [];
    let currentLine = '';

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      const transform = item.transform as number[];
      const y = transform ? Math.round(transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        currentLine += currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ') ? ` ${str}` : str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    pages.push({
      pageNumber: i,
      text: lines.join('\n'),
    });
    page.cleanup();
    onProgress?.(i, total);
  }

  await destroy();

  const plainText = pages
    .map((p) => `--- Page ${p.pageNumber} ---\n${p.text}`)
    .join('\n\n');

  const markdown = pages
    .map((p) => `## Page ${p.pageNumber}\n\n${p.text}`)
    .join('\n\n---\n\n');

  return { pages, plainText, markdown };
}
