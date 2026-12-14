/* Bouton rond « Retour en haut de page » partagé (designs maîtres et mockups de niche) : chargé par appel-sections.js, un seul fichier pour toutes les pages.
   Apparaît après un défilement de 500 px, coin bas droit au-dessus de la zone de sécurité ; vrai <button>, nom accessible en français, focus visible, couleurs du design (--accent / --on-accent), mouvement réduit respecté. */
(function () {
  "use strict";
  if (document.getElementById("retour-haut")) { return; }
  var st = document.createElement("style");
  st.textContent = ".retour-haut { position: fixed; z-index: 40; right: max(1rem, env(safe-area-inset-right)); bottom: calc(max(1rem, env(safe-area-inset-bottom)) + var(--decalage-bas, 0px)); display: grid; place-items: center; width: 3rem; height: 3rem; padding: 0; border: 2px solid var(--on-accent, #fff); border-radius: 50%; background: var(--accent, #222); color: var(--on-accent, #fff); cursor: pointer; box-shadow: 0 0.35rem 1rem rgba(0, 0, 0, 0.28); opacity: 0; visibility: hidden; transform: translateY(0.5rem); transition: opacity 0.25s, transform 0.25s, visibility 0s linear 0.25s; }"
    + " .retour-haut.est-visible { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }"
    + " .retour-haut:hover { transform: translateY(-2px); } .retour-haut:focus-visible { outline: 3px solid var(--text, currentColor); outline-offset: 3px; }"
    + " .retour-haut svg { width: 1.4rem; height: 1.4rem; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }"
    /* Mobile (14/12, Gilles) : remonté de 4 rem, la barre du navigateur (retour, partage, signets, onglets) recouvrait le bouton collé en bas. */
    + " @media (max-width: 699px) { .retour-haut { bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 4rem + var(--decalage-bas, 0px)); } }"
    + " @media (prefers-reduced-motion: reduce) { .retour-haut { transition: none; } }";
  document.head.appendChild(st);
  var b = document.createElement("button");
  b.type = "button"; b.id = "retour-haut"; b.className = "retour-haut";
  b.setAttribute("aria-label", "Retour en haut de la page");
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)");
  var attente = false;
  function maj() { attente = false; b.classList.toggle("est-visible", window.scrollY > 500); }
  window.addEventListener("scroll", function () { if (!attente) { attente = true; requestAnimationFrame(maj); } }, { passive: true });
  b.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduit.matches ? "auto" : "smooth" });
    var h = document.querySelector("header, h1, main"); if (h) { if (!h.hasAttribute("tabindex")) { h.setAttribute("tabindex", "-1"); } h.focus({ preventScroll: true }); }
  });
  document.body.appendChild(b);
  maj();
})();
