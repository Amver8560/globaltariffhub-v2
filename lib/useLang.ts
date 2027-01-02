"use client";

import { useSearchParams } from "next/navigation";

export type Lang = "es" | "en";

/**
 * Idioma de las pantallas de cuenta y /modulos, tomado de `?lang=en`.
 * Sin parámetro → español. Requiere un <Suspense> por encima.
 */
export function useLang() {
  const lang: Lang = useSearchParams().get("lang") === "en" ? "en" : "es";
  const tr = (es: string, en: string) => (lang === "en" ? en : es);
  /** Conserva el idioma al navegar entre pantallas de cuenta. */
  const withLang = (href: string) => (lang === "en" ? `${href}?lang=en` : href);
  return { lang, tr, withLang, home: lang === "en" ? "/en" : "/" };
}
