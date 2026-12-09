(function () {
  "use strict";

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
