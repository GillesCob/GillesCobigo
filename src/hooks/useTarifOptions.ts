import { useState } from "react";
import { computeTarifTotals, type ITarifTotals } from "@/lib/tarifPricing";

export interface ITarifOptions extends ITarifTotals {
  withSubscription: boolean;
  withDomain: boolean;
  toggleDomain: (checked: boolean) => void;
  toggleSubscription: (checked: boolean) => void;
}

/** Options cochees de la page de prix (maquette S-203) : l'abonnement inclut l'hebergement et le domaine, cocher l'un decoche l'autre. */
export function useTarifOptions(): ITarifOptions {
  const [withSubscription, setWithSubscription] = useState(false);
  const [withDomain, setWithDomain] = useState(false);
  return {
    withSubscription,
    withDomain,
    ...computeTarifTotals({ withSubscription, withDomain }),
    toggleDomain: (checked) => {
      setWithDomain(checked);
      if (checked) setWithSubscription(false);
    },
    toggleSubscription: (checked) => {
      setWithSubscription(checked);
      if (checked) setWithDomain(false);
    },
  };
}
