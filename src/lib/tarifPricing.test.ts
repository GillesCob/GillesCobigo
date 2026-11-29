import { afterEach, describe, expect, it, vi } from "vitest";
import chiffres from "@/data/chiffres-source.json";
import { FORMSPREE_ENDPOINT } from "@/lib/boutiquesPricing";
import { START_PRICE, computeTarifTotals, eur, sendTarifContactRequest } from "./tarifPricing";

describe("montants lus dans chiffres-source.json", () => {
  it("prix de départ = allers-retours inclus x prix d'un aller-retour + mise en ligne", () => {
    const b = chiffres.base;
    expect(START_PRICE).toBe(b.ar_inclus.valeur * b.prix_ar.valeur + b.mise_en_ligne.valeur);
    expect(START_PRICE).toBe(230);
  });
  it("eur formate sans espace", () => {
    expect(eur(230)).toBe("230€");
  });
});

describe("computeTarifTotals", () => {
  it("sans option : 230 aujourd'hui, rien ensuite", () => {
    expect(computeTarifTotals({ withDomain: false, withSubscription: false })).toEqual({
      domainActive: false,
      subscriptionActive: false,
      yearly: 0,
      today: 230,
    });
  });
  it("hébergement et nom de domaine : 250 aujourd'hui, 20 par an ensuite", () => {
    expect(computeTarifTotals({ withDomain: true, withSubscription: false })).toMatchObject({ today: 250, yearly: 20, domainActive: true });
  });
  it("abonnement annuel : 350 aujourd'hui, 120 par an ensuite", () => {
    expect(computeTarifTotals({ withDomain: false, withSubscription: true })).toMatchObject({ today: 350, yearly: 120, subscriptionActive: true });
  });
  it("les deux cochées : l'abonnement l'emporte, jamais de cumul avec le forfait domaine", () => {
    expect(computeTarifTotals({ withDomain: true, withSubscription: true })).toEqual({
      domainActive: false,
      subscriptionActive: true,
      yearly: 120,
      today: 350,
    });
  });
});

describe("sendTarifContactRequest", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("envoie la première facture et l'offre choisie à Formspree", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const ok = await sendTarifContactRequest({ projectName: "Atelier Fictif", withDomain: false, withSubscription: true, contact: "06 00 00 00 00" });
    expect(ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(url).toBe(FORMSPREE_ENDPOINT);
    const body = JSON.parse(init.body) as Record<string, string>;
    expect(body.formule).toBe("350€ (avec abonnement annuel (120€ par an))");
    expect(body.message).toBe("Atelier Fictif est intéressé(e) par son site, première facture à 350€ (avec abonnement annuel (120€ par an)). Rappel : 06 00 00 00 00.");
  });

  it("contact vide et aucune option", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    await sendTarifContactRequest({ projectName: "P", withDomain: false, withSubscription: false, contact: "" });
    const body = JSON.parse((fetchMock.mock.calls[0] as [string, { body: string }])[1].body) as Record<string, string>;
    expect(body.contact).toBe("Non précisé");
    expect(body.formule).toBe("230€ (sans option)");
    expect(body.message).toContain("canal non précisé");
  });

  it("réponse non ok ou erreur réseau : false", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    expect(await sendTarifContactRequest({ projectName: "P", withDomain: true, withSubscription: false, contact: "x" })).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("réseau")));
    expect(await sendTarifContactRequest({ projectName: "P", withDomain: false, withSubscription: false, contact: "x" })).toBe(false);
  });
});
