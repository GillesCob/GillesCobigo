import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("@/data/previewProjects", () => ({
  previewProjects: {
    "0123456789abcdef": {
      slug: "atelier-fictif", projectName: 'Atelier <b>"Fictif"</b>', logo: "/logo.png", contactName: "C", currentRound: "V1",
      feedbackFormId: "f", rounds: [], coldIntro: "Bonjour",
      tarifTheme: {
        bg: "#f4ecdc", surface: "#fbf6ea", surface2: "#ebe0c9", border: "#d3c5a8", text: "#1a2a30", muted: "#4f5f63",
        accent: "#94500c", onAccent: "#fffaf0", ink: "#10262f", inkSub: "#b0bcc0",
        fontTitle: '"Fraunces", Georgia, serif', fontBody: '"DM Sans", system-ui, sans-serif',
        fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap",
        tagline: "Cave à vin à Dax",
      },
    },
  },
}));

import PreviewTarif from "./PreviewTarif";
import PreviewRound from "./PreviewRound";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/preview/:project/:secret/tarif" element={<PreviewTarif />} />
        <Route path="/preview/:project/:secret/:round" element={<PreviewRound />} />
      </Routes>
    </MemoryRouter>,
  );
}

const OK = "/preview/atelier-fictif/0123456789abcdef/tarif";

/** Relais simulé : un jeton à la demande, puis la réponse voulue à l'envoi. */
const relais = (accepte: boolean) => async (url: string) =>
  url.endsWith("/token") ? { ok: true, json: async () => ({ token: "jeton" }) } : { ok: accepte, status: accepte ? 200 : 429 };

// le relais refuse un jeton de moins de 3 s : l'envoi part après ce délai
const ATTENTE = { timeout: 6000 };

