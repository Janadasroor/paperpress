import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type Language, type Translations } from './translations';

interface LanguageContextValue {
  lang: Language;
  isRtl: boolean;
  t: Translations;
  setLang: (next: Language) => void;
  toggleLang: () => void;
}

const LANG_KEY = 'paperpress_lang_v1';

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
      if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar')) {
        return 'ar';
      }
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRtl: lang === 'ar',
        t: TRANSLATIONS[lang],
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
