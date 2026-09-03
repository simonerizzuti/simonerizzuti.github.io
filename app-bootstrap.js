(function () {
  "use strict";

  var root = document.documentElement;
  var editions = {
    v5: "varianti/05-v4.css",
    v6: "varianti/06-v6.css",
    v7: "varianti/07-v7.css",
    v8: "varianti/08-v8.css"
  };
  /* Su richiesta di Simone la banca espone solo V8. L'edizione è quindi fissa
     e le preferenze salvate in memoria non la cambiano più. */
  var edition = "v8";
  /* Complemento esatto del desktop, anche a larghezze frazionarie da zoom. */
  var responsiveQuery = window.matchMedia("(width < 1024px)");
  var responsiveV8 = edition === "v8" && responsiveQuery.matches;

  root.setAttribute("data-edizione", edition);
  var activeVariant = document.getElementById("edition-style");
  if (activeVariant) activeVariant.setAttribute("href", editions[edition]);

  ["site-core", "edition-style", "banco-style"].forEach(function (id) {
    var stylesheet = document.getElementById(id);
    if (stylesheet) stylesheet.disabled = responsiveV8;
  });

  ["v8-responsive-core", "v8-responsive-base", "v8-responsive-components"].forEach(function (id) {
    var stylesheet = document.getElementById(id);
    if (stylesheet) stylesheet.disabled = !responsiveV8;
  });

  if (responsiveV8) {
    root.setAttribute("data-experience-mode", "g");
    root.setAttribute("data-g-layout", "e");
    root.setAttribute("data-pagina", "2");
    root.setAttribute("data-v5-experience-layout", "4.5");
    root.setAttribute("data-v5-version", "5.5");
  } else {
    root.removeAttribute("data-v5-experience-layout");
    root.removeAttribute("data-v5-version");
  }

  function loadScript(src, done) {
    var script = document.createElement("script");
    script.src = src;
    script.onload = done;
    document.body.appendChild(script);
  }

  loadScript(responsiveV8 ? "data-v8-55.js" : "data.js", function () {
    loadScript(responsiveV8 ? "app-v8-55.js" : "app.js", function () {
      if (responsiveV8) loadScript("pannelli-mobile.js");
    });
  });

  /* V8 usa due runtime distinti. Il cambio richiede un resize della finestra
     stabilizzato per 300 ms, non la sola variazione della media query.
     Anche un resize di pochi pixel deve caricare il runtime corretto. */
  var initialViewportWidth = window.innerWidth;
  var resizeTimer = 0;

  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (document.documentElement.getAttribute("data-edizione") !== "v8") return;
      if (responsiveQuery.matches === responsiveV8) return;
      if (window.innerWidth === initialViewportWidth) return;
      window.location.reload();
    }, 300);
  }, { passive: true });
})();
