import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Compara una clave recibida con la configurada en el entorno.
 * Si la variable no está configurada (o está vacía) rechaza SIEMPRE:
 * comparar con !== dejaba pasar pedidos sin clave (undefined === undefined).
 */
export function secretMatches(received: unknown, expected: string | undefined): boolean {
  if (!expected?.trim() || typeof received !== "string" || !received) return false;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(hash(received), hash(expected));
}
