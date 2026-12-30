import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { checkAndConsumeCredit } from "@/lib/credits";
import { aiErrorResponse, buildAIErrorPayload, MODEL_DEADLINE_MS, ENRICH_DEADLINE_MS } from "@/lib/aiError";
import { resolveTariff, toLegacyView } from "@/lib/tariffResolver";
import { getTradeAgreement } from "@/lib/tradeAgreements";
import type { TariffStatus } from "@/lib/tariffDatum";
import { argentinaNote, sanitizeRegulatory } from "@/lib/regulatoryNotes";
import { ncmLineExists } from "@/lib/ncmApi";

const STATUS_TO_LEGACY_CONF: Record<TariffStatus, "alta" | "media" | "baja"> = {
  determined: "alta",
  referential: "media",
  not_determined: "baja",
};

// El servidor aborta la llamada al modelo antes que el backstop del cliente (45s).
export const maxDuration = 60;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Sos un experto en nomenclatura arancelaria internacional (HS, NCM, TARIC) y comercio exterior.
El usuario te va a pasar un producto (por descripción, imagen o código) junto con el país de origen y destino.

Devolvés ÚNICAMENTE un JSON con este formato exacto, sin texto adicional:

{
  "results": [
    {
      "hs_code": "2204.21",
      "ncm_code": "2204.21.00",
      "taric_code": "2204210000",
      "description": "Vino tinto en recipientes <= 2 litros",
      "chapter": "22 - Bebidas, líquidos alcohólicos y vinagre",
      "base_rate": "14%",
      "preferential_rate": "0%",
      "trade_agreement": "MERCOSUR",
      "agreement_note": "Arancel 0% por acuerdo MERCOSUR entre Argentina y Brasil",
      "origin_documents": ["Factura comercial", "Packing list", "Certificado de origen MERCOSUR", "Certificado de análisis INV"],
      "destination_documents": ["Declaración de importación (DUIMP o DI, según corresponda)", "Análisis de laboratorio MAPA", "Registro del producto en MAPA"],
      "notes": "Más de 2 y hasta 10 litros: subpartida 2204.22. Más de 10 litros: 2204.29",
      "confidence": "alta",
      "recommended": true,
      "applies_when": "Tu producto es vino en botella o envase individual de hasta 2 litros.",
      "taxes": [
        { "code": "DIE", "rate": "14%", "label": "Derecho de Importación Extrazona", "note": "" },
        { "code": "TE", "rate": "3%", "label": "Tasa Estadística", "note": "Tope USD 500 por despacho" },
        { "code": "IVA", "rate": "21%", "label": "I.V.A. Importación", "note": "Alícuota general — 10,5% para bienes de capital y alimentos básicos" },
        { "code": "IVA Ad.", "rate": "10%", "label": "I.V.A. Percepción (Adicional)", "note": "10% inscriptos / 20% no inscriptos — R.G. ARCA 4461/19" },
        { "code": "IG", "rate": "6%", "label": "Percepción Ganancias", "note": "R.G. ARCA 2281/07 — acreditable anual" },
        { "code": "IIBB", "rate": "2.5%", "label": "Ingresos Brutos (Percepción)", "note": "Varía por provincia y actividad" }
      ]
    }
  ],
  "route_info": {
    "origin": "Argentina",
    "destination": "Brasil",
    "agreement": "MERCOSUR",
    "agreement_active": true
  },
  "disclaimer": "Datos de referencia. Verificar con la fuente oficial antes de operar."
}

