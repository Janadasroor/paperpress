import type { Language } from '../i18n/translations';

export interface SavedHtmlApp {
  id: string;
  name: string;
  extension: 'app' | 'html';
  html: string;
  byteSize: number;
  updatedAt: number;
}

const DB_NAME = 'paperpress_html_apps_db';
const DB_VERSION = 1;
const STORE_NAME = 'apps';
const MAX_APP_BYTES = 15 * 1024 * 1024; // 15 MB guard

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listSavedApps(): Promise<SavedHtmlApp[]> {
  try {
    const db = await openDb();
    return await new Promise<SavedHtmlApp[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedHtmlApp[]) || [];
        items.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveOfflineApp(app: SavedHtmlApp): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(app);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteOfflineApp(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function validateHtmlAppFile(file: File): 'ok' | 'invalid-ext' | 'too-large' {
  if (file.size > MAX_APP_BYTES) return 'too-large';
  const lower = file.name.toLowerCase();
  const allowedExt =
    lower.endsWith('.html') || lower.endsWith('.htm') || lower.endsWith('.app');
  const allowedMime = file.type === 'text/html' || file.type === 'application/xhtml+xml';
  if (!allowedExt && !allowedMime) return 'invalid-ext';
  return 'ok';
}

export function createSampleCalculatorApp(lang: Language): {
  name: string;
  extension: 'app';
  html: string;
} {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const title = isAr ? 'حاسبة سريعة أوفلاين' : 'Offline Quick Calculator';
  const subtitle = isAr ? 'ملف تطبيق مستقل بصيغة .app' : 'Standalone .app application';
  const clearLbl = isAr ? 'مسح' : 'Clear';

  return {
    name: isAr ? 'حاسبة-سريعة.app' : 'quick-calculator.app',
    extension: 'app',
    html: `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f8fafc; color: #0f172a; padding: 16px; }
  .calc { width: 100%; max-width: 340px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 8px 24px rgba(15,23,42,0.06); }
  .head { margin-bottom: 14px; }
  .head h1 { margin: 0; font-size: 16px; }
  .head p { margin: 4px 0 0; font-size: 12px; color: #64748b; }
  .screen { background: #0f172a; color: #f8fafc; border-radius: 12px; padding: 14px 16px; text-align: end; margin-bottom: 14px; direction: ltr; }
  .expr { font-size: 12px; color: #94a3b8; min-height: 16px; font-family: ui-monospace, monospace; }
  .val { font-size: 28px; font-weight: 700; margin-top: 4px; font-family: ui-monospace, monospace; overflow-x: auto; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; direction: ltr; }
  button { height: 48px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc; font-size: 16px; font-weight: 600; color: #0f172a; cursor: pointer; }
  button:hover { background: #e2e8f0; }
  button.op { background: #eef2ff; color: #1e293b; }
  button.eq { background: #c83226; color: #fff; border-color: #c83226; grid-column: span 2; }
  button.clr { background: #fee2e2; color: #991b1b; grid-column: span 2; }
</style>
</head>
<body>
  <div class="calc">
    <div class="head">
      <h1>${title}</h1>
      <p>${subtitle}</p>
    </div>
    <div class="screen">
      <div class="expr" id="expr"></div>
      <div class="val" id="val">0</div>
    </div>
    <div class="grid">
      <button class="clr" onclick="clr()">${clearLbl}</button>
      <button class="op" onclick="delOne()">⌫</button>
      <button class="op" onclick="push('/')">÷</button>
      <button onclick="push('7')">7</button>
      <button onclick="push('8')">8</button>
      <button onclick="push('9')">9</button>
      <button class="op" onclick="push('*')">×</button>
      <button onclick="push('4')">4</button>
      <button onclick="push('5')">5</button>
      <button onclick="push('6')">6</button>
      <button class="op" onclick="push('-')">−</button>
      <button onclick="push('1')">1</button>
      <button onclick="push('2')">2</button>
      <button onclick="push('3')">3</button>
      <button class="op" onclick="push('+')">+</button>
      <button onclick="push('0')">0</button>
      <button onclick="push('.')">.</button>
      <button class="eq" onclick="calc()">=</button>
    </div>
  </div>
<script>
  let cur = '';
  const valEl = document.getElementById('val');
  const exprEl = document.getElementById('expr');
  function render() { valEl.textContent = cur || '0'; }
  function push(ch) {
    if (cur.length > 24) return;
    cur += ch;
    render();
  }
  function clr() { cur = ''; exprEl.textContent = ''; render(); }
  function delOne() { cur = cur.slice(0, -1); render(); }
  function evalExpr(str) {
    const tokens = str.replace(/\\s+/g, '').match(/(\\d+\\.?\\d*|\\.\\d+|[+\\-*/()])/g);
    if (!tokens) return NaN;
    let pos = 0;
    function parseAddSub() {
      let left = parseMulDiv();
      while (tokens[pos] === '+' || tokens[pos] === '-') {
        const op = tokens[pos++];
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseMulDiv() {
      let left = parsePrimary();
      while (tokens[pos] === '*' || tokens[pos] === '/') {
        const op = tokens[pos++];
        const right = parsePrimary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }
    function parsePrimary() {
      if (tokens[pos] === '-') { pos++; return -parsePrimary(); }
      if (tokens[pos] === '(') { pos++; const v = parseAddSub(); if (tokens[pos] === ')') pos++; return v; }
      return Number(tokens[pos++]);
    }
    const result = parseAddSub();
    return pos === tokens.length ? result : NaN;
  }
  function calc() {
    if (!cur) return;
    if (!/^[0-9+\\-*/.() ]+$/.test(cur)) { valEl.textContent = 'Err'; return; }
    const res = evalExpr(cur);
    exprEl.textContent = cur + ' =';
    cur = Number.isFinite(res) ? String(Number(res.toFixed(8))) : 'Err';
    render();
  }
</script>
</body>
</html>`,
  };
}

export function createSampleSketchpadApp(lang: Language): {
  name: string;
  extension: 'app';
  html: string;
} {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const title = isAr ? 'لوحة رسم وملاحظات سريعة' : 'Offline Sketch & Note Pad';
  const clearLbl = isAr ? 'مسح اللوحة' : 'Clear';
  const saveLbl = isAr ? 'حفظ PNG' : 'Save PNG';

  return {
    name: isAr ? 'لوحة-رسم.app' : 'sketch-pad.app',
    extension: 'app',
    html: `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
  body { margin: 0; background: #f8fafc; color: #0f172a; display: flex; flex-direction: column; height: 100vh; }
  .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: #fff; border-bottom: 1px solid #e2e8f0; }
  .bar h1 { margin: 0; font-size: 14px; }
  .controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  button { height: 36px; padding: 0 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; font-size: 12px; font-weight: 600; cursor: pointer; }
  button.primary { background: #c83226; border-color: #c83226; color: #fff; }
  .stage { flex: 1; padding: 14px; display: flex; }
  canvas { flex: 1; width: 100%; height: 100%; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; touch-action: none; cursor: crosshair; }
</style>
</head>
<body>
  <div class="bar">
    <h1>${title}</h1>
    <div class="controls">
      <input type="color" id="color" value="#111827" />
      <input type="range" id="size" min="2" max="18" value="4" />
      <button onclick="clearPad()">${clearLbl}</button>
      <button class="primary" onclick="downloadPng()">${saveLbl}</button>
    </div>
  </div>
  <div class="stage"><canvas id="pad"></canvas></div>
<script>
  const canvas = document.getElementById('pad');
  const ctx = canvas.getContext('2d');
  const colorEl = document.getElementById('color');
  const sizeEl = document.getElementById('size');
  let drawing = false;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const img = canvas.width ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (img) ctx.putImageData(img, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();
  function pt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  canvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    const p = pt(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pt(e);
    ctx.strokeStyle = colorEl.value;
    ctx.lineWidth = Number(sizeEl.value);
    ctx.lineCap = 'round';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  function clearPad() { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  function downloadPng() {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'sketch.png';
    a.click();
  }
</script>
</body>
</html>`,
  };
}

export function createBlankHtmlAppTemplate(lang: Language): {
  name: string;
  extension: 'app';
  html: string;
} {
  const isAr = lang === 'ar';
  return {
    name: isAr ? 'تطبيقي-الجديد.app' : 'my-offline-app.app',
    extension: 'app',
    html: `<!doctype html>
<html lang="${lang}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${isAr ? 'تطبيق محلي جديد' : 'My Offline App'}</title>
<style>
  body { font-family: system-ui, sans-serif; padding: 32px; background: #f8fafc; color: #0f172a; }
  .card { max-width: 480px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 24px; }
  button { margin-top: 12px; padding: 10px 16px; border: 0; border-radius: 8px; background: #c83226; color: #fff; font-weight: 600; cursor: pointer; }
</style>
</head>
<body>
  <div class="card">
    <h1>${isAr ? 'مرحباً من تطبيق .app المحلي' : 'Hello from your offline .app'}</h1>
    <p>${isAr ? 'يمكنك تعديل هذا الكود وحفظه كملف .app لتشغيله في أي وقت دون إنترنت.' : 'Edit this app code and save it as a .app file to run anytime offline.'}</p>
    <button onclick="document.getElementById('count').textContent = Number(document.getElementById('count').textContent) + 1">
      ${isAr ? 'اضغط هنا:' : 'Clicks:'} <span id="count">0</span>
    </button>
  </div>
</body>
</html>`,
  };
}
