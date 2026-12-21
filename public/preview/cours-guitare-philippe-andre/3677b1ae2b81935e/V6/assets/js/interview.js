/* Page Interview : surlignage de la question lue dans le sommaire. */
(function () {
    var links = Array.prototype.slice.call(document.querySelectorAll(".iv-toc a"));
    var arts = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function maj() {
      var ligne = window.innerHeight * 0.35, actif = -1, i;
      for (i = 0; i < arts.length; i++) { if (arts[i].getBoundingClientRect().top <= ligne) { actif = i; } }
      links.forEach(function (a, k) {
        if (k === actif) { a.setAttribute("aria-current", "true"); } else { a.removeAttribute("aria-current"); }
      });
    }
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) { return; }
      tick = true;
      requestAnimationFrame(function () { tick = false; maj(); });
    }, { passive: true });
    window.addEventListener("resize", maj);
    maj();
  })();
