import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("@/data/previewProjects", () => ({
  previewProjects: {
    "0123456789abcdef": {
      slug: "atelier-fictif", projectName: 'Atelier <b>"Fictif"</b>', logo: "/preview/atelier-fictif/0123456789abcdef/V1/logo.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour",
      tarifTheme: {
        bg: "#f4ecdc", surface: "#fbf6ea", surface2: "#ebe0c9", border: "#d3c5a8", text: "#1a2a30", muted: "#4f5f63",
        accent: "#94500c", onAccent: "#fffaf0", ink: "#10262f", inkSub: "#b0bcc0",
        fontTitle: '"Fraunces", Georgia, serif', fontBody: '"DM Sans", system-ui, sans-serif',
        fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap",
        tagline: "Cave à vin à Dax",
      },
    },
    "dddddddddddddddd": {
      slug: "atelier-nouveau", projectName: "Atelier nouveau", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", rendu: "nouveau",
      tarifTheme: {
        bg: "#f4ecdc", surface: "#fbf6ea", surface2: "#ebe0c9", border: "#d3c5a8", text: "#1a2a30", muted: "#4f5f63",
        accent: "#94500c", onAccent: "#fffaf0", ink: "#10262f", inkSub: "#b0bcc0",
        fontTitle: '"Fraunces", Georgia, serif', fontBody: '"DM Sans", system-ui, sans-serif', tagline: "",
      },
    },
    "bbbbbbbbbbbbbbbb": {
      slug: "atelier-images", projectName: "Atelier images", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", imagesApercu: true,
      tarifTheme: {
        bg: "#f4ecdc", surface: "#fbf6ea", surface2: "#ebe0c9", border: "#d3c5a8", text: "#1a2a30", muted: "#4f5f63",
        accent: "#94500c", onAccent: "#fffaf0", ink: "#10262f", inkSub: "#b0bcc0",
        fontTitle: '"Fraunces", Georgia, serif', fontBody: '"DM Sans", system-ui, sans-serif', tagline: "",
      },
    },
    "aaaaaaaaaaaaaaaa": {
      slug: "sans-identite", projectName: "Sans identité", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour",
    },
  },
}));

import PreviewHome from "./PreviewHome";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/preview/:project/:secret" element={<PreviewHome />} />
      </Routes>
    </MemoryRouter>,
  );
}

const OK = "/preview/atelier-fictif/0123456789abcdef";

