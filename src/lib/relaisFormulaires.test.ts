import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demanderJeton, envoyerAuRelais, URL_RELAIS, DELAI_MIN_MS } from "./relaisFormulaires";

const fetchMock = vi.fn();
const attendre = vi.fn(async () => {});
const corps = { nom: "Club", email: "a@b.fr", message: "m" };
const jetonOk = (token: string) => ({ ok: true, status: 200, json: async () => ({ token }) });
const reponse = (status: number) => ({ ok: status < 300, status, json: async () => ({}) });

beforeEach(() => {
  fetchMock.mockReset();
  attendre.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("demanderJeton", () => {
  it("lit le jeton du site", async () => {
    fetchMock.mockResolvedValue(jetonOk("t1"));
    expect(await demanderJeton("proposition")).toMatchObject({ token: "t1" });
    expect(fetchMock).toHaveBeenCalledWith(`${URL_RELAIS}/forms/proposition/token`);
  });

  it.each([reponse(503), jetonOk("")])("reponse inutilisable : null", async (r) => {
    fetchMock.mockResolvedValue(r);
    expect(await demanderJeton("proposition")).toBeNull();
  });

  it("erreur reseau : null", async () => {
    fetchMock.mockRejectedValue(new Error("reseau"));
    expect(await demanderJeton("proposition")).toBeNull();
  });
});

describe("envoyerAuRelais", () => {
  it("jeton recent : attend le delai anti-robot puis envoie avec ts et le pot de miel vide", async () => {
    fetchMock.mockResolvedValue(reponse(200));
    const jeton = Promise.resolve({ token: "t1", recuLe: Date.now() });
    expect(await envoyerAuRelais("proposition", corps, { jeton, attendre })).toBe(true);
    expect((attendre.mock.calls[0] as unknown as [number])[0]).toBeGreaterThan(DELAI_MIN_MS - 500);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${URL_RELAIS}/forms/proposition`);
    expect(JSON.parse(init.body as string)).toEqual({ ...corps, website: "", ts: "t1" });
  });

  it("jeton ancien : aucune attente", async () => {
    fetchMock.mockResolvedValue(reponse(200));
    await envoyerAuRelais("proposition", corps, { jeton: Promise.resolve({ token: "t1", recuLe: 0 }), attendre });
    expect(attendre).not.toHaveBeenCalled();
  });

  it("jeton expire (400) : un nouveau jeton puis un seul nouvel essai", async () => {
    fetchMock.mockResolvedValueOnce(reponse(400)).mockResolvedValueOnce(jetonOk("t2")).mockResolvedValueOnce(reponse(200));
    const jeton = Promise.resolve({ token: "t1", recuLe: 0 });
    expect(await envoyerAuRelais("proposition", corps, { jeton, attendre })).toBe(true);
    expect(JSON.parse((fetchMock.mock.calls[2] as [string, RequestInit])[1].body as string).ts).toBe("t2");
  });

  it.each([429, 502, 503])("statut %s : echec sans nouvel essai", async (statut) => {
    fetchMock.mockResolvedValue(reponse(statut));
    expect(await envoyerAuRelais("proposition", corps, { jeton: Promise.resolve({ token: "t", recuLe: 0 }), attendre })).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("pas de jeton possible : echec sans envoi", async () => {
    fetchMock.mockRejectedValue(new Error("reseau"));
    expect(await envoyerAuRelais("proposition", corps, { jeton: Promise.resolve(null), attendre })).toBe(false);
  });
});