Reglas:
- Si no hay acuerdo preferencial entre los países, "preferential_rate" debe ser igual a "base_rate" y "trade_agreement" debe ser "Ninguno"
- Si "trade_agreement" es "Ninguno", NO incluyas "Certificado de origen" ni ninguna de sus variantes ("Certificado de origen MERCOSUR", "Certificado de origen preferencial", "EUR.1", "Form A", etc.) en "origin_documents" ni en "destination_documents": un certificado de origen preferencial solo tiene sentido cuando existe un acuerdo que otorga tasa preferencial. Si el país de destino exige un certificado de origen NO preferencial por un régimen puntual (antidumping, cupo, licencia), escribilo exactamente como "Certificado de origen no preferencial (si lo exige el régimen del destino)"
- "origin_documents" son los documentos que el exportador necesita en el país de origen
- "destination_documents" son los que pide el país importador para el ingreso
- Usá la nomenclatura HS 2022 vigente. Antes de proponer un código, revisá TODAS las subpartidas hermanas y sus umbrales (capacidad, peso, composición, potencia): no saltees subpartidas intermedias. Ejemplo: en 2204.2, hasta 2 litros es 2204.21; más de 2 y hasta 10 litros es 2204.22; más de 10 litros es 2204.29
- "ncm_code" debe ser una línea NCM de 8 dígitos que exista. No completes con ceros una subpartida que tiene aperturas (ej: 2204.29.00 no existe; las líneas son 2204.29.10 y 2204.29.20). Si no estás seguro de la apertura, decilo en "notes"
- Devolvé entre 1 y 3 resultados ordenados por relevancia. El primer resultado SIEMPRE debe ser el más probable y tener "recommended": true. Los siguientes deben tener "recommended": false.
- "confidence" puede ser "alta", "media" o "baja"
- "recommended": true solo en el primer resultado (el más probable). Los demás "recommended": false.
- "applies_when": frase corta y simple (1 oración) que explica EN QUÉ CASO aplica ESE código específico. Escribila en lenguaje llano, sin jerga técnica. Ejemplo: "Tu producto es vino en botella individual de hasta 2 litros." o "Si tu vino se vende en envases de más de 2 y hasta 10 litros, como bag-in-box, usá este código." Siempre debe estar presente en todos los resultados.
- El campo "taxes" muestra SOLO el arancel de importación y sus variantes por acuerdo comercial. NO incluyas IVA, percepciones, impuestos internos, sellos ni ningún tributo que no sea el arancel propiamente dicho — esos son competencia del despachante de aduana de cada país. Estructura del array taxes[]:
  1. Arancel general (MFN/NMF): tasa base sin acuerdo preferencial
  2. Arancel preferencial: solo si hay acuerdo comercial activo entre origen y destino (ej: MERCOSUR 0%, KCFTA 0%)
  3. Antidumping o cuota arancelaria: solo si aplica específicamente a ese producto y ruta
  Ejemplo: [{ "code": "Arancel MFN", "rate": "8%", "label": "Arancel general de importación", "note": "" }, { "code": "Arancel KCFTA", "rate": "0%", "label": "Tasa preferencial con certificado de origen KCFTA", "note": "" }]
