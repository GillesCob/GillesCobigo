import { afterEach, describe, expect, it, vi } from "vitest";
import { adapterAuTelephone } from "./apercuTelephone";

function simulerEcran(correspond: boolean) {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: correspond })));
}

afterEach(() => vi.unstubAllGlobals());

describe("adapterAuTelephone", () => {
  it("telephone en paysage : reduit le bloc a la largeur d'un seul apercu mobile, centre", () => {
    simulerEcran(true);
    const bloc = document.createElement("div");
    expect(adapterAuTelephone(bloc)).toBe(true);
    expect(bloc.style.maxWidth).toBe("160px");
    expect(bloc.style.marginInline).toBe("auto");
  });

  it("ordinateur, ou retour en portrait : retire la limite", () => {
    simulerEcran(true);
    const bloc = document.createElement("div");
    adapterAuTelephone(bloc);
    simulerEcran(false);
    expect(adapterAuTelephone(bloc)).toBe(false);
    expect(bloc.style.maxWidth).toBe("");
    expect(bloc.style.marginInline).toBe("");
  });

  it("navigateur sans matchMedia : ne change rien", () => {
    vi.stubGlobal("matchMedia", undefined);
    const bloc = document.createElement("div");
    expect(adapterAuTelephone(bloc)).toBe(false);
    expect(bloc.style.maxWidth).toBe("");
  });
});
