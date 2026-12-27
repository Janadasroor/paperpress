import JSZip from 'jszip';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as XLSX from 'xlsx';

async function createSampleChartPng(seed: number, title: string): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(title, 44, 64);

  ctx.fillStyle = '#64748B';
  ctx.font = '18px sans-serif';
  ctx.fillText('Generated locally inside your browser — zero network upload', 44, 98);

  // Subtle horizontal gridlines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const y = 160 + i * 76;
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(916, y);
    ctx.stroke();
  }

  // Bars
  const labels = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'];
  const values = [0.42, 0.68, 0.55, 0.86, 0.74, 0.92].map(
    (v, i) => Math.min(0.95, Math.max(0.25, v + ((seed * 17 + i * 13) % 10) * 0.015 - 0.07))
  );

  labels.forEach((lbl, i) => {
    const x = 86 + i * 132;
    const h = values[i] * 280;
    const y = 464 - h;
    ctx.fillStyle = i === 3 ? '#C83226' : '#1E293B';
    ctx.fillRect(x, y, 76, h);

    ctx.fillStyle = '#334155';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(lbl, x + 26, 498);
  });

  const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

export async function createSamplePdf(name = 'Quarterly-Field-Report.pdf'): Promise<File> {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  const sections = [
    {
      title: '1. Executive Summary',
      body: 'This multi-page sample PDF was generated directly on your device so you can test PDF compression, page splitting, rotation, watermarking, image export, and text extraction without uploading private documents anywhere.',
      chart: 'Regional Output Overview',
    },
    {
      title: '2. Compression Benchmark Notes',
      body: 'PDF documents containing high-resolution bitmap scans or embedded charts compress dramatically when re-encoded at balanced DPI settings. Try switching between Balanced, Smallest, and High Clarity presets to compare file size savings.',
      chart: 'Storage & Bandwidth Savings',
    },
    {
      title: '3. Offline Workflow Checklist',
      body: 'Once PaperPress is loaded once in your browser or installed to your home screen, every PDF tool and document converter continues working on airplanes, trains, and isolated workstations with zero internet connectivity.',
      chart: 'Local Processing Throughput',
    },
  ];

  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    const page = doc.addPage([595.28, 841.89]);
    page.drawRectangle({ x: 0, y: 782, width: 595.28, height: 60, color: rgb(0.07, 0.09, 0.15) });
    page.drawText('PAPERPRESS SAMPLE DOCUMENT', {
      x: 48,
      y: 806,
      size: 11,
      font: bold,
      color: rgb(0.95, 0.96, 0.98),
    });

    page.drawText(sec.title, {
      x: 48,
      y: 726,
      size: 20,
      font: bold,
      color: rgb(0.06, 0.09, 0.16),
    });

    // Simple wrap
    const words = sec.body.split(' ');
    let line = '';
    let y = 692;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (regular.widthOfTextAtSize(test, 11.5) > 496) {
        page.drawText(line, { x: 48, y, size: 11.5, font: regular, color: rgb(0.2, 0.25, 0.33) });
        line = w;
        y -= 18;
      } else {
        line = test;
      }
    }
    if (line) {
      page.drawText(line, { x: 48, y, size: 11.5, font: regular, color: rgb(0.2, 0.25, 0.33) });
    }

    const chartBytes = await createSampleChartPng(i + 1, sec.chart);
    const png = await doc.embedPng(chartBytes);
    page.drawImage(png, { x: 48, y: 290, width: 499, height: 280 });

    page.drawText(`Sample Page ${i + 1} of ${sections.length}`, {
      x: 48,
      y: 44,
      size: 9.5,
      font: regular,
      color: rgb(0.45, 0.5, 0.58),
    });
  }

  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });
}

export async function createSampleImages(): Promise<File[]> {
  const specs = [
    { name: 'receipt-scan-01.png', heading: 'Studio Supplies Receipt', seed: 1 },
    { name: 'project-chart-02.png', heading: 'Q4 Delivery Schedule', seed: 3 },
  ];
  const files: File[] = [];
  for (const spec of specs) {
    const png = await createSampleChartPng(spec.seed, spec.heading);
    files.push(new File([new Uint8Array(png)], spec.name, { type: 'image/png' }));
  }
  return files;
}

export function createSampleMarkdownText(): string {
  return `# Field Operations Handbook

## 1. Purpose
This document demonstrates **offline Markdown conversion**. You can edit the text on the left and export a clean, typeset **PDF** or standalone **HTML** file with zero internet connection.

## 2. Key Offline Guarantees
- Files never leave your phone or computer.
- Works inside airplane mode once loaded once.
- Supports headings, lists, code snippets, and data tables.

## 3. Quarterly Checklist

| Deliverable | Owner | Target |
| --- | --- | --- |
| Compress archival PDFs | Operations | Complete |
| Export client tables | Finance | In Review |
| Bundle receipt scans | Field Team | Complete |

\`\`\`
paperpress --mode offline --privacy local-only
\`\`\`

> Tip: Install PaperPress to your home screen or desktop dock for instant offline access anytime.
`;
}

export function createSampleSpreadsheetFile(): File {
  const data = [
    ['Department', 'Category', 'Q1 Spend ($)', 'Q2 Spend ($)', 'Status'],
    ['Engineering', 'Hardware', '14200', '12850', 'Approved'],
    ['Operations', 'Logistics', '8450', '9100', 'Approved'],
    ['Design', 'Print Proofs', '3200', '2940', 'Completed'],
    ['Field Support', 'Travel', '6780', '7120', 'In Review'],
    ['Facilities', 'Maintenance', '4150', '3980', 'Approved'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Budget2026');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new File([out], 'Department-Budget-2026.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Generates a valid minimal OOXML .docx file in memory using JSZip so users can test DOCX conversion offline.
 */
export async function createSampleDocxFile(): Promise<File> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
      <w:r><w:t>Offline Project Proposal</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>This genuine Microsoft Word (.docx) file was assembled locally in your browser so you can immediately try converting Word documents into PDF, HTML, Markdown, or plain text without an internet connection.</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:pStyle w:val="Heading2"/></w:pPr>
      <w:r><w:t>Project Scope &amp; Deliverables</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>1. Client-side PDF compression and visual page organization on desktop and mobile devices.</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>2. Zero-server document conversion between Word, Markdown, Spreadsheets, Images, and PDF.</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>3. Full Progressive Web App offline caching so every tool works without internet.</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  return new File([blob], 'Project-Proposal-Sample.docx', {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
