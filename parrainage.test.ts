import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { empreinte, normaliserCode, repondre, verifierCode } from "./api/parrainage";

const TABLE = { [createHash("sha256").update("sites-parrainage:PHILIPPE-73769").digest("hex")]: { remise: 10 } };
const appeler = (url: string, method = "GET") => repondre(new Request(url, { method }), TABLE);

describe("normaliserCode", () => {
  it("majuscules, espaces retirés, caractères hors A-Z 0-9 et tiret supprimés", () => {
    expect(normaliserCode("  philippe-73769 ")).toBe("PHILIPPE-73769");
    expect(normaliserCode("phi lippe_73769!")).toBe("PHILIPPE73769");
  });
});

describe("verifierCode", () => {
  it("code valide, quelle que soit la casse : remise renvoyée", () => {
    expect(verifierCode("PHILIPPE-73769", TABLE)).toEqual({ valide: true, remise: 10 });
    expect(verifierCode(" philippe-73769 ", TABLE)).toEqual({ valide: true, remise: 10 });
  });
  it("code inconnu, vide, absent, trop long : { valide: false } sans autre champ", () => {
    for (const brut of ["FAUX-00000", "", "   ", null, "A".repeat(41), "!!!"]) expect(verifierCode(brut, TABLE)).toEqual({ valide: false });
  });
  it("un nom de propriété d'objet n'est jamais un code valide", () => {
    expect(verifierCode("__proto__", TABLE)).toEqual({ valide: false });
    expect(verifierCode("constructor", TABLE)).toEqual({ valide: false });
  });
  it("l'empreinte vient du sel « sites-parrainage: »", () => {
    expect(empreinte("PHILIPPE-73769")).toBe("2bc0ec0b774f099f648d00f086a3a9097447c0c7e9ad6658ae4ed0ca1214e135");
  });
});

describe("repondre", () => {
  it("GET valide : 200, JSON, jamais mis en cache", async () => {
    const r = appeler("https://sites.gillescobigo.com/api/parrainage?code=PHILIPPE-73769");
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("content-type")).toContain("application/json");
    expect(await r.json()).toEqual({ valide: true, remise: 10 });
  });
  it("GET invalide ou sans code : 200 et même forme", async () => {
    expect(await appeler("https://x.test/api/parrainage?code=FAUX-00000").json()).toEqual({ valide: false });
    expect(await appeler("https://x.test/api/parrainage").json()).toEqual({ valide: false });
  });
  it.each(["POST", "PUT", "DELETE", "PATCH"])("%s : 405 avec Allow: GET", (methode) => {
    const r = appeler("https://x.test/api/parrainage?code=PHILIPPE-73769", methode);
    expect(r.status).toBe(405);
    expect(r.headers.get("allow")).toBe("GET");
  });
  it("CORS : seule une origine locale (landing ouverte en local) est autorisée, jamais un site tiers", () => {
    const avec = (origin: string) => repondre(new Request("https://x.test/api/parrainage?code=A", { headers: { origin } }), TABLE).headers.get("access-control-allow-origin");
    expect(avec("http://localhost:8420")).toBe("http://localhost:8420");
    expect(avec("https://autre-site.example")).toBeNull();
    expect(avec("http://localhost.evil.example")).toBeNull();
    expect(appeler("https://x.test/api/parrainage?code=A").headers.get("access-control-allow-origin")).toBeNull();
  });
  it("la réponse ne contient jamais la liste des empreintes", async () => {
    const texte = await appeler("https://x.test/api/parrainage?code=PHILIPPE-73769").text();
    expect(texte).not.toContain(Object.keys(TABLE)[0]);
  });
});
