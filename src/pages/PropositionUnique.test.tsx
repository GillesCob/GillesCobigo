import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PropositionUnique from "./PropositionUnique";
import { CLE_SESSION_ENVOI } from "@/lib/propositionUnique";

const fetchMock = vi.fn();

function renderAt(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/proposition${search}`]}>
      <PropositionUnique />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PropositionUnique (/proposition)", () => {
  it("sans parametres : repli « votre club », bouton desactive avec un message d'alerte", () => {
    renderAt("");
    expect(document.querySelector(".brand-name")).toHaveTextContent("votre club");
    expect(screen.getByRole("button", { name: "Oui, construisez mes deux propositions" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Ce lien est incomplet");
  });

  it("affiche le nom du club, le titre, le saut de contenu, un noindex et le pied officiel", () => {
    renderAt("?club=condom-echecs&nom=Club%20de%20Condom");
    expect(document.querySelector(".brand-name")).toHaveTextContent("Club de Condom");
    expect(screen.getByRole("heading", { level: 1, name: "Voici à quoi peut ressembler le site d'un club d'échecs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Aller au contenu principal" })).toHaveAttribute("href", "#main-content");
    expect(document.getElementById("main-content")?.tagName).toBe("MAIN");
    expect(document.title).toBe("Club de Condom | Un exemple de site");
    expect(document.head.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();
    expect(screen.queryByRole("link", { name: "LinkedIn de Gilles Cobigo" })).toBeNull();
    expect(document.querySelector("footer.credit .credit-li")).toBeNull();
    expect(document.querySelector("footer.credit .credit-gc")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Oui, construisez mes deux propositions" })).toBeEnabled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("nom XSS : affiche en texte brut, aucun element injecte", () => {
    const xss = '<img src=x onerror="alert(1)">';
    renderAt(`?club=c&nom=${encodeURIComponent(xss)}`);
    expect(document.querySelector(".brand-name")?.textContent).toBe(xss);
    expect(document.querySelector(".pu img[src='x']")).toBeNull();
    expect(document.querySelector(".brand-name img")).toBeNull();
    expect(document.title).toContain(xss);
  });

  it("nom de 500 caracteres : tronque a 80", () => {
    renderAt(`?club=c&nom=${"a".repeat(500)}`);
    expect(document.querySelector(".brand-name")?.textContent).toHaveLength(80);
  });

  it("club invalide : bouton desactive et message role=alert", () => {
    renderAt("?club=Club%20Invalide!&nom=X");
    expect(screen.getByRole("button", { name: "Oui, construisez mes deux propositions" })).toBeDisabled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("l'apercu est une image (aucune iframe), le clic ouvre l'exemple, theme clair pose", async () => {
    renderAt("?club=c&nom=X");
    expect(window.localStorage.getItem("demo-echecs-cours-theme")).toBe("light");
    const url = "/exemple-club-echecs/designs-niches/echecs/cours-loisirs.html?palette=ocean";
    await waitFor(() => expect(document.querySelector("a.apercu img")).not.toBeNull());
    expect(document.querySelector("iframe")).toBeNull();
    // jsdom n'a pas de largeur : cadre etroit, donc l'image telephone sert de cadre unique (sous 420 px).
    expect(document.querySelector("a.apercu img")).toHaveAttribute("src", "/images/proposition/echecs-tel.webp");
    expect(document.querySelector("a.apercu-tel img")).toHaveAttribute("src", "/images/proposition/echecs-tel.webp");
    expect(document.querySelector("a.apercu")).toHaveAttribute("href", url);
    expect(document.querySelector("a.apercu")).toHaveAttribute("rel", "noopener");
  });

  it("le lien « Voir le tarif » garde ?v=3 quand la page l'a", () => {
    renderAt("?club=c&nom=X&v=3");
    expect(screen.getByRole("link", { name: "Voir le tarif" })).toHaveAttribute("href", "/proposition/tarif?club=c&nom=X&v=3");
  });

  it("le lien « Voir le tarif » garde ?v=2 quand la page l'a, et seulement dans ce cas", () => {
    renderAt("?club=c&nom=X&v=2");
    expect(screen.getByRole("link", { name: "Voir le tarif" })).toHaveAttribute("href", "/proposition/tarif?club=c&nom=X&v=2");
  });

  it("clic : confirmation, bouton verrouille, rien n'est envoye hors ligne (localhost), un seul envoi par session", async () => {
    renderAt("?club=condom-echecs&nom=Club");
    const bouton = screen.getByRole("button", { name: "Oui, construisez mes deux propositions" });
    await act(async () => {
      fireEvent.click(bouton);
    });
    await waitFor(() => expect(screen.getByRole("button", { name: "Demande envoyée" })).toBeDisabled());
    expect(screen.getByRole("status")).toHaveTextContent("Demande envoyée");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(CLE_SESSION_ENVOI)).toBe("1");
  });

  it("une seconde visite dans la meme session affiche directement « Demande envoyée »", () => {
    window.sessionStorage.setItem(CLE_SESSION_ENVOI, "1");
    renderAt("?club=condom-echecs&nom=Club");
    expect(screen.getByRole("button", { name: "Demande envoyée" })).toBeDisabled();
  });

  it("honeypot rempli : meme retour visible, mais rien en session", async () => {
    renderAt("?club=condom-echecs&nom=Club");
    const piege = document.querySelector<HTMLInputElement>('input[name="site_web"]');
    expect(piege).not.toBeNull();
    expect(piege?.closest("[aria-hidden='true']")).not.toBeNull();
    expect(piege).toHaveAttribute("tabindex", "-1");
    fireEvent.change(piege as HTMLInputElement, { target: { value: "spam" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Oui, construisez mes deux propositions" }));
    });
    await waitFor(() => expect(screen.getByRole("button", { name: "Demande envoyée" })).toBeInTheDocument());
    expect(window.sessionStorage.getItem(CLE_SESSION_ENVOI)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("bouton « Voir le tarif » : lien vers /proposition/tarif qui reporte club et nom (encodes)", () => {
    renderAt("?club=condom-echecs&nom=Club%20de%20Condom");
    const lien = screen.getByRole("link", { name: "Voir le tarif" });
    expect(lien).toHaveClass("btn", "btn-tarif");
    expect(lien).toHaveAttribute("href", "/proposition/tarif?club=condom-echecs&nom=Club+de+Condom");
  });

  it("« Voir le tarif » sans parametres : lien nu, sans nom de repli ni club invalide", () => {
    renderAt("?club=Club%20Invalide!");
    expect(screen.getByRole("link", { name: "Voir le tarif" })).toHaveAttribute("href", "/proposition/tarif");
  });

  it("ancien rendu (lien sans v=2, liens deja envoyes) : aucun bloc « La suite », aucune classe nv", () => {
    renderAt("?club=condom-echecs&nom=Club%20de%20Condom");
    expect(document.querySelector(".pu.nv")).toBeNull();
    expect(document.querySelector(".etapes")).toBeNull();
    expect(document.querySelector(".etapes-titre")).toBeNull();
  });

  it("nouveau rendu (?v=2) : bloc « La suite » aux textes de la maquette S-1034, classe nv, pied sans LinkedIn", () => {
    renderAt("?club=condom-echecs&nom=Club%20de%20Condom&v=2");
    expect(document.querySelector(".pu.nv")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "La suite" })).toBeInTheDocument();
    expect(Array.from(document.querySelectorAll(".etapes span")).map((e) => e.textContent)).toEqual([
      "Vous regardez ma proposition.",
      "Si vous le souhaitez, je réalise deux designs qui reprennent les informations de votre site actuel.",
      "On échange concernant ma prestation et ce dont votre site aura besoin.",
    ]);
    expect(document.querySelector("footer.credit .credit-li")).toBeNull();
  });
});

describe("PropositionUnique, niche equitation (/proposition/equitation)", () => {
  it("titre, exemple et lien du tarif propres aux centres equestres, sans aucun terme d'echecs", async () => {
    render(
      <MemoryRouter initialEntries={["/proposition/equitation?club=ecuries-du-lac&nom=Les%20Ecuries%20du%20lac"]}>
        <PropositionUnique niche="equitation" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Voici à quoi peut ressembler le site d'un centre équestre" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir le tarif" })).toHaveAttribute("href", "/proposition/equitation/tarif?club=ecuries-du-lac&nom=Les+Ecuries+du+lac");
    await waitFor(() => expect(document.querySelector("a.apercu img")).not.toBeNull());
    expect(document.querySelector("iframe")).toBeNull();
    expect(document.querySelector("a.apercu")?.getAttribute("href")).toBe("/exemple-centre-equestre/designs-niches/equitation/cours-loisirs.html?palette=ocean");
    expect(document.querySelector("a.apercu-tel img")?.getAttribute("src")).toBe("/images/proposition/equitation-tel.webp");
    expect(screen.getByRole("link", { name: /version téléphone/ }).getAttribute("href")).toContain("&l=375");
    expect(document.querySelector(".pu")?.textContent).not.toMatch(/échecs|club/i);
  });
});