describe("PreviewEntree (racine /preview/<slug>/<secret>)", () => {
  it("affiche la page d'entree partagee : nom en texte, ligne de metier, deux propositions, logo du prospect", () => {
    renderAt(OK);
    expect(screen.getByText('Atelier <b>"Fictif"</b>')).toBeInTheDocument();
    expect(document.querySelector(".brand-name b")).toBeNull();
    expect(screen.getByText("Cave à vin à Dax")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Deux points de départ pour votre site" })).toBeInTheDocument();
    expect(document.querySelector(".brand-mark")).toHaveAttribute("src", "/preview/atelier-fictif/0123456789abcdef/V1/logo.png");
    for (const n of [1, 2]) {
      const url = `/preview/atelier-fictif/0123456789abcdef/V1/P${n}/`;
      const lien = screen.getByRole("link", { name: `Ouvrir la proposition ${n}` });
      expect(lien).toHaveAttribute("href", url);
      expect(lien).toHaveAttribute("target", "_blank");
      expect(document.querySelector(`iframe[src="${url}"]`)).not.toBeNull();
    }
  });

  it("avec imagesApercu, les apercus sont des images (ordinateur et telephone) et non des iframes", () => {
    renderAt("/preview/atelier-images/bbbbbbbbbbbbbbbb");
    expect(document.querySelectorAll("iframe")).toHaveLength(0);
    for (const n of [1, 2]) {
      const url = `/preview/atelier-images/bbbbbbbbbbbbbbbb/V1/P${n}/`;
      // jsdom n'a pas de largeur : le cadre ordinateur affiche alors l'image telephone, seule la famille d'images compte ici
      expect(document.querySelectorAll(`.apercu img[src^="${url}apercu-"], .apercu-tel img[src^="${url}apercu-"]`)).toHaveLength(2);
    }
  });

  it("le bouton « Voir le tarif » mene a la page de prix partagee dans le meme onglet", () => {
    renderAt(OK);
    const tarif = screen.getByRole("link", { name: "Voir le tarif" });
    expect(tarif).toHaveAttribute("href", "/preview/atelier-fictif/0123456789abcdef/tarif");
    expect(tarif).not.toHaveAttribute("target");
  });

  it("porte la palette du prospect en variables CSS, le pied de page officiel et un noindex", () => {
    renderAt(OK);
    const racine = document.querySelector<HTMLElement>(".pe");
    expect(racine?.style.getPropertyValue("--accent")).toBe("#94500c");
    expect(screen.getByRole("link", { name: "LinkedIn de Gilles Cobigo" })).toBeInTheDocument();
    expect(document.querySelector('.credit img[src="/images/logo-gc-black.png"]')).not.toBeNull();
    expect(document.head.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();
  });

  it("garde la page historique pour une entree sans identite de page partagee", () => {
    renderAt("/preview/sans-identite/aaaaaaaaaaaaaaaa");
    expect(document.querySelector(".pe")).toBeNull();
  });

  it("garde la page historique quand le slug ne correspond pas a l'entree partagee", () => {
    renderAt("/preview/autre/0123456789abcdef");
    expect(document.querySelector(".pe")).toBeNull();
  });

  it("ancien rendu (sans rendu) : textes de « La suite » d'origine, pied avec LinkedIn, aucune classe nv", () => {
    renderAt(OK);
    expect(document.querySelector(".pe.nv")).toBeNull();
    expect(Array.from(document.querySelectorAll(".etapes span")).map((e) => e.textContent)).toEqual([
      "Vous regardez mes propositions.",
      "On échange afin d'obtenir le site qui vous correspond.",
      "Je réalise votre site.",
    ]);
    expect(document.querySelector(".credit .credit-li")).not.toBeNull();
  });

  it("logo d'attente dans les apercus du nouveau rendu seulement (T-158)", () => {
    const ancien = renderAt(OK);
    expect(ancien.container.querySelector(".logo-attente")).toBeNull();
    ancien.unmount();
    const { container } = renderAt("/preview/atelier-nouveau/dddddddddddddddd");
    expect(container.querySelectorAll(".logo-attente")).toHaveLength(4);
  });

  it("nouveau rendu : textes de la maquette S-121, pied sans LinkedIn, classe nv", () => {
    renderAt("/preview/atelier-nouveau/dddddddddddddddd");
    expect(document.querySelector(".pe.nv")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "La suite" })).toBeInTheDocument();
    expect(Array.from(document.querySelectorAll(".etapes span")).map((e) => e.textContent)).toEqual([
      "Vous parcourez les deux designs proposés.",
      "On échange concernant ma prestation et ce dont votre site aura besoin.",
      "Je réalise votre site avec des échanges réguliers tout au long de la réalisation.",
    ]);
    expect(document.querySelector(".credit .credit-li")).toBeNull();
    expect(document.querySelector(".credit .credit-gc")).not.toBeNull();
  });
});

describe("PreviewEntree sur telephone en paysage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("n'affiche que l'apercu mobile, meme si le bloc est large", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(780);
    const { container } = renderAt("/preview/atelier-images/bbbbbbbbbbbbbbbb");
    const blocs = container.querySelectorAll(".duo-apercu");
    expect(blocs).toHaveLength(2);
    for (const bloc of blocs) {
      expect(bloc).not.toHaveClass("avec-tel");
      expect(bloc.querySelector(".apercu img")?.getAttribute("src")).toContain("apercu-tel.webp");
    }
  });
});
