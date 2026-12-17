import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TarifOfferCard from "./TarifOfferCard";
import { computeTarifTotals } from "@/lib/tarifPricing";
import type { ITarifOptions } from "@/hooks/useTarifOptions";

function renderWith(withSubscription: boolean, withDomain: boolean, arIncluded?: number): string[] {
  const options: ITarifOptions = {
    withSubscription,
    withDomain,
    ...computeTarifTotals({ withSubscription, withDomain }),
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
        options={{ withSubscription: false, withDomain: false, ...computeTarifTotals({ withSubscription: false, withDomain: false }), toggleDomain: () => {}, toggleSubscription: () => {} }}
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
