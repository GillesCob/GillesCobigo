import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const THEME = vi.hoisted(() => ({
  bg: "#f4ecdc", surface: "#fbf6ea", surface2: "#ebe0c9", border: "#d3c5a8", text: "#1a2a30", muted: "#4f5f63",
  accent: "#94500c", onAccent: "#fffaf0", ink: "#10262f", inkSub: "#b0bcc0",
  fontTitle: '"Fraunces", Georgia, serif', fontBody: '"DM Sans", system-ui, sans-serif', tagline: "",
}));

vi.mock("@/data/previewProjects", () => ({
  previewProjects: {
    "0123456789abcdef": {
      slug: "club-fictif", projectName: 'Club <b>"Fictif"</b>', logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", entree: "trois", tarifTheme: THEME,
    },
    "bbbbbbbbbbbbbbbb": {
      slug: "club-375", projectName: "Club 375", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", entree: "trois", largeurTelephone: 375, largeurApercu: 1440, tarifTheme: THEME,
    },
    "cccccccccccccccc": {
      slug: "club-nouveau", projectName: "Club nouveau", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", entree: "trois", largeurTelephone: 375, largeurApercu: 1440, rendu: "nouveau", tarifTheme: THEME,
    },
    "aaaaaaaaaaaaaaaa": {
      slug: "club-deux", projectName: "Club deux", logo: "/images/logo-gc-white.png", contactName: "C",
      currentRound: "V1", feedbackFormId: "f", rounds: [], coldIntro: "Bonjour", tarifTheme: THEME,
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

const OK = "/preview/club-fictif/0123456789abcdef";

beforeEach(() => {
  window.localStorage.clear();
});

describe("PreviewEntreeTrois (racine /preview/<slug>/<secret>, entree: trois)", () => {
  it("apercu ordinateur : iframe rendue a 1280 px par defaut, 1440 px pour un prospect qui porte largeurApercu", () => {
    // jsdom n'a pas de mise en page : un cadre de 1000 px de large force la branche « grand ecran » (apercu ordinateur).
    const espion = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
    const { unmount } = renderAt(OK);
    const largeurs = () => Array.from(document.querySelectorAll<HTMLIFrameElement>(".apercu iframe")).map((f) => f.style.width);
    expect(largeurs().length).toBeGreaterThan(0);
    expect(largeurs().every((w) => w === "1280px")).toBe(true);
    unmount();
    renderAt("/preview/club-375/bbbbbbbbbbbbbbbb");
    expect(largeurs().every((w) => w === "1440px")).toBe(true);
    espion.mockRestore();
  });

  it("cadre telephone : 390 px par defaut (l=390 explicite, le cadre unique est a 375 sans parametre), 375 px (parametre l=375) pour un prospect qui porte largeurTelephone", () => {
    const { unmount } = renderAt(OK);
    const defaut = Array.from(document.querySelectorAll<HTMLAnchorElement>(".apercu-tel")).map((a) => a.getAttribute("href") ?? "");
    expect(defaut.length).toBeGreaterThan(0);
    expect(defaut.every((h) => h.endsWith("&l=390"))).toBe(true);
    unmount();
    renderAt("/preview/club-375/bbbbbbbbbbbbbbbb");
    const etroit = Array.from(document.querySelectorAll<HTMLAnchorElement>(".apercu-tel")).map((a) => a.getAttribute("href") ?? "");
    expect(etroit.length).toBeGreaterThan(0);
    expect(etroit.every((h) => h.endsWith("&l=375"))).toBe(true);
  });

  it("affiche le nom du club en texte, le titre, les deux paragraphes, un noindex et le pied officiel", () => {
    renderAt(OK);
    expect(document.querySelector(".brand-name")).toHaveTextContent('Club <b>"Fictif"</b>');
    expect(document.querySelector(".brand-name b")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Trois points de départ, à vous de décider de la suite" })).toBeInTheDocument();
    expect(document.querySelectorAll(".principe")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "LinkedIn de Gilles Cobigo" })).toBeInTheDocument();
    expect(document.head.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();
    expect(screen.getByRole("link", { name: "Aller au contenu principal" })).toHaveAttribute("href", "#main-content");
  });

  it("montre la proposition generale (exemple commun, theme clair pose) puis P1 et P2 du club, jamais l'URL d'un autre club", () => {
    renderAt(OK);
    expect(window.localStorage.getItem("demo-echecs-cours-theme")).toBe("light");
    const exemple = "/exemple-club-echecs/designs-niches/echecs/cours-loisirs.html?palette=ocean";
    expect(screen.getByRole("link", { name: "Ouvrir l'exemple de site dans un nouvel onglet" })).toHaveAttribute("href", exemple);
    expect(document.querySelector(`iframe[src="${exemple}"]`)).not.toBeNull();
    for (const n of [1, 2]) {
      const url = `/preview/club-fictif/0123456789abcdef/V1/P${n}/`;
      const bouton = screen.getByRole("link", { name: `Ouvrir la proposition ${n}` });
      expect(bouton).toHaveAttribute("href", url);
      expect(bouton).toHaveAttribute("target", "_blank");
      const apercu = document.querySelector(`a.apercu[data-prop="${n}"]`);
      expect(apercu).toHaveAttribute("href", url);
      expect(apercu).toHaveAttribute("target", "_blank");
      expect(document.querySelector(`iframe[src="${url}"]`)).not.toBeNull();
    }
    // 3 apercus, chacun avec son cadre ordinateur et son cadre telephone (deux iframes)
    expect(document.querySelectorAll("iframe")).toHaveLength(6);
  });

  it("le bouton « Voir le tarif » mene a la page de prix du club dans le meme onglet", () => {
    renderAt(OK);
    const tarif = screen.getByRole("link", { name: "Voir le tarif" });
    expect(tarif).toHaveAttribute("href", "/preview/club-fictif/0123456789abcdef/tarif");
    expect(tarif).not.toHaveAttribute("target");
  });

  it("une entree sans entree: trois garde la page a deux propositions", () => {
    renderAt("/preview/club-deux/aaaaaaaaaaaaaaaa");
    expect(document.querySelector(".pe")).not.toBeNull();
    expect(document.querySelector(".pt")).toBeNull();
  });

  it("ancien rendu (entree trois sans rendu, ex. Philippe Andre) : aucun bloc « La suite », pied avec LinkedIn, aucune classe nv", () => {
    renderAt("/preview/club-375/bbbbbbbbbbbbbbbb");
    expect(document.querySelector(".pu.pt.nv")).toBeNull();
    expect(document.querySelector(".etapes")).toBeNull();
    expect(document.querySelector(".etapes-titre")).toBeNull();
    expect(document.querySelector(".credit .credit-li")).not.toBeNull();
  });

  it("nouveau rendu : bloc « La suite » aux textes de la maquette S-1055, pied sans LinkedIn, classe nv", () => {
    renderAt("/preview/club-nouveau/cccccccccccccccc");
    expect(document.querySelector(".pu.pt.nv")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "La suite" })).toBeInTheDocument();
    expect(Array.from(document.querySelectorAll(".etapes span")).map((e) => e.textContent)).toEqual([
      "Vous parcourez les trois designs proposés.",
      "On échange concernant ma prestation et vos besoins.",
      "Je réalise votre site avec des échanges réguliers tout au long de la réalisation.",
    ]);
    expect(document.querySelector(".credit .credit-li")).toBeNull();
    expect(document.querySelector(".credit .credit-gc")).not.toBeNull();
  });
});
