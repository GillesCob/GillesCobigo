import { describe, expect, it } from "vitest";
import middleware from "./middleware";

const appeler = (adresse: string) => middleware(new Request(adresse));
const reecrit = (adresse: string) => appeler(adresse).headers.get("x-middleware-rewrite");

describe("middleware du sous-domaine sites", () => {
  it("sert la landing à la racine", () => {
    expect(reecrit("https://sites.gillescobigo.com/")).toBe("https://sites.gillescobigo.com/sites-landing/index.html");
  });
  it("sert les fichiers de la landing en gardant les paramètres", () => {
    expect(reecrit("https://sites.gillescobigo.com/designs-maitres/vivants/artisan.html?apercu=accueil")).toBe(
      "https://sites.gillescobigo.com/sites-landing/designs-maitres/vivants/artisan.html?apercu=accueil",
    );
  });
  it("laisse passer les fonctions serveur du sous-domaine sites (/api/)", () => {
    const adresse = "https://sites.gillescobigo.com/api/parrainage?code=X";
    expect(reecrit(adresse)).toBeNull();
    expect(appeler(adresse).headers.get("x-middleware-next")).toBe("1");
  });
  it.each(["https://www.gillescobigo.com/", "https://www.gillescobigo.com/preview/club/abc", "https://gilles-cobigo.vercel.app/"])(
    "laisse passer %s",
    (adresse) => {
      expect(reecrit(adresse)).toBeNull();
      expect(appeler(adresse).headers.get("x-middleware-next")).toBe("1");
    },
  );
});
