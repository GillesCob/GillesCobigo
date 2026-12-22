import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProjectsSectionV2 from "./ProjectsSectionV2";

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
});
afterEach(cleanup);

const renderDev = () =>
  render(
    <MemoryRouter>
      <ProjectsSectionV2 mode="dev" />
    </MemoryRouter>
  );

describe("ProjectsSectionV2, mode Dev", () => {
  it("affiche les projets dans l'ordre validé", () => {
    renderDev();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Développeur web",
      "Ouvra",
      "Le Dressing de Maïlys",
      "Cours de guitare Philippe André",
      "Cerithe",
      "Nexio",
      "ChouxFleurs",
    ]);
  });

  it("ouvre la modale « Développeur web » avec le seul lien Voir en ligne", () => {
    renderDev();
    fireEvent.click(screen.getByRole("button", { name: /Développeur web/ }));
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("Voir en ligne");
    expect(links[0].getAttribute("href")).toBe("https://sites.gillescobigo.com/");
  });
});
