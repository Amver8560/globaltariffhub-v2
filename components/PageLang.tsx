"use client";
import { useEffect } from "react";

/** Marca el idioma de una página de idioma fijo. `remember` lo guarda como preferencia. */
export default function PageLang({ lang, remember = false }: { lang: "es" | "en"; remember?: boolean }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    if (remember) {
      try { localStorage.setItem("gth_lang", lang); } catch { /* almacenamiento bloqueado */ }
    }
    return () => { document.documentElement.lang = "es"; };
  }, [lang, remember]);
  return null;
}