- Solo respondés con el JSON, sin texto adicional, sin markdown`;

const ENRICHED_MARKER = "\x00ENRICHED\x00";

export async function POST(req: NextRequest) {
  const credit = await checkAndConsumeCredit();
  if (!credit.ok) return credit.error!;

  let lang = "es";

  try {
    const formData = await req.formData();
    const query = formData.get("query") as string | null;
    const imageFile = formData.get("image") as File | null;
    lang = (formData.get("lang") as string) || "es";
    const origin = (formData.get("origin") as string) || "";
    const destination = (formData.get("destination") as string) || "";
    const system = (formData.get("system") as string) || "HS";

    if (!query && !imageFile) {
      return NextResponse.json({ error: "Se requiere texto o imagen" }, { status: 400 });
    }

    const routeContext = origin && destination
      ? `País de origen: ${origin}. País de destino: ${destination}. Sistema de nomenclatura preferido: ${system}.`
      : "";

    let messages: Anthropic.MessageParam[];

    if (imageFile) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mediaType = imageFile.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

      messages = [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: `Identificá el producto en esta imagen y devolvé los códigos arancelarios. ${routeContext}${query ? ` Descripción adicional: ${query}` : ""}`,
            },
          ],
        },
      ];
    } else {
      messages = [
        {
          role: "user",
          content: `Buscá el código arancelario para: ${query}. ${routeContext}`,
        },
      ];
    }

    const arNote = argentinaNote(origin, destination);

    const readable = new ReadableStream({
      async start(controller) {
        const enc = new TextEncoder();
        let fullText = "";

        const emitError = async (err: unknown) => {
          const payload = await buildAIErrorPayload(err, {
            lang,
            userId: credit.userId,
            fallback: lang === "en" ? "Search error." : "Error al procesar la búsqueda.",
          });
          controller.enqueue(enc.encode(ENRICHED_MARKER + JSON.stringify(payload)));
        };

        try {
          // ── 1. Modelo (con deadline del servidor) ──
          try {
            const stream = client.messages.stream(
              {
                model: "claude-sonnet-4-6",
                max_tokens: 2048,
                system: [
                  { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
                  ...(arNote ? [{ type: "text" as const, text: arNote }] : []),
                ],
                messages,
              },
              { signal: AbortSignal.timeout(MODEL_DEADLINE_MS), maxRetries: 1 },
            );

            stream.on("text", (chunk) => {
              fullText += chunk;
              controller.enqueue(enc.encode(chunk));
            });

            await stream.finalMessage();
          } catch (err) {
            // El modelo no entregó respuesta → reintegro + frame de error.
            await emitError(err);
            return;
          }

          // ── 2. Parseo del JSON del modelo ──
          let parsed: Record<string, unknown> | null = null;
          try {
            const jsonMatch = fullText.match(/\{[\s\S]*\}/);
            if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
          } catch {
            parsed = null;
          }
          if (!parsed) {
            await emitError(new Error("El modelo no devolvió un JSON utilizable"));
            return;
          }
          parsed = sanitizeRegulatory(parsed, origin, destination);

          // Nombre del acuerdo: si la tabla común lo conoce, manda sobre el que
          // escribió el modelo, así M01, M02 y M04 muestran el mismo nombre.
          const knownAgreement = getTradeAgreement(origin, destination);
          if (knownAgreement) {
            const ri = parsed.route_info as Record<string, unknown> | undefined;
            if (ri && typeof ri === "object") {
              ri.agreement = knownAgreement.name;
              ri.agreement_active = true;
            }
            const rs = parsed.results as Array<Record<string, unknown>> | undefined;
            rs?.forEach((r) => {
              if (r.trade_agreement && r.trade_agreement !== "Ninguno") r.trade_agreement = knownAgreement.name;
            });
          }

          // ── 3. Resolución de tasa por jurisdicción/nomenclatura/fuente (Bloque 2) ──
          // Se DESCARTAN las cifras del modelo (base_rate, preferential_rate,
          // confidence). La tasa la fija resolveTariff() y termina en
          // determined / referential / not_determined.
          try {
            const results = parsed.results as Array<Record<string, unknown>> | undefined;
            if (Array.isArray(results) && destination) {
              const enrichAll = Promise.all(
                results.map(async (r) => {
                  const code = String(r.hs_code || r.ncm_code || r.taric_code || "");
                  const [resolved, ncmExists] = await Promise.all([
                    resolveTariff({
                      importCountry: destination,
                      originCountry: String(r.origin || origin || ""),
                      code,
                      system,
                    }).catch(() => null),
                    r.ncm_code ? ncmLineExists(String(r.ncm_code)).catch(() => null) : null,
                  ]);

                  const enriched: Record<string, unknown> = { ...r };
                  // La cifra de tasa de la IA no se usa para determinación.
                  delete enriched.base_rate;
                  delete enriched.preferential_rate;
                  // true sólo si la fuente confirma que la línea NCM no existe.
                  enriched.ncm_not_found = ncmExists === false;

                  if (resolved) {
                    const legacy = toLegacyView(resolved);
                    enriched.tariff = { general: resolved.general, preferential: resolved.preferential ?? null };
                    enriched.jurisdiction = resolved.jurisdiction;
                    enriched.base_rate = legacy.base_rate;                 // "14%" | null — nunca fallback
                    enriched.base_rate_status = legacy.base_rate_status;
                    enriched.base_rate_source = legacy.base_rate_source;
                    enriched.base_rate_asof = legacy.base_rate_asof;
                    enriched.preferential_rate = legacy.preferential_rate; // "0%" | null
                    enriched.confidence = STATUS_TO_LEGACY_CONF[resolved.general.status];
                  } else {
                    enriched.tariff = { general: null, preferential: null };
                    enriched.base_rate = null;
                    enriched.base_rate_status = "not_determined";
                    enriched.preferential_rate = null;
                    enriched.confidence = "baja";
                  }
                  return enriched;
                }),
              );
              const timed = await Promise.race([
                enrichAll,
                new Promise<null>((resolve) => setTimeout(() => resolve(null), ENRICH_DEADLINE_MS)),
              ]);
              if (timed) parsed.results = timed;
            }
          } catch (enrichErr) {
            console.error("[search] resolución de tasa falló, se entrega el resultado del modelo:", enrichErr);
          }

          controller.enqueue(enc.encode(ENRICHED_MARKER + JSON.stringify(parsed)));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    return aiErrorResponse(error, {
      lang,
      userId: credit.userId,
      fallback: lang === "en" ? "Search error." : "Error al procesar la búsqueda.",
    });
  }
}
