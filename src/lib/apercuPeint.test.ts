import { describe, expect, it } from "vitest";
import { apercuPeint } from "./apercuPeint";

function cadreAvec(html: string) {
  const doc = document.implementation.createHTMLDocument();
  doc.documentElement.innerHTML = html;
  return { contentDocument: doc, contentWindow: { innerHeight: 800 } } as unknown as HTMLIFrameElement;
}

describe("apercuPeint", () => {
  it("considere peinte une page sans sections appelees", () => {
    expect(apercuPeint(cadreAvec("<body><p>ok</p></body>"))).toBe(true);
  });

  it("attend l'insertion des sections", () => {
    expect(apercuPeint(cadreAvec('<head><script src="appel-sections.js"></script></head><body></body>'))).toBe(false);
  });

  it("attend le chargement des sections visibles", () => {
    const html = '<head><script src="appel-sections.js"></script></head><body><section class="section-appelee"><iframe></iframe></section></body>';
    const cadre = cadreAvec(html);
    const section = cadre.contentDocument!.querySelector("iframe")!;
    section.getBoundingClientRect = () => ({ top: 0, bottom: 400 }) as DOMRect;
    expect(apercuPeint(cadre)).toBe(false);
  });
});
