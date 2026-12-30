"use client";
// ─────────────────────────────────────────────────────────────
// GTH — Idioma de la interfaz. La elección se recuerda entre módulos y se
// refleja en <html lang> (lectores de pantalla, traductores del navegador).
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from "react";

export type Lang = "es" | "en";
const KEY = "gth_lang";

function applyLang(l: Lang) {
  document.documentElement.lang = l;
  try { localStorage.setItem(KEY, l); } catch { /* almacenamiento bloqueado */ }
}

export function useModuleLang(defaultLang: Lang = "es"): [Lang, (l: Lang) => void] {
  const [lang, setState] = useState<Lang>(defaultLang);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* idem */ }
    // ?lang=en (enlaces desde la portada en inglés) manda sobre lo guardado.
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "en" || param === "es") {
      saved = param;
      applyLang(param);
    }
    const l: Lang = saved === "en" || saved === "es" ? saved : defaultLang;
    document.documentElement.lang = l;
    // Se lee después de hidratar para que servidor y cliente coincidan.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(l);
    return () => { document.documentElement.lang = "es"; };
  }, [defaultLang]);

  const setLang = useCallback((l: Lang) => { setState(l); applyLang(l); }, []);
  return [lang, setLang];
}
