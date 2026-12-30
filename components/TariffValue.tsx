"use client";

// ─────────────────────────────────────────────────────────────
// GTH — Bloque 2 · Presentación de un TariffDatum
//
// Muestra: la tasa (o "No determinado"), el estado
// (Determinado / Referencial / No determinado), la fuente, el nivel de
// nomenclatura, y la necesidad de validación cuando corresponde.
// El `confidence` interno no se muestra como eje primario.
// ─────────────────────────────────────────────────────────────
import type { TariffDatum, TariffStatus } from "@/lib/tariffDatum";
import { countryLabel } from "@/lib/countryNames";

const LABEL: Record<TariffStatus, { es: string; en: string; color: string; bg: string }> = {
  determined:     { es: "Determinado",    en: "Determined",     color: "#2FB380", bg: "rgba(47,179,128,0.12)" },
  referential:    { es: "Referencial",    en: "Referential",    color: "#E3B341", bg: "rgba(227,179,65,0.12)" },
  not_determined: { es: "No determinado", en: "Not determined", color: "#94a3b8", bg: "rgba(148,163,184,0.12)" },
};

const LEVEL_LABEL: Record<string, { es: string; en: string }> = {
  "HS6":          { es: "HS 6 dígitos", en: "HS 6-digit" },
  "national-8":   { es: "línea nacional 8 díg.", en: "national line 8-digit" },
  "national-10":  { es: "línea nacional 10 díg.", en: "national line 10-digit" },
  "n/a":          { es: "", en: "" },
};

export default function TariffValue({
  datum,
  lang = "es",
  label,
}: {
  datum: TariffDatum | null | undefined;
  lang?: string;
  label?: string;
}) {
  const en = lang === "en";
  const d = datum ?? null;
  const status: TariffStatus = d?.status ?? "not_determined";
  const l = LABEL[status];
  const lvl = d?.nomenclature?.level ? LEVEL_LABEL[d.nomenclature.level] : undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && (
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.74)" }}>{label}</span>
      )}
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 22, fontWeight: 800, color: d?.value != null ? "#FFFFFF" : "rgba(255,255,255,0.82)" }}>
          {d?.value != null ? `${d.value}%` : (en ? "Not determined" : "No determinado")}
        </span>
        {/* El estado "No determinado" ya lo dice el valor: no se repite en un chip. */}
        {status !== "not_determined" && (
          <span style={{
            fontSize: 13, fontWeight: 700, color: l.color, background: l.bg,
            border: `1px solid ${l.color}55`, borderRadius: 999, padding: "2px 10px",
          }}>
            {en ? l.en : l.es}
          </span>
        )}
      </div>

      {d && (() => {
        // Sólo se listan los campos con contenido: sin fuente/nivel no hay separador vacío.
        const parts: string[] = [];
        if (d.source?.name && d.source.name !== "—") parts.push(`${en ? "Source" : "Fuente"}: ${en ? d.source.name_en ?? d.source.name : d.source.name}`);
        if (lvl && (en ? lvl.en : lvl.es)) parts.push(`${en ? "Level" : "Nivel"}: ${en ? lvl.en : lvl.es}`);
        if (d.as_of?.value) parts.push(`${en ? "As of" : "Dato de"} ${d.as_of.value}`);
        if (d.jurisdiction?.country) parts.push(`${en ? "Jurisdiction" : "Jurisdicción"}: ${countryLabel(d.jurisdiction.country, lang)}`);
        return parts.length ? (
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", lineHeight: 1.55 }}>{parts.join(" · ")}</div>
        ) : null;
      })()}

      {d?.alert && (
        <p style={{ fontSize: 14, color: "#FCD34D", background: "rgba(227,179,65,0.12)", border: "1px solid rgba(227,179,65,0.4)", borderRadius: 8, padding: "8px 10px", margin: 0, lineHeight: 1.5 }}>
          {en ? d.alert.en : d.alert.es}
        </p>
      )}
      {d?.requires_validation && status !== "not_determined" && (
        <p style={{ fontSize: 13, color: "#E3B341", margin: 0 }}>
          ⚠ {en
            ? "Requires validation in the official system of the importing country or with a customs broker."
            : "Requiere validación en el sistema oficial del país importador o con un despachante de aduana."}
        </p>
      )}
      {d?.note && (
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", margin: 0, lineHeight: 1.5 }}>{en ? d.note_en ?? d.note : d.note}</p>
      )}
    </div>
  );
}
