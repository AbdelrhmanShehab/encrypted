"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import en, { TranslationKeys } from "@/locales/en";
import ar from "@/locales/ar";
import { DEFAULT_LANGUAGE, LANG_COOKIE, type Lang } from "@/lib/language";

export type { Lang } from "@/lib/language";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKeys, replacements?: Record<string, string | number>) => string;
  isRTL: boolean;
}

const dictionaries = { en, ar } as const;

const LanguageContext = createContext<LanguageContextValue>({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {},
  t: (key) => dictionaries[DEFAULT_LANGUAGE][key],
  isRTL: false,
});

/**
 * English by default, with a language switch for Arabic. The choice is kept in a cookie so the
 * server renders the right language and direction on the next visit (see app/layout.tsx).
 */
export function LanguageProvider({ children, initialLang = DEFAULT_LANGUAGE }: { children: React.ReactNode; initialLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setLangState(next);
  }, []);

  const t = useCallback((key: TranslationKeys, replacements?: Record<string, string | number>): string => {
    let str: string = dictionaries[lang][key] ?? en[key] ?? key;
    if (replacements) for (const [token, value] of Object.entries(replacements)) str = str.replace(`{${token}}`, String(value));
    return str;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isRTL: lang === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** For components that keep their own copy: `const c = useCopy(COPY)` with COPY = { en: {...}, ar: {...} }. */
export function useCopy<T>(copy: { en: T; ar: T }): T {
  return copy[useContext(LanguageContext).lang];
}
