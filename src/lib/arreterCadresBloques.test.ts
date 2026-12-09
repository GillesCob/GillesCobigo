import { describe, expect, it, vi } from "vitest";
import { arreterCadresBloques } from "./arreterCadresBloques";

function cadre(etat: DocumentReadyState, interne?: Document | null) {
  const stop = vi.fn();
  const doc = interne ?? ({ readyState: etat, querySelectorAll: () => [] } as unknown as Document);
  return { stop, el: { contentDocument: doc, contentWindow: { stop } } };
}
function docAvec(cadres: unknown[]): Document {
  return { readyState: "complete", querySelectorAll: () => cadres } as unknown as Document;
}

describe("arreterCadresBloques", () => {
  it("aucun cadre : rien n'est arrete", () => {
    expect(arreterCadresBloques(docAvec([]))).toBe(0);
  });
  it("un cadre complet n'est pas arrete, un cadre « interactive » l'est", () => {
    const ok = cadre("complete");
    const bloque = cadre("interactive");
    expect(arreterCadresBloques(docAvec([ok.el, bloque.el]))).toBe(1);
    expect(ok.stop).not.toHaveBeenCalled();
    expect(bloque.stop).toHaveBeenCalledOnce();
  });
  it("descend dans les cadres imbriques", () => {
    const profond = cadre("loading");
    const parent = cadre("complete", docAvec([profond.el]));
    expect(arreterCadresBloques(docAvec([parent.el]))).toBe(1);
    expect(profond.stop).toHaveBeenCalledOnce();
  });
  it("un cadre d'une autre origine (acces refuse) est ignore sans erreur", () => {
    const interdit = { get contentDocument(): Document { throw new Error("SecurityError"); }, contentWindow: { stop: vi.fn() } };
    expect(arreterCadresBloques(docAvec([interdit]))).toBe(0);
  });
  it("un cadre sans document (differe, pas encore charge) est ignore", () => {
    expect(arreterCadresBloques(docAvec([{ contentDocument: null, contentWindow: null }]))).toBe(0);
  });
});
