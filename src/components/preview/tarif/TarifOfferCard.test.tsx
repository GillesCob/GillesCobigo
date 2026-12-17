import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TarifOfferCard from "./TarifOfferCard";
import { computeTarifTotals } from "@/lib/tarifPricing";
import type { ITarifOptions } from "@/hooks/useTarifOptions";
import type { IParrainage } from "@/hooks/useParrainage";

const PARRAINAGE_VIDE: IParrainage = { input: "", statut: "repos", code: null, remisePct: 0, setInput: () => {}, appliquer: () => {} };

function renderWith(withSubscription: boolean, withDomain: boolean, arIncluded?: number): string[] {
  const options: ITarifOptions = {
    withSubscription,
    withDomain,
    ...computeTarifTotals({ withSubscription, withDomain }),
    parrainage: PARRAINAGE_VIDE,
    toggleDomain: () => {},
    toggleSubscription: () => {},
  };
  const { container } = render(<TarifOfferCard options={options} onInterested={() => {}} arIncluded={arIncluded} />);
  return Array.from(container.querySelectorAll(".detail .n")).map((el) => el.textContent ?? "");
}

const SITE = "Site, 2 allers-retours et mise en ligne";

describe("TarifOfferCard, détail du total", () => {
  it("sans option : une seule ligne", () => {
    expect(renderWith(false, false)).toEqual([SITE]);
  });

  it("une ligne d'option par offre choisie", () => {
    expect(renderWith(false, true)).toEqual([SITE, "Hébergement et gestion du nom de domaine"]);
    expect(renderWith(true, false)).toEqual([SITE, "Abonnement annuel (hébergement, nom de domaine et modifications du contenu)"]);
  });

  it("jamais les deux lignes : l'abonnement l'emporte si les deux arrivent cochées", () => {
    expect(renderWith(true, true)).toEqual([SITE, "Abonnement annuel (hébergement, nom de domaine et modifications du contenu)"]);
  });

  it("sans arIncluded : 2 allers-retours (prospects déjà contactés)", () => {
    expect(renderWith(false, false)).toEqual(["Site, 2 allers-retours et mise en ligne"]);
  });

  it("arIncluded = 5 (nouveaux prospects) : 5 allers-retours dans le détail et dans la liste, même prix de départ", () => {
    const { container } = render(
      <TarifOfferCard
        options={{ withSubscription: false, withDomain: false, parrainage: PARRAINAGE_VIDE, ...computeTarifTotals({ withSubscription: false, withDomain: false }), toggleDomain: () => {}, toggleSubscription: () => {} }}
        onInterested={() => {}}
        arIncluded={5}
      />,
    );
    expect(container.textContent).toContain("5 allers-retours pour faire évoluer votre site");
    expect(container.textContent).not.toContain("2 allers-retours");
    expect(Array.from(container.querySelectorAll(".detail .n")).map((el) => el.textContent)).toEqual(["Site, 5 allers-retours et mise en ligne"]);
    expect(container.querySelector(".detail .p")?.textContent).toBe("230€");
  });
});

describe("TarifOfferCard, code de parrainage", () => {
  function rendre(parrainage: Partial<IParrainage>) {
    const p = { ...PARRAINAGE_VIDE, ...parrainage };
    const options: ITarifOptions = {
      withSubscription: false,
      withDomain: false,
      parrainage: p,
      ...computeTarifTotals({ withSubscription: false, withDomain: false, remisePct: p.remisePct }),
      toggleDomain: () => {},
      toggleSubscription: () => {},
    };
    return render(<TarifOfferCard options={options} onInterested={() => {}} />);
  }

  it("code valide : forfait barré puis prix remisé, ligne du code, total 207€", () => {
    const { container, getByTestId } = rendre({ statut: "valide", code: "PHILIPPE-73769", remisePct: 10, input: "PHILIPPE-73769" });
    expect(container.querySelector(".prix del")?.textContent).toBe("230€");
    expect(getByTestId("prix-remise").textContent).toBe("207€");
    expect(getByTestId("total-aujourdhui").textContent).toBe("207€");
    expect(Array.from(container.querySelectorAll(".detail .n")).map((el) => el.textContent)).toContain("Code PHILIPPE-73769 : -10 % sur la création");
    expect(container.querySelector(".parrain-msg")?.textContent).toBe("Code appliqué : -10 % sur la création de votre site.");
  });

  it("code invalide : message, prix normal, aucune ligne de remise", () => {
    const { container, getByTestId } = rendre({ statut: "invalide", input: "FAUX-00000" });
    expect(container.querySelector(".parrain-msg")?.textContent).toContain("n'est pas valide");
    expect(getByTestId("total-aujourdhui").textContent).toBe("230€");
    expect(container.querySelector(".prix del")).toBeNull();
    expect(container.querySelectorAll(".detail .n")).toHaveLength(1);
  });

  it("API injoignable : prix normal et message sobre", () => {
    const { container, getByTestId } = rendre({ statut: "injoignable", input: "X" });
    expect(container.querySelector(".parrain-msg")?.textContent).toContain("Impossible de vérifier");
    expect(getByTestId("total-aujourdhui").textContent).toBe("230€");
  });

  it("champ étiqueté, message annoncé (role status), bouton désactivé tant que le champ est vide", () => {
    const { getByLabelText, getByRole } = rendre({});
    expect(getByLabelText(/Code de parrainage/)).toBeInTheDocument();
    expect(getByRole("status")).toBeInTheDocument();
    expect(getByRole("button", { name: "Appliquer" })).toBeDisabled();
  });
});
