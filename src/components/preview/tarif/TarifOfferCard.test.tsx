import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TarifOfferCard from "./TarifOfferCard";
import { computeTarifTotals } from "@/lib/tarifPricing";
import type { ITarifOptions } from "@/hooks/useTarifOptions";

function renderWith(withSubscription: boolean, withDomain: boolean): string[] {
  const options: ITarifOptions = {
    withSubscription,
    withDomain,
    ...computeTarifTotals({ withSubscription, withDomain }),
    toggleDomain: () => {},
    toggleSubscription: () => {},
  };
  const { container } = render(<TarifOfferCard options={options} onInterested={() => {}} />);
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
});
