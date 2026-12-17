import { afterEach, describe, expect, it, vi } from "vitest";
import { normaliserCodeParrainage, verifierCodeParrainage } from "./parrainageService";

afterEach(() => vi.unstubAllGlobals());
const repondre = (corps: unknown, ok = true) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => corps }));

describe("normaliserCodeParrainage", () => {
  it("majuscules, espaces et caractères étrangers retirés, 40 caractères au plus", () => {
    expect(normaliserCodeParrainage(" philippe-73769 ")).toBe("PHILIPPE-73769");
    expect(normaliserCodeParrainage("a b_c!")).toBe("ABC");
    expect(normaliserCodeParrainage("A".repeat(60))).toHaveLength(40);
  });
});

describe("verifierCodeParrainage", () => {
  it("code valide : remise de l'API et code normalisé", async () => {
    repondre({ valide: true, remise: 10 });
    expect(await verifierCodeParrainage("philippe-73769")).toEqual({ statut: "valide", code: "PHILIPPE-73769", remisePct: 10 });
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe("/api/parrainage?code=PHILIPPE-73769");
  });
  it("code invalide, ou champ vide sans appel réseau", async () => {
    repondre({ valide: false });
    expect(await verifierCodeParrainage("FAUX-00000")).toEqual({ statut: "invalide" });
    vi.stubGlobal("fetch", vi.fn());
    expect(await verifierCodeParrainage("  ")).toEqual({ statut: "invalide" });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("API injoignable : erreur réseau, statut HTTP en erreur, réponse hors format ou remise absurde", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("réseau")));
    expect(await verifierCodeParrainage("X-1")).toEqual({ statut: "injoignable" });
    repondre({}, false);
    expect(await verifierCodeParrainage("X-1")).toEqual({ statut: "injoignable" });
    repondre({ autre: 1 });
    expect(await verifierCodeParrainage("X-1")).toEqual({ statut: "injoignable" });
    repondre({ valide: true, remise: 100 });
    expect(await verifierCodeParrainage("X-1")).toEqual({ statut: "injoignable" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error("html"); } }));
    expect(await verifierCodeParrainage("X-1")).toEqual({ statut: "injoignable" });
  });
});
