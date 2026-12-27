import type { ToolCategory, ToolId } from '../data/tools';

export type Language = 'en' | 'ar';

export interface Translations {
  brand: string;
  nav: {
    all: string;
    pdf: string;
    converters: string;
    apps: string;
    offline: string;
    mobileAll: string;
    mobilePdf: string;
    mobileConvert: string;
    mobileApps: string;
    mobileOffline: string;
  };
  header: {
    installApp: string;
    installIOS: string;
    installOffline: string;
    installModalTitle: string;
    iframeNotice: string;
    copyAppUrl: string;
    copiedAppUrl: string;
    iosModalTitle: string;
    iosStep1Prefix: string;
    iosStep1Bold: string;
    iosStep1Suffix: string;
    iosStep2Prefix: string;
    iosStep2Bold: string;
    iosStep3: string;
    desktopStep1: string;
    desktopStep2: string;
    desktopStep3: string;
    openOfflineGuide: string;
    gotIt: string;
  };
  offlineBanner: string;
  sidebar: {
    searchPlaceholder: string;
    lightMode: string;
    darkMode: string;
    switchLang: string;
  };
  hero: {
    kicker1: string;
    kicker2: string;
    kicker3: string;
    titleAll: string;
    titlePdf: string;
    titleConverters: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    mobileSearch: string;
    noMatches: string;
    clearSearch: string;
  };
  workspace: {
    backToTools: string;
    localProcessing: string;
    selectFile: string;
    selectFiles: string;
    generatingSample: string;
    privacyFooter: string;
    changeFile: string;
    clearAll: string;
    download: string;
    save: string;
    copyText: string;
    copied: string;
  };
  history: {
    title: string;
    subtitle: string;
    clearLog: string;
    colTool: string;
    colOutput: string;
    colSize: string;
    colWhen: string;
  };
  footer: {
    tagline: string;
    guideLink: string;
  };
  categories: Record<ToolCategory, { label: string; description: string }>;
  tools: Record<
    ToolId,
    {
      name: string;
      shortName: string;
      description: string;
      formats: string;
    }
  >;
  offlineGuide: {
    title: string;
    subtitle: string;
    deviceTitle: string;
    deviceSubtitle: string;
    recheck: string;
    installToDevice: string;
    connectionLabel: string;
    onlineReady: string;
    currentlyOffline: string;
    swLabel: string;
    checking: string;
    swActivePrefix: string;
    swActiveSuffix: string;
    swHttpsNote: string;
    installLabel: string;
    installedStandalone: string;
    readyToInstall: string;
    iosHint: string;
    browserMenuHint: string;
    stepAndroidTitle: string;
    stepAndroidDesc: string;
    stepDesktopTitle: string;
    stepDesktopDesc: string;
  };
  appRunner: {
    title: string;
    subtitle: string;
    dropTitle: string;
    dropSubtitle: string;
    loadSampleCalc: string;
    loadSampleSketch: string;
    savedLibrary: string;
    savedEmpty: string;
    savedCountSuffix: string;
    openApp: string;
    deleteApp: string;
    exportDotApp: string;
    exportHtml: string;
    saveToLibrary: string;
    savedBadge: string;
    runningMode: string;
    sourceMode: string;
    reloadApp: string;
    fullscreen: string;
    exitFullscreen: string;
    closeApp: string;
    runChanges: string;
    newBlankApp: string;
    appNamePlaceholder: string;
    sandboxNotice: string;
    errorInvalidFile: string;
    errorTooLarge: string;
    fileTypeTag: string;
  };
  toolCopy: {
    compress: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      level: string;
      showAdvanced: string;
      hideAdvanced: string;
      balanced: string;
      balancedDesc: string;
      smallest: string;
      smallestDesc: string;
      high: string;
      highDesc: string;
      structural: string;
      structuralDesc: string;
      dpi: string;
      quality: string;
      grayscale: string;
      action: string;
      busy: string;
      progress: string;
      doneTitle: string;
      download: string;
      original: string;
      compressed: string;
      reduction: string;
    };
    merge: {
      dropTitleEmpty: string;
      dropTitleMore: string;
      dropSub: string;
      sample: string;
      queueTitle: string;
      needTwo: string;
      orderNote: string;
      actionPrefix: string;
      busy: string;
      readyTitle: string;
      download: string;
    };
    split: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      applyRange: string;
      selectAll: string;
      invert: string;
      rotateSelected: string;
      exportPdf: string;
      burstZip: string;
      busy: string;
      rendering: string;
    };
    stamp: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      watermarkLabel: string;
      opacity: string;
      fontSize: string;
      angle: string;
      inkColor: string;
      addNumbers: string;
      position: string;
      style: string;
      preview: string;
      action: string;
      busy: string;
      readyTitle: string;
      download: string;
    };
    img2pdf: {
      dropTitleEmpty: string;
      dropTitleMore: string;
      dropSub: string;
      sample: string;
      pageSize: string;
      orientation: string;
      margin: string;
      pagesLabel: string;
      action: string;
      busy: string;
      readyTitle: string;
      download: string;
    };
    pdf2img: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      format: string;
      scale: string;
      pages: string;
      action: string;
      busy: string;
      downloadZip: string;
    };
    pdf2txt: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      plainTab: string;
      mdTab: string;
      downloadTxt: string;
      downloadMd: string;
    };
    docx: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      exportTitle: string;
      exportPdf: string;
      buildingPdf: string;
      formattedTab: string;
      markdownTab: string;
      textTab: string;
    };
    markdown: {
      importBtn: string;
      exportHtml: string;
      exportPdf: string;
      exportingPdf: string;
      sourceLabel: string;
      previewLabel: string;
    };
    sheets: {
      dropTitle: string;
      dropSub: string;
      sample: string;
      convertTitle: string;
      worksheet: string;
    };
    imgOpt: {
      dropTitleEmpty: string;
      dropTitleMore: string;
      dropSub: string;
      sample: string;
      targetFormat: string;
      quality: string;
      maxWidth: string;
      keepOriginal: string;
      action: string;
      busy: string;
      downloadZip: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'PaperPress',
    nav: {
      all: 'All Tools',
      pdf: 'PDF Suite',
      converters: 'Converters',
      apps: 'Apps',
      offline: 'Offline',
      mobileAll: 'Tools',
      mobilePdf: 'PDF',
      mobileConvert: 'Convert',
      mobileApps: 'Apps',
      mobileOffline: 'Offline',
    },
    header: {
      installApp: 'Install App',
      installIOS: 'Install App',
      installOffline: 'Install App',
      installModalTitle: 'Install PaperPress on Your Device',
      iframeNotice:
        'Browsers only show the one-click Install popup when the app is opened in its own tab (not inside a preview frame). Copy the link below and open it in a browser tab to install.',
      copyAppUrl: 'Copy App Link',
      copiedAppUrl: 'Link Copied',
      iosModalTitle: 'Install PaperPress on iPhone or iPad',
      iosStep1Prefix: 'Tap the',
      iosStep1Bold: 'Share',
      iosStep1Suffix: "button in Safari's toolbar.",
      iosStep2Prefix: 'Scroll down and tap',
      iosStep2Bold: 'Add to Home Screen',
      iosStep3: 'Launch PaperPress anytime — it works fully offline without internet.',
      desktopStep1: 'Open PaperPress in its own browser tab (Chrome, Edge, or Brave).',
      desktopStep2: 'Click the Install icon in the address bar, or open the browser menu (⋮) and choose "Install app" / "Add to Home screen".',
      desktopStep3: 'Once installed, PaperPress launches standalone and works 100% offline.',
      openOfflineGuide: 'Offline Settings',
      gotIt: 'Got it',
    },
    offlineBanner: 'Offline Mode — All tools and saved apps continue working locally',
    sidebar: {
      searchPlaceholder: 'Find a tool...',
      lightMode: 'Light Appearance',
      darkMode: 'Dark Appearance',
      switchLang: 'العربية (Arabic)',
    },
    hero: {
      kicker1: '100% Offline PWA',
      kicker2: 'Zero Server Uploads',
      kicker3: 'Phone & Desktop',
      titleAll: 'Private PDF, Document & App Studio — Works Anywhere Offline',
      titlePdf: 'PDF Compression, Organization & Export',
      titleConverters: 'Document, Spreadsheet & Image Converters',
      subtitle:
        'Compress, merge, split, watermark, and convert PDFs, Word files, Markdown, spreadsheets, photos, and run offline .app mini-apps directly on your device.',
      primaryCta: 'Compress PDF',
      secondaryCta: 'Run App',
      mobileSearch: 'Search PDF compressor, Word, Excel, apps...',
      noMatches: 'No tools matched',
      clearSearch: 'Clear search',
    },
    workspace: {
      backToTools: 'All Tools',
      localProcessing: 'Local Processing',
      selectFile: 'Select File',
      selectFiles: 'Select Files',
      generatingSample: 'Generating sample...',
      privacyFooter: 'Processed locally on your device · Zero server uploads',
      changeFile: 'Change file',
      clearAll: 'Clear all',
      download: 'Download',
      save: 'Save',
      copyText: 'Copy text',
      copied: 'Copied',
    },
    history: {
      title: 'Recent Local Exports',
      subtitle: "Saved only in your browser's local storage",
      clearLog: 'Clear log',
      colTool: 'Tool',
      colOutput: 'Output File',
      colSize: 'Size',
      colWhen: 'When',
    },
    footer: {
      tagline: 'By Janada Sroor',
      guideLink: '',
    },
    categories: {
      'pdf-optimize': {
        label: 'PDF Optimize & Organize',
        description: 'Shrink file sizes, combine documents, rearrange or split pages, and add stamps.',
      },
      'pdf-convert': {
        label: 'PDF Conversions',
        description: 'Turn photos into PDFs, render PDF pages as crisp images, or extract clean text.',
      },
      'doc-convert': {
        label: 'Documents, Sheets & Images',
        description: 'Convert Word files, Markdown notes, Excel spreadsheets, CSV, JSON, and photos.',
      },
      'html-apps': {
        label: 'Offline Apps',
        description: 'Load, sandbox, save, and launch standalone .app applications offline.',
      },
    },
    tools: {
      'compress-pdf': {
        name: 'Compress PDF',
        shortName: 'Compress PDF',
        description: 'Reduce PDF size for email or storage with custom DPI, quality, or lossless cleanup.',
        formats: 'PDF · Smaller PDF',
      },
      'merge-pdf': {
        name: 'Merge PDF',
        shortName: 'Merge PDF',
        description: 'Combine multiple PDF documents into one ordered file right on your device.',
        formats: 'Multiple PDFs · Single PDF',
      },
      'split-pdf': {
        name: 'Split & Organize PDF',
        shortName: 'Split & Rotate',
        description: 'Preview every page, pick ranges, rotate or delete pages, or burst into a ZIP archive.',
        formats: 'PDF · Extracted PDF / ZIP',
      },
      'stamp-pdf': {
        name: 'Watermark & Page Numbers',
        shortName: 'Watermark & Stamp',
        description: 'Add diagonal text watermarks and automatic page numbering across every page.',
        formats: 'PDF · Stamped PDF',
      },
      'images-to-pdf': {
        name: 'Images to PDF',
        shortName: 'Images to PDF',
        description: 'Turn receipts, scans, and photos into a clean A4, Letter, or full-bleed PDF.',
        formats: 'JPG · PNG · WebP · PDF',
      },
      'pdf-to-images': {
        name: 'PDF to Images',
        shortName: 'PDF to Images',
        description: 'Render PDF pages into high-resolution PNG, JPEG, or WebP images and ZIP them.',
        formats: 'PDF · PNG / JPG / WebP',
      },
      'pdf-to-text': {
        name: 'PDF to Text & Markdown',
        shortName: 'PDF to Text',
        description: 'Extract readable text page-by-page to copy cleanly or export as TXT or Markdown.',
        formats: 'PDF · TXT / MD',
      },
      'docx-converter': {
        name: 'Word (DOCX) Converter',
        shortName: 'Word (DOCX)',
        description: 'Open Microsoft Word .docx documents offline and convert to PDF, HTML, Markdown, or TXT.',
        formats: 'DOCX · PDF / HTML / MD / TXT',
      },
      'markdown-converter': {
        name: 'Markdown & Text to PDF',
        shortName: 'Markdown to PDF',
        description: 'Write or upload Markdown and plain text with live preview and export to PDF or HTML.',
        formats: 'MD / TXT · PDF / HTML',
      },
      'spreadsheet-converter': {
        name: 'Spreadsheet Converter',
        shortName: 'XLSX / CSV / JSON',
        description: 'Inspect tables and convert offline between Excel (.xlsx), CSV, JSON, HTML, and PDF.',
        formats: 'XLSX · CSV · JSON · PDF',
      },
      'image-converter': {
        name: 'Image Converter & Compressor',
        shortName: 'Image Optimizer',
        description: 'Batch convert and resize photos between WebP, JPEG, and PNG to save device storage.',
        formats: 'PNG · JPG · WebP · ZIP',
      },
      'html-app-runner': {
        name: 'App Runner',
        shortName: 'App Runner',
        description: 'Load any .app file, run it in a secure sandbox, edit code, and save offline.',
        formats: '.APP · Standalone App',
      },
    },
    offlineGuide: {
      title: 'Offline Mode & App Install',
      subtitle:
        'PaperPress runs 100% inside your browser using local Web engines. After loading once, every PDF tool, document converter, and saved app works with no internet and no server.',
      deviceTitle: "This Device's Offline Readiness",
      deviceSubtitle: "Verified directly from your browser's Service Worker and Cache Storage APIs.",
      recheck: 'Re-check cache',
      installToDevice: 'Install to Device',
      connectionLabel: 'Connection',
      onlineReady: 'Online (ready to go offline)',
      currentlyOffline: 'Currently Offline',
      swLabel: 'Service Worker Cache',
      checking: 'Checking...',
      swActivePrefix: 'Active · ',
      swActiveSuffix: ' cached assets',
      swHttpsNote: 'Registered on HTTPS / localhost',
      installLabel: 'App Installation',
      installedStandalone: 'Installed (Standalone App)',
      readyToInstall: 'Ready to install',
      iosHint: 'Use Safari Share → Add to Home Screen',
      browserMenuHint: 'Open browser menu → Install app',
      stepAndroidTitle: '01. Android (Chrome / Edge)',
      stepAndroidDesc:
        'Tap Install App in the top bar (or open the browser menu and tap Add to Home screen). It launches full-screen and works in Airplane Mode.',
      stepDesktopTitle: '02. Windows, Mac & Linux',
      stepDesktopDesc:
        'Click Install App in the top bar or the install icon inside your address bar. PaperPress opens as a standalone desktop utility with zero server needed.',
    },
    appRunner: {
      title: 'Offline App Runner',
      subtitle:
        'Load standalone app files (.app) and run them locally in an isolated sandbox.',
      dropTitle: 'Drop an app file to run',
      dropSubtitle:
        'Supports standalone .app files. Save apps to your local offline library for one-tap launching anytime.',
      loadSampleCalc: 'Load Calculator (.app)',
      loadSampleSketch: 'Load Sketch Pad (.app)',
      savedLibrary: 'Saved Offline Apps',
      savedEmpty: 'No apps saved on this device yet. Load an app file above and click Save to Library.',
      savedCountSuffix: 'saved locally',
      openApp: 'Launch',
      deleteApp: 'Delete',
      exportDotApp: 'Export .app',
      exportHtml: 'Export .app',
      saveToLibrary: 'Save to Library',
      savedBadge: 'Saved Offline',
      runningMode: 'Live App',
      sourceMode: 'App Code',
      reloadApp: 'Reload',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      closeApp: 'Close App',
      runChanges: 'Apply & Run',
      newBlankApp: 'Create New App',
      appNamePlaceholder: 'App name (e.g. budget-tool.app)',
      sandboxNotice: 'Running inside an isolated sandbox — cannot access PaperPress storage or other apps.',
      errorInvalidFile: 'Please select a valid .app file.',
      errorTooLarge: 'This file is larger than 15 MB. Please choose a smaller app file.',
      fileTypeTag: 'App',
    },
    toolCopy: {
      compress: {
        dropTitle: 'Drop a PDF to compress',
        dropSub: 'Shrink scans, reports, and slide decks directly in your browser without uploading anything.',
        sample: 'Try with sample PDF',
        level: 'Compression Level',
        showAdvanced: 'Custom DPI & quality',
        hideAdvanced: 'Hide custom settings',
        balanced: 'Balanced',
        balancedDesc: 'Best balance of size & sharpness',
        smallest: 'Smallest (Email)',
        smallestDesc: 'Tightest file size for attachments',
        high: 'High Clarity',
        highDesc: 'Preserves fine details and charts',
        structural: 'Lossless Cleanup',
        structuralDesc: 'Preserves selectable vector text',
        dpi: 'Render Resolution',
        quality: 'Image Quality',
        grayscale: 'Convert to grayscale (smaller)',
        action: 'Compress PDF',
        busy: 'Compressing PDF...',
        progress: 'Optimizing PDF pages locally...',
        doneTitle: 'Compression complete',
        download: 'Download PDF',
        original: 'Original',
        compressed: 'Compressed',
        reduction: 'Reduction',
      },
      merge: {
        dropTitleEmpty: 'Select or drop multiple PDFs',
        dropTitleMore: 'Add more PDFs to merge',
        dropSub: 'Reorder files in any sequence and combine them into one clean PDF document offline.',
        sample: 'Try with 2 sample PDFs',
        queueTitle: 'Merge Queue',
        needTwo: 'Add at least one more PDF file to merge.',
        orderNote: 'Files will be combined in the exact order shown above.',
        actionPrefix: 'Merge PDFs',
        busy: 'Merging...',
        readyTitle: 'Merged PDF ready',
        download: 'Download Merged PDF',
      },
      split: {
        dropTitle: 'Drop a PDF to split, rotate, or reorder pages',
        dropSub: 'Visual thumbnails let you pick exact pages, fix sideways scans, or burst pages into a ZIP.',
        sample: 'Try with sample PDF',
        applyRange: 'Apply range',
        selectAll: 'Select all',
        invert: 'Invert',
        rotateSelected: 'Rotate selected',
        exportPdf: 'Export Selected as PDF',
        burstZip: 'Split into Separate PDFs (ZIP)',
        busy: 'Exporting...',
        rendering: 'Rendering page previews locally...',
      },
      stamp: {
        dropTitle: 'Drop a PDF to watermark or add page numbers',
        dropSub: 'Apply crisp text watermarks and automatic footers to every page offline.',
        sample: 'Try with sample PDF',
        watermarkLabel: 'Watermark Text (leave empty for page numbers only)',
        opacity: 'Opacity',
        fontSize: 'Font Size',
        angle: 'Angle',
        inkColor: 'Ink Color',
        addNumbers: 'Add footer page numbers',
        position: 'Position',
        style: 'Style',
        preview: 'Page Placement Preview',
        action: 'Apply to All Pages',
        busy: 'Applying Stamp...',
        readyTitle: 'Stamped PDF ready',
        download: 'Download PDF',
      },
      img2pdf: {
        dropTitleEmpty: 'Drop photos, receipts, or scans',
        dropTitleMore: 'Add more images',
        dropSub: 'Combine JPG, PNG, WebP, or GIF images into a crisp multi-page PDF locally.',
        sample: 'Try with sample images',
        pageSize: 'Page Size',
        orientation: 'Orientation',
        margin: 'Page Margin',
        pagesLabel: 'Pages',
        action: 'Create PDF',
        busy: 'Creating PDF...',
        readyTitle: 'PDF created',
        download: 'Download PDF',
      },
      pdf2img: {
        dropTitle: 'Drop a PDF to export pages as images',
        dropSub: 'Render crisp PNG, JPEG, or WebP images locally and download individually or as a ZIP.',
        sample: 'Try with sample PDF',
        format: 'Output Format',
        scale: 'Resolution Scale',
        pages: 'Pages to Export',
        action: 'Convert Pages to Images',
        busy: 'Rendering pages...',
        downloadZip: 'Download All as ZIP',
      },
      pdf2txt: {
        dropTitle: 'Drop a PDF to extract text or Markdown',
        dropSub: 'Pulls selectable text layer page-by-page for instant copying or .txt / .md export.',
        sample: 'Try with sample PDF',
        plainTab: 'Plain Text (.txt)',
        mdTab: 'Markdown (.md)',
        downloadTxt: 'Download .TXT',
        downloadMd: 'Download .MD',
      },
      docx: {
        dropTitle: 'Drop a Microsoft Word (.docx) document',
        dropSub: 'Convert Word files completely offline into PDF, standalone HTML, Markdown, or plain text.',
        sample: 'Try with sample .docx',
        exportTitle: 'Export Format',
        exportPdf: 'Export as PDF',
        buildingPdf: 'Building PDF...',
        formattedTab: 'Formatted Preview',
        markdownTab: 'Markdown',
        textTab: 'Plain Text',
      },
      markdown: {
        importBtn: 'Import .MD / .TXT',
        exportHtml: 'Export HTML',
        exportPdf: 'Export PDF',
        exportingPdf: 'Exporting PDF...',
        sourceLabel: 'Markdown / Plain Text Source',
        previewLabel: 'Document Preview',
      },
      sheets: {
        dropTitle: 'Drop an Excel, CSV, or JSON file',
        dropSub: 'Preview rows and convert cleanly between .xlsx, .csv, .json, HTML tables, and PDF offline.',
        sample: 'Try with sample Excel sheet',
        convertTitle: 'Convert & Download',
        worksheet: 'Worksheet:',
      },
      imgOpt: {
        dropTitleEmpty: 'Drop images to convert or compress',
        dropTitleMore: 'Add more images to batch',
        dropSub: 'Batch convert PNG, JPG, and WebP photos locally and optionally resize large camera shots.',
        sample: 'Try with sample images',
        targetFormat: 'Target Format',
        quality: 'Compression Quality',
        maxWidth: 'Max Width Resize',
        keepOriginal: 'Keep original dimensions',
        action: 'Convert Images',
        busy: 'Processing...',
        downloadZip: 'Download All ZIP',
      },
    },
  },
  ar: {
    brand: 'PaperPress',
    nav: {
      all: 'جميع الأدوات',
      pdf: 'أدوات PDF',
      converters: 'المحولات',
      apps: 'التطبيقات',
      offline: 'دون إنترنت',
      mobileAll: 'الأدوات',
      mobilePdf: 'PDF',
      mobileConvert: 'التحويل',
      mobileApps: 'التطبيقات',
      mobileOffline: 'أوفلاين',
    },
    header: {
      installApp: 'تثبيت التطبيق',
      installIOS: 'تثبيت التطبيق',
      installOffline: 'تثبيت التطبيق',
      installModalTitle: 'تثبيت PaperPress على جهازك',
      iframeNotice:
        'تعرض المتصفحات نافذة التثبيت الفوري فقط عند فتح التطبيق في تبويب مستقل (وليس داخل إطار المعاينة). انسخ الرابط بالأسفل وافتحه في تبويب جديد لتثبيت التطبيق.',
      copyAppUrl: 'نسخ رابط التطبيق',
      copiedAppUrl: 'تم نسخ الرابط',
      iosModalTitle: 'تثبيت PaperPress على آيفون أو آيباد',
      iosStep1Prefix: 'اضغط على زر',
      iosStep1Bold: 'المشاركة',
      iosStep1Suffix: 'في شريط متصفح سفاري.',
      iosStep2Prefix: 'مرّر للأسفل واختر',
      iosStep2Bold: 'إضافة إلى الشاشة الرئيسية',
      iosStep3: 'افتح PaperPress في أي وقت — يعمل بالكامل دون إنترنت.',
      desktopStep1: 'افتح PaperPress في تبويب متصفح مستقل (Chrome أو Edge أو Brave).',
      desktopStep2: 'اضغط على أيقونة التثبيت في شريط العنوان، أو افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
      desktopStep3: 'بعد التثبيت يعمل التطبيق بشكل مستقل وبنسبة 100% دون إنترنت.',
      openOfflineGuide: 'إعدادات العمل دون إنترنت',
      gotIt: 'حسناً',
    },
    offlineBanner: 'وضع عدم الاتصال — جميع الأدوات والتطبيقات المحفوظة تعمل محلياً على جهازك',
    sidebar: {
      searchPlaceholder: 'ابحث عن أداة...',
      lightMode: 'المظهر الفاتح',
      darkMode: 'المظهر الداكن',
      switchLang: 'English (الإنجليزية)',
    },
    hero: {
      kicker1: 'يعمل 100% دون إنترنت',
      kicker2: 'دون رفع أي ملفات للخادم',
      kicker3: 'للهاتف والكمبيوتر',
      titleAll: 'استوديو PDF والمستندات والتطبيقات — يعمل بالكامل دون إنترنت',
      titlePdf: 'ضغط وتنظيم وتحويل ملفات PDF محلياً',
      titleConverters: 'محولات المستندات والجداول والصور دون اتصال',
      subtitle:
        'اضغط وادمج وقسّم وأضف علامة مائية لملفات PDF، وحوّل مستندات وورد وماركداون وإكسل والصور، وشغّل تطبيقات .app مباشرة على جهازك دون الحاجة لإنترنت.',
      primaryCta: 'ضغط PDF',
      secondaryCta: 'تشغيل تطبيق',
      mobileSearch: 'ابحث عن ضغط PDF، وورد، إكسل، التطبيقات...',
      noMatches: 'لا توجد أدوات تطابق',
      clearSearch: 'مسح البحث',
    },
    workspace: {
      backToTools: 'جميع الأدوات',
      localProcessing: 'معالجة محلية على جهازك',
      selectFile: 'اختر ملفاً',
      selectFiles: 'اختر ملفات',
      generatingSample: 'جارٍ إنشاء مثال...',
      privacyFooter: 'تتم المعالجة محلياً على جهازك فقط · لا يتم رفع أي ملف لأي خادم',
      changeFile: 'تغيير الملف',
      clearAll: 'مسح الكل',
      download: 'تنزيل',
      save: 'حفظ',
      copyText: 'نسخ النص',
      copied: 'تم النسخ',
    },
    history: {
      title: 'آخر الملفات المُصدَّرة محلياً',
      subtitle: 'محفوظة فقط داخل التخزين المحلي لمتصفحك',
      clearLog: 'مسح السجل',
      colTool: 'الأداة',
      colOutput: 'الملف الناتج',
      colSize: 'الحجم',
      colWhen: 'الوقت',
    },
    footer: {
      tagline: 'By Janada Sroor',
      guideLink: '',
    },
    categories: {
      'pdf-optimize': {
        label: 'ضغط وتنظيم ملفات PDF',
        description: 'تقليل حجم الملفات، دمج المستندات، تقسيم وتدوير الصفحات، وإضافة العلامات المائية.',
      },
      'pdf-convert': {
        label: 'تحويلات PDF',
        description: 'تحويل الصور إلى PDF، استخراج الصفحات كصور عالية الدقة، أو استخراج النصوص.',
      },
      'doc-convert': {
        label: 'المستندات والجداول والصور',
        description: 'تحويل ملفات Word وMarkdown وجداول Excel وCSV وJSON وضغط الصور.',
      },
      'html-apps': {
        label: 'التطبيقات المحلية',
        description: 'حمّل وشغّل تطبيقات .app داخل بيئة معزولة واحفظها للعمل أوفلاين.',
      },
    },
    tools: {
      'compress-pdf': {
        name: 'ضغط ملفات PDF',
        shortName: 'ضغط PDF',
        description: 'قلّل حجم ملف PDF للمشاركة أو البريد الإلكتروني مع التحكم في الدقة والجودة.',
        formats: 'PDF · ملف PDF أصغر',
      },
      'merge-pdf': {
        name: 'دمج ملفات PDF',
        shortName: 'دمج PDF',
        description: 'اجمع عدة ملفات PDF في مستند واحد بالترتيب الذي تختاره مباشرة على جهازك.',
        formats: 'عدة ملفات PDF · ملف واحد',
      },
      'split-pdf': {
        name: 'تقسيم وتنظيم PDF',
        shortName: 'تقسيم وتدوير PDF',
        description: 'معاينة كل صفحة، اختيار النطاقات، تدوير أو حذف الصفحات، أو فصلها داخل ملف ZIP.',
        formats: 'PDF · ملف مقسّم / ZIP',
      },
      'stamp-pdf': {
        name: 'علامة مائية وترقيم الصفحات',
        shortName: 'علامة مائية وترقيم',
        description: 'أضف نص علامة مائية مائلة وأرقام صفحات تلقائية لجميع صفحات ملف PDF.',
        formats: 'PDF · ملف PDF مختوم',
      },
      'images-to-pdf': {
        name: 'تحويل الصور إلى PDF',
        shortName: 'صور إلى PDF',
        description: 'حوّل الفواتير والمسوحات والصور إلى ملف PDF مرتب بمقاس A4 أو Letter أو مقاس الصورة.',
        formats: 'JPG · PNG · WebP · PDF',
      },
      'pdf-to-images': {
        name: 'تحويل PDF إلى صور',
        shortName: 'PDF إلى صور',
        description: 'استخرج صفحات PDF كصور PNG أو JPEG أو WebP عالية الدقة ونزّلها في ملف ZIP.',
        formats: 'PDF · PNG / JPG / WebP',
      },
      'pdf-to-text': {
        name: 'استخراج النص من PDF',
        shortName: 'PDF إلى نص',
        description: 'استخرج النص القابل للقراءة صفحة بصفحة لنسخه أو حفظه بصيغة TXT أو Markdown.',
        formats: 'PDF · TXT / MD',
      },
      'docx-converter': {
        name: 'محوّل مستندات Word (DOCX)',
        shortName: 'مستندات Word',
        description: 'افتح ملفات وورد .docx دون إنترنت وحوّلها إلى PDF أو HTML أو Markdown أو نص.',
        formats: 'DOCX · PDF / HTML / MD / TXT',
      },
      'markdown-converter': {
        name: 'محوّل Markdown والنصوص إلى PDF',
        shortName: 'Markdown إلى PDF',
        description: 'اكتب أو ارفع ملف Markdown مع معاينة فورية وصدّره إلى PDF أو صفحة HTML مستقلة.',
        formats: 'MD / TXT · PDF / HTML',
      },
      'spreadsheet-converter': {
        name: 'محوّل الجداول (Excel / CSV / JSON)',
        shortName: 'جداول Excel و CSV',
        description: 'استعرض الجداول وحوّل دون إنترنت بين Excel (.xlsx) وCSV وJSON وHTML وPDF.',
        formats: 'XLSX · CSV · JSON · PDF',
      },
      'image-converter': {
        name: 'محوّل وضغط الصور',
        shortName: 'ضغط وتحويل الصور',
        description: 'حوّل وغيّر مقاسات الصور دفعة واحدة بين WebP وJPEG وPNG لتوفير مساحة الجهاز.',
        formats: 'PNG · JPG · WebP · ZIP',
      },
      'html-app-runner': {
        name: 'مشغّل التطبيقات',
        shortName: 'تشغيل التطبيقات',
        description: 'حمّل أي ملف تطبيق (.app) وشغّله داخل بيئة معزولة آمنة مع إمكانية التعديل والحفظ أوفلاين.',
        formats: '.APP · تطبيق مستقل',
      },
    },
    offlineGuide: {
      title: 'العمل دون إنترنت وتثبيت التطبيق',
      subtitle:
        'يعمل PaperPress بنسبة 100% داخل متصفحك باستخدام محركات ويب محلية. بعد التحميل لمرة واحدة فقط، تعمل جميع أدوات PDF والمحولات والتطبيقات المحفوظة دون إنترنت ودون أي خادم.',
      deviceTitle: 'حالة الجاهزية للعمل دون إنترنت على هذا الجهاز',
      deviceSubtitle: 'يتم التحقق مباشرة من Service Worker وذاكرة التخزين المؤقت في متصفحك.',
      recheck: 'إعادة الفحص',
      installToDevice: 'تثبيت على الجهاز',
      connectionLabel: 'حالة الاتصال',
      onlineReady: 'متصل (جاهز للعمل أوفلاين)',
      currentlyOffline: 'غير متصل حالياً',
      swLabel: 'ذاكرة Service Worker',
      checking: 'جارٍ الفحص...',
      swActivePrefix: 'نشط · ',
      swActiveSuffix: ' ملف مخزّن محلياً',
      swHttpsNote: 'يتم التفعيل تلقائياً على HTTPS أو localhost',
      installLabel: 'تثبيت التطبيق',
      installedStandalone: 'مثبّت كتطبيق مستقل',
      readyToInstall: 'جاهز للتثبيت الآن',
      iosHint: 'من سفاري: مشاركة ← إضافة إلى الشاشة الرئيسية',
      browserMenuHint: 'افتح قائمة المتصفح ← تثبيت التطبيق',
      stepAndroidTitle: '01. أندرويد (Chrome / Edge)',
      stepAndroidDesc:
        'اضغط على «تثبيت التطبيق» في الشريط العلوي (أو من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية»). سيعمل بملء الشاشة حتى في وضع الطيران.',
      stepDesktopTitle: '02. ويندوز وماك ولينكس',
      stepDesktopDesc:
        'اضغط «تثبيت التطبيق» من الشريط العلوي أو أيقونة التثبيت في شريط العنوان ليفتح كتطبيق مكتبي مستقل دون خادم.',
    },
    appRunner: {
      title: 'مشغّل التطبيقات',
      subtitle:
        'افتح ملفات التطبيقات المستقلة (.app) وشغّلها محلياً داخل بيئة تشغيل معزولة وآمنة.',
      dropTitle: 'اسحب ملف تطبيق هنا لتشغيله',
      dropSubtitle:
        'يدعم ملفات التطبيقات المستقلة (.app). احفظ تطبيقاتك في المكتبة المحلية لتشغيلها بضغطة واحدة دون إنترنت.',
      loadSampleCalc: 'تشغيل حاسبة تجريبية (.app)',
      loadSampleSketch: 'تشغيل لوحة رسم وملاحظات (.app)',
      savedLibrary: 'التطبيقات المحفوظة أوفلاين',
      savedEmpty: 'لا توجد تطبيقات محفوظة على جهازك بعد. حمّل ملف تطبيق بالأعلى ثم اضغط «حفظ في المكتبة».',
      savedCountSuffix: 'تطبيق محفوظ محلياً',
      openApp: 'تشغيل',
      deleteApp: 'حذف',
      exportDotApp: 'تصدير .app',
      exportHtml: 'تصدير .app',
      saveToLibrary: 'حفظ في المكتبة',
      savedBadge: 'محفوظ أوفلاين',
      runningMode: 'التشغيل المباشر',
      sourceMode: 'كود التطبيق',
      reloadApp: 'إعادة تشغيل',
      fullscreen: 'ملء الشاشة',
      exitFullscreen: 'إنهاء ملء الشاشة',
      closeApp: 'إغلاق التطبيق',
      runChanges: 'تطبيق وتشغيل',
      newBlankApp: 'إنشاء تطبيق جديد',
      appNamePlaceholder: 'اسم التطبيق (مثال: calculator.app)',
      sandboxNotice: 'يعمل التطبيق داخل بيئة معزولة آمنة — لا يمكنه الوصول إلى ملفاتك أو بيانات التطبيق الرئيسي.',
      errorInvalidFile: 'يرجى اختيار ملف تطبيق صالح (.app).',
      errorTooLarge: 'حجم الملف أكبر من 15 ميجابايت. يرجى اختيار ملف أصغر.',
      fileTypeTag: 'تطبيق',
    },
    toolCopy: {
      compress: {
        dropTitle: 'اسحب ملف PDF لضغطه',
        dropSub: 'قلّل حجم المستندات والمسوحات الضوئية داخل متصفحك دون رفع أي ملف.',
        sample: 'جرّب بملف PDF نموذجي',
        level: 'مستوى الضغط',
        showAdvanced: 'إعدادات الدقة والجودة المخصصة',
        hideAdvanced: 'إخفاء الإعدادات المتقدمة',
        balanced: 'متوازن',
        balancedDesc: 'أفضل توازن بين الحجم والوضوح',
        smallest: 'أصغر حجم (للبريد)',
        smallestDesc: 'أقصى تقليل ممكن لحجم الملف',
        high: 'دقة عالية',
        highDesc: 'يحافظ على التفاصيل والرسوم البيانية',
        structural: 'تنظيف دون فقدان',
        structuralDesc: 'يحافظ على النصوص القابلة للتحديد',
        dpi: 'دقة العرض (DPI)',
        quality: 'جودة الصور',
        grayscale: 'تحويل إلى أبيض وأسود (حجم أصغر)',
        action: 'ضغط ملف PDF',
        busy: 'جارٍ ضغط الملف...',
        progress: 'جارٍ تحسين صفحات PDF محلياً...',
        doneTitle: 'اكتمل الضغط بنجاح',
        download: 'تنزيل ملف PDF',
        original: 'الحجم الأصلي',
        compressed: 'بعد الضغط',
        reduction: 'نسبة التوفير',
      },
      merge: {
        dropTitleEmpty: 'اختر أو اسحب عدة ملفات PDF',
        dropTitleMore: 'أضف المزيد من ملفات PDF للدمج',
        dropSub: 'رتّب الملفات كما تشاء وادمجها في ملف PDF واحد محلياً.',
        sample: 'جرّب بملفَي PDF نموذجيين',
        queueTitle: 'قائمة الدمج',
        needTwo: 'أضف ملف PDF واحداً إضافياً على الأقل للدمج.',
        orderNote: 'سيتم دمج الملفات بالترتيب الظاهر أعلاه تماماً.',
        actionPrefix: 'دمج ملفات PDF',
        busy: 'جارٍ الدمج...',
        readyTitle: 'الملف المدمج جاهز',
        download: 'تنزيل الملف المدمج',
      },
      split: {
        dropTitle: 'اسحب ملف PDF لتقسيمه أو تدوير وترتيب صفحاته',
        dropSub: 'معاينات مصغّرة تتيح لك اختيار الصفحات، تصحيح الاتجاه، أو فصل كل صفحة في ملف ZIP.',
        sample: 'جرّب بملف PDF نموذجي',
        applyRange: 'تطبيق النطاق',
        selectAll: 'تحديد الكل',
        invert: 'عكس التحديد',
        rotateSelected: 'تدوير المحدد',
        exportPdf: 'تصدير الصفحات المحددة كـ PDF',
        burstZip: 'فصل كل صفحة في ملف منفصل (ZIP)',
        busy: 'جارٍ التصدير...',
        rendering: 'جارٍ تجهيز معاينات الصفحات محلياً...',
      },
      stamp: {
        dropTitle: 'اسحب ملف PDF لإضافة علامة مائية أو ترقيم الصفحات',
        dropSub: 'أضف علامة مائية نصية واضحة وترقيماً تلقائياً لجميع الصفحات دون إنترنت.',
        sample: 'جرّب بملف PDF نموذجي',
        watermarkLabel: 'نص العلامة المائية (اتركه فارغاً للترقيم فقط)',
        opacity: 'الشفافية',
        fontSize: 'حجم الخط',
        angle: 'زاوية الميل',
        inkColor: 'لون الحبر',
        addNumbers: 'إضافة أرقام الصفحات في التذييل',
        position: 'الموضع',
        style: 'النمط',
        preview: 'معاينة التموضع على الصفحة',
        action: 'تطبيق على جميع الصفحات',
        busy: 'جارٍ التطبيق...',
        readyTitle: 'الملف المختوم جاهز',
        download: 'تنزيل ملف PDF',
      },
      img2pdf: {
        dropTitleEmpty: 'اسحب الصور أو الفواتير أو المسوحات هنا',
        dropTitleMore: 'إضافة المزيد من الصور',
        dropSub: 'اجمع صور JPG وPNG وWebP وGIF في ملف PDF متعدد الصفحات محلياً.',
        sample: 'جرّب بصور نموذجية',
        pageSize: 'مقاس الصفحة',
        orientation: 'الاتجاه',
        margin: 'الهوامش',
        pagesLabel: 'الصفحات',
        action: 'إنشاء ملف PDF',
        busy: 'جارٍ الإنشاء...',
        readyTitle: 'تم إنشاء ملف PDF',
        download: 'تنزيل ملف PDF',
      },
      pdf2img: {
        dropTitle: 'اسحب ملف PDF لتصدير صفحاته كصور',
        dropSub: 'حوّل الصفحات إلى صور PNG أو JPEG أو WebP عالية الدقة ونزّلها منفردة أو داخل ZIP.',
        sample: 'جرّب بملف PDF نموذجي',
        format: 'صيغة الصورة',
        scale: 'دقة التصدير',
        pages: 'الصفحات المطلوبة',
        action: 'تحويل الصفحات إلى صور',
        busy: 'جارٍ التحويل...',
        downloadZip: 'تنزيل الكل في ملف ZIP',
      },
      pdf2txt: {
        dropTitle: 'اسحب ملف PDF لاستخراج النص أو Markdown',
        dropSub: 'يستخرج النصوص القابلة للتحديد صفحة بصفحة لنسخها أو حفظها بصيغة TXT أو MD.',
        sample: 'جرّب بملف PDF نموذجي',
        plainTab: 'نص عادي (.txt)',
        mdTab: 'ماركداون (.md)',
        downloadTxt: 'تنزيل .TXT',
        downloadMd: 'تنزيل .MD',
      },
      docx: {
        dropTitle: 'اسحب مستند وورد (.docx) هنا',
        dropSub: 'حوّل ملفات Microsoft Word محلياً إلى PDF أو HTML أو Markdown أو نص عادي.',
        sample: 'جرّب بملف .docx نموذجي',
        exportTitle: 'صيغة التصدير',
        exportPdf: 'تصدير كـ PDF',
        buildingPdf: 'جارٍ إنشاء PDF...',
        formattedTab: 'معاينة منسّقة',
        markdownTab: 'ماركداون',
        textTab: 'نص عادي',
      },
      markdown: {
        importBtn: 'استيراد .MD / .TXT',
        exportHtml: 'تصدير HTML',
        exportPdf: 'تصدير PDF',
        exportingPdf: 'جارٍ التصدير...',
        sourceLabel: 'محرر Markdown / النص',
        previewLabel: 'معاينة المستند',
      },
      sheets: {
        dropTitle: 'اسحب ملف Excel أو CSV أو JSON هنا',
        dropSub: 'عاين البيانات وحوّل بسهولة بين .xlsx و.csv و.json وجداول HTML وPDF دون اتصال.',
        sample: 'جرّب بجدول Excel نموذجي',
        convertTitle: 'التحويل والتنزيل',
        worksheet: 'ورقة العمل:',
      },
      imgOpt: {
        dropTitleEmpty: 'اسحب الصور لتحويلها أو ضغطها',
        dropTitleMore: 'إضافة المزيد من الصور',
        dropSub: 'حوّل صور PNG وJPG وWebP محلياً وقلّل حجم صور الكاميرا بسهولة.',
        sample: 'جرّب بصور نموذجية',
        targetFormat: 'الصيغة المطلوبة',
        quality: 'جودة الضغط',
        maxWidth: 'أقصى عرض للصورة',
        keepOriginal: 'الإبقاء على الأبعاد الأصلية',
        action: 'تحويل الصور',
        busy: 'جارٍ المعالجة...',
        downloadZip: 'تنزيل الكل في ZIP',
      },
    },
  },
};
