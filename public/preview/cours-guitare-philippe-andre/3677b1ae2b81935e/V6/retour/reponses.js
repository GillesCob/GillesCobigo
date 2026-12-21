/* Réponses du client (V6 de Philippe André) : même mécanisme que S-2476.
   Chaque .choix a des boutons (un seul actif) ; si le bouton « souci » (data-texte) est choisi, une zone de texte apparaît.
   Réponses gardées dans le navigateur (localStorage, clé = data-cle de <body>) ; « Envoyer mes vérifications » envoie le rapport à Gilles par Formspree. */
(function () {
  "use strict";
  var CLE = document.body.getAttribute("data-cle") || "retour-v6";
  var choix = [].slice.call(document.querySelectorAll(".choix"));
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { return {}; } }
  function ecrire(s) { try { if (s.envoye === undefined && lire().envoye) { s.envoye = true; } localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) { /* stockage indisponible */ } }
  function etatCourant() {
    var s = {};
    choix.forEach(function (c, i) {
      var on = c.querySelector("button[aria-pressed=true]");
      var t = c.querySelector("textarea");
      if (on) { s[i] = { r: on.textContent, t: t ? t.value : "" }; }
    });
    return s;
  }
  function montrerTexte(c) {
    var on = c.querySelector("button[aria-pressed=true]");
    var t = c.querySelector("textarea");
    var ouvert = !!(on && on.hasAttribute("data-texte"));
    if (t) { t.hidden = !ouvert; }
    var r = c.querySelector(".reset"); if (r) { r.hidden = !ouvert; }
    synchroniser(c);
  }
  // Aperçu en direct : le titre ou le texte de la carte suit la zone de texte quand « Modifier » est choisi, sinon reprend l'origine.
  // Coupe comme Google : au dernier espace avant la limite, suivi de « … ».
  function couper(texte, max) {
    if (texte.length <= max) { return texte; }
    var cut = texte.slice(0, max - 1), sp = cut.lastIndexOf(" ");
    if (sp > max * 0.6) { cut = cut.slice(0, sp); }
    return cut.replace(/[\s,;:|\-]+$/, "") + "…";
  }
  function synchroniser(c) {
    var t = c.querySelector("textarea[data-orig]");
    if (!t) { return; }
    var pas = c.closest(".pas");
    var cibles = pas ? [].slice.call(pas.querySelectorAll(t.getAttribute("data-cible"))) : [];
    var on = c.querySelector("button[aria-pressed=true]");
    var texte = (on && on.hasAttribute("data-texte")) ? t.value : t.getAttribute("data-orig");
    cibles.forEach(function (cible) {
      var max = parseInt(cible.getAttribute("data-max") || "0", 10);
      cible.textContent = max ? couper(texte, max) : texte;
    });
  }
  function modifie(c) {
    var t = c.querySelector("textarea[data-orig]");
    var on = c.querySelector("button[aria-pressed=true]");
    return !!(t && on && on.hasAttribute("data-texte") && t.value.trim() && t.value !== t.getAttribute("data-orig"));
  }
  function compter() {
    var ok = choix.filter(function (c) { return c.querySelector("button[aria-pressed=true]"); }).length;
    var a = document.getElementById("c-ok"), b = document.getElementById("c-restant");
    if (a) { a.textContent = ok + (ok > 1 ? " réponses données" : " réponse donnée"); }
    if (b) { b.textContent = (choix.length - ok) + " à choisir"; }
    var barre = document.getElementById("c-bar");
    if (barre && choix.length) { barre.style.width = Math.round(100 * ok / choix.length) + "%"; }
    majPuces();
    [].forEach.call(document.querySelectorAll(".pc-depliant"), function (g) {
      var cs = [].slice.call(g.querySelectorAll(".choix"));
      var r = g.querySelector("[data-resume]");
      if (!cs.length || !r) { return; }
      var f = cs.filter(function (c) { return c.querySelector("button[aria-pressed=true]"); }).length;
      g.classList.toggle("fait", f === cs.length);
      r.textContent = f + " sur " + cs.length + (cs.length > 1 ? " choix faits" : " choix fait");
    });
  }
  var pass = [].slice.call(document.querySelectorAll("[data-pas]"));
  function majPuces() {
    pass.forEach(function (pas) {
      var puces = pas.querySelectorAll(".puce");
      [].forEach.call(pas.querySelectorAll(".pas"), function (p, i) {
        var cs = [].slice.call(p.querySelectorAll(".choix"));
        var fait = cs.length && cs.every(function (c) { return c.querySelector("button[aria-pressed=true]"); });
        puces[i].classList.toggle("fait", !!fait);
      });
    });
  }
  function initPas(pas) {
    var panneaux = [].slice.call(pas.querySelectorAll(".pas"));
    var puces = [].slice.call(pas.querySelectorAll(".puce"));
    var courant = 0;
    function aller(i, defiler) {
      courant = Math.max(0, Math.min(panneaux.length - 1, i));
      panneaux.forEach(function (p, k) { p.hidden = k !== courant; puces[k].setAttribute("aria-current", k === courant ? "step" : "false"); });
      pas.querySelector("[data-prec]").disabled = courant === 0;
      pas.querySelector("[data-suiv]").disabled = courant === panneaux.length - 1;
      pas.querySelector("[data-pos]").textContent = (courant + 1) + " sur " + panneaux.length + " : " + panneaux[courant].getAttribute("data-pas-nom");
      if (defiler && pas.getBoundingClientRect().top < 0) { pas.scrollIntoView({ block: "start" }); }
    }
    puces.forEach(function (p, i) { p.addEventListener("click", function () { aller(i, true); }); });
    pas.querySelector("[data-prec]").addEventListener("click", function () { aller(courant - 1, true); });
    pas.querySelector("[data-suiv]").addEventListener("click", function () { aller(courant + 1, true); });
    aller(0, false);
  }
  pass.forEach(initPas);
  // Les titres et descriptions de résultat Google sont coupés comme Google le fait.
  [].forEach.call(document.querySelectorAll("[data-max]"), function (e) { e.textContent = couper(e.textContent, parseInt(e.getAttribute("data-max"), 10)); });
  var etat = lire();
  choix.forEach(function (c, i) {
    var v = etat[i];
    if (v) {
      [].forEach.call(c.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.textContent === v.r)); });
      var t = c.querySelector("textarea"); if (t) { t.value = v.t || t.getAttribute("data-orig") || ""; }
    }
    montrerTexte(c);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".reponses button");
    if (!b) { return; }
    var deja = b.getAttribute("aria-pressed") === "true";
    [].forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-pressed", String(x === b && !deja)); });
    montrerTexte(b.closest(".choix"));
    ecrire(etatCourant()); compter(); majEnvoi();
  });
  document.addEventListener("input", function (e) { if (e.target.matches(".choix textarea")) { synchroniser(e.target.closest(".choix")); ecrire(etatCourant()); majEnvoi(); } });
  document.addEventListener("click", function (e) {
    var r = e.target.closest(".reset");
    if (!r) { return; }
    var c = r.closest(".choix"), t = c.querySelector("textarea");
    t.value = t.getAttribute("data-orig"); synchroniser(c); ecrire(etatCourant()); t.focus();
  });

  // Envoi par Formspree : bouton tout en bas, actif quand tout est répondu et chaque souci décrit ; sinon les éléments non vus passent en rouge.
  var envoyer = document.getElementById("envoyer"), msg = document.getElementById("envoi-msg");
  function manque(c) {
    var on = c.querySelector("button[aria-pressed=true]");
    var t = c.querySelector("textarea");
    return !on || (on.hasAttribute("data-texte") && t && !t.value.trim());
  }
  function majEnvoi() {
    if (!envoyer) { return; }
    var reste = choix.filter(manque);
    choix.forEach(function (c) { if (!manque(c)) { c.classList.remove("non-vu"); } });
    envoyer.setAttribute("aria-disabled", String(reste.length > 0));
  }
  function rapport() {
    var lignes = [document.getElementById("titre-rapport").textContent, ""];
    [].forEach.call(document.querySelectorAll(".pc-depliant"), function (g) {
      var cs = [].slice.call(g.querySelectorAll(".choix"));
      if (!cs.length) { return; }
      lignes.push(g.querySelector(".pc-depliant-titre").textContent.trim());
      cs.forEach(function (c) {
        var on = c.querySelector("button[aria-pressed=true]");
        var t = c.querySelector("textarea");
        var carte = c.getAttribute("data-page");
        lignes.push("  " + (carte ? carte + " : " : "") + c.querySelector(".q").textContent.trim() + " → " + (on ? on.textContent : "pas de réponse") + (t && t.value.trim() && (t.hasAttribute("data-orig") ? modifie(c) : (on && on.hasAttribute("data-texte"))) ? " : " + t.value.trim() : ""));
      });
      lignes.push("");
    });
    return lignes.join("\n");
  }
  function montrer(c) {
    var p = c.closest(".pas");
    if (p && p.hidden) {
      var pas = p.closest("[data-pas]");
      var i = [].indexOf.call(pas.querySelectorAll(".pas"), p);
      pas.querySelectorAll(".puce")[i].click();
    }
    var d = c.closest("details"); if (d) { d.open = true; }
    c.scrollIntoView({ block: "center" });
  }
  if (envoyer) {
    if (lire().envoye) { envoyer.textContent = "Envoyé, merci"; envoyer.setAttribute("aria-disabled", "true"); }
    envoyer.addEventListener("click", function () {
      if (envoyer.getAttribute("data-etat") === "envoye" || envoyer.getAttribute("data-etat") === "envoi") { return; }
      var reste = choix.filter(manque);
      if (reste.length) {
        reste.forEach(function (c) { c.classList.add("non-vu"); });
        montrer(reste[0]);
        return;
      }
      envoyer.setAttribute("data-etat", "envoi"); envoyer.textContent = "Envoi en cours…"; msg.textContent = "";
      var titre = document.getElementById("titre-rapport").textContent;
      fetch("https://formspree.io/f/" + envoyer.getAttribute("data-form"), {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ projet: "Philippe André", contact: "Philippe", version: "V6", message: rapport(), _subject: titre })
      }).then(function (res) {
        if (!res.ok) { throw new Error("envoi"); }
        envoyer.setAttribute("data-etat", "envoye"); envoyer.textContent = "Envoyé, merci"; envoyer.setAttribute("aria-disabled", "true");
        var e = lire(); e.envoye = true; ecrire(e);
      }).catch(function () {
        envoyer.removeAttribute("data-etat"); envoyer.textContent = "Envoyer mes vérifications";
        msg.textContent = "L'envoi n'a pas fonctionné. Vos réponses sont bien enregistrées sur cet appareil : réessayez dans un instant, ou répondez directement par mail ou message.";
      });
    });
  }

  function aplatir() {
    [].forEach.call(document.querySelectorAll(".apercu .cadre"), function (cadre) {
      var f = cadre.querySelector("iframe");
      if (!f || !cadre.clientWidth) { return; }
      if (!f.getAttribute("src")) { f.setAttribute("src", f.getAttribute("data-src")); }
      var k = cadre.clientWidth / 1280;
      f.style.transform = "scale(" + k + ")";
      f.style.height = (cadre.clientHeight / k) + "px";
    });
  }
  window.addEventListener("resize", aplatir);
  document.addEventListener("toggle", aplatir, true);
  compter(); majEnvoi(); aplatir();
})();
