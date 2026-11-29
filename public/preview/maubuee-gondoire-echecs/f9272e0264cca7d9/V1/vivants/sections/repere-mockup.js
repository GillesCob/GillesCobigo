/* Pastille de repère « S-NNN · Template », visible seulement quand le mockup est ouvert en pleine page (jamais dans une iframe). Usage : <script src="repere-mockup.js" data-numero="S-NNN" defer></script> */
(function () {
  "use strict";
  var self = document.currentScript;
  var numero = self && self.getAttribute("data-numero");
  if (!numero) { return; }
  var inFrame = true;
  try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  if (inFrame) { return; }
  var NOMS = { artisan: "Artisan", commerce: "Commerce", cours: "Cours et loisirs", "cours-loisirs": "Cours et loisirs", sante: "Santé et bien-être", "sante-bien-etre": "Santé et bien-être" };
  var m = /[?&]embed=([\w-]+)/.exec(location.search);
  var nom = NOMS[m ? m[1] : ""] || NOMS.artisan;
  var texte = numero + " \u00b7 " + nom;
  var styleEl = document.createElement("style");
  styleEl.textContent = "[data-repere-mockup]{cursor:pointer}[data-repere-mockup]:hover{background:#000!important}[data-repere-mockup]:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}[data-repere-mockup] .rm-ok{visibility:hidden}[data-repere-mockup][data-copie] .rm-ok{visibility:visible}[data-repere-mockup][data-copie] .rm-txt{visibility:hidden}";
  document.head.appendChild(styleEl);
  var el = document.createElement("button");
  el.type = "button";
  el.setAttribute("data-repere-mockup", "");
  el.setAttribute("aria-label", "Copier le repère " + texte);
  var spanTxt = document.createElement("span");
  spanTxt.className = "rm-txt";
  spanTxt.setAttribute("aria-hidden", "true");
  spanTxt.textContent = texte;
  var spanOk = document.createElement("span");
  spanOk.className = "rm-ok";
  spanOk.setAttribute("aria-hidden", "true");
  spanOk.textContent = "Copi\u00e9";
  el.appendChild(spanTxt);
  el.appendChild(spanOk);
  var live = document.createElement("span");
  live.setAttribute("aria-live", "polite");
  live.setAttribute("role", "status");
  var l = live.style;
  l.position = "fixed"; l.width = "1px"; l.height = "1px"; l.overflow = "hidden"; l.clip = "rect(0 0 0 0)"; l.whiteSpace = "nowrap";
  var s = el.style;
  s.position = "fixed";
  s.top = "max(0.75rem, env(safe-area-inset-top))";
  s.right = "max(0.75rem, env(safe-area-inset-right))";
  s.zIndex = "2147483000";
  s.display = "inline-grid";
  s.margin = "0";
  s.border = "0";
  s.padding = "0.25rem 0.6rem";
  s.borderRadius = "999px";
  s.background = "rgba(17, 17, 17, 0.88)";
  s.color = "#ffffff";
  s.font = "600 0.8rem/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif";
  s.letterSpacing = "0.02em";
  s.whiteSpace = "nowrap";
  s.textAlign = "center";
  s.boxShadow = "0 0 0 1px rgba(255, 255, 255, 0.35)";
  spanTxt.style.gridArea = "1 / 1";
  spanOk.style.gridArea = "1 / 1";
  function copierRepli(valeur) {
    var ta = document.createElement("textarea");
    ta.value = valeur;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  var timer = null;
  function confirmer(ok) {
    if (ok) { el.setAttribute("data-copie", ""); }
    live.textContent = ok ? "Copi\u00e9" : "Copie impossible";
    clearTimeout(timer);
    timer = setTimeout(function () { el.removeAttribute("data-copie"); live.textContent = ""; }, 1200);
  }
  el.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texte).then(function () { confirmer(true); }, function () { confirmer(copierRepli(texte)); });
    } else {
      confirmer(copierRepli(texte));
    }
  });
  document.body.appendChild(live);
  document.body.appendChild(el);
})();
