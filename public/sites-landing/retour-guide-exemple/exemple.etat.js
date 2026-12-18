/* FAUX RETOURS du client fictif de la page de retour d'exemple (club d'échecs « Club d'échecs Exemple », T-249).
   Volontairement réduit (retour de Gilles du 17/12) : un seul élément par page pour ne pas perdre le prospect. Général : choix clair seul + une retouche du menu du haut. Accueil : section 1 gardée (on y regarde les boutons et liens), section 2 gardée aussi, sans modification. Dernier mot. Lu par la page (window.EXEMPLE_ETAT) avant l'état enregistré sur l'appareil.
   Les contrôles non cités ci-dessous sont à « Ça marche ». Les textes sont écrits au tutoiement, comme un vrai client. */
(function () {
  var C = window.CLIENT;
  var E = {
    screen: 1, pg: 0, si: 0, sel: null, focus: '', view: 'ordi', maxPage: 5, maxScreen: 1,
    mode: 'clair', modeDef: 'clair', themeSel: '',
    sec: {},
    pho: {}, phoc: {}, phof: {},
    el: {},
    ed: {},
    ctl: {},
    site: {
      menu: { st: 'mod', c: 'Remplace « Accès et contact » par « Nous trouver » dans le menu du haut.' }
    },
    pageOff: {},
    extra: {},
    supp: { 'site|menu': 'o' },
    rem: { accueil: 'no', cours: 'no', evenements: 'no', contact: 'no', article: 'no', general: 'no' },
    pages: '',
    mot: 'Merci, c\'est déjà très proche de ce qu\'on imaginait !'
  };
  /* Tous les contrôles non cités : « Ça marche ». */
  var PAGES = [{ id: 'general' }].concat(C.pages);
  PAGES.forEach(function (p) {
    var secs = C.controles && C.controles[p.id]; if (!secs) return;
    Object.keys(secs).forEach(function (si) { secs[si].forEach(function (c) { var k = p.id + '|' + si + '|' + c.cle; if (!E.ctl[k]) E.ctl[k] = { r: 'ok', c: '' }; }); });
  });
  window.EXEMPLE_ETAT = E;
})();
