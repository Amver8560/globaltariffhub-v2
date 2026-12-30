"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useModuleLang, type Lang } from "@/lib/moduleLang";
import { countryLabel } from "@/lib/countryNames";
import { exportSearchPDF } from "@/lib/exportPDF";
import LegalDisclaimer from "@/components/LegalDisclaimer";
import { buildOpQuery } from "@/lib/opContext";
import { describeAIError, CLIENT_DEADLINE_MS, type AIErrorView } from "@/lib/aiClient";
import ApiErrorBox from "@/components/ApiErrorBox";
import TariffValue from "@/components/TariffValue";
import type { TariffDatum } from "@/lib/tariffDatum";

const COUNTRIES = [
  "Argentina", "Brasil", "Uruguay", "Paraguay", "Chile", "Bolivia", "Perú",
  "Colombia", "Ecuador", "Venezuela", "México", "Estados Unidos", "Canadá",
  "España", "Alemania", "Francia", "Italia", "China", "Japón", "Corea del Sur",
  "India", "Australia", "Reino Unido"
];

const SYSTEMS = ["HS", "NCM", "TARIC"];

const NCM_COUNTRIES = ["Argentina", "Brasil", "Uruguay", "Paraguay", "Bolivia"];
const TARIC_COUNTRIES = ["España", "Alemania", "Francia", "Italia", "Reino Unido"];

function getSystemForCountry(country: string): string {
  if (NCM_COUNTRIES.includes(country)) return "NCM";
  if (TARIC_COUNTRIES.includes(country)) return "TARIC";
  return "HS";
}

function getCodeFromResult(r: SearchResult, country: string): { code: string; system: string } {
  const sys = getSystemForCountry(country);
  if (sys === "NCM") return { code: r.ncm_code, system: "NCM" };
  if (sys === "TARIC") return { code: r.taric_code, system: "TARIC" };
  return { code: r.hs_code, system: "HS" };
}

const t = {
  es: {
    title: "Clasificación Arancelaria de Productos con IA",
    subtitle: "HS · NCM · TARIC · Acuerdos Comerciales",
    origin: "País de origen",
    destination: "País de destino",
    select_country: "Seleccioná un país",
    nomenclature: "Sistema de nomenclatura",
    tab_image: "🤖 Por imagen",
    tab_text: "🔍 Por descripción",
    tab_code: "# Por código",
    image_label: "Subí una foto del producto",
    image_drop: "Arrastrá una imagen o hacé clic para seleccionar",
    image_formats: "JPG, PNG o WEBP — máx. 5MB",
    desc_placeholder: "Ej: vino tinto en botellas de 750ml, laptop usada, cuero curtido...",
    code_placeholder: "Ej: 2204.21, 8471.30, 4107.11",
    desc_optional: "Descripción opcional para mejorar la precisión",
    btn_search: "Buscar",
    btn_searching: "Buscando...",
    results: "Resultados",
    hs: "Código HS",
    ncm: "Código NCM",
    taric: "Código TARIC",
    chapter: "Capítulo",
    base_rate: "Arancel base",
    pref_rate: "Arancel preferencial",
    agreement: "Acuerdo comercial",
    origin_docs: "Documentos en origen",
    dest_docs: "Documentos en destino",
    notes: "Notas",
    confidence: "Confianza",
    conf_alta: "Alta", conf_media: "Media", conf_baja: "Baja",
    sim_cert: "¿Podés pagar menos aranceles de importación? →",
    calc_cif: "¿Cuánto podría costar traerlo? →",
    disclaimer: "⚠ Datos de referencia. Verificar con la fuente oficial antes de operar.",
    error_image: "Seleccioná una imagen primero",
    error_text: "Escribí una descripción primero",
    error_general: "Error al procesar. Intentá de nuevo.",
  },
  en: {
    title: "AI-Powered Product Tariff Classification",
    subtitle: "HS · NCM · TARIC · Trade Agreements",
    origin: "Country of origin",
    destination: "Destination country",
    select_country: "Select a country",
    nomenclature: "Nomenclature system",
    tab_image: "🤖 By image",
    tab_text: "🔍 By description",
    tab_code: "# By code",
    image_label: "Upload a product photo",
    image_drop: "Drag an image or click to select",
    image_formats: "JPG, PNG or WEBP — max 5MB",
    desc_placeholder: "E.g: red wine 750ml, used laptop, tanned leather...",
    code_placeholder: "E.g: 2204.21, 8471.30, 4107.11",
    desc_optional: "Optional description to improve accuracy",
    btn_search: "Search",
    btn_searching: "Searching...",
    results: "Results",
    hs: "HS Code",
    ncm: "NCM Code",
    taric: "TARIC Code",
    chapter: "Chapter",
    base_rate: "Base tariff",
    pref_rate: "Preferential tariff",
    agreement: "Trade agreement",
    origin_docs: "Documents at origin",
    dest_docs: "Documents at destination",
    notes: "Notes",
    confidence: "Confidence",
    conf_alta: "High", conf_media: "Medium", conf_baja: "Low",
    sim_cert: "Can you pay lower import tariffs? →",
    calc_cif: "What could it cost to bring it in? →",
    disclaimer: "⚠ Reference data. Verify with official source before operating.",
    error_image: "Select an image first",
    error_text: "Enter a description first",
    error_general: "Processing error. Please try again.",
  },
};

