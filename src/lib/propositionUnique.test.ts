import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CLE_SESSION_ENVOI,
  NOM_REPLI,
  construirePayload,
  envoiReelAutorise,
  envoyerDemande,
  lireArInclus,
  lireNouveauRendu,
  lireVersionLien,
  lireParametres,
} from "./propositionUnique";

describe("lireParametres", () => {
  it("sans parametres : club vide, nom de repli, lien non invalide (simplement absent)", () => {
    expect(lireParametres("")).toEqual({ club: "", clubInvalide: false, nom: NOM_REPLI, nomFourni: false });
  });

  it("lit un club valide et un nom", () => {
    const p = lireParametres("?club=condom-echecs&nom=Club%20de%20Condom");
    expect(p).toEqual({ club: "condom-echecs", clubInvalide: false, nom: "Club de Condom", nomFourni: true });
  });

  it.each(["Condom", "a b", "../x", "a_b", "x".repeat(81), "club<script>"])("rejette le club invalide %s", (club) => {
    const p = lireParametres(`?club=${encodeURIComponent(club)}&nom=X`);
    expect(p.club).toBe("");
    expect(p.clubInvalide).toBe(true);
  });

  it("accepte un club de 80 caracteres", () => {
    expect(lireParametres(`?club=${"a".repeat(80)}`).club).toBe("a".repeat(80));
  });

  it("garde un nom XSS tel quel (texte), sans le modifier", () => {
    const xss = '<img src=x onerror="alert(1)">';
    expect(lireParametres(`?club=c&nom=${encodeURIComponent(xss)}`).nom).toBe(xss);
  });

  it("tronque un nom de 500 caracteres a 80", () => {
    expect(lireParametres(`?club=c&nom=${"a".repeat(500)}`).nom).toHaveLength(80);
  });

  it("retire les caracteres de controle et rogne les espaces", () => {
    expect(lireParametres(`?club=c&nom=${encodeURIComponent("  Club\u0000\u0007\n de Condom \u007f ")}`).nom).toBe("Club de Condom");
  });

  it("un nom vide ou fait uniquement d'espaces et de controles retombe sur le repli", () => {
    expect(lireParametres(`?club=c&nom=${encodeURIComponent(" \u0001 ")}`)).toMatchObject({ nom: NOM_REPLI, nomFourni: false });
  });
});

describe("construirePayload", () => {
  it("porte le nom du club, son identifiant et la niche", () => {
    expect(construirePayload("condom-echecs", "Club de Condom")).toEqual({
      nom: "Club de Condom",
      email: "contact@gillescobigo.com",
      sujet: "Test A - page d'entrée une proposition",
      message: "condom-echecs (Club de Condom) est intéressé(e) par une P1 et une P2 adaptées à son site.\n\nclub : condom-echecs",
    });
  });

  it("sans nom : l'identifiant sert de nom", () => {
    expect(construirePayload("c", NOM_REPLI)).toMatchObject({ nom: "c" });
  });
});

describe("envoiReelAutorise", () => {
  it("est refuse sur localhost (jsdom)", () => {
    expect(envoiReelAutorise()).toBe(false);
  });
});

describe("envoyerDemande", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    window.sessionStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  const enLigne = () => true;
  /* jeton deja mur : aucune attente, un seul appel fetch (le POST) */
  const relais = () => ({ jeton: Promise.resolve({ token: "t", recuLe: 0 }) });

  it("hors ligne (localhost) : succes simule, aucun fetch", async () => {
    expect(await envoyerDemande("condom-echecs", "Club")).toBe("envoye");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("en ligne : POST JSON sur le relais avec club et nom", async () => {
    fetchMock.mockResolvedValue({ ok: true });
    expect(await envoyerDemande("condom-echecs", "Club de Condom", { envoiReel: enLigne, relais: relais() })).toBe("envoye");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://relais-api.gillescobigo.com/forms/proposition");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ "Content-Type": "application/json" });
    expect(JSON.parse(init.body as string)).toMatchObject({ nom: "Club de Condom", ts: "t" });
  });

  it("un seul envoi par session : le second appel est ignore sans fetch", async () => {
    fetchMock.mockResolvedValue({ ok: true });
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, relais: relais() })).toBe("envoye");
    expect(window.sessionStorage.getItem(CLE_SESSION_ENVOI)).toBe("1");
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, relais: relais() })).toBe("ignore");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("honeypot rempli : ignore, aucun fetch, rien en session", async () => {
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, honeypot: "http://spam" })).toBe("ignore");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(CLE_SESSION_ENVOI)).toBeNull();
  });

  it("reponse non ok : echec, et un nouvel essai reste possible", async () => {
    fetchMock.mockResolvedValue({ ok: false });
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, relais: relais() })).toBe("echec");
    expect(window.sessionStorage.getItem(CLE_SESSION_ENVOI)).toBeNull();
    fetchMock.mockResolvedValue({ ok: true });
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, relais: relais() })).toBe("envoye");
  });

  it("erreur reseau : echec", async () => {
    fetchMock.mockRejectedValue(new Error("reseau"));
    expect(await envoyerDemande("a", "A", { envoiReel: enLigne, relais: relais() })).toBe("echec");
  });

  it("club invalide ou vide : echec sans fetch", async () => {
    expect(await envoyerDemande("", "A", { envoiReel: enLigne, relais: relais() })).toBe("echec");
    expect(await envoyerDemande("A B", "A", { envoiReel: enLigne, relais: relais() })).toBe("echec");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("lireNouveauRendu", () => {
  it("vrai avec v=2 ou v=3 ; les liens deja envoyes (sans v) gardent l'ancien rendu", () => {
    expect(lireNouveauRendu("?club=c&nom=X&v=2")).toBe(true);
    expect(lireNouveauRendu("?club=c&nom=X&v=3")).toBe(true);
    expect(lireNouveauRendu("?club=c&nom=X")).toBe(false);
    expect(lireNouveauRendu("")).toBe(false);
    expect(lireNouveauRendu("?club=c&v=1")).toBe(false);
    expect(lireNouveauRendu("?club=c&v=22")).toBe(false);
  });
});

describe("lireVersionLien et lireArInclus", () => {
  it("v=3 : 5 allers-retours ; v=2, sans v ou valeur inconnue : 2", () => {
    expect(lireVersionLien("?club=c&v=3")).toBe("3");
    expect(lireArInclus("?club=c&v=3")).toBe(5);
    expect(lireArInclus("?club=c&v=2")).toBe(2);
    expect(lireArInclus("?club=c")).toBe(2);
    expect(lireArInclus("")).toBe(2);
    expect(lireArInclus("?club=c&v=4")).toBe(2);
    expect(lireVersionLien("?club=c&v=constructor")).toBeNull();
  });
});
