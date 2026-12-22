import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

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

const PAGES = {
  "page de tarif des prospects (PreviewTarif)": "/preview/atelier-fictif/0123456789abcdef/tarif",
  "page de tarif /proposition (PropositionTarif)": "/proposition/tarif?club=c&nom=Club",
} as const;

function rendre(chemin: string) {
  const [path, query] = chemin.split("?");
  return render(
    <MemoryRouter initialEntries={[query ? `${path}?${query}` : path]}>
      <Routes>
        <Route path="/preview/:project/:secret/tarif" element={<PreviewTarif />} />
        <Route path="/proposition/tarif" element={<PropositionTarif />} />
      </Routes>
    </MemoryRouter>,
  );
}

const appelsApi = (m: ReturnType<typeof vi.fn>) => m.mock.calls.filter(([u]) => String(u).startsWith("/api/parrainage"));

/** API de parrainage simulée : PHILIPPE-73769 valide (10 %), tout le reste invalide ; le relais accepte. */
function simulerReseau(modeApi: "normal" | "panne" = "normal") {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.startsWith("/api/parrainage")) {
      if (modeApi === "panne") throw new Error("réseau");
      const code = new URL(url, "https://x.test").searchParams.get("code");
      return { ok: true, json: async () => (code === "PHILIPPE-73769" ? { valide: true, remise: 10 } : { valide: false }) };
    }
    return { ok: true, json: async () => ({ token: "jeton" }) };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe.each(Object.entries(PAGES))("code de parrainage sur la %s", (_nom, chemin) => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("saisie puis « Appliquer » : forfait barré, 207€, ligne du code", async () => {
    const fetchMock = simulerReseau();
    const { container } = rendre(chemin);
    const champ = screen.getByLabelText(/Code de parrainage/);
    await userEvent.type(champ, "philippe-73769");
    expect(appelsApi(fetchMock)).toHaveLength(0); // jamais à la frappe
    await userEvent.click(screen.getByRole("button", { name: "Appliquer" }));
    await waitFor(() => expect(screen.getByTestId("total-aujourdhui").textContent).toBe("207€"));
    expect(container.querySelector(".prix del")?.textContent).toBe("230€");
    expect(container.textContent).toContain("Code PHILIPPE-73769 : -10 % sur la création");
  });

  it("la touche Entrée applique aussi le code", async () => {
    simulerReseau();
    rendre(chemin);
    await userEvent.type(screen.getByLabelText(/Code de parrainage/), "PHILIPPE-73769{Enter}");
    await waitFor(() => expect(screen.getByTestId("total-aujourdhui").textContent).toBe("207€"));
  });

  it("code invalide : message, prix normal", async () => {
    simulerReseau();
    rendre(chemin);
    await userEvent.type(screen.getByLabelText(/Code de parrainage/), "FAUX-00000");
    await userEvent.click(screen.getByRole("button", { name: "Appliquer" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("n'est pas valide"));
    expect(screen.getByTestId("total-aujourdhui").textContent).toBe("230€");
  });

  it("API injoignable : prix normal et message sobre", async () => {
    simulerReseau("panne");
    rendre(chemin);
    await userEvent.type(screen.getByLabelText(/Code de parrainage/), "PHILIPPE-73769");
    await userEvent.click(screen.getByRole("button", { name: "Appliquer" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Impossible de vérifier"));
    expect(screen.getByTestId("total-aujourdhui").textContent).toBe("230€");
  });

  it("modifier le champ après un code valide retire la remise", async () => {
    simulerReseau();
    rendre(chemin);
    const champ = screen.getByLabelText(/Code de parrainage/);
    await userEvent.type(champ, "PHILIPPE-73769{Enter}");
    await waitFor(() => expect(screen.getByTestId("total-aujourdhui").textContent).toBe("207€"));
    await userEvent.type(champ, "0");
    expect(screen.getByTestId("total-aujourdhui").textContent).toBe("230€");
  });

  it("?parrainage=CODE dans l'adresse : appliqué tout de suite, champ prérempli", async () => {
    simulerReseau();
    rendre(`${chemin}${chemin.includes("?") ? "&" : "?"}parrainage=philippe-73769`);
    await waitFor(() => expect(screen.getByTestId("total-aujourdhui").textContent).toBe("207€"));
    expect(screen.getByLabelText(/Code de parrainage/)).toHaveValue("PHILIPPE-73769");
  });

  it("sans code : aucun appel à l'API, prix normal", () => {
    const fetchMock = simulerReseau();
    rendre(chemin);
    expect(appelsApi(fetchMock)).toHaveLength(0);
    expect(screen.getByTestId("total-aujourdhui").textContent).toBe("230€");
  });

  it("code valide : le message envoyé au relais porte le code et le total remisé", async () => {
    const fetchMock = simulerReseau();
    rendre(`${chemin}${chemin.includes("?") ? "&" : "?"}parrainage=PHILIPPE-73769`);
    await waitFor(() => expect(screen.getByTestId("total-aujourdhui").textContent).toBe("207€"));
    await userEvent.click(screen.getByRole("button", { name: /Ça m'intéresse/ }));
    // le dialogue natif n'est pas ouvert dans jsdom (showModal simulé) : on le cherche parmi les éléments masqués
    await userEvent.type(screen.getByLabelText("Votre numéro de téléphone", { selector: "input" }), "0600000000");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer", hidden: true }));
    // le relais refuse un jeton de moins de 3 s : l'envoi part après ce délai
    const envoi = () => fetchMock.mock.calls.find(([u]) => String(u).endsWith("/forms/proposition"));
    await waitFor(() => expect(envoi()).toBeDefined(), { timeout: 6000 });
    const corps = JSON.parse((envoi() as unknown as [string, { body: string }])[1].body) as Record<string, string>;
    expect(corps.message).toContain("207€ (sans option)");
    expect(corps.message).toContain("Code de parrainage PHILIPPE-73769 : -10 % sur la création");
  }, 10000);
});
