// ─────────────────────────────────────────────────────────────
// GTH — Notas normativas para las rutas con IA (fuente única)
//
// El modelo puede citar regímenes derogados. Hay dos barreras:
//   1. argentinaNote(): instrucción que se agrega al prompt de TODAS las rutas.
//   2. stripRepealed(): filtro sobre la respuesta, por si el modelo no la sigue.
//
// Argentina — revisado el 30/12/2026:
//   · SIRA y licencias automáticas / no automáticas: derogadas (dic 2023,
//     RGC 5466/2023 y Res. SC 1/2023).
//   · SEDI: derogado desde el 26/02/2025 (RGC ARCA-SIC 5651/2025).
//   · Aranceles textiles y calzado: Decreto 236/2025 (vigente 31/03/2025).
// ─────────────────────────────────────────────────────────────

export function involvesArgentina(...countries: (string | null | undefined)[]): boolean {
  return countries.some((c) => /argentina/i.test(c ?? ""));
}

export const ARGENTINA_NOTE = `Nota Argentina (destino u origen Argentina): no existe ninguna declaración ni licencia previa general para importar. SIRA, SIMI, SEDI, DJAI, DJCP y las licencias automáticas y no automáticas de importación fueron derogadas: NUNCA las menciones como requisito. La importación se registra con el despacho de importación ante la aduana, en el Sistema Informático Malvina (SIM) de ARCA. Los controles de organismos técnicos (SENASA, ANMAT, INAL, INV, ENACOM, según el producto) sí siguen vigentes. Usá ARCA, no AFIP. Si no te consta que una medida antidumping esté vigente para el producto, no la afirmes: indicá que debe verificarse.`;

/** Nota para el prompt, o "" si la operación no involucra a Argentina. */
export function argentinaNote(...countries: (string | null | undefined)[]): string {
  return involvesArgentina(...countries) ? ARGENTINA_NOTE : "";
}

const REPEALED_REGIME = /\b(SIRA|SIRASE|SIMI|SEDI|DJAI|DJCP)\b/;
const REPEALED_LICENSE =
  /licencias?\s+(?:no\s+)?autom[aá]ticas?(?:\s+de\s+importaci[oó]n)?|licencias?\s+de\s+importaci[oó]n\s+(?:no\s+)?autom[aá]ticas?|(?:non[-\s]?)?automatic\s+import\s+licen[cs]es?/i;

function mentionsRepealed(text: string, importsToArgentina: boolean): boolean {
  // Las licencias sólo se filtran si IMPORTA Argentina: otros países sí las usan.
  return REPEALED_REGIME.test(text) || (importsToArgentina && REPEALED_LICENSE.test(text));
}

/** Quita de un texto las oraciones que citan regímenes argentinos derogados. */
export function stripRepealed(text: string, importsToArgentina: boolean): string {
  if (!mentionsRepealed(text, importsToArgentina)) return text;
  return text
    .split(/(?<=[.;!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/)
    .filter((s) => !mentionsRepealed(s, importsToArgentina))
    .join(" ")
    .trim();
}

/**
 * Aplica stripRepealed a todos los textos de la respuesta del modelo.
 * En las listas, el ítem que queda vacío se elimina; en los campos, pasa a null.
 * No hace nada si la operación no involucra a Argentina.
 */
export function sanitizeRegulatory<T>(value: T, origin: string, destination: string): T {
  if (!involvesArgentina(origin, destination)) return value;
  const importing = involvesArgentina(destination);
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return stripRepealed(v, importing) || (v ? null : v);
    if (Array.isArray(v)) {
      return v
        .map(walk)
        .filter((x, i) => !(x === null && v[i] !== null))
        // Documento cuyo nombre era un régimen derogado: se quita entero.
        .filter((x, i, arr) => {
          const o = arr[i] as { name?: unknown } | null;
          return !(o && typeof o === "object" && "name" in o && o.name === null);
        });
    }
    if (v && typeof v === "object") {
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    }
    return v;
  };
  return walk(value) as T;
}

// ── Cambios arancelarios que los promedios HS6 pueden no reflejar ──
export interface TariffChangeNote { es: string; en: string }

/** Aviso cuando hay un cambio normativo conocido sobre el capítulo y país. */
export function recentTariffChange(
  importCountry: string,
  hs6: string,
  dataYear: number | null | undefined,
): TariffChangeNote | null {
  const chapter = parseInt(hs6.slice(0, 2), 10);
  // Un dato de 2025 puede ser anterior al 31/03/2025; desde 2026 ya lo incorpora.
  const mayPredate = dataYear == null || dataYear <= 2025;
  if (involvesArgentina(importCountry) && chapter >= 50 && chapter <= 64 && mayPredate) {
    return {
      es: "Atención: el Decreto 236/2025 bajó desde el 31/03/2025 los aranceles de confecciones y calzado (de 35% a 20%), tejidos (de 26% a 18%) e hilados. Esta tasa puede ser anterior a ese cambio: verificá la posición antes de usarla.",
      en: "Note: Decree 236/2025 lowered tariffs as of 31 March 2025 on made-up textiles and footwear (from 35% to 20%), fabrics (from 26% to 18%) and yarns. This rate may predate that change: check the tariff line before using it.",
    };
  }
  return null;
}
