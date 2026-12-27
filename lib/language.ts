export type Lang = "en" | "ar";

export const DEFAULT_LANGUAGE: Lang = "en";
export const LANG_COOKIE = "lang";

export function resolveLanguage(preference?: string): Lang {
  return preference === "ar" || preference === "en" ? preference : DEFAULT_LANGUAGE;
}