describe("PreviewTarif", () => {
  const fetchMock = vi.fn();
  const beacon = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(relais(true));
    beacon.mockReset().mockReturnValue(true);
    vi.stubGlobal("fetch", fetchMock);
    Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("404 pour un secret inconnu, un slug qui ne correspond pas, une propriete heritee", () => {
    for (const path of [
      "/preview/atelier-fictif/ffffffffffffffff/tarif",
      "/preview/autre/0123456789abcdef/tarif",
      "/preview/atelier-fictif/constructor/tarif",
    ]) {
      const { unmount } = renderAt(path);
      expect(screen.getByText("404")).toBeInTheDocument();
      unmount();
    }
  });

  it("affiche le nom comme texte (jamais du HTML), la ligne du prospect, le forfait et le lien de retour vers la page d'entree", () => {
    renderAt(OK);
    expect(screen.getByText('Atelier <b>"Fictif"</b>')).toBeInTheDocument();
    expect(document.querySelector(".brand-name b")).toBeNull();
    expect(screen.getByText("Cave à vin à Dax")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Le tarif" })).toBeInTheDocument();
    expect(screen.getByText("à partir de 230€", { selector: ".prix" })).toBeInTheDocument();
    const retour = screen.getByRole("link", { name: /Retour à vos deux propositions/ });
    expect(retour).toHaveAttribute("href", "/preview/atelier-fictif/0123456789abcdef");
    expect(retour).not.toHaveAttribute("target");
  });

  it("pose la palette du prospect en variables CSS et charge sa feuille de polices, noindex en tete", () => {
    const { container, unmount } = renderAt(OK);
    const racine = container.querySelector<HTMLElement>(".pt");
    expect(racine?.style.getPropertyValue("--accent")).toBe("#94500c");
    expect(document.head.querySelector('link[rel="stylesheet"][href^="https://fonts.googleapis.com/"]')).not.toBeNull();
    expect(document.head.querySelector('meta[name="robots"][content="noindex"]')).not.toBeNull();
    unmount();
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.head.querySelector('link[href^="https://fonts.googleapis.com/"]')).toBeNull();
  });

  it("suit l'arrivee sur la page (page-finale)", () => {
    renderAt(OK);
    expect(beacon).toHaveBeenCalledTimes(1);
    expect(beacon.mock.calls[0]?.[0]).toBe("https://boutiques-api.gillescobigo.com/track");
  });

  it("totaux : 230 seul, hébergement 250 puis 20 par an, abonnement 350 puis 120 par an, exclusion mutuelle des deux options", async () => {
    const user = userEvent.setup();
    renderAt(OK);
    const today = () => document.querySelector(".totaux .total:not(.suite) .m")?.textContent;
    const yearly = () => document.querySelector(".totaux .total.suite .m")?.textContent ?? null;
    expect(today()).toBe("230€");
    expect(yearly()).toBeNull();
    const domaine = screen.getByRole("checkbox", { name: /^Hébergement et gestion de votre nom de domaine, \+20€ par an/ });
    const abo = screen.getByRole("checkbox", { name: /^Abonnement annuel, 120€ par an/ });
    await user.click(domaine);
    expect(today()).toBe("250€");
    expect(yearly()).toBe("20€");
    await user.click(abo);
    expect(today()).toBe("350€");
    expect(yearly()).toBe("120€");
    expect(abo).toBeChecked();
    expect(domaine).not.toBeChecked();
    expect(screen.getByText(", inclus dans l'abonnement")).toBeInTheDocument();
    await user.click(domaine);
    expect(abo).not.toBeChecked();
    expect(today()).toBe("250€");
    await user.click(domaine);
    expect(today()).toBe("230€");
    expect(yearly()).toBeNull();
  });

  it("une seule bulle d'information ouverte, fermée par un clic ailleurs ou par Échap", async () => {
    const user = userEvent.setup();
    renderAt(OK);
    await user.click(screen.getByRole("button", { name: "Comment ça se passe concrètement ?" }));
    expect(screen.getByText(/Par écrit, vous listez/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Que comprend l'hébergement et la gestion du nom de domaine ?" }));
    expect(screen.queryByText(/Par écrit, vous listez/)).toBeNull();
    expect(screen.getByText("Cette option comprend :")).toBeInTheDocument();
    expect(document.querySelectorAll(".bulle .b-li")).toHaveLength(5);
    await user.click(screen.getByRole("button", { name: "Que comprend l'abonnement annuel ?" }));
    expect(screen.queryByText("Cette option comprend :")).toBeNull();
    expect(screen.getByText("L'abonnement comprend :")).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByText("L'abonnement comprend :")).toBeNull();
    const info = screen.getByRole("button", { name: "Que comprend l'abonnement annuel ?" });
    await user.click(info);
    await user.keyboard("{Escape}");
    expect(screen.queryByText("L'abonnement comprend :")).toBeNull();
    expect(info).toHaveFocus();
  });

  it("bascule clair/sombre : la préférence est mémorisée et pose la palette sombre", async () => {
    const user = userEvent.setup();
    localStorage.removeItem("charte-theme");
    const { container } = renderAt(OK);
    const racine = container.querySelector<HTMLElement>(".pt");
    expect(racine?.getAttribute("data-theme")).toBe("light");
    await user.click(screen.getByRole("button", { name: "Passer en mode sombre" }));
    expect(racine?.getAttribute("data-theme")).toBe("dark");
    expect(racine?.style.getPropertyValue("--bg")).toBe("#16181A");
    expect(localStorage.getItem("charte-theme")).toBe("dark");
    localStorage.removeItem("charte-theme");
  });

  it("« Besoin de plus d'infos ? » se replie et se deplie ; « Les plus » reste ouvert", async () => {
    const user = userEvent.setup();
    renderAt(OK);
    const infos = screen.getByRole("button", { name: /Besoin de plus d'infos/ });
    expect(infos).toHaveAttribute("aria-expanded", "false");
    await user.click(infos);
    expect(infos).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /Suivre le parcours de création/ })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("button", { name: "Les plus" })).toBeDisabled();
  });

  it("modale : Confirmer inactif tant que le champ est vide, un seul envoi avec le total, puis confirmation", async () => {
    const user = userEvent.setup();
    renderAt(OK);
    await user.click(screen.getByRole("checkbox", { name: /^Abonnement annuel, 120€ par an/ }));
    await user.click(screen.getByRole("button", { name: /Ça m'intéresse/ }));
    expect(beacon).toHaveBeenCalledTimes(2);
    const confirmer = screen.getByRole("button", { name: "Confirmer", hidden: true });
    expect(confirmer).toBeDisabled();
    await user.type(screen.getByLabelText("Votre numéro de téléphone", { exact: true }), "06 00 00 00 00");
    await user.click(confirmer);
    await waitFor(() => expect(screen.getByText("C'est noté !")).toBeInTheDocument(), ATTENTE);
    expect(fetchMock).toHaveBeenCalledTimes(2); // le jeton, puis un seul envoi
    const body = JSON.parse((fetchMock.mock.calls[1] as [string, { body: string }])[1].body) as Record<string, string>;
    expect(body.message).toContain("350€ (avec abonnement annuel (120€ par an))");
    expect(body.nom).toBe('Atelier <b>"Fictif"</b>');
  }, 10000);

  it("modale : échec réseau signalé dans une alerte, lien « par mail » utilisable sans champ", async () => {
    fetchMock.mockImplementation(relais(false));
    const user = userEvent.setup();
    renderAt(OK);
    await user.click(screen.getByRole("button", { name: /Ça m'intéresse/ }));
    await user.click(screen.getByRole("button", { name: /Je préfère qu'on échange par mail/ }));
    expect(await screen.findByRole("alert", {}, ATTENTE)).toHaveTextContent("Envoi échoué");
    const body = JSON.parse((fetchMock.mock.calls[1] as [string, { body: string }])[1].body) as Record<string, string>;
    expect(body.message).toContain("Rappel : Préfère être contacté par mail.");
  }, 10000);
});
