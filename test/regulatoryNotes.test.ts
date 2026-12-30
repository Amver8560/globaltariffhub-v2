import { describe, it, expect } from "vitest";
import { argentinaNote, recentTariffChange, sanitizeRegulatory, stripRepealed } from "@/lib/regulatoryNotes";

describe("regímenes argentinos derogados", () => {
  // Texto real que mostró M04 el 30/12/2026.
  const LIVE =
    "Las mantas textiles importadas desde China pueden estar sujetas a medidas antidumping. " +
    "Se recomienda verificar en la Secretaría de Comercio antes de operar. " +
    "Asimismo, el importador debe tramitar la correspondiente Licencia Automática de Importación (LA) a través del SIMI/SIRA según normativa vigente.";

  it("quita la oración con SIMI/SIRA y conserva el resto", () => {
    const out = stripRepealed(LIVE, true);
    expect(out).not.toMatch(/SIMI|SIRA|Licencia Autom/i);
    expect(out).toMatch(/antidumping/);
    expect(out).toMatch(/Secretaría de Comercio antes de operar\.$/);
  });

  it("limpia listas, documentos y campos anidados", () => {
    const out = sanitizeRegulatory(
      {
        import_restrictions: "Tramitar SEDI previo.",
        requires_permits: ["SENASA", "SIRA", "ENACOM"],
        requirements: { documents: [{ name: "Declaración SEDI", notes: "x" }, { name: "Factura", notes: "" }] },
        confidence: "high", taric_code: null, n: 3,
      },
      "China", "Argentina",
    );
    expect(out.import_restrictions).toBeNull();
    expect(out.requires_permits).toEqual(["SENASA", "ENACOM"]);
    expect(out.requirements.documents).toEqual([{ name: "Factura", notes: "" }]);
    expect(out).toMatchObject({ confidence: "high", taric_code: null, n: 3 });
  });

  it("no toca licencias de otros países importadores", () => {
    const v = { d: ["Licencia de importación automática (Siscomex)"] };
    expect(sanitizeRegulatory(v, "Argentina", "Brasil")).toEqual(v);
    expect(sanitizeRegulatory(v, "China", "Chile")).toEqual(v);
    expect(sanitizeRegulatory(v, "China", "Argentina").d).toEqual([]);
  });

  it("la nota sólo se agrega si participa Argentina", () => {
    expect(argentinaNote("China", "Argentina")).toMatch(/SEDI/);
    expect(argentinaNote("China", "Chile")).toBe("");
  });
});

describe("aviso del Decreto 236/2025", () => {
  it("aparece para textiles y calzado hacia Argentina con datos de hasta 2025", () => {
    expect(recentTariffChange("Argentina", "630140", 2025)?.es).toMatch(/236\/2025/);
    expect(recentTariffChange("Argentina", "640399", null)).not.toBeNull();
  });
  it("no aparece en otros capítulos, países o datos posteriores", () => {
    expect(recentTariffChange("Argentina", "220421", 2025)).toBeNull();
    expect(recentTariffChange("Brasil", "630140", 2025)).toBeNull();
    expect(recentTariffChange("Argentina", "630140", 2026)).toBeNull();
  });
});
