import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

// Meme prospect de test que PreviewTarif.test.tsx, avec la palette par defaut (DEFAULT_TARIF_THEME) : la page /proposition/tarif
// n'a pas de prospect, elle utilise cette palette.
vi.mock("@/data/previewProjects", async () => {
  const { DEFAULT_TARIF_THEME } = await vi.importActual<typeof import("@/lib/previewTarif")>("@/lib/previewTarif");
  return {
    previewProjects: {
      "0123456789abcdef": {
        slug: "atelier-fictif", projectName: "Club de Condom", logo: "/logo.png", contactName: "C", currentRound: "V1",
        feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", tarifTheme: { ...DEFAULT_TARIF_THEME },
      },
    },
  };
});

import PreviewTarif from "./PreviewTarif";
import PropositionTarif from "./PropositionTarif";
import { PROPOSITION_ACCENT } from "@/lib/propositionUnique";
import { DEFAULT_TARIF_THEME } from "@/lib/previewTarif";

function rendre(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/preview/:project/:secret/tarif" element={<PreviewTarif />} />
        <Route path="/proposition/tarif" element={<PropositionTarif />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PropositionTarif (/proposition/tarif)", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("rendu identique a PreviewTarif, aux seules differences admises pres : liens de retour (href) et couleur d'accent du theme", () => {
    const origine = rendre("/preview/atelier-fictif/0123456789abcdef/tarif");
    const htmlOrigine = origine.container.innerHTML;
    origine.unmount();
    const nouvelle = rendre("/proposition/tarif?club=condom-echecs&nom=Club%20de%20Condom");
    const htmlNouvelle = nouvelle.container.innerHTML;

    expect(htmlOrigine).toContain('href="/preview/atelier-fictif/0123456789abcdef"');
    expect(htmlNouvelle).toContain('href="/proposition?club=condom-echecs&amp;nom=Club+de+Condom"');
    // Differences admises, listees explicitement : (1) cible du lien de retour, (2) valeur de --accent et --on-accent dans les
    // attributs style (pose sur la page et sur la modale). Tout le reste du HTML doit etre identique.
    const normalise = (html: string) =>
      html
        .replace('href="/preview/atelier-fictif/0123456789abcdef"', 'href="RETOUR"')
        .replace('href="/proposition?club=condom-echecs&amp;nom=Club+de+Condom"', 'href="RETOUR"')
        .replace(/--accent: #[0-9a-fA-F]{6}/g, "--accent: ACCENT")
        .replace(/--on-accent: #[0-9a-fA-F]{6}/g, "--on-accent: SUR_ACCENT");
    expect(normalise(htmlNouvelle)).toBe(normalise(htmlOrigine));
    expect(htmlNouvelle.length).toBeGreaterThan(2000);
  });

  it("applique l'accent de /proposition (#2B4A4A) a la page et a la modale, pas la couleur par defaut", () => {
    const { container } = rendre("/proposition/tarif?club=c&nom=Club");
    const page = container.querySelector<HTMLElement>(".pt");
    expect(page?.style.getPropertyValue("--accent")).toBe(PROPOSITION_ACCENT);
    expect(page?.style.getPropertyValue("--on-accent")).toBe("#ffffff");
    expect(container.innerHTML).not.toContain(DEFAULT_TARIF_THEME.accent);
    expect(container.querySelector<HTMLElement>("dialog")?.style.getPropertyValue("--accent")).toBe(PROPOSITION_ACCENT);
  });

  it("meme titre d'onglet, noindex, pas de feuille de polices differente", () => {
    const o = rendre("/preview/atelier-fictif/0123456789abcdef/tarif");
    const titreOrigine = document.title;
    const fontsOrigine = document.head.querySelectorAll('link[rel="stylesheet"]').length;
    o.unmount();
    rendre("/proposition/tarif?club=condom-echecs&nom=Club%20de%20Condom");
    expect(document.title).toBe(titreOrigine);
    expect(document.head.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();
    expect(document.head.querySelectorAll('link[rel="stylesheet"]').length).toBe(fontsOrigine);
  });

  it("nom XSS : texte brut, aucun element injecte, lien de retour encode", () => {
    const xss = '<img src=x onerror="alert(1)">';
    const { container } = rendre(`/proposition/tarif?club=c&nom=${encodeURIComponent(xss)}`);
    expect(container.querySelector(".brand-name")?.textContent).toBe(xss);
    expect(container.querySelector("img[src='x']")).toBeNull();
    const retour = container.querySelector<HTMLAnchorElement>(".nav-haut a")?.getAttribute("href") ?? "";
    expect(retour.startsWith("/proposition?club=c&nom=")).toBe(true);
    expect(retour).not.toContain("<");
  });

  it("le nouveau rendu (?v=2) est conserve dans le lien de retour, absent sinon", () => {
    const avec = rendre("/proposition/tarif?club=c&nom=X&v=2").container.querySelector<HTMLAnchorElement>(".nav-haut a")?.getAttribute("href");
    expect(avec).toBe("/proposition?club=c&nom=X&v=2");
    const sans = rendre("/proposition/tarif?club=c&nom=X").container.querySelector<HTMLAnchorElement>(".nav-haut a")?.getAttribute("href");
    expect(sans).toBe("/proposition?club=c&nom=X");
  });

  it("v=3 : conserve dans le lien de retour et 5 allers-retours ; v=2 ou sans v : 2", () => {
    const v3 = rendre("/proposition/tarif?club=c&nom=X&v=3").container;
    expect(v3.querySelector<HTMLAnchorElement>(".nav-haut a")?.getAttribute("href")).toBe("/proposition?club=c&nom=X&v=3");
    expect(v3.textContent).toContain("5 allers-retours pour faire évoluer votre site");
    for (const q of ["&v=2", ""]) {
      const c = rendre(`/proposition/tarif?club=c&nom=X${q}`).container;
      expect(c.textContent).toContain("2 allers-retours pour faire évoluer votre site");
      expect(c.textContent).not.toContain("5 allers-retours pour faire évoluer votre site");
    }
  });

  it("nom de 500 caracteres : tronque a 80", () => {
    const { container } = rendre(`/proposition/tarif?club=c&nom=${"a".repeat(500)}`);
    expect(container.querySelector(".brand-name")?.textContent).toHaveLength(80);
  });

  it("sans parametres : repli « votre club », lien de retour nu", () => {
    const { container } = rendre("/proposition/tarif");
    expect(container.querySelector(".brand-name")).toHaveTextContent("votre club");
    expect(container.querySelector(".nav-haut a")).toHaveAttribute("href", "/proposition");
  });
});
