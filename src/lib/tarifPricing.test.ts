import { afterEach, describe, expect, it, vi } from "vitest";
import chiffres from "@/data/chiffres-source.json";
import { URL_RELAIS } from "@/lib/relaisFormulaires";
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
      creationDiscount: 0,
      creationPrice: 230,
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
      creationDiscount: 0,
      creationPrice: 230,
      today: 350,
    });
  });
  it("code de parrainage à 10 % : -23 sur la création, 207 aujourd'hui", () => {
    expect(computeTarifTotals({ withDomain: false, withSubscription: false, remisePct: 10 })).toMatchObject({ creationDiscount: 23, creationPrice: 207, today: 207 });
  });
  it("la remise ne touche jamais les options : domaine 207 + 20, abonnement 207 + 120", () => {
    expect(computeTarifTotals({ withDomain: true, withSubscription: false, remisePct: 10 })).toMatchObject({ yearly: 20, today: 227 });
    expect(computeTarifTotals({ withDomain: false, withSubscription: true, remisePct: 10 })).toMatchObject({ yearly: 120, today: 327 });
  });
  it("remise absente ou nulle : prix normal", () => {
    expect(computeTarifTotals({ withDomain: false, withSubscription: false, remisePct: 0 })).toMatchObject({ creationDiscount: 0, today: 230 });
  });
});

describe("sendTarifContactRequest", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Jeton deja ancien : aucun delai anti-robot a attendre pendant les tests.
  const relais = () => ({ jeton: Promise.resolve({ token: "t", recuLe: 0 }) });
  const corps = (m: ReturnType<typeof vi.fn>) => JSON.parse((m.mock.calls[0] as [string, { body: string }])[1].body) as Record<string, string>;
  const accepter = () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  it("envoie la première facture et l'offre choisie au relais", async () => {
    const fetchMock = accepter();
    const ok = await sendTarifContactRequest({ projectName: "Atelier Fictif", withDomain: false, withSubscription: true, contact: "06 00 00 00 00" }, relais());
    expect(ok).toBe(true);
    expect(fetchMock.mock.calls[0][0]).toBe(`${URL_RELAIS}/forms/proposition`);
    expect(corps(fetchMock)).toMatchObject({
      nom: "Atelier Fictif",
      email: "contact@gillescobigo.com",
      sujet: "Page de prix : demande de rappel",
      message: "Atelier Fictif est intéressé(e) par son site, première facture à 350€ (avec abonnement annuel (120€ par an)). Rappel : 06 00 00 00 00.",
    });
  });

  it("contact vide et aucune option", async () => {
    const fetchMock = accepter();
    await sendTarifContactRequest({ projectName: "P", withDomain: false, withSubscription: false, contact: "" }, relais());
    expect(corps(fetchMock).message).toContain("230€ (sans option)");
    expect(corps(fetchMock).message).toContain("canal non précisé");
  });

  it("nom trop long ou sur deux lignes : ramené aux limites du relais", async () => {
    const fetchMock = accepter();
    await sendTarifContactRequest({ projectName: `A\nB${"x".repeat(200)}`, withDomain: false, withSubscription: false, contact: "x" }, relais());
    expect(corps(fetchMock).nom).toHaveLength(100);
    expect(corps(fetchMock).nom.startsWith("A Bx")).toBe(true);
  });

  it("identifiant du club : ajouté au message, absent s'il est vide", async () => {
    const fetchMock = accepter();
    const demande = { projectName: "votre club", withDomain: false, withSubscription: false, contact: "06" };
    await sendTarifContactRequest({ ...demande, club: "condom" }, relais());
    expect(corps(fetchMock).message).toMatch(/Rappel : 06\.\n\nclub : condom$/);
    fetchMock.mockClear();
    await sendTarifContactRequest({ ...demande, club: "" }, relais());
    expect(corps(fetchMock).message).not.toContain("club :");
  });

  it("réponse non ok ou erreur réseau : false", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    expect(await sendTarifContactRequest({ projectName: "P", withDomain: true, withSubscription: false, contact: "x" }, relais())).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("réseau")));
    expect(await sendTarifContactRequest({ projectName: "P", withDomain: false, withSubscription: false, contact: "x" }, relais())).toBe(false);
  });

  it("code de parrainage valide : total remisé et code dans le message", async () => {
    const fetchMock = accepter();
    await sendTarifContactRequest({ projectName: "Atelier Fictif", withDomain: false, withSubscription: false, contact: "06", parrainage: { code: "PHILIPPE-73769", remisePct: 10 } }, relais());
    expect(corps(fetchMock).message).toBe("Atelier Fictif est intéressé(e) par son site, première facture à 207€ (sans option). Code de parrainage PHILIPPE-73769 : -10 % sur la création. Rappel : 06.");
  });
});