type Tab = "image" | "text" | "code";
type Operation = "importacion" | "exportacion";

interface TaxLine {
  code: string;
  rate: string;
  label: string;
  note: string;
}

interface SearchResult {
  hs_code: string;
  ncm_code: string;
  taric_code: string;
  description: string;
  chapter: string;
  base_rate: string;
  preferential_rate: string;
  trade_agreement: string;
  agreement_note: string;
  origin_documents: string[];
  destination_documents: string[];
  notes: string;
  confidence: "alta" | "media" | "baja";
  recommended?: boolean;
  applies_when?: string;
  taxes?: TaxLine[];
  // Bloque 2 — tasa resuelta por jurisdicción/nomenclatura/fuente.
  tariff?: { general: TariffDatum | null; preferential: TariffDatum | null } | null;
  base_rate_status?: string;
  /** true sólo si la fuente NCM confirma que el código de 8 dígitos no existe. */
  ncm_not_found?: boolean;
}

interface SearchResponse {
  results: SearchResult[];
  route_info?: { origin: string; destination: string; agreement: string; agreement_active: boolean };
  disclaimer: string;
}

export default function Modulo01({ defaultLang = "es" }: { defaultLang?: Lang }) {
  const [lang, setLang] = useModuleLang(defaultLang);
  const [operation, setOperation] = useState<Operation | null>(null);
  const [tab, setTab] = useState<Tab>("image");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [system, setSystem] = useState("HS");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamStep, setStreamStep] = useState(0);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<AIErrorView | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const c = t[lang];


  const handleImage = (file: File) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setResponse(null);
    setError("");
  };

  const swapCountries = () => {
    const newOrigin = destination;
    const newDest = origin;
    setOrigin(newOrigin);
    setDestination(newDest);
    // La nomenclatura la determina la jurisdicción importadora (destino).
    if (newDest) setSystem(getSystemForCountry(newDest));
  };

  const handleSearch = async () => {
    setError("");
    setApiError(null);
    setResponse(null);
    setExpanded(null);
    if (!operation) { setError(lang === "es" ? "Seleccioná la operación (Importación o Exportación) antes de buscar." : "Select the trade operation (Import or Export) before searching."); return; }
    if (!origin || !destination) { setError(lang === "es" ? "Seleccioná el país de origen y destino antes de buscar." : "Please select origin and destination country before searching."); return; }
    if (tab === "image" && !image) { setError(c.error_image); return; }
    if ((tab === "text" || tab === "code") && !query.trim()) { setError(c.error_text); return; }
    setLoading(true);
    setStreamStep(1);

    // Backstop del cliente: si el servidor no responde (ni con su propio
    // error) en el plazo, abortamos para no quedar en "Buscando…".
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CLIENT_DEADLINE_MS);

    try {
      const fd = new FormData();
      if (tab === "image" && image) fd.append("image", image);
      if (query) fd.append("query", query);
      fd.append("lang", lang);
      fd.append("origin", origin);
      fd.append("destination", destination);
      fd.append("system", system);

      const res = await fetch("/api/search", { method: "POST", body: fd, signal: ctrl.signal });

      // Errores previos al stream (créditos, sesión, o el catch de la ruta).
      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        const view = describeAIError({ lang, status: res.status, payload });
        if (view.needsLogin) { window.location.href = "/login"; return; }
        setApiError(view);
        return;
      }
      if (!res.body) throw new Error("stream sin cuerpo");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      const ENRICHED_MARKER = "\x00ENRICHED\x00";
      let accumulated = "";
      let stepTimer = 1;

      // Leer el stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        stepTimer += value?.length || 0;
        if (stepTimer > 200) setStreamStep((s) => Math.max(s, 2));
        if (stepTimer > 600) setStreamStep((s) => Math.max(s, 3));
      }

      setStreamStep(4);

      // Extraer el payload final del stream (resultado o error uniforme).
      const markerIdx = accumulated.indexOf(ENRICHED_MARKER);
      if (markerIdx < 0) throw new Error("el stream terminó sin datos");
      const data = JSON.parse(accumulated.slice(markerIdx + ENRICHED_MARKER.length));

      if (data.error) {
        const view = describeAIError({ lang, payload: data });
        if (view.needsLogin) { window.location.href = "/login"; return; }
        setApiError(view);
        return;
      }
      setResponse(data);
      const recIdx = data.results?.findIndex((r: SearchResult) => r.recommended);
      setExpanded(recIdx >= 0 ? recIdx : 0);
    } catch (err) {
      setApiError(describeAIError({ lang, thrown: err }));
    } finally {
      clearTimeout(timer);
      setLoading(false);
      setStreamStep(0);
    }
  };

  const selectStyle = {
    width: "100%", padding: "10px 14px", borderRadius: 8,
    border: "1px solid rgba(59,123,246,0.3)", background: "#0B1B33",
    color: "#FFFFFF", fontSize: 16, outline: "none", cursor: "pointer",
  };

  const labelStyle = { fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 6, display: "block" as const };

  return (
    <div style={{ backgroundColor: "#0B1B33", minHeight: "100vh", color: "#FFFFFF", fontFamily: "Arial, Helvetica, sans-serif" }}>

      {/* Navbar */}
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#FFFFFF" }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg, #3B7BF6, #13294B)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: "#E3B341", border: "1px solid #E3B341" }}>GTH</div>
          <span style={{ fontWeight: 700, fontSize: 18 }}>Global Tariff Hub</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/modulos" style={{ color: "rgba(255,255,255,0.82)", fontSize: 15, textDecoration: "none" }}>{lang === "es" ? "◇ Todos los módulos" : "◇ All modules"}</Link>
          <div style={{ display: "flex", background: "#13294B", borderRadius: 20, padding: 3, border: "1px solid rgba(59,123,246,0.3)" }}>
            {(["es", "en"] as Lang[]).map((l) => (
              <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} style={{ padding: "5px 14px", borderRadius: 16, border: "none", cursor: "pointer", fontSize: 15, fontWeight: 600, background: lang === l ? "#3B7BF6" : "transparent", color: lang === l ? "#FFFFFF" : "rgba(255,255,255,0.74)" }}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </nav>

      <main style={{ maxWidth: 860, margin: "0 auto", padding: "40px 24px 80px" }}>

        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <span style={{ background: "rgba(59,123,246,0.15)", border: "1px solid rgba(59,123,246,0.4)", borderRadius: 20, padding: "5px 16px", color: "#3B7BF6", fontSize: 14, fontWeight: 600 }}>{lang === "es" ? "Módulo 01" : "Module 01"}</span>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginTop: 14, marginBottom: 6 }}>{c.title}</h1>
          <p style={{ color: "#E3B341", fontSize: 16, fontWeight: 600 }}>{c.subtitle}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            {[
              { icon: "🔍", label: lang === "es" ? "Clasificación por imagen, descripción o código" : "Classification by image, description or code" },
              { icon: "🤝", label: lang === "es" ? "Acuerdos comerciales entre países" : "Trade agreements between countries" },
              { icon: "📋", label: lang === "es" ? "Documentación requerida en origen y destino" : "Required docs at origin and destination" },
              { icon: "💰", label: lang === "es" ? "Arancel base y tasa preferencial" : "Base tariff and preferential rate" },
            ].map((f, i) => (
              <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "5px 14px", fontSize: 14, color: "rgba(255,255,255,0.82)" }}>
                {f.icon} {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* 1 · Producto — imagen / descripción / código */}
        <p style={{ fontSize: 15, color: "#E3B341", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 700 }}>
          {lang === "es" ? "1 · Producto" : "1 · Product"}
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, background: "#13294B", borderRadius: 12, padding: 6, border: "1px solid rgba(59,123,246,0.2)" }}>
          {([["image", c.tab_image], ["text", c.tab_text], ["code", c.tab_code]] as [Tab, string][]).map(([key, label]) => (
            <button key={key} onClick={() => { setTab(key); setResponse(null); setError(""); setApiError(null); }} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 15, fontWeight: 600, background: tab === key ? "#3B7BF6" : "transparent", color: tab === key ? "#FFFFFF" : "rgba(255,255,255,0.74)" }}>{label}</button>
          ))}
        </div>
        <div style={{ background: "#13294B", borderRadius: 16, padding: 28, border: "1px solid rgba(59,123,246,0.2)", marginBottom: 20 }}>

          {tab === "image" && (
            <div>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.82)", marginBottom: 12 }}>{c.image_label}</p>
              <div onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleImage(f); }}
                style={{ border: "2px dashed rgba(59,123,246,0.4)", borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", marginBottom: 14, background: "rgba(59,123,246,0.03)" }}>
                {imagePreview ? <img src={imagePreview} alt="preview" style={{ maxHeight: 180, borderRadius: 8, maxWidth: "100%" }} /> : (
                  <><div style={{ fontSize: 36, marginBottom: 10 }}>📷</div>
                    <p style={{ color: "rgba(255,255,255,0.82)", fontSize: 15, marginBottom: 4 }}>{c.image_drop}</p>
                    <p style={{ color: "rgba(255,255,255,0.68)", fontSize: 13 }}>{c.image_formats}</p></>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImage(f); }} />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.desc_placeholder} style={{ width: "100%", padding: "11px 14px", borderRadius: 8, border: "1px solid rgba(59,123,246,0.3)", background: "#0B1B33", color: "#FFFFFF", fontSize: 15, outline: "none", boxSizing: "border-box" }} />
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", marginTop: 6 }}>{c.desc_optional}</p>
            </div>
          )}

          {tab === "text" && (
            <div>
              <textarea value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.desc_placeholder} rows={4} style={{ width: "100%", padding: "14px", borderRadius: 8, border: "1px solid rgba(59,123,246,0.3)", background: "#0B1B33", color: "#FFFFFF", fontSize: 16, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "Arial" }} />
            </div>
          )}

          {tab === "code" && (
            <div>
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.code_placeholder} style={{ width: "100%", padding: "14px", borderRadius: 8, border: "1px solid rgba(59,123,246,0.3)", background: "#0B1B33", color: "#FFFFFF", fontSize: 20, fontFamily: "monospace", outline: "none", boxSizing: "border-box", letterSpacing: 2 }} />
            </div>
          )}

        </div>

        {/* 2 · Operación de Comercio Exterior */}
        <p style={{ fontSize: 15, color: "#E3B341", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 700 }}>
          {lang === "es" ? "2 · Operación" : "2 · Operation"}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          {([
            { key: "importacion" as Operation, icon: "📥", es: "Importación", en: "Import", desc_es: "Traer un producto al país", desc_en: "Bring a product into the country" },
            { key: "exportacion" as Operation, icon: "📤", es: "Exportación", en: "Export", desc_es: "Enviar un producto al exterior", desc_en: "Send a product abroad" },
          ]).map((op) => (
            <button key={op.key} onClick={() => { setOperation(op.key); setResponse(null); setError(""); setApiError(null); }}
              style={{
                padding: "16px 20px", borderRadius: 12, border: `2px solid ${operation === op.key ? "#E3B341" : "rgba(255,255,255,0.1)"}`,
                background: operation === op.key ? "rgba(227,179,65,0.1)" : "rgba(255,255,255,0.02)",
                color: "#FFFFFF", cursor: "pointer", textAlign: "left", transition: "all 0.15s",
              }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{op.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 3 }}>{lang === "es" ? op.es : op.en}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.74)" }}>{lang === "es" ? op.desc_es : op.desc_en}</div>
            </button>
          ))}
        </div>

        {/* 3 · Origen / destino · 4 · Nomenclatura (determinada por jurisdicción) */}
        <div style={{ background: "#13294B", borderRadius: 16, padding: 24, border: "1px solid rgba(59,123,246,0.2)", marginBottom: 20 }}>
          <p style={{ fontSize: 15, color: "#E3B341", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 700 }}>
            {lang === "es" ? "3 · Origen y destino" : "3 · Origin and destination"}
          </p>
          <div className="gth-stack" style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "end", marginBottom: 20 }}>
            <div>
              <label style={labelStyle}>{c.origin}</label>
              <select value={origin} onChange={(e) => setOrigin(e.target.value)} style={selectStyle}>
                <option value="">{c.select_country}</option>
                {COUNTRIES.map((country) => <option key={country} value={country}>{countryLabel(country, lang)}</option>)}
              </select>
            </div>
            <button onClick={swapCountries} className="gth-swap" style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid rgba(59,123,246,0.3)", background: "#0B1B33", color: "#3B7BF6", cursor: "pointer", fontSize: 18, marginBottom: 0 }}>⇄</button>
            <div>
              <label style={labelStyle}>{c.destination}</label>
              <select value={destination} onChange={(e) => { const v = e.target.value; setDestination(v); if (v) setSystem(getSystemForCountry(v)); }} style={selectStyle}>
                <option value="">{c.select_country}</option>
                {COUNTRIES.map((co) => <option key={co} value={co}>{countryLabel(co, lang)}</option>)}
              </select>
            </div>
          </div>

          {/* 4 · Nomenclatura — GTH la determina según la jurisdicción cuando puede */}
          <div>
            <label style={labelStyle}>{lang === "es" ? "4 · Nomenclatura" : "4 · Nomenclature"}</label>
            <div style={{ display: "flex", gap: 8 }}>
              {SYSTEMS.map((s) => (
                <button key={s} onClick={() => setSystem(s)} style={{ flex: 1, padding: "8px", borderRadius: 8, border: `1px solid ${system === s ? "#3B7BF6" : "rgba(255,255,255,0.1)"}`, background: system === s ? "rgba(59,123,246,0.2)" : "transparent", color: system === s ? "#FFFFFF" : "rgba(255,255,255,0.74)", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{s}</button>
              ))}
            </div>
            {destination && getSystemForCountry(destination) === system && getSystemForCountry(destination) !== "HS" && (
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginTop: 6 }}>
                {lang === "es"
                  ? `GTH seleccionó ${system} según la jurisdicción de ${destination}. Podés cambiarlo si tu operación usa otra.`
                  : `GTH selected ${system} based on ${destination}'s jurisdiction. You can change it if your operation uses another.`}
              </p>
            )}
          </div>
        </div>

        {/* Buscar */}
        {error && <p style={{ color: "#ef4444", fontSize: 15, marginBottom: 12 }}>{error}</p>}
        {apiError && <ApiErrorBox view={apiError} lang={lang} onRetry={handleSearch} retrying={loading} />}
        <button onClick={handleSearch} disabled={loading || !origin || !destination} style={{ marginBottom: 24, width: "100%", padding: "14px", borderRadius: 10, border: "none", background: loading || !origin || !destination ? "rgba(59,123,246,0.3)" : "linear-gradient(135deg, #3B7BF6, #2557C7)", color: "#FFFFFF", fontSize: 17, fontWeight: 700, cursor: loading || !origin || !destination ? "not-allowed" : "pointer" }}>
          {loading ? c.btn_searching : c.btn_search}
        </button>

        {loading && (
          <div style={{ marginTop: -8, marginBottom: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { step: 1, icon: "🔍", es: "Identificando el producto...", en: "Identifying the product..." },
              { step: 2, icon: "📋", es: "Clasificando con HS / NCM / TARIC...", en: "Classifying with HS / NCM / TARIC..." },
              { step: 3, icon: "🤝", es: "Verificando acuerdos comerciales...", en: "Checking trade agreements..." },
              { step: 4, icon: "✓", es: "Preparando resultados...", en: "Preparing results..." },
            ].map((s) => {
              const active = streamStep === s.step;
              const done = streamStep > s.step;
              return (
                <div key={s.step} style={{ display: "flex", alignItems: "center", gap: 10, opacity: done ? 0.4 : active ? 1 : 0.2, transition: "opacity 0.4s" }}>
                  <span style={{ fontSize: 17 }}>{done ? "✓" : s.icon}</span>
                  <span style={{ fontSize: 15, color: active ? "#E3B341" : done ? "#2FB380" : "rgba(255,255,255,0.74)", fontWeight: active ? 600 : 400 }}>
                    {lang === "es" ? s.es : s.en}
                  </span>
                  {active && <span style={{ marginLeft: 4, animation: "pulse 1s infinite", color: "#E3B341" }}>●</span>}
                </div>
              );
            })}
          </div>
        )}

        {/* Resultados */}
        {response && response.results?.length > 0 && (
          <div>
            {/* Botón exportar PDF */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
              <button
                onClick={() => exportSearchPDF(response, { origin, destination, system, query, lang, operation: operation || undefined })}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(227,179,65,0.4)", background: "rgba(227,179,65,0.1)", color: "#E3B341", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                📄 {lang === "es" ? "Exportar informe PDF" : "Export PDF report"}
              </button>
            </div>

            {/* Info de ruta */}
            {response.route_info?.agreement && response.route_info.agreement !== "Ninguno" && (
              <div style={{ background: "rgba(47,179,128,0.1)", border: "1px solid rgba(47,179,128,0.3)", borderRadius: 10, padding: "12px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 18 }}>🤝</span>
                <span style={{ fontSize: 16, color: "#2FB380", fontWeight: 600 }}>{response.route_info.origin} → {response.route_info.destination}: {response.route_info.agreement}</span>
              </div>
            )}

            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>{c.results}</h2>

            {response.results.map((r, i) => (
              <div key={i} style={{ background: "#13294B", borderRadius: 14, border: `1px solid ${r.recommended ? "rgba(227,179,65,0.5)" : "rgba(255,255,255,0.08)"}`, marginBottom: 16, overflow: "hidden" }}>

                {/* Banner recomendado / alternativa */}
                {r.recommended ? (
                  <div style={{ background: "rgba(227,179,65,0.12)", borderBottom: "1px solid rgba(227,179,65,0.25)", padding: "8px 20px", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 15 }}>✓</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#E3B341" }}>
                      {lang === "es" ? "Resultado más probable" : "Most likely result"}
                    </span>
                    {r.applies_when && (
                      <span style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginLeft: 4 }}>— {r.applies_when}</span>
                    )}
                  </div>
                ) : (
                  <div style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "8px 20px", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", fontWeight: 600 }}>
                      {lang === "es" ? "Variante posible" : "Possible variant"}
                    </span>
                    {r.applies_when && (
                      <span style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginLeft: 4 }}>— {r.applies_when}</span>
                    )}
                  </div>
                )}

                {/* Header resultado */}
                <div onClick={() => setExpanded(expanded === i ? null : i)} style={{ padding: "20px 24px", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      {(() => {
                        const orig = getCodeFromResult(r, origin);
                        const dest = getCodeFromResult(r, destination);
                        const sameSystem = orig.system === dest.system;
                        return (
                          <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
                            <div>
                              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 2 }}>
                                {lang === "es" ? "Origen" : "Origin"} · {orig.system}
                              </span>
                              <span style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 800, color: "#E3B341", letterSpacing: 2 }}>
                                {orig.code || "—"}
                              </span>
                            </div>
                            {!sameSystem && dest.code && (
                              <>
                                <span style={{ color: "rgba(255,255,255,0.68)", fontSize: 17, marginBottom: 4 }}>→</span>
                                <div>
                                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 2 }}>
                                    {lang === "es" ? "Destino" : "Destination"} · {dest.system}
                                  </span>
                                  <span style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 800, color: "#3B7BF6", letterSpacing: 2 }}>
                                    {dest.code}
                                  </span>
                                </div>
                              </>
                            )}
                            {sameSystem && (
                              <span style={{ background: "rgba(59,123,246,0.2)", color: "#3B7BF6", fontSize: 13, fontWeight: 700, padding: "3px 10px", borderRadius: 10, border: "1px solid rgba(59,123,246,0.4)", marginBottom: 4 }}>{orig.system}</span>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ color: "rgba(255,255,255,0.74)", fontSize: 18 }}>{expanded === i ? "▲" : "▼"}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 17, fontWeight: 600, marginTop: 10, marginBottom: 6 }}>{r.description}</p>
                  <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)" }}>{c.chapter}: {r.chapter}</p>

                  {r.ncm_not_found && (
                    <p style={{ fontSize: 14, color: "#FCD34D", background: "rgba(227,179,65,0.12)", border: "1px solid rgba(227,179,65,0.4)", borderRadius: 8, padding: "8px 12px", marginTop: 10, lineHeight: 1.5 }}>
                      ⚠ {lang === "es"
                        ? `No encontramos la línea NCM ${r.ncm_code} en la nomenclatura vigente: la subpartida puede tener otras aperturas. Confirmá los 8 dígitos antes de usarla.`
                        : `We couldn't find NCM line ${r.ncm_code} in the current nomenclature: the subheading may be split differently. Confirm the 8 digits before using it.`}
                    </p>
                  )}

                  {/* Arancel — resuelto por jurisdicción/nomenclatura/fuente (Bloque 2) */}
                  <div style={{ display: "flex", gap: 20, marginTop: 14, flexWrap: "wrap" }}>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "12px 16px", flex: "1 1 260px", minWidth: 240 }}>
                      <TariffValue datum={r.tariff?.general} lang={lang} label={c.base_rate} />
                    </div>
                    {r.tariff?.preferential && r.tariff.preferential.value != null && (
                      <div style={{ background: "rgba(47,179,128,0.08)", borderRadius: 8, padding: "12px 16px", border: "1px solid rgba(47,179,128,0.2)", flex: "1 1 260px", minWidth: 240 }}>
                        <TariffValue datum={r.tariff.preferential} lang={lang} label={`${c.pref_rate}${r.trade_agreement && r.trade_agreement !== "Ninguno" ? ` — ${r.trade_agreement}` : ""}`} />
                      </div>
                    )}
                  </div>
                  {r.agreement_note && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginTop: 8, fontStyle: "italic" }}>{r.agreement_note}</p>}

                  {/* Links fuente oficial — siempre visibles */}
                  {(() => {
                    const orig = getCodeFromResult(r, origin);
                    const dest = getCodeFromResult(r, destination);
                    const systems = Array.from(new Set([orig.system, dest.system]));
                    const links: { label: string; url: string }[] = [];
                    if (systems.includes("NCM")) links.push({ label: "POLCOM MERCOSUR", url: "https://polcom.mercosur.int" });
                    if (systems.includes("TARIC")) links.push({ label: "TARIC Comisión Europea", url: "https://trade.ec.europa.eu/taxation_customs/dds2/taric/taric_consultation.jsp" });
                    if (systems.includes("HS")) links.push({ label: "WCO HS Database", url: "https://www.wcoomd.org/en/topics/nomenclature/instrument-and-tools/hs-nomenclature-2022-edition.aspx" });
                    return links.length > 0 ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.68)" }}>
                          {lang === "es" ? "Verificar en fuente oficial:" : "Verify at official source:"}
                        </span>
                        {links.map((l) => (
                          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 13, color: "#3B7BF6", textDecoration: "none", background: "rgba(59,123,246,0.1)", border: "1px solid rgba(59,123,246,0.25)", borderRadius: 20, padding: "3px 12px", fontWeight: 600 }}
                            onClick={(e) => e.stopPropagation()}>
                            ↗ {l.label}
                          </a>
                        ))}
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Detalle expandido */}
                {expanded === i && (
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px" }}>

                    {/* Todos los códigos */}
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
                      {[["HS", r.hs_code], ["NCM", r.ncm_code], ["TARIC", r.taric_code]].map(([sys, code]) => (
                        <div key={sys} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 14px" }}>
                          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 3 }}>{sys}</p>
                          <p style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: "#E3B341" }}>{code}</p>
                        </div>
                      ))}
                    </div>

                    {/* Documentos */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                      <div style={{ background: "rgba(59,123,246,0.07)", borderRadius: 10, padding: "16px" }}>
                        <p style={{ fontSize: 14, fontWeight: 700, color: "#3B7BF6", marginBottom: 10 }}>📤 {c.origin_docs}</p>
                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                          {r.origin_documents?.map((doc, j) => (
                            <li key={j} style={{ fontSize: 15, color: "rgba(255,255,255,0.7)", padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 8 }}>
                              <span style={{ color: "#3B7BF6" }}>•</span>{doc}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div style={{ background: "rgba(227,179,65,0.07)", borderRadius: 10, padding: "16px" }}>
                        <p style={{ fontSize: 14, fontWeight: 700, color: "#E3B341", marginBottom: 10 }}>📥 {c.dest_docs}</p>
                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                          {r.destination_documents?.map((doc, j) => (
                            <li key={j} style={{ fontSize: 15, color: "rgba(255,255,255,0.7)", padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 8 }}>
                              <span style={{ color: "#E3B341" }}>•</span>{doc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* El arancel resuelto por Bloque 2 se muestra arriba en <TariffValue>.
                        No se renderiza r.taxes[] (tasas generadas por IA): no debe competir
                        con el TariffDatum de las fuentes. */}

                    {r.notes && (
                      <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "12px 16px", marginBottom: 16 }}>
                        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 4 }}>{c.notes}</p>
                        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.7)" }}>{r.notes}</p>
                      </div>
                    )}

                    {/* Botones de acción */}
                    {!origin || !destination ? (
                      <p style={{ fontSize: 14, color: "#E3B341", fontStyle: "italic" }}>
                        {lang === "es" ? "⚠️ Seleccioná país de origen y destino para continuar." : "⚠️ Select origin and destination country to continue."}
                      </p>
                    ) : (
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        {(() => {
                          const g = r.tariff?.general;
                          const p = r.tariff?.preferential;
                          const opQ = buildOpQuery({
                            tariff_code: system === "NCM" ? r.ncm_code || r.hs_code || "" : system === "TARIC" ? r.taric_code || r.hs_code || "" : r.hs_code || "",
                            system, origin, destination,
                            base_rate: g && g.status === "referential" && g.value != null ? String(g.value) : "",
                            base_rate_status: g?.status ?? "not_determined",
                            pref_rate: p && p.value != null ? String(p.value) : "",
                            pref_rate_status: p ? p.status : "",
                            // Bloque 3 · continuidad: el TariffDatum exacto que ve el usuario
                            // viaja completo. El receptor lo reutiliza; no vuelve a consultar fuentes.
                            tariff_datum: g ? JSON.stringify(g) : "",
                            pref_tariff_datum: p ? JSON.stringify(p) : "",
                          });
                          return (
                            <>
                              {r.trade_agreement && r.trade_agreement !== "Ninguno" && (
                                <Link
                                  href={`/modulo02${opQ}`}
                                  style={{ padding: "10px 18px", borderRadius: 8, background: "rgba(47,179,128,0.15)", border: "1px solid rgba(47,179,128,0.3)", color: "#2FB380", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
                                  📄 {c.sim_cert}
                                </Link>
                              )}
                              <Link
                                href={`/modulo03${opQ}`}
                                style={{ padding: "10px 18px", borderRadius: 8, background: "rgba(59,123,246,0.15)", border: "1px solid rgba(59,123,246,0.3)", color: "#3B7BF6", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
                                📦 {c.calc_cif}
                              </Link>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Fuentes — al pie, discreta */}
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", textAlign: "center", marginTop: 8, marginBottom: 16 }}>
              {lang === "es"
                ? "Fuentes: WTO API · WITS / UNCTAD TRAINS · TARIC-EU · Siscomex/NCM · Datos orientativos generados con IA"
                : "Sources: WTO API · WITS / UNCTAD TRAINS · TARIC-EU · Siscomex/NCM · Indicative data generated with AI"}
            </p>

            <LegalDisclaimer lang={lang as "es" | "en"} compact />
          </div>
        )}
      </main>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 40px", textAlign: "center" }}>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", lineHeight: 1.6 }}>© {new Date().getFullYear()} Global Tariff Hub — {lang === "es" ? "Datos de referencia. No reemplaza consulta profesional." : "Reference data. Does not replace professional advice."}</p>
      </footer>
    </div>
  );
}
