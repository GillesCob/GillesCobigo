/* Titre d'onglet des mockups numérotés : « S-1071 laptop | … » ou « S-1071 mobile | … » (décision de Gilles du 15/12, même principe que « P1 laptop 012 » des propositions des prospects).
   Mobile = page affichée dans le cadre téléphone ou fenêtre étroite. Le numéro et la machine sont reposés si la page change son titre. */
(function () {
  var cadre = false;
  try { cadre = window.parent !== window && /cadre-telephone\.html$/.test(window.parent.location.pathname); } catch (e) { cadre = false; }
  var machine = cadre || window.innerWidth <= 600 ? "mobile" : "laptop";
  var poser = function () {
    var m = /^(S-\d+)(?!\d| (laptop|mobile))/.exec(document.title);
    if (m) { document.title = m[1] + " " + machine + document.title.slice(m[1].length); }
  };
  poser();
  var t = document.querySelector("title");
  if (t && window.MutationObserver) { new MutationObserver(poser).observe(t, { childList: true }); }
})();
