(function () {
  "use strict";

  /* Tiene allineato aria-expanded del comando al pannello che apre. I pannelli
     mobili cambiano classe e attributo hidden dall'applicazione, e senza questa
     sincronia un lettore di schermo annuncerebbe sempre lo stato iniziale.
     Nel banco stava dentro banco-v8-editions.js insieme al selettore di
     edizioni, che nel sito pubblicato non esiste. */
  var app = document.getElementById("app");
  if (!app) return;

  new MutationObserver(function (records) {
    records.forEach(function (record) {
      var panel = record.target;
      if (!panel.classList || !panel.classList.contains("gp-mobile-panel")) return;
      var toggle = document.querySelector('[aria-controls="' + panel.id + '"]');
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", String(!panel.hidden && panel.classList.contains("is-open")));
    });
  }).observe(app, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "hidden"]
  });
})();
