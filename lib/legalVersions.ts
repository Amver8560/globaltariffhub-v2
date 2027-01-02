// ─────────────────────────────────────────────────────────────
// GTH — Versiones de los documentos legales / de consentimiento
// Fuente de verdad única. Al editar un documento, subir su string
// (fecha ISO del cambio). El alta guarda la versión vigente junto
// con cada aceptación en consent_events / user_consents.
// ─────────────────────────────────────────────────────────────

export const LEGAL_VERSIONS = {
  terms: "2026-12-30",
  privacy: "2026-12-30",
  legal: "2026-12-30",
  marketing: "2026-09-01",
} as const;

export type LegalDocument = keyof typeof LEGAL_VERSIONS;

// Texto exacto asociado a la versión vigente del consentimiento de comunicaciones.
// Si cambia el texto (en cualquiera de los dos idiomas), subir LEGAL_VERSIONS.marketing.
export const MARKETING_CONSENT_TEXT =
  "Quiero recibir novedades de Global Tariff Hub, contenidos de la Biblioteca Digital GTH y avisos sobre su lanzamiento.";

// Traducción del mismo consentimiento, para el alta en inglés (/register?lang=en).
export const MARKETING_CONSENT_TEXT_EN =
  "I want to receive Global Tariff Hub news, content from the GTH Digital Library and notices about its launch.";
