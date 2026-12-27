import './polyfills.ts';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { initPWAInstallListener } from './hooks/usePWAInstall.ts';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import './index.css';

initPWAInstallListener();

// Register the PWA service worker so all bundles, icons, and the PDF.js worker cache locally for offline use
registerSW({
  immediate: true,
});

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
