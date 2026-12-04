"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";

/** Inline translation for server components: <T en="Shop all" ar="شوف الكل" />. */
export default function T({ en, ar }: { en: ReactNode; ar: ReactNode }) {
  return <>{useLanguage().lang === "ar" ? ar : en}</>;
}
