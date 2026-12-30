import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const sync = vi.fn(async () => ({ ok: true }));
const createAdminClient = vi.fn(() => ({
  from: () => ({
    select: () => ({ eq: () => ({ single: async () => ({ data: { id: "u1", email: "a@b.com" }, error: null }) }) }),
    update: () => ({ eq: async () => ({ error: null }) }),
  }),
}));
vi.mock("@/lib/taricSync", () => ({ syncTARICToSupabase: () => sync() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => createAdminClient() }));

import { POST as activate } from "@/app/api/admin/activate/route";
import { POST as syncPost, GET as syncGet } from "@/app/api/admin/sync-taric/route";

const post = (body: object) =>
  new NextRequest("http://localhost/api", { method: "POST", body: JSON.stringify(body) });
const get = (authorization?: string) =>
  new NextRequest("http://localhost/api", { headers: authorization ? { authorization } : {} });
const data = { email: "a@b.com", plan: "annual" };

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllEnvs());

describe("rutas de administración", () => {
  it.each([undefined, "", "  "])("clave sin configurar (%j) → rechaza todo", async (value) => {
    vi.stubEnv("GTH_ADMIN_KEY", value);
    vi.stubEnv("CRON_SECRET", value);
    expect((await activate(post(data))).status).toBe(401);
    expect((await activate(post({ ...data, admin_key: value ?? "" }))).status).toBe(401);
    expect((await syncPost(post({}))).status).toBe(401);
    expect((await syncGet(get())).status).toBe(401);
    expect((await syncGet(get(`Bearer ${value}`))).status).toBe(401);
    expect(createAdminClient).not.toHaveBeenCalled();
    expect(sync).not.toHaveBeenCalled();
  });

  it("clave configurada → sólo acepta la correcta", async () => {
    vi.stubEnv("GTH_ADMIN_KEY", "clave-test");
    vi.stubEnv("CRON_SECRET", "cron-test");
    expect((await activate(post(data))).status).toBe(401);
    expect((await activate(post({ ...data, admin_key: "otra" }))).status).toBe(401);
    expect((await syncGet(get("Bearer otra"))).status).toBe(401);
    expect((await activate(post({ ...data, admin_key: "clave-test" }))).status).toBe(200);
    expect((await syncPost(post({ admin_key: "clave-test" }))).status).toBe(200);
    expect((await syncGet(get("Bearer cron-test"))).status).toBe(200);
  });
});
