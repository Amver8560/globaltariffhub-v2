import { afterEach, expect, it, vi } from "vitest";
import { ncmLineExists } from "@/lib/ncmApi";

afterEach(() => vi.unstubAllGlobals());
const stub = (r: unknown) => vi.stubGlobal("fetch", vi.fn(async () => r));

it("404 → false; coincidencia exacta → true", async () => {
  stub({ ok: false, status: 404 });
  expect(await ncmLineExists("2204.29.00")).toBe(false);
  stub({ ok: true, status: 200, json: async () => ({ codigo: "2204.29.10" }) });
  expect(await ncmLineExists("2204.29.10")).toBe(true);
});
it("una falla de la fuente no afirma que el código no exista", async () => {
  stub({ ok: false, status: 500 });
  expect(await ncmLineExists("2204.22.11")).toBeNull();
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("red"); }));
  expect(await ncmLineExists("2204.22.19")).toBeNull();
});
