/* Cours de guitare Philippe André : navigation mobile, apparition douce, formulaire par le relais de mails.
   Aucun cookie, aucun script tiers. Le stockage local est enveloppé dans try/catch. */
(function () {
  "use strict";

  var root = document.documentElement;

  // Navigation mobile
  var header = document.querySelector(".site-header");
  var navBtn = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setNav(open) {
    if (!header || !navBtn) { return; }
    header.classList.toggle("is-open", open);
    /* Menu mobile ouvert : la page derrière ne défile plus */
    document.documentElement.classList.toggle("nav-ouverte", open);
    navBtn.setAttribute("aria-expanded", open ? "true" : "false");
    navBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  if (navBtn && nav) {
    navBtn.addEventListener("click", function () {
      setNav(navBtn.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navBtn.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (navBtn.getAttribute("aria-expanded") === "true" && header && !header.contains(e.target)) {
        setNav(false);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) { setNav(false); }
    });
  }

  // Un seul <details> ouvert à la fois sur la page (repli du attribut name)
  var details = Array.prototype.slice.call(document.querySelectorAll("details.disclosure"));
  details.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) {
        /* Fermeture d'un menu sans qu'un autre s'ouvre (le passage d'un menu à l'autre défile déjà à l'ouverture) : si les menus du même niveau ne sont pas tous visibles, la page remonte pour les montrer, le premier sous la barre. */
        var frere = Array.prototype.slice.call(d.parentElement.querySelectorAll(":scope > details.disclosure"));
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (details.some(function (o) { return o.open; }) || !frere.length) { return; }
            var hd = document.querySelector(".site-header"), haut = hd ? hd.getBoundingClientRect().bottom : 0;
            var premier = frere[0].getBoundingClientRect(), dernier = frere[frere.length - 1].getBoundingClientRect();
            if (premier.top < haut || dernier.bottom > window.innerHeight) { frere[0].scrollIntoView({ block: "start", behavior: "auto" }); }
          });
        });
        return;
      }
      details.forEach(function (o) { if (o !== d) { o.open = false; } });
      /* Ouverture d'un menu déroulant : la page défile pour amener son titre en haut, sous la barre (la marge est dans le CSS). Les autres sont refermés juste avant, la position est donc calculée sur la page déjà recomposée. */
      d.scrollIntoView({ block: "start", behavior: "auto" });
    });
  });

  /* Arrivée sur une ancre d'une autre page (temoignages.html#eleves) : le défilement animé part d'une position calculée avant la fin du chargement (polices, images), il s'arrête donc trop haut. La cible est recalée pendant 2 s, sauf geste de l'utilisateur. */
  if (location.hash.length > 1) {
    var cibleAncre = null;
    try { cibleAncre = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (cibleAncre) {
      var recaler = function () {
        var m = parseFloat(getComputedStyle(cibleAncre).scrollMarginTop) || 0;
        if (Math.abs(cibleAncre.getBoundingClientRect().top - m) > 2) { cibleAncre.scrollIntoView({ block: "start", behavior: "auto" }); }
      };
      var gestes = ["wheel", "touchstart", "keydown", "mousedown"];
      var repasse = setInterval(recaler, 250);
      var finRecalage = function () {
        clearInterval(repasse);
        gestes.forEach(function (ev) { window.removeEventListener(ev, finRecalage); });
      };
      gestes.forEach(function (ev) { window.addEventListener(ev, finRecalage, { passive: true }); });
      setTimeout(finRecalage, 2000);
    }
  }

  // Sous-titre de la marque : sa largeur est ajustée pour s'aligner exactement sous le nom (en-tête et pied de page)
  function fitBrand() {
    Array.prototype.forEach.call(document.querySelectorAll(".brand-text"), function (bt) {
      var name = bt.querySelector(".brand-name");
      var sub = bt.querySelector(".brand-sub");
      if (!name || !sub || !sub.offsetWidth) { return; }
      sub.style.fontSize = "";
      var fs = parseFloat(getComputedStyle(sub).fontSize);
      var nw = name.getBoundingClientRect().width;
      var sw = sub.getBoundingClientRect().width;
      if (nw && sw) { sub.style.fontSize = (fs * nw / sw).toFixed(3) + "px"; }
    });
  }
  fitBrand();
  window.addEventListener("resize", fitBrand);
  window.addEventListener("load", fitBrand);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitBrand); }

  // Apparition douce au défilement
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  // Année courante dans le pied de page
  var yr = document.getElementById("year");
  if (yr) { yr.textContent = String(new Date().getFullYear()); }

  // Formulaire : envoi par le relais de mails (jeton anti-robot demandé au chargement)
  var form = document.getElementById("contact-form");
  if (form) {
    var err = document.getElementById("form-error");
    var ok = document.getElementById("form-ok");
    var api = form.getAttribute("data-api");
    var site = form.getAttribute("data-site");
    var mail = form.getAttribute("data-mail");
    var bouton = form.querySelector("button[type=submit]");
    var jeton = null;
    var demanderJeton = function () {
      return fetch(api + "/forms/" + site + "/token").then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (j) { jeton = j.token; }).catch(function () { jeton = null; });
    };
    demanderJeton();
    var echec = function (texte) {
      err.textContent = texte + " Vous pouvez aussi écrire directement à " + mail + ".";
      bouton.disabled = false;
    };
    var envoyer = function (corps, nouvelEssai) {
      return fetch(api + "/forms/" + site, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) })
        .then(function (r) {
          if (r.ok) {
            form.hidden = true;
            ok.hidden = false;
            ok.textContent = "Merci, votre message est bien parti. Philippe vous répond dès que possible.";
            ok.setAttribute("tabindex", "-1");
            ok.focus();
            return;
          }
          if (r.status === 400 && nouvelEssai) {
            return demanderJeton().then(function () {
              if (!jeton) { return echec("L'envoi n'a pas pu aboutir."); }
              corps.ts = jeton;
              return envoyer(corps, false);
            });
          }
          if (r.status === 429) { return echec("Trop d'envois depuis votre connexion, merci de réessayer plus tard."); }
          return echec("L'envoi n'a pas pu aboutir.");
        })
        .catch(function () { echec("L'envoi n'a pas pu aboutir."); });
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = form.elements["nom"].value.trim();
      var email = form.elements["email"].value.trim();
      var sujet = form.elements["sujet"].value;
      var message = form.elements["message"].value.trim();
      if (!nom || !email || !message || !form.elements["email"].validity.valid) {
        err.textContent = "Merci de renseigner votre nom, une adresse e-mail valide et votre message.";
        var first = !nom ? "nom" : (!email || !form.elements["email"].validity.valid ? "email" : "message");
        form.elements[first].focus();
        return;
      }
      err.textContent = "";
      bouton.disabled = true;
      var tel = form.elements["tel"].value.trim();
      var corps = { nom: nom, email: email, tel: tel || undefined, sujet: sujet, message: message, website: form.elements["website"].value };
      var lance = function () {
        if (!jeton) { return echec("Le service d'envoi ne répond pas."); }
        corps.ts = jeton;
        envoyer(corps, true);
      };
      if (jeton) { lance(); } else { demanderJeton().then(lance); }
    });
  }

  /* Parallaxe du héros (accueil) et du bandeau de l'Interview : l'image descend moins vite que la page (transform uniquement) */
  [[".hero", ".hero-bg"], [".iv-hero", ".iv-hero-img"]].forEach(function (paire) {
    var heroEl = document.querySelector(paire[0]);
    var heroImg = heroEl && heroEl.querySelector(paire[1]);
    if (!heroImg || reduce || !("IntersectionObserver" in window)) { return; }
    var heroVisible = false, heroTick = false;
    var heroUpdate = function () {
      heroTick = false;
      var h = heroEl.offsetHeight;
      var y = Math.min(Math.max(window.scrollY, 0), h);
      heroImg.style.setProperty("--hero-shift", (y * 0.28).toFixed(1) + "px");
    };
    var heroOnScroll = function () {
      if (!heroTick) { heroTick = true; window.requestAnimationFrame(heroUpdate); }
    };
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis === heroVisible) { return; }
      heroVisible = vis;
      if (vis) { window.addEventListener("scroll", heroOnScroll, { passive: true }); window.addEventListener("resize", heroOnScroll, { passive: true }); heroOnScroll(); }
      else { window.removeEventListener("scroll", heroOnScroll); window.removeEventListener("resize", heroOnScroll); }
    }).observe(heroEl);
  });
})();
