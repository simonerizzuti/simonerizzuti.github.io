/* ==========================================================================
   Router e rendering del sito.
   Nessuna dipendenza: legge da data.js e scrive dentro #app.
   Le rotte sono in hash (#/progetti/valutazioni-estreme) così il sito
   funziona anche su un hosting statico senza riscritture lato server.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------- utils */

  function esc(v) {
    if (v === null || v === undefined) return "";
    return String(v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var state = {
    route: "/",
    menuOpen: false,
    filter: null,          // null = tutte le categorie
    lang: null             // null = non ancora scelta
  };

  var STORAGE_KEY = "riz-lang";

  function initialLang() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "it" || saved === "en") return saved;
    } catch (e) { /* localStorage non disponibile: si prosegue */ }
    var nav = (navigator.language || "it").slice(0, 2).toLowerCase();
    return nav === "it" ? "it" : "en";
  }

  function lang() { return state.lang || "it"; }
  function d() { return SITE_DATA[lang()]; }
  function t() { return UI[lang()]; }

  /* --------------------------------------------------------------- routing */

  function parts() { return state.route.split("/").filter(Boolean); }

  function current() {
    var p = parts();
    if (p.length === 0) return { page: "home" };
    if (p[0] === "progetti" && p[1]) return { page: "progetto", slug: p[1] };
    if (ROUTES.indexOf(p[0]) !== -1) return { page: p[0] };
    return { page: "404" };
  }

  function onePageMode() {
    var active = document.documentElement.getAttribute("data-variante");
    var query = new URLSearchParams(window.location.search).get("v");
    return active === "margini" || active === "ledgerly" || active === "v3" || active === "v4" ||
      (!active && (query === "03" || query === "2" || query === "3" || query === "4"));
  }

  function ledgerlyMode() {
    var active = document.documentElement.getAttribute("data-variante");
    return active === "ledgerly" || active === "v3" || active === "v4";
  }

  function v3Mode() {
    var active = document.documentElement.getAttribute("data-variante");
    return active === "v3" || active === "v4";
  }

  function v4Mode() {
    return document.documentElement.getAttribute("data-variante") === "v4";
  }

  function firstSentence(value) {
    var text = String(value || "").trim();
    var match = text.match(/^.*?[.!?](?:\s|$)/);
    return match ? match[0].trim() : text;
  }

  function projectListCaption(project) {
    var subtitle = project && project.subtitle;
    return document.documentElement.getAttribute("data-edizione") === "v8"
      ? String(subtitle || "").trim()
      : firstSentence(subtitle);
  }

  function iconArrowDown() {
    return '<svg class="l2-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  }

  function iconArrowUpRight() {
    return '<svg class="l2-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M7 17 17 7M8 7h9v9"/></svg>';
  }

  function iconExpandDiagonal() {
    return '<svg class="l2-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/></svg>';
  }

  /* La freccia del ritorno ai progetti, disegnata e non costruita con la
     geometria dei bordi: a riposo si vede la sola punta, al passaggio la
     asta cresce dalla punta e la freccia diventa intera. */
  function iconArrowLeft() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M11 18l-6-6 6-6"/>' +
      '<path class="go-asta" d="M5 12h14"/></svg>';
  }

  /* La stessa freccia al contrario, per il salto al progetto successivo. */
  function iconArrowRight() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M13 6l6 6-6 6"/>' +
      '<path class="go-asta" d="M5 12h14"/></svg>';
  }

  /* Le frecce dei grafici hanno la punta al centro del cerchio a riposo.
     L'asta cresce dal vertice solo al passaggio, senza spostare il controllo. */
  function iconFigureArrowLeft() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M15 18l-6-6 6-6"/>' +
      '<path class="go-asta" d="M9 12h14"/></svg>';
  }

  function iconFigureArrowRight() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 6l6 6-6 6"/>' +
      '<path class="go-asta" d="M1 12h14"/></svg>';
  }

  /* Gli attributi del ritorno ai progetti. Nella pagina unica della V5 la
     sezione si chiama l2-projects, come la usa la voce Progetti del menu;
     nelle varianti classiche si naviga all'indirizzo dei progetti. */
  function linkProgetti() {
    if (ledgerlyMode()) return 'class="go-progetti" href="#l2-projects" data-scroll="l2-projects"';
    return 'class="go-progetti" ' + sectionLink("progetti", "#/progetti");
  }

  function sectionLink(section, fallback) {
    if (!onePageMode()) return 'href="' + fallback + '"';
    return 'href="#v3-' + section + '" data-scroll="v3-' + section + '"';
  }

  function project() {
    var c = current();
    if (!c.slug) return null;
    var list = d().projects;
    for (var i = 0; i < list.length; i++) if (list[i].slug === c.slug) return list[i];
    return null;
  }

  function pageTitle() {
    var c = current(), ui = t();
    if (c.page === "home") return ui.titles.home;
    if (c.page === "progetto") { var p = project(); return p ? p.title : ui.titles.e404; }
    if (c.page === "404") return ui.titles.e404;
    return ui.titles[c.page];
  }

  /* ------------------------------------------------------------ componenti */

  function railNote(summary, inner) {
    return '<details data-note open>' +
             '<summary>' + esc(summary) + '</summary>' +
             '<div class="note-body">' + inner + '</div>' +
           '</details>';
  }

  /* Gli strumenti sotto al titolo della scheda, scritti per nome e non come
     logo. Un logo va riconosciuto, un nome si legge e basta, e sono gli stessi
     riquadretti che stavano nella pagina Profilo, tolta il 23 agosto 2026. */
  function strumenti(p) {
    var elenco = (p.tools || []).map(function (k) { return TOOLS[k]; })
                                .filter(Boolean);
    if (!elenco.length) return "";
    return '<span class="card-tools">' + elenco.map(function (s) {
      return '<span class="tool-chip">' + esc(s.label) + '</span>';
    }).join("") + '</span>';
  }

  function card(p) {
    var preview = p.images && p.images.length ? p.images[0] : null;
    var visual = preview
      ? '<span class="card-visual"><img src="' + esc(preview.src) + '" alt="' + esc(preview.alt) + '" loading="lazy" decoding="async"></span>'
      : '';
    return '<a class="card" href="#/progetti/' + esc(p.slug) + '">' +
             '<span class="card-kicker">' + esc(p.category) + '</span>' +
             '<span class="card-title">' + esc(p.title) + '</span>' +
             strumenti(p) +
             '<span class="card-sub">' + esc(p.subtitle) + '</span>' +
             '<span class="card-meta">' + esc(p.period) + ', ' + esc(p.status) + '</span>' +
             visual +
           '</a>';
  }

  function metrics(list) {
    return '<div data-metrics style="margin-top:28px;">' + list.map(function (m, i) {
      return '<div class="metric" data-anim style="animation-delay:' + (i * 60) + 'ms;">' +
               '<div class="metric-label">' + esc(m.label) + '</div>' +
               '<div class="metric-value">' + esc(m.value) + '</div>' +
               '<div class="metric-note">' + esc(m.note) + '</div>' +
             '</div>';
    }).join("") + '</div>';
  }

  /* ----------------------------------------------------------------- header */

  function renderHeader() {
    if (ledgerlyMode()) return renderLedgerlyHeader();
    var c = current(), ui = t();
    var keys = ["home", "percorso", "progetti", "contatti"];

    var links = keys.map(function (k, i) {
      if (onePageMode()) {
        return '<a class="nav-link" ' + sectionLink(k, k === "home" ? "#/" : "#/" + k) + '>' + esc(ui.nav[i]) + '</a>';
      }
      var active = c.page === k || (k === "progetti" && c.page === "progetto");
      return '<a class="nav-link" href="' + (k === "home" ? "#/" : "#/" + k) + '"' +
             (active ? ' aria-current="page"' : '') + '>' + esc(ui.nav[i]) + '</a>';
    }).join("");

    return '<header class="site-header">' +
      '<div data-shell>' +
        '<a class="wordmark" ' + sectionLink("home", "#/") + '>SIMONE RIZZUTI</a>' +
        '<nav class="nav-desk" data-navdesk aria-label="' + esc(ui.nav[0]) + '">' + links + '</nav>' +
        '<div class="header-tools">' +
          '<div class="lang" role="group" aria-label="' + esc(ui.langAria) + '">' +
            '<button type="button" class="lang-btn" data-lang="it" lang="it" aria-pressed="' + (lang() === "it") + '">IT</button>' +
            '<button type="button" class="lang-btn" data-lang="en" lang="en" aria-pressed="' + (lang() === "en") + '">EN</button>' +
          '</div>' +
          '<button type="button" class="menu-btn" data-navbtn data-action="menu" aria-expanded="' + state.menuOpen + '">' +
            esc(state.menuOpen ? ui.close : ui.menu) +
          '</button>' +
        '</div>' +
      '</div>' +
    '</header>';
  }

  function renderLedgerlyHeader() {
    var italian = lang() === "it";
    var labels = italian
      ? ["Home", "Progetti", "Esperienze", "Competenze", "Contatti"]
      : ["Home", "Projects", "Experience", "Skills", "Contact"];
    var ids = ["top", "projects", "experience", "skills", "contact"];
    var links = ids.map(function (id, i) {
      return '<li><a href="#l2-' + id + '" data-scroll="l2-' + id + '">' + esc(labels[i]) + '</a></li>';
    }).join("");
    var mobileLinks = ids.map(function (id, i) {
      return '<li><a href="#l2-' + id + '" data-scroll="l2-' + id + '" data-action="close-menu"><span>' + esc(labels[i]) + '</span></a></li>';
    }).join("");
    return '<header class="l2-header">' +
      '<nav class="l2-nav" aria-label="' + esc(italian ? "Navigazione principale" : "Main navigation") + '">' +
        '<a class="l2-mark" href="#l2-top" data-scroll="l2-top" aria-label="Simone Rizzuti">SR</a>' +
        '<ul class="l2-nav-links">' + links + '</ul>' +
        '<div class="l2-nav-actions">' +
          '<div class="l2-languages" role="group" aria-label="' + esc(t().langAria) + '">' +
            '<button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">EN</button>' +
            '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">IT</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="l2-menu-button" data-action="menu" aria-expanded="' + state.menuOpen + '" aria-label="' + esc(state.menuOpen ? t().close : t().menu) + '">' +
          '<span></span><span></span>' +
        '</button>' +
      '</nav>' +
      '<div class="l2-scroll-track" aria-hidden="true">' +
        (v3Mode() ? '' : '<span class="l2-scroll-progress"></span>') +
      '</div>' +
      (state.menuOpen ? '<div class="l2-mobile-menu"><ul>' + mobileLinks +
        '<li class="l2-mobile-lang"><button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">English</button>' +
        '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">Italiano</button></li>' +
      '</ul></div>' : '') +
    '</header>';
  }

  function renderOverlay() {
    if (ledgerlyMode()) return "";
    if (!state.menuOpen) return "";
    var c = current(), ui = t();
    var keys = ["home", "percorso", "progetti", "contatti"];
    var links = keys.map(function (k, i) {
      if (onePageMode()) {
        return '<a class="nav-link-m" ' + sectionLink(k, k === "home" ? "#/" : "#/" + k) +
               ' data-action="close-menu">' + esc(ui.nav[i]) + '</a>';
      }
      var active = c.page === k || (k === "progetti" && c.page === "progetto");
      return '<a class="nav-link-m" href="' + (k === "home" ? "#/" : "#/" + k) + '" data-action="close-menu"' +
             (active ? ' aria-current="page"' : '') + '>' + esc(ui.nav[i]) + '</a>';
    }).join("");

    return '<div class="overlay">' +
      '<div class="overlay-head">' +
        '<span class="overlay-title">' + esc(ui.menu) + '</span>' +
        '<button type="button" class="menu-btn" style="display:inline-flex;" data-action="menu">' + esc(ui.close) + '</button>' +
      '</div>' +
      '<nav class="overlay-nav">' + links + '</nav>' +
    '</div>';
  }

  function ledgerlySectionHeading(title) {
    return '<div class="l2-section-heading"><h2>' + esc(title) + '</h2></div>';
  }

  function ledgerlyProjectCard(p) {
    return '<article class="l2-project-card">' +
      '<p class="l2-overline">' + esc(p.category) + '</p>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p class="l2-project-description">' + esc(p.subtitle) + '</p>' +
      '<dl>' +
        '<div><dt>' + esc(lang() === "it" ? "Metodo" : "Methodology") + '</dt><dd>' + esc(firstSentence(p.approach)) + '</dd></div>' +
        '<div><dt>' + esc(lang() === "it" ? "Risultato" : "Result") + '</dt><dd>' + esc(firstSentence(p.results)) + '</dd></div>' +
      '</dl>' +
      '<div class="l2-tags">' + p.stack.slice(0, 4).map(function (tool) { return '<span>' + esc(tool) + '</span>'; }).join("") + '</div>' +
      '<div class="l2-card-links"><a href="#/progetti/' + esc(p.slug) + '">' + esc(lang() === "it" ? "Apri progetto" : "View project") + iconArrowUpRight() + '</a></div>' +
    '</article>';
  }

  function v3ProjectRow(p) {
    return '<article class="v3-project-row">' +
      '<a href="#/progetti/' + esc(p.slug) + '">' +
        '<div class="v3-project-main">' +
          '<p class="v3-project-overline"><span>' + esc(p.category) + '</span><span>' + esc(p.period) + '</span></p>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p class="v3-project-description">' + esc(p.subtitle) + '</p>' +
        '</div>' +
        '<div class="v3-project-meta">' +
          '<span class="v3-project-status">' + esc(p.status) + '</span>' +
          '<span class="v3-project-tools">' + esc(p.stack.slice(0, 3).join(" · ")) + '</span>' +
        '</div>' +
        '<span class="v3-project-open" aria-hidden="true">' + iconArrowUpRight() + '</span>' +
      '</a>' +
    '</article>';
  }

  function v4ProjectRow(p) {
    var isItalian = lang() === "it";
    var toolsLabel = isItalian ? "Strumenti" : "Tools";
    var isOngoing = p.status === "In lavorazione" || p.status === "In progress";
    var dPeriod = isOngoing
      ? p.period.replace(isItalian ? /,\s*in corso$/i : /,\s*ongoing$/i, "")
      : p.period;
    var dStatus = isOngoing ? (isItalian ? "In corso" : "Ongoing") : p.status;
    return '<article class="v4-project-row">' +
      '<a href="#/progetti/' + esc(p.slug) + '">' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p class="v4-project-subtitle">' + esc(p.subtitle) + '</p>' +
        '<div class="v4-project-tags"><span class="v4-tools-label">' + esc(toolsLabel) + ': </span>' +
          p.stack.map(function (tool) { return '<span>' + esc(tool) + '</span>'; }).join("") +
        '</div>' +
        '<p class="v4-project-category">' + esc(p.category) + '</p>' +
        '<p class="v4-project-period"><span class="v4-meta-default">' + esc(p.period) + '</span><span class="v4-meta-d">' + esc(dPeriod) + '</span></p>' +
        '<div class="v4-project-state"><span class="v4-meta-default">' + esc(p.status) + '</span><span class="v4-meta-d">' + esc(dStatus) + '</span><span aria-hidden="true">' + iconArrowUpRight() + '</span></div>' +
      '</a>' +
    '</article>';
  }

  /* ------------------------------------------------------------------ G
     Le quattro proposte per riprogettare Progetti selezionati dentro G.
     Il pulsante Base del selettore riporta la composizione identica a H. */

  function gStatoPeriodo(p, italian) {
    var inCorso = p.status === "In lavorazione" || p.status === "In progress";
    /* Per la tesi previdenza la data esce e resta la sola dicitura In corso,
       come voluto da Simone. Il progetto è in corso senza mese dichiarato. */
    var senzaData = p.slug === "previdenza-vs-etf";
    return {
      periodo: senzaData ? "" : (inCorso ? p.period.replace(italian ? /,\s*in corso$/i : /,\s*ongoing$/i, "") : p.period),
      stato: inCorso ? (italian ? "In corso" : "Ongoing") : p.status
    };
  }

  /* La tendina Ordina per data, allineata al titolo della sezione in G.
     La chiave preferisce la data di ultimo aggiornamento del progetto in
     forma ISO, che porta anche il giorno, e ripiega sul periodo scritto per
     esteso quando manca. Chi non si lascia leggere resta al suo posto. */
  function gChiaveData(p) {
    /* La tesi previdenza, senza mese e ancora in corso, conta come la più
       recente di tutte, scelta di Simone. Nel verso opposto finisce in coda. */
    if (p.slug === "previdenza-vs-etf") return Infinity;
    var iso = String(p.aggiornamento || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (iso) return Number(iso[1]) * 372 + Number(iso[2]) * 31 + Number(iso[3]);
    var mesi = {
      gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
      luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
      january: 1, february: 2, march: 3, april: 4, june: 6, july: 7,
      august: 8, september: 9, october: 10, november: 11, december: 12
    };
    var testo = String(p.period || "").toLowerCase();
    var mese = 0;
    var nome;
    for (nome in mesi) {
      if (testo.indexOf(nome) !== -1) { mese = mesi[nome]; break; }
    }
    var anno = parseInt((testo.match(/[0-9]{4}/) || [])[0], 10);
    return (anno || 0) * 12 + mese;
  }

  function gOrdine(italian) {
    var valore = state.gOrdine || "recente";
    return '<label class="g-ordine">' +
      '<span class="g-ordine-etichetta">' + esc(italian ? "Ordina per data" : "Sort by date") + '</span>' +
      '<select class="g-ordine-menu" data-g-ordine>' +
        '<option value="recente"' + (valore === "recente" ? " selected" : "") + '>' + esc(italian ? "Dal pi\u00f9 recente" : "Newest first") + '</option>' +
        '<option value="vecchio"' + (valore === "vecchio" ? " selected" : "") + '>' + esc(italian ? "Dal meno recente" : "Oldest first") + '</option>' +
      '</select>' +
    '</label>';
  }

  /* L'elenco dei progetti nell'ordine mostrato, quello della tendina Ordina.
     Serve alla lista e anche alla navigazione precedente e successivo, che
     deve seguire la stessa sequenza. */
  function gProgettiOrdinati(projects) {
    return projects.slice().sort(function (a, b) {
      var chiaveA = gChiaveData(a);
      var chiaveB = gChiaveData(b);
      return state.gOrdine === "vecchio" ? chiaveA - chiaveB : chiaveB - chiaveA;
    });
  }

  function gChips(p, italian) {
    var toolsLabel = italian ? "Strumenti" : "Tools";
    return '<div class="v4-project-tags"><span class="v4-tools-label">' + esc(toolsLabel) + ': </span>' +
      p.stack.map(function (tool) { return '<span>' + esc(tool) + '</span>'; }).join("") +
      '</div>';
  }

  function gProjectList(layout, projects, italian) {
    projects = gProgettiOrdinati(projects);
    if (layout === "a") {
      return '<div class="gp-a-list">' + projects.map(function (p, i) {
        var m = gStatoPeriodo(p, italian);
        return '<a class="gp-a-row" href="#/progetti/' + esc(p.slug) + '">' +
          '<span class="gp-a-num">' + (i < 9 ? "0" : "") + (i + 1) + '</span>' +
          '<span class="gp-a-main">' +
            '<span class="gp-a-cat">' + esc(p.category) + '</span>' +
            '<h3>' + esc(p.title) + '</h3>' +
            '<span class="gp-a-tools">' + p.stack.map(esc).join(" · ") + '</span>' +
          '</span>' +
          '<span class="gp-a-meta">' +
            '<span class="gp-a-periodo">' + esc(m.periodo) + '</span>' +
            '<span class="gp-a-stato">' + esc(m.stato) + iconArrowUpRight() + '</span>' +
          '</span>' +
        '</a>';
      }).join("") + '</div>';
    }
    if (layout === "b") {
      return '<div class="gp-b-grid">' + projects.map(function (p) {
        var m = gStatoPeriodo(p, italian);
        return '<a class="gp-b-card" href="#/progetti/' + esc(p.slug) + '">' +
          '<span class="gp-b-head"><span class="gp-b-cat">' + esc(p.category) + '</span><span aria-hidden="true">' + iconArrowUpRight() + '</span></span>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p class="gp-b-sub">' + esc(firstSentence(p.subtitle)) + '</p>' +
          gChips(p, italian) +
          '<span class="gp-b-foot"><span>' + esc(m.periodo) + '</span><span>' + esc(m.stato) + '</span></span>' +
        '</a>';
      }).join("") + '</div>';
    }
    if (layout === "c") {
      return '<div class="gp-c-list">' + projects.map(function (p, i) {
        var m = gStatoPeriodo(p, italian);
        return '<a class="gp-c-row" href="#/progetti/' + esc(p.slug) + '">' +
          '<span class="gp-c-num">' + (i < 9 ? "0" : "") + (i + 1) + '</span>' +
          '<span class="gp-c-main">' +
            '<h3>' + esc(p.title) + '</h3>' +
            '<span class="gp-c-rivelazione">' + gChips(p, italian) + '</span>' +
          '</span>' +
          '<span class="gp-c-meta"><span>' + esc(p.category) + '</span><span>' + esc(m.periodo) + ' / ' + esc(m.stato) + '</span></span>' +
        '</a>';
      }).join("") + '</div>';
    }
    if (layout === "d") {
      var primo = projects[0];
      var resto = projects.slice(1);
      var md = gStatoPeriodo(primo, italian);
      return '<div class="gp-d">' +
        '<a class="gp-d-evidenza" href="#/progetti/' + esc(primo.slug) + '">' +
          '<span class="gp-b-cat">' + esc(primo.category) + '</span>' +
          '<h3>' + esc(primo.title) + '</h3>' +
          '<p class="gp-d-sub">' + esc(firstSentence(primo.subtitle)) + '</p>' +
          gChips(primo, italian) +
          '<span class="gp-b-foot"><span>' + esc(md.periodo) + '</span><span>' + esc(md.stato) + iconArrowUpRight() + '</span></span>' +
        '</a>' +
        '<div class="gp-d-resto">' + resto.map(function (p) {
          var m = gStatoPeriodo(p, italian);
          return '<a class="gp-d-riga" href="#/progetti/' + esc(p.slug) + '">' +
            '<span class="gp-b-cat">' + esc(p.category) + '</span>' +
            '<h3>' + esc(p.title) + '</h3>' +
            '<span class="gp-c-meta"><span>' + esc(m.periodo) + ' / ' + esc(m.stato) + '</span><span aria-hidden="true">' + iconArrowUpRight() + '</span></span>' +
          '</a>';
        }).join("") + '</div>' +
      '</div>';
    }
    if (layout === "e") {
      return '<div class="gp-e-list">' + projects.map(function (p) {
        var m = gStatoPeriodo(p, italian);
        return '<a class="gp-e-riga" href="#/progetti/' + esc(p.slug) + '">' +
          '<span class="gp-b-cat">' + esc(p.category) + '</span>' +
          '<span class="gp-e-titolo' + (p.slug === "eviso-analisi-bilancio" ? ' gp-e-titolo-eviso' : '') + '"><h3>' + esc(p.title) + '</h3></span>' +
          '<span class="gp-e-strumenti">' + gChips(p, italian) + '</span>' +
          '<span class="gp-e-meta"><span>' + (m.periodo ? esc(m.periodo) + " / " : "") + esc(m.stato) + '</span><span aria-hidden="true">' + iconArrowUpRight() + '</span></span>' +
          '<span class="gp-e-aperta"><span class="gp-e-interno">' +
            '<p class="gp-b-sub">' + esc(projectListCaption(p)) + '</p>' +
            gChips(p, italian) +
            '<span class="gp-e-vai"><span>' + esc(italian ? "Apri la scheda completa" : "Open full project") + '</span>' + iconArrowUpRight() + '</span>' +
          '</span></span>' +
        '</a>';
      }).join("") + '</div>';
    }
    return "";
  }

  function usesMobileExperienceSummary(entry) {
    return window.matchMedia("(max-width: 767px)").matches &&
      Array.isArray(entry.mobileBullets) && entry.mobileBullets.length;
  }

  function experienceSummaryBullets(entry) {
    if (!window.matchMedia("(max-width: 767px)").matches &&
        Array.isArray(entry.desktopBullets) && entry.desktopBullets.length) {
      return entry.desktopBullets;
    }
    if (usesMobileExperienceSummary(entry)) return entry.mobileBullets;
    return entry.bullets;
  }

  function experienceDetail(entry, className) {
    if (experienceSummaryBullets(entry) !== entry.bullets) return "";
    return '<p' + (className ? ' class="' + esc(className) + '"' : '') + '>' + esc(entry.detail) + '</p>';
  }

  function experienceBulletList(entry) {
    var bullets = experienceSummaryBullets(entry);
    if (!bullets || !bullets.length) return "";
    return '<ul class="experience-bullets">' + bullets.map(function (item) {
      return '<li>' + esc(item) + '</li>';
    }).join("") + '</ul>';
  }

  function ledgerlyTimeline(title, entries) {
    return '<div class="l2-timeline"><h3>' + esc(title) + '</h3><ol>' + entries.map(function (entry, i) {
      return '<li' + (i < entries.length - 1 ? ' class="l2-has-next"' : '') + '>' +
        '<span class="l2-dot" aria-hidden="true"></span>' +
        '<p class="l2-period">' + esc(entry.period) + '</p>' +
        '<h4>' + esc(entry.role) + '</h4>' +
        '<p class="l2-institution">' + esc(entry.org) + '</p>' +
        experienceDetail(entry, "l2-entry-description") +
        experienceBulletList(entry) +
      '</li>';
    }).join("") + '</ol></div>';
  }

  function experienceAccordionItem(entry, groupName, index, expanded) {
    var detailId = groupName + "-" + index + "-detail";
    return '<article class="exp-accordion-item">' +
      '<button type="button" class="exp-accordion-summary" data-action="experience-toggle" aria-expanded="' + String(expanded) + '" aria-controls="' + esc(detailId) + '">' +
        '<span class="exp-node" aria-hidden="true"></span>' +
        '<span class="exp-period">' + esc(entry.period) + '</span>' +
        '<span class="exp-heading"><strong>' + esc(entry.role) + '</strong><span>' + esc(entry.org) + '</span></span>' +
        '<span class="exp-toggle" aria-hidden="true"><span></span><span></span></span>' +
      '</button>' +
      '<div class="exp-accordion-detail" id="' + esc(detailId) + '"' + (expanded ? '' : ' hidden') + '>' + experienceDetail(entry) + experienceBulletList(entry) + '</div>' +
    '</article>';
  }

  function experienceAColumn(title, entries, groupName, compact) {
    return '<div class="exp-a-column' + (compact ? ' is-compact' : '') + '">' +
      '<h3>' + esc(title) + '</h3>' +
      '<div class="exp-a-stack">' + entries.map(function (entry, i) {
        return experienceAccordionItem(entry, groupName, i, !compact && i === 0);
      }).join("") + '</div>' +
    '</div>';
  }

  function experienceALayout(jobs, education, italian) {
    return '<div class="exp-a-layout">' +
      experienceAColumn(italian ? "Esperienze professionali" : "Work Experience", jobs, "exp-a-work", false) +
      experienceAColumn(italian ? "Formazione" : "Education", education, "exp-a-education", true) +
    '</div>';
  }

  function experienceBChoice(entry, groupName, index, selected) {
    var panelId = "exp-b-" + groupName + "-" + index;
    return '<button type="button" class="exp-b-choice" data-exp-b-choice="' + esc(panelId) + '">' +
      '<span class="exp-b-period">' + esc(entry.period) + '</span>' +
      '<span class="exp-b-choice-copy"><strong>' + esc(entry.role) + '</strong><span>' + esc(entry.org) + '</span></span>' +
    '</button>';
  }

  function experienceBPanel(entry, groupName, index, label, selected) {
    var panelId = "exp-b-" + groupName + "-" + index;
    return '<article class="exp-b-panel" data-exp-b-panel="' + esc(panelId) + '">' +
      '<p class="exp-b-label">' + esc(label) + '</p>' +
      '<p class="exp-b-panel-period">' + esc(entry.period) + '</p>' +
      '<h3>' + esc(entry.role) + '</h3>' +
      '<p class="exp-b-org">' + esc(entry.org) + '</p>' +
      experienceDetail(entry, "exp-b-description") + experienceBulletList(entry) +
    '</article>';
  }

  function experienceBLayout(jobs, education, italian) {
    var workLabel = italian ? "Esperienze professionali" : "Work Experience";
    var educationLabel = italian ? "Formazione" : "Education";
    var activePanel = document.documentElement.getAttribute("data-exp-b-active");
    if (!/^exp-b-(work|education)-[0-2]$/.test(activePanel || "")) {
      activePanel = "exp-b-work-0";
      document.documentElement.setAttribute("data-exp-b-active", activePanel);
    }
    var choices = '<div class="exp-b-group"><h3>' + esc(workLabel) + '</h3>' + jobs.map(function (entry, i) {
      return experienceBChoice(entry, "work", i, activePanel === "exp-b-work-" + i);
    }).join("") + '</div>' +
      '<div class="exp-b-group"><h3>' + esc(educationLabel) + '</h3>' + education.map(function (entry, i) {
        return experienceBChoice(entry, "education", i, activePanel === "exp-b-education-" + i);
      }).join("") + '</div>';
    var panels = jobs.map(function (entry, i) {
      return experienceBPanel(entry, "work", i, workLabel, i === 0);
    }).join("") + education.map(function (entry, i) {
      return experienceBPanel(entry, "education", i, educationLabel, false);
    }).join("");
    return '<div class="exp-b-layout"><nav class="exp-b-rail" aria-label="' + esc(italian ? "Seleziona un'esperienza" : "Select an experience") + '">' + choices + '</nav>' +
      '<div class="exp-b-stage" aria-live="polite">' + panels + '</div></div>';
  }

  function experienceCEducationItem(entry) {
    return '<article class="exp-c-education-item"><span class="exp-c-node" aria-hidden="true"></span>' +
      '<p class="exp-period">' + esc(entry.period) + '</p><h4>' + esc(entry.role) + '</h4>' +
      '<p class="exp-c-org">' + esc(entry.org) + '</p>' + experienceDetail(entry, "exp-c-description") + experienceBulletList(entry) + '</article>';
  }

  function experienceCLayout(jobs, education, italian) {
    return '<div class="exp-c-layout"><div class="exp-c-work"><h3>' + esc(italian ? "Esperienze professionali" : "Work Experience") + '</h3>' +
      '<div class="exp-c-work-stack">' + jobs.map(function (entry, i) {
        return experienceAccordionItem(entry, "exp-c-work", i, i === 0);
      }).join("") + '</div></div>' +
      '<div class="exp-c-education"><h3>' + esc(italian ? "Formazione" : "Education") + '</h3>' +
      '<div class="exp-c-education-track">' + education.map(experienceCEducationItem).join("") + '</div></div></div>';
  }

  function experiencePrototypeLayout(mode, jobs, education, italian) {
    if (mode === "b" || mode === "h" || mode === "g") return experienceBLayout(jobs, education, italian);
    if (mode === "c") return experienceCLayout(jobs, education, italian);
    return experienceALayout(jobs, education, italian);
  }

  function viewLedgerlyPage() {
    var data = d();
    var italian = lang() === "it";
    var v3 = v3Mode();
    var v4 = v4Mode();
    var projects = data.projects.slice();
    // I progetti sono ordinati dal più recente: aggiornando data.js, la Hero
    // riprende automaticamente il primo elemento senza markup dedicato.
    var latestProject = data.projects[0];
    var latestTitle = latestProject ? (latestProject.shortTitle || latestProject.title.split(":")[0]) : "";
    var heroLead = italian
      ? "Laureato magistrale in Economia e Finanza presso l'Università Ca' Foscari di Venezia, dopo un semestre di studi al Geneva Graduate Institute."
      : firstSentence(data.intro.meta);
    var heroLeadHtml = v3
      ? (italian
        ? esc("Laureato magistrale in Economia e Finanza all'Università Ca' Foscari di Venezia,") +
          '<br>' + esc("dopo un semestre di studi presso il Geneva Graduate Institute.")
        : esc("Master’s graduate in Economics and Finance from Ca’ Foscari University of Venice,") +
          '<br>' + esc("with a semester abroad at the Geneva Graduate Institute."))
      : esc(heroLead);
    var heroDetail = italian
      ? (v3
        ? "Il mio percorso di studi si è concentrato sull'analisi aziendale, sullo studio dei mercati e sulla regolamentazione finanziaria, con particolare interesse all'integrazione di modelli quantitativi e di intelligenza artificiale."
        : "Il mio percorso di studi si è concentrato sull'analisi aziendale, sullo studio dei mercati e sulla regolamentazione finanziaria, con particolare interesse all'integrazione di modelli quantitativi e di intelligenza artificiale.")
      : String(data.intro.meta || "").slice(heroLead.length).trim();
    var currentCopy = italian
      ? "Tesi magistrale sulla scelta tra fondo pensione ed ETF per il lavoratore italiano."
      : "Master's thesis comparing a pension fund with an ETF.";
    var experienceMode = v4 ? document.documentElement.getAttribute("data-experience-mode") : "e";
    var experiencePrototype = ["a", "b", "c", "h", "g"].indexOf(experienceMode) !== -1;
    var jobs = (experiencePrototype
      ? [data.experience[6], data.experience[2], data.experience[3], data.experience[5]]
      : [data.experience[6], data.experience[2], data.experience[3]]).filter(Boolean);
    var education = (experiencePrototype
      ? [data.experience[0], data.experience[1], data.experience[4]]
      : [data.experience[0], data.experience[4]]).filter(Boolean);
    var email = data.contact.filter(function (item) { return item.label === "Email"; })[0];
    var linkedin = data.contact.filter(function (item) { return item.label === "LinkedIn"; })[0];
    var github = data.contact.filter(function (item) { return item.label === "GitHub"; })[0];
    /* Il CV si riconosce dal percorso e non dall'etichetta, che cambia con la
       lingua. Se manca, il comando resta la scritta spenta di prima. */
    var cv = data.contact.filter(function (item) { return item.url && item.url.indexOf("cv/") === 0; })[0];
    var projectTitle = italian ? "Progetti" : "Projects";
    var experienceTitle = italian
      ? (experienceMode === "h" || experienceMode === "g" ? "Esperienze e formazione" : "Esperienze professionali e formazione")
      : "Experience & Education";
    var skillsTitle = italian ? "Competenze e strumenti" : "Skills & Tools";
    var contactTitle = italian ? "Contatti" : "Let’s get in touch";
    var openValue = italian ? "Da ottobre 2026" : "From October 2026";
    var groups = italian ? [
      { title: "Finanza e metodi quantitativi", items: ["Analisi di bilancio", "Valutazione d'impresa", "Equity research", "Portafoglio e gestione del rischio", "Econometria applicata", "Dati panel e serie storiche", "Forecasting"] },
      { title: "Strumenti e software", items: ["Office", "Excel", "Python", "R", "Bloomberg", "Morningstar", "JustETF", "Claude Code", "Codex", "Obsidian"] },
      { title: "Lingue", items: ["Italiano madrelingua", "Inglese C1 - IELTS (7)", "Spagnolo B1"] }
    ] : [
      { title: "Finance & Quantitative Methods", items: ["Financial Statement Analysis", "Company Valuation", "Equity Research", "Portfolio & Risk Management", "Applied Econometrics", "Panel Data & Time Series", "Forecasting"] },
      { title: "Tools & Softwares", items: ["Office", "Excel", "Python", "R", "Bloomberg", "Morningstar", "JustETF", "Claude Code", "Codex", "Obsidian"] },
      { title: "Languages", items: ["Italian - Native", "English C1 - IELTS (7)", "Spanish B1"] }
    ];
    var heroPanel = v3 ? "" :
      '<aside class="l2-hero-panel" aria-label="' + esc(italian ? "Aggiornamenti del portfolio" : "Portfolio updates") + '">' +
        '<a class="l2-latest-project" href="#/progetti/' + esc(latestProject.slug) + '">' +
          '<span class="l2-panel-heading"><span>' + esc(italian ? "Ultimo progetto" : "Latest project") + '</span>' + iconArrowUpRight() + '</span>' +
          '<strong class="l2-panel-title">' + esc(latestTitle) + '</strong>' +
          '<span class="l2-panel-copy">' + esc(firstSentence(latestProject.subtitle)) + '</span>' +
        '</a>' +
        '<div class="l2-current-project">' +
          '<p class="l2-panel-heading">' + esc(italian ? "Progetto in corso" : "Current project") + '</p>' +
          '<p class="l2-panel-copy l2-current-copy">' + esc(currentCopy) + '</p>' +
        '</div>' +
        '<a class="l2-availability" href="#l2-contact" data-scroll="l2-contact">' +
          '<p class="l2-panel-heading"><span>' + esc(italian ? "Disponibilità" : "Availability") + '</span>' + iconArrowUpRight() + '</p>' +
          '<p class="l2-availability-value"><span aria-hidden="true"></span><strong>' + esc(openValue) + '</strong></p>' +
        '</a>' +
      '</aside>';
    var gLayout = (v4 && document.documentElement.getAttribute("data-experience-mode") === "g")
      ? (document.documentElement.getAttribute("data-g-layout") || "")
      : "";
    var projectsHeading = gLayout
      ? '<div class="l2-section-heading g-heading-con-ordine"><h2>' + esc(projectTitle) + '</h2>' + gOrdine(italian) + '</div>'
      : ledgerlySectionHeading(projectTitle);
    var projectList = v4
      ? (gLayout
        ? gProjectList(gLayout, projects, italian)
        : '<div class="v4-project-list">' + projects.map(v4ProjectRow).join("") + '</div>')
      : v3
      ? '<div class="v3-project-list">' + projects.map(v3ProjectRow).join("") + '</div>'
      : '<div class="l2-project-grid">' + projects.map(ledgerlyProjectCard).join("") + '</div>';

    /* La V7 è la V6 con la Hero editoriale copiata esattamente dalla prova
       H1: il nome occupa tutta la larghezza, il primo periodo resta da solo e
       il secondo va a capo in un punto fisso, prima della chiusa. V5 e V6
       conservano la loro Hero. */
    var heroVariante = ["v7", "v8"].indexOf(document.documentElement.getAttribute("data-edizione")) !== -1 ? "a" : "";
    var heroLeadFinale = heroLeadHtml;
    var heroDetailFinale = heroDetail ? esc(heroDetail) : "";
    if (heroVariante === "a") {
      heroLeadFinale = italian
        ? esc("Laureato magistrale in Economia e Finanza all'Università Ca' Foscari di Venezia") + '<br>' + esc("Commerciale Retail, Banca Sella, Torino")
        : esc("MSc in Economics and Finance, Ca' Foscari University of Venice") + '<br>' + esc("Retail Banker, Banca Sella, Turin");
      if (heroDetail) {
        heroDetailFinale = italian
          ? esc("Il mio percorso di studi si è concentrato sull'analisi aziendale, sullo studio dei mercati e") + '<br>' + esc("sulla regolamentazione finanziaria, con particolare interesse all'integrazione di") + '<br>' + esc("modelli quantitativi e di intelligenza artificiale.")
          : esc("My studies focused on corporate analysis, financial markets and financial") + '<br>' + esc("regulation, with a particular interest in combining quantitative models with AI.");
      }
    }

    /* Immagine fornita da Simone, conservata nel suo rapporto originale.
       Il viewBox termina sulla baseline della nuova fonte (y=638), escludendo
       la fascia sotto il basamento dalla resa, senza cambiare il PNG. */
    var heroSkyline = document.documentElement.getAttribute("data-edizione") === "v8"
      ? '<svg class="v8-hero-skyline" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
          '<svg class="v8-hero-panorama" x="6%" y="0" width="94%" height="100%" viewBox="0 140 2172 498" preserveAspectRatio="xMaxYMax meet">' +
            '<image href="assets/venezia-skyline-v3.png" x="0" y="0" width="2172" height="724"/>' +
          '</svg>' +
          '<line x1="0" y1="100%" x2="100%" y2="100%" stroke="currentColor" stroke-width="1" opacity="0.24"/>' +
        '</svg>'
      : '';
    return '<section id="l2-top" class="l2-hero">' +
      heroSkyline +
      '<div class="l2-hero-layout">' +
        '<div class="l2-hero-intro">' +
          '<div class="l2-hero-meta">' +
            '<p class="l2-kicker">' + esc("Portfolio") + '</p>' +
            '<p class="l2-graduation">' +
              '<span class="l2-graduation-label">' + esc(italian ? "Laureato a " : "Graduated ") + '</span>' +
              '<time datetime="2026-10">' + esc(italian ? "ottobre 2026" : "October 2026") + '</time>' +
            '</p>' +
          '</div>' +
          '<h1>' + esc(data.person.name) + '</h1>' +
          '<div class="l2-hero-copy">' +
            '<p class="l2-hero-lead">' + heroLeadFinale + '</p>' +
            (heroDetail ? '<p class="l2-hero-detail">' + heroDetailFinale + '</p>' : '') +
          '</div>' +
          '<div class="l2-hero-actions">' +
            '<a class="l2-primary" href="#l2-projects" data-scroll="l2-projects">' + esc(italian ? "Vedi progetti" : "View projects") + iconArrowDown() + '</a>' +
            '<a class="l2-secondary" href="#l2-contact" data-scroll="l2-contact">' + esc(italian ? "Contatti" : "Contact") + '</a>' +
          '</div>' +
        '</div>' +
        heroPanel +
      '</div>' +
      (v3 ? '' : '<div class="l2-hero-bottom"><a class="l2-scroll-cue" href="#l2-projects" data-scroll="l2-projects">' + esc(italian ? "Progetti" : "Projects") + ' <span aria-hidden="true">↓</span></a></div>') +
    '</section>' +
    '<section id="l2-projects" class="l2-section">' + projectsHeading +
      projectList +
    '</section>' +
    '<section id="l2-experience" class="l2-section">' + ledgerlySectionHeading(experienceTitle) +
      (experiencePrototype
        ? experiencePrototypeLayout(experienceMode, jobs, education, italian)
        : '<div class="l2-experience-grid">' +
            ledgerlyTimeline(italian ? "Esperienze professionali" : "Work Experience", jobs) +
            ledgerlyTimeline(italian ? "Formazione" : "Education", education) +
          '</div>') +
    '</section>' +
    '<section id="l2-skills" class="l2-section">' + ledgerlySectionHeading(skillsTitle) +
      '<div class="l2-skills-grid">' + groups.map(function (group) {
        return '<div><h3>' + esc(group.title) + '</h3><ul>' + group.items.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join("") + '</ul></div>';
      }).join("") + '</div>' +
    '</section>' +
    '<section id="l2-contact" class="l2-contact">' +
      '<div class="l2-contact-inner"><h2>' + esc(contactTitle) + '</h2>' +
      '<div class="l2-contact-actions"><a class="l2-primary" href="' + esc(email.url) + '">' + esc(email.value) + '</a>' +
      '<a class="l2-secondary" href="' + esc(linkedin.url) + '" target="_blank" rel="noopener noreferrer">LinkedIn' + iconArrowUpRight() + '</a>' +
      '<a class="l2-secondary" href="' + esc(github.url) + '" target="_blank" rel="noopener noreferrer">GitHub' + iconArrowUpRight() + '</a>' +
      (cv
        ? '<a class="l2-text-action" href="' + esc(cv.url) + '" download>' + esc(italian ? "Scarica CV" : "Download CV") + '</a>'
        : '<span class="l2-text-action" aria-disabled="true">' + esc(italian ? "Scarica CV" : "Download CV") + '</span>') + '</div></div>' +
      '<footer class="l2-footer"><div><p>© 2026 Simone Rizzuti</p><p>MSc Economics &amp; Finance</p></div></footer>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ home */

  function viewHome() {
    var data = d(), ui = t();
    var featured = data.projects.filter(function (p) { return p.featured; });

    return '<section class="section-hero rule-bottom">' +
      '<div data-rail>' +
        '<div class="rail-label" data-anim style="animation-delay:0ms;">' +
          '<span>' + esc(data.person.city) + ', IT</span>' +
          '<span>' + esc(data.person.grad) + '</span>' +
        '</div>' +
        '<div>' +
          '<h1 class="display h-hero" data-anim style="animation-delay:60ms; margin-bottom:20px;">' + esc(data.person.name) + '</h1>' +
          '<p class="measure" data-anim style="animation-delay:120ms;">' + esc(data.intro.p1) + '</p>' +
          '<p class="measure muted" data-anim style="animation-delay:180ms; margin-top:14px;">' + esc(data.intro.p2) + '</p>' +
          '<div class="cta-row" data-anim style="animation-delay:240ms;">' +
            '<a class="btn btn-solid" ' + sectionLink("progetti", "#/progetti") + '>' + esc(ui.viewProjects) + '</a>' +
            '<a class="btn btn-ghost" ' + sectionLink("contatti", "#/contatti") + '>' + esc(ui.contactCta) + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section rule-bottom home-projects">' +
      '<div data-rail class="home-projects-layout">' +
        '<div data-side class="home-projects-intro">' +
          '<div class="rail-label"><span class="up">' + esc(ui.selected) + '</span></div>' +
          railNote(ui.sources, esc(data.intro.sources)) +
        '</div>' +
        '<div class="home-projects-list">' +
          '<div data-grid3>' + featured.map(card).join("") + '</div>' +
          '<p class="all-projects"><a ' + sectionLink("progetti", "#/progetti") + '>' + esc(ui.allProjects) + ' (' + data.projects.length + ')</a></p>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* La pagina Profilo e' stata tolta il 23 agosto 2026, per decisione di Simone.
     Il testo che c'era, i nove riquadretti Strumenti e il blocco Lingue stanno
     nel registro di git e nella voce di log di quel giorno. */

  /* -------------------------------------------------------------- percorso */

  function viewPercorso() {
    var data = d(), ui = t();
    var heading = onePageMode() ? "h2" : "h1";

    return '<section class="section-page">' +
      '<' + heading + ' class="display h-page" style="margin-bottom:32px;">' + esc(ui.background) + '</' + heading + '>' +
      '<ol>' + data.experience.map(function (e) {
        var highlights = e.highlights ? '<ul class="tl-highlights">' + e.highlights.map(function (item) {
          return '<li><strong>' + esc(item[0]) + ':</strong> ' + esc(item[1]) + '</li>';
        }).join("") + '</ul>' : '';
        var thesis = e.thesis ? '<p class="measure tl-thesis">' + esc(e.thesis) + '</p>' : '';
        return '<li class="tl-item" data-tl>' +
          '<div class="tl-period"><span>' + esc(e.period) + '</span></div>' +
          '<div>' +
            '<h2 class="display h-card">' + esc(e.role) + '</h2>' +
            '<p class="tl-org">' + esc(e.org) + '</p>' +
            '<p class="measure">' + esc(e.detail) + '</p>' +
            highlights +
            thesis +
            '<p class="tl-note">' + esc(e.note) + '</p>' +
          '</div>' +
        '</li>';
      }).join("") + '</ol>' +
    '</section>';
  }

  /* -------------------------------------------------------------- progetti */

  function viewProgetti() {
    var data = d(), ui = t();
    var heading = onePageMode() ? "h2" : "h1";

    var cats = [];
    data.projects.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });

    var buttons = [{ label: ui.all, value: null }]
      .concat(cats.map(function (c) { return { label: c, value: c }; }))
      .map(function (o) {
        var active = state.filter === o.value;
        return '<button type="button" class="filter-btn" data-filter="' + esc(o.value === null ? "" : o.value) + '"' +
               ' aria-pressed="' + active + '">' + esc(o.label) + '</button>';
      }).join("");

    var shown = data.projects.filter(function (p) {
      return state.filter === null || p.category === state.filter;
    });

    return '<section class="section-page">' +
      '<' + heading + ' class="display h-page" style="margin-bottom:20px;">' + esc(ui.projects) + '</' + heading + '>' +
      '<div class="filter-row" role="group" aria-label="' + esc(ui.filterAria) + '">' + buttons + '</div>' +
      '<div data-grid3>' + shown.map(card).join("") + '</div>' +
    '</section>';
  }

  /* -------------------------------------------------- scheda di un progetto */

  /* I grafici che portano il messaggio del progetto. Uno di solito, pochi quando
     la storia ha più passaggi: premessa, risultato, episodi.
     Mai una galleria: ogni grafico deve dire una cosa che gli altri non dicono.

     Quando sono più d'uno scorrono di lato, non si impilano. Impilati occupano
     mezza pagina e nessuno arriva in fondo; affiancati alla pari sarebbero
     illeggibili, perché un grafico largo il doppio dell'altezza, ridotto a un
     terzo di colonna, perde le etichette degli assi.

     Qui il grafico attivo sta al centro e i vicini si affacciano dai lati,
     sbiaditi: si capisce che ce ne sono altri senza doverlo scrivere. L'altezza
     è legata a quella della finestra, così il blocco si vede tutto senza
     scorrere anche su uno schermo basso.
     La scheda può usare `image` per uno solo o `images` per un elenco. */
  function figura(p, ui) {
    var elenco = p.images || (p.image ? [p.image] : []);
    if (!elenco.length) return "";

    var multiplo = elenco.length > 1;

    var linguette = !multiplo ? "" :
      '<div class="figure-tabs figure-tabs--dots" role="tablist" aria-label="' + esc(ui.figuresLabel || ui.figureLabel) + '"' +
        ' style="--figure-dot-start: ' + (4 * elenco.length + 14) + 'px; --figure-liquid-offset: 0px; --figure-liquid-width: 8px">' +
        elenco.map(function (im, i) {
          return '<button type="button" class="figure-tab" role="tab" data-fig="' + i + '"' +
                 ' aria-selected="' + (i === 0) + '" aria-label="' +
                 esc((ui.figureLabel || "Figure") + " " + (i + 1) + ": " + (im.tab || im.caption.split(".")[0])) + '"' +
                 ' style="--figure-dot-left: ' + (4 * elenco.length + 14 - 8 * i) + 'px"></button>';
        }).join("") +
      '</div>';

    // Le frecce vivono dentro la cornice del zoom, quindi nascono prima
    // delle diapositive che le citano.
    var frecce = !multiplo ? "" :
      '<button type="button" class="figure-arrow" data-figstep="-1"' +
        ' aria-label="' + esc(ui.figurePrev) + '">' + iconFigureArrowLeft() + '</button>' +
      '<button type="button" class="figure-arrow" data-figstep="1"' +
        ' aria-label="' + esc(ui.figureNext) + '">' + iconFigureArrowRight() + '</button>';
    // Le diapositive stanno in una pista che scorre. La didascalia non sta
    // dentro ognuna ma sotto, una sola, e cambia con la diapositiva al centro:
    // tre didascalie lunghe una sotto l'altra sarebbero il problema di prima.
    var diapositive = elenco.map(function (im, i) {
      return '<div class="figure-slide" data-fig="' + i + '"' + (i === 0 ? " data-active" : "") +
             ' data-caption="' + esc(im.caption) + '"' +
             ' data-tab="' + esc(im.tab || im.caption.split(".")[0]) + '">' +
        // Il grafico si apre a piena risoluzione sopra la pagina, non in una
        // scheda nuova: chi guarda resta dov'era e chiude quando ha finito.
        // L'indirizzo resta nell'ancora, così il tasto destro e il clic con il
        // tasto centrale funzionano ancora come ci si aspetta.
        '<a class="figure-zoom" href="' + esc(im.src) + '">' +
          '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy"' +
            (im.w ? ' width="' + esc(im.w) + '" height="' + esc(im.h) + '"' : '') + '>' +
          '<span class="figure-full-overlay" aria-hidden="true">' +
            '<span>Full Image</span>' + iconExpandDiagonal() +
          '</span>' +
        '</a>' +
      '</div>';
    }).join("");

    var figure = '<figure class="project-figure">' +
        '<div class="figure-stage">' + frecce +
          '<div class="figure-viewport">' + diapositive + '</div>' +
        '</div>' +
        linguette +
        '<figcaption aria-live="polite">' + esc(elenco[0].caption) +
          ' <span class="figure-hint">' + esc(ui.figureZoom) + '</span></figcaption>' +
      '</figure>';

    var etichetta = multiplo ? (ui.figuresLabel || ui.figureLabel) : ui.figureLabel;

    return '<section class="project-figures" data-rail>' +
      '<div data-side>' +
        '<div class="rail-label"><span class="up">' + esc(etichetta) + '</span>' +
          (multiplo ? '<span>' + elenco.length + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div>' + figure + '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ lente */

  /* Il grafico ingrandito sopra la pagina, su fondo scuro sfumato. Vive fuori da
     #app, che viene riscritto a ogni render, e si costruisce una volta sola. */
  var lente = null;
  var lenteBox = null;      // il gruppo di figure da cui si è entrati
  var lenteTrigger = null;  // il link a cui restituire il focus alla chiusura
  var lenteIndice = 0;
  var notaAperta = true;    // la scelta di chi guarda, non si azzera cambiando immagine

  /* Le icone sono disegnate, non caratteri tipografici: a 44 pixel una freccia
     scritta con « » esce sottile e fuori asse. Un solo tratto per tutte. */
  function icona(traccia) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
             '<path d="' + traccia + '"/>' +
           '</svg>';
  }
  var PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var ICONE = {
    chiudi: "M6 6l12 12M18 6L6 18",
    prec:   "M14.5 5L8 12l6.5 7",
    succ:   "M9.5 5L16 12l-6.5 7",
    giu:    "M5 9l7 7 7-7"
  };

  function costruisciLente() {
    lente = document.createElement("div");
    lente.className = "lente";
    lente.hidden = true;
    lente.setAttribute("role", "dialog");
    lente.setAttribute("aria-modal", "true");
    lente.innerHTML =
      '<div class="lente-corpo">' +
        // Parte da un pixel trasparente invece che senza src: il modello vive un
        // istante prima di ricevere l'immagine vera, e un tag vuoto in quell'istante
        // è un riquadro di immagine rotta.
        '<div class="lente-quadro">' +
          '<img class="lente-image" src="' + PIXEL + '" alt="">' +
          '<img class="lente-image-scorrevole" src="' + PIXEL + '" alt="" aria-hidden="true">' +
        '</div>' +
        '<div class="lente-nota">' +
          '<button type="button" class="lente-nota-testa" data-action="lente-nota" aria-expanded="true">' +
            '<span class="lente-n"></span>' +
            '<span class="lente-titolo"></span>' +
            '<span class="lente-conta"></span>' +
            '<span class="lente-chevron">' + icona(ICONE.giu) + '</span>' +
          '</button>' +
          '<div class="lente-nota-corpo"><div><p></p></div></div>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="lente-comando lente-chiudi" data-action="chiudi-lente">' +
        icona(ICONE.chiudi) + '</button>' +
      '<button type="button" class="lente-comando lente-prec" data-lentestep="-1">' +
        iconFigureArrowLeft() + '</button>' +
      '<button type="button" class="lente-comando lente-succ" data-lentestep="1">' +
        iconFigureArrowRight() + '</button>';
    document.body.appendChild(lente);

    // Aprendo o chiudendo la didascalia l'immagine cambia altezza, e quindi
    // larghezza. Si riallinea a movimento finito, non durante.
    lente.querySelector(".lente-nota-corpo")
         .addEventListener("transitionend", allineaNota);
    window.addEventListener("resize", allineaNota);
  }

  function diapositiveDi(box) {
    return box ? box.querySelectorAll(".figure-slide") : [];
  }

  /* Porta nella lente la figura di indice dato. Le figure girano in tondo, così
     né la prima né l'ultima diventano un vicolo cieco. */
  function mostraNellaLente(indice) {
    var diap = diapositiveDi(lenteBox);
    if (!diap.length) return;
    var n = diap.length;
    lenteIndice = ((indice % n) + n) % n;

    var scelta = diap[lenteIndice];
    var img = scelta.querySelector("img");
    var ui = t();

    var grande = lente.querySelector(".lente-image");
    var uscente = lente.querySelector(".lente-image-scorrevole");
    grande.setAttribute("src", img.getAttribute("src"));
    grande.setAttribute("alt", img.getAttribute("alt") || "");
    grande.onload = allineaNota;
    if (uscente) uscente.setAttribute("src", "");

    lente.querySelector(".lente-n").textContent = String(lenteIndice + 1);
    lente.querySelector(".lente-titolo").textContent = scelta.getAttribute("data-tab") || "";
    lente.querySelector(".lente-conta").textContent =
      n > 1 ? (lenteIndice + 1) + " " + ui.figureOf + " " + n : "";
    lente.querySelector(".lente-nota-corpo p").textContent = scelta.getAttribute("data-caption") || "";

    // Con una figura sola le frecce non servono e sparirebbero comunque a vuoto.
    lente.setAttribute("data-multiplo", n > 1 ? "si" : "no");

    // Il carosello sotto segue, così chiudendo si resta sull'immagine guardata.
    if (lenteBox) mostraFigura(lenteBox, lenteIndice, true);
    allineaNota();
  }

  /* Misura la didascalia più lunga del progetto alla larghezza corrente. La
     lente riserva sempre quello spazio: cambiare grafico non può più muovere
     l'immagine, mentre un progetto diverso resta libero di avere la sua misura. */
  function riservaDidascaliaPiuLunga() {
    if (!v4Mode() || !lenteBox) return false;
    var paragrafo = lente.querySelector(".lente-nota-corpo p");
    if (!paragrafo) return false;
    var testoCorrente = paragrafo.textContent;
    var altezzaMassima = 0;
    Array.prototype.forEach.call(diapositiveDi(lenteBox), function (diapositiva) {
      paragrafo.textContent = diapositiva.getAttribute("data-caption") || "";
      altezzaMassima = Math.max(altezzaMassima, Math.ceil(paragrafo.scrollHeight));
    });
    paragrafo.textContent = testoCorrente;
    var valore = altezzaMassima + "px";
    if (lente.style.getPropertyValue("--lente-caption-h") === valore) return false;
    lente.style.setProperty("--lente-caption-h", valore);
    return true;
  }

  /* La didascalia deve cominciare e finire dove comincia e finisce l'immagine.
     La sua altezza riservata può modificare lo spazio del quadro, quindi si
     misura e si riallinea poche volte prima che il browser ridisegni la lente. */
  function allineaNota() {
    if (!lente || lente.hidden) return;
    var img = lente.querySelector(".lente-quadro img");
    var nota = lente.querySelector(".lente-nota");
    if (!img.naturalWidth) return;          // immagine non ancora arrivata
    var w = 0;
    for (var giro = 0; giro < 3; giro++) {
      nota.style.maxWidth = "";
      for (var k = 0; k < 3; k++) {
        w = Math.round(img.getBoundingClientRect().width);
        if (!w || nota.style.maxWidth === w + "px") break;
        nota.style.maxWidth = w + "px";
      }
      if (!riservaDidascaliaPiuLunga()) break;
    }
    // Le frecce laterali della lente seguono gli stessi bordi misurati della
    // figura e della didascalia: quando la finestra o il testo cambia altezza,
    // la distanza laterale resta identica a quella del carosello nella pagina.
    if (w) lente.style.setProperty("--lente-w", w + "px");
  }

  function aggiornaNota() {
    var ui = t();
    var nota = lente.querySelector(".lente-nota");
    var testa = lente.querySelector(".lente-nota-testa");
    if (notaAperta) nota.setAttribute("data-aperta", ""); else nota.removeAttribute("data-aperta");
    testa.setAttribute("aria-expanded", String(notaAperta));
    testa.setAttribute("aria-label", notaAperta ? ui.figureNoteHide : ui.figureNoteShow);
  }

  function apriLente(box, indice, trigger) {
    if (!lente) costruisciLente();
    var ui = t();
    lenteBox = box;
    lenteTrigger = trigger || document.activeElement;
    lente.setAttribute("aria-label", ui.figuresLabel || ui.figureLabel || "Full Image");
    lente.querySelector(".lente-chiudi").setAttribute("aria-label", ui.close);
    lente.querySelector(".lente-prec").setAttribute("aria-label", ui.figurePrev);
    lente.querySelector(".lente-succ").setAttribute("aria-label", ui.figureNext);
    aggiornaNota();
    mostraNellaLente(indice);
    lente.hidden = false;
    document.body.classList.add("con-lente");
    lente.querySelector(".lente-chiudi").focus();
  }

  function chiudiLente() {
    if (!lente || lente.hidden) return false;
    var trigger = lenteTrigger;
    lente.hidden = true;
    lenteBox = null;
    lenteTrigger = null;
    document.body.classList.remove("con-lente");
    if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
      trigger.focus({ preventScroll: true });
    }
    return true;
  }

  /* Traduce la posizione reale della pista in un indice continuo: mentre si
     trascina, l'indicatore liquido riceve anche la frazione fra due immagini. */
  function progressoFigura(pista) {
    var diapositive = pista.querySelectorAll(".figure-slide");
    if (diapositive.length < 2) return 0;
    var posizioni = Array.prototype.map.call(diapositive, function (d) {
      return d.offsetLeft - (pista.clientWidth - d.clientWidth) / 2;
    });
    var posizione = pista.scrollLeft;
    if (posizione <= posizioni[0]) return 0;
    for (var i = 0; i < posizioni.length - 1; i++) {
      if (posizione <= posizioni[i + 1]) {
        var tratto = posizioni[i + 1] - posizioni[i];
        return tratto ? i + (posizione - posizioni[i]) / tratto : i;
      }
    }
    return diapositive.length - 1;
  }

  function aggiornaIndicatoreLiquido(box, progresso) {
    var rail = box && box.querySelector(".figure-tabs--dots");
    if (!rail || !rail.children.length) return;
    var frazione = progresso - Math.floor(progresso);
    var riduci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var allungamento = riduci ? 0 : 24 * Math.sin(Math.PI * frazione);
    rail.style.setProperty("--figure-liquid-offset", (progresso * 36 - allungamento / 2) + "px");
    rail.style.setProperty("--figure-liquid-width", (8 + allungamento) + "px");
  }

  /* Le frecce si agganciano alla larghezza realmente disegnata del grafico,
     non a una misura fissa: l'altezza massima può restringere un'immagine su
     uno schermo basso e altrimenti lascerebbe troppo vuoto ai suoi lati. */
  function misuraFrecceFigure(scopo) {
    var box = scopo && scopo.classList && scopo.classList.contains("project-figures")
      ? scopo : document.querySelector(".project-figures");
    if (!box) return;
    var palco = box.querySelector(".figure-stage");
    var figura = box.querySelector(".figure-slide[data-active] .figure-zoom");
    if (!palco || !figura) return;
    var larghezza = Math.round(figura.getBoundingClientRect().width);
    if (larghezza) palco.style.setProperty("--fig-w", larghezza + "px");
  }

  /* Porta al centro la diapositiva scelta e allinea tutto il resto: le linguette,
     l'opacità dei vicini e la didascalia. Chiamata sia dai comandi sia dallo
     scorrimento con il dito, così i due modi non si contraddicono. */
  function mostraFigura(box, indice, scorri) {
    var pista = box.querySelector(".figure-viewport");
    var diapositive = box.querySelectorAll(".figure-slide");
    if (!pista || !diapositive.length) return;

    indice = Math.max(0, Math.min(indice, diapositive.length - 1));
    var scelta = diapositive[indice];

    // L'animazione la fa il CSS con scroll-behavior, che rispetta da solo chi
    // ha chiesto meno movimento nelle impostazioni del sistema. Qui si assegna
    // e basta: scrollTo con behavior smooth litiga con lo scatto dello snap.
    if (scorri) {
      pista.scrollLeft = scelta.offsetLeft - (pista.clientWidth - scelta.clientWidth) / 2;
    }

    Array.prototype.forEach.call(diapositive, function (d, i) {
      if (i === indice) d.setAttribute("data-active", "");
      else d.removeAttribute("data-active");
    });
    Array.prototype.forEach.call(box.querySelectorAll(".figure-tab"), function (t, i) {
      t.setAttribute("aria-selected", String(i === indice));
    });
    aggiornaIndicatoreLiquido(box, progressoFigura(pista));

    var didascalia = box.querySelector("figcaption");
    var suggerimento = didascalia && didascalia.querySelector(".figure-hint");
    if (didascalia) {
      didascalia.textContent = scelta.getAttribute("data-caption") + " ";
      if (suggerimento) didascalia.appendChild(suggerimento);
    }
    misuraFrecceFigure(box);
  }

  function figuraAttiva(box) {
    var diapositive = box.querySelectorAll(".figure-slide");
    for (var i = 0; i < diapositive.length; i++) {
      if (diapositive[i].hasAttribute("data-active")) return i;
    }
    return 0;
  }

  /* Repository, dati e documenti scaricabili.
     I materiali con attivo:false non compaiono: un link che porta a una pagina
     inesistente fa più danno della sua assenza. */
  function materiali(p, ui) {
    var vivi = (p.links || []).filter(function (l) { return l.attivo !== false; });
    if (!vivi.length) return "";
    var righe = vivi.map(function (l) {
      var esterno = /^https?:/.test(l.url);
      return '<li class="material-row">' +
               '<span class="material-kind">' + esc(l.tipo) + '</span>' +
               '<a href="' + esc(l.url) + '"' + (esterno ? ' target="_blank" rel="noopener"' : '') + '>' +
                 '<span class="material-testo">' + esc(l.label) + '</span>' +
                 '<span class="material-freccia" aria-hidden="true">↗</span>' +
               '</a>' +
             '</li>';
    }).join("");
    return '<section class="project-section" data-rail>' +
      '<div data-side>' +
        '<div class="rail-label"><span class="up">' + esc(ui.materials) + '</span></div>' +
      '</div>' +
      '<div>' +
        '<h2 class="display h-sec" style="margin-bottom:10px;">' + esc(ui.materials) + '</h2>' +
        '<ul class="material-list">' + righe + '</ul>' +
      '</div>' +
    '</section>';
  }

  /* Le due date in fondo alla scheda: quando è stato fatto il lavoro e quando la
     pagina è stata rivista. Chi legge fra un anno e trova numeri diversi capisce
     da solo che sono cambiati i dati, non che c'è un errore. */
  function dateProgetto(p, ui) {
    if (!p.period && !p.lastUpdate) return "";
    var parti = [];
    // Etichetta e valore separati dai due punti, scelta di Simone del
    // 27 agosto, e una riga per ciascuna delle due date: sulla stessa riga i
    // separatori si confonderebbero fra loro.
    if (p.period) parti.push(esc(ui.madeOn) + ": " + esc(p.period));
    if (p.lastUpdate) parti.push(esc(ui.pageUpdated) + ": " + esc(p.lastUpdate));
    return '<p class="project-dates">' +
      parti.map(function (r) { return '<span>' + r + '</span>'; }).join("") +
    '</p>';
  }

  function viewProgetto(p) {
    var data = d(), ui = t();

    /* In variante 2 le fonti escono da tutte le schede; nelle due tesi la
       riga del relatore sale sopra il titolo. La parola chiave trova la nota
       giusta nelle due lingue. */
    var pagina = document.documentElement.getAttribute("data-pagina") || "";
    var notaRelatrice = null;
    var noteContesto = p.notes;
    var relatori = { "previdenza-vs-etf": "Brugiavini", "eviso-analisi-bilancio": "Devalle" };
    if (pagina === "2") {
      if (relatori[p.slug] && p.notes) {
        notaRelatrice = p.notes.filter(function (n) { return n.indexOf(relatori[p.slug]) !== -1; })[0] || null;
      }
      noteContesto = [];
    }

    var sections = [
      { heading: ui.sections[0], body: p.context,     notes: noteContesto },
      { heading: ui.sections[1], body: p.approach,    notes: [] },
      { heading: ui.sections[2], body: p.results,     notes: [] },
      { heading: ui.sections[3], body: p.limitations, notes: [] }
    ];

    /* Precedente e successivo seguono l'ordine mostrato in lista, con il
       giro che si chiude in cerchio. */
    var ordine = gProgettiOrdinati(data.projects);
    var i = ordine.indexOf(p);
    var nx = ordine[(i + 1) % ordine.length];
    var pv = ordine[(i - 1 + ordine.length) % ordine.length];

    // Ogni voce sta su una riga sua, con l'etichetta staccata dal valore da un
    // punto mediano invece che dai due punti.
    var voce = function (etichetta, valore) {
      return '<span>' + esc(etichetta) + ' &middot; ' + esc(valore) + '</span>';
    };
    var sheet = voce(ui.role, p.role) +
                voce(ui.status, p.status) +
                voce(ui.stack, p.stack.join(", ")) +
                (p.dataAsOf ? voce(ui.dataAsOf, p.dataAsOf) : '');

    var body = sections.map(function (s) {
      var side = '<div class="rail-label"><span class="up">' + esc(s.heading) + '</span></div>';
      if (s.notes && s.notes.length) {
        side += '<details data-note open>' +
                  '<summary>' + esc(ui.sourcesNotes) + '</summary>' +
                  '<div class="note-body stack-lg">' +
                    s.notes.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join("") +
                  '</div>' +
                '</details>';
      }
      return '<section class="project-section" data-rail>' +
        '<div data-side>' + side + '</div>' +
        '<div>' +
          '<h2 class="display h-sec" style="margin-bottom:10px;">' + esc(s.heading) + '</h2>' +
          '<p class="measure">' + esc(s.body) + '</p>' +
        '</div>' +
      '</section>';
    }).join("");

    return '<article class="project">' +
      '<header class="project-head" data-rail>' +
        '<div data-side>' +
          '<div class="rail-label">' +
            '<span class="up">' + esc(p.category) + '</span>' +
            '<span>' + esc(p.period) + '</span>' +
          '</div>' +
          '<details data-note open>' +
            '<summary>' + esc(ui.sheet) + '</summary>' +
            '<div class="note-body stack">' + sheet + '</div>' +
          '</details>' +
        '</div>' +
        '<div>' +
          (p.lastUpdate ? '<p class="project-last-update">' + esc(ui.lastUpdate) + ': ' + esc(p.lastUpdate) + '</p>' : '') +
          (notaRelatrice ? '<p class="project-relatrice">' + esc(notaRelatrice) + '</p>' : '') +
          '<h1 class="display h-page">' + esc(p.title) + '</h1>' +
          '<p class="measure muted">' + esc(p.subtitle) + '</p>' +
          metrics(p.metrics) +
        '</div>' +
      '</header>' +
      figura(p, ui) +
      body +
      materiali(p, ui) +
      dateProgetto(p, ui) +
      '<nav class="project-nav">' +
        '<a class="precedente" href="#/progetti/' + esc(pv.slug) + '">' +
          iconArrowLeft() + '<span>' + esc(lang() === "it" ? "Progetto precedente" : "Previous project") + '</span>' +
        '</a>' +
        '<a class="prossimo" href="#/progetti/' + esc(nx.slug) + '">' +
          '<span>' + esc(lang() === "it" ? "Progetto successivo" : "Next project") + '</span>' + iconArrowRight() +
        '</a>' +
      '</nav>' +
    '</article>';
  }

  /* -------------------------------------------------------------- contatti */

  function viewContatti() {
    var data = d(), ui = t();
    var heading = onePageMode() ? "h2" : "h1";

    var rows = data.contact.map(function (c) {
      var value = c.url
        ? '<a href="' + esc(c.url) + '"' + (/^https?:/.test(c.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(c.value) + '</a>'
        : '<span>' + esc(c.value) + '</span>';
      return '<div class="contact-row">' +
               '<dt>' + esc(c.label) + '</dt>' +
               '<dd>' + value + '</dd>' +
             '</div>';
    }).join("");

    return '<section class="section-page">' +
      '<div data-rail>' +
        '<div data-side>' +
          '<div class="rail-label"><span class="up">' + esc(ui.contact) + '</span></div>' +
          railNote(ui.note, esc(data.intro.contactNote)) +
        '</div>' +
        '<div>' +
          '<' + heading + ' class="display h-page" style="margin-bottom:20px;">' + esc(ui.contact) + '</' + heading + '>' +
          '<dl class="contact-list">' + rows + '</dl>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------- 404 */

  function view404() {
    var data = d(), ui = t();
    return '<section class="section-404">' +
      '<div data-rail>' +
        '<div class="rail-label">' +
          '<span class="err-code">ERR</span>' +
          '<span>HTTP 404</span>' +
        '</div>' +
        '<div>' +
          '<h1 class="display h-page" style="margin-bottom:14px;">' + esc(ui.notFound) + '</h1>' +
          '<p class="measure muted" style="margin-bottom:24px;">' +
            '<span class="route-label">#' + esc(state.route) + '</span> ' + esc(data.intro.notFound) +
          '</p>' +
          '<a class="btn btn-solid" href="#/">' + esc(ui.backIndex) + '</a>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------ breadcrumb */

  function renderCrumb() {
    var c = current(), ui = t();
    if (c.page === "home") return "";
    var mid = c.page === "progetto"
      ? '<a ' + linkProgetti() + '>' + iconArrowLeft() + esc(ui.crumbProjects) + '</a><span aria-hidden="true">/</span>'
      : '';
    return '<nav class="crumb" aria-label="' + esc(ui.crumbAria) + '">' +
             '<a href="#/">' + esc(ui.crumbRoot) + '</a><span aria-hidden="true">/</span>' +
             mid +
             '<span aria-current="page">' + esc(pageTitle().toLowerCase()) + '</span>' +
           '</nav>';
  }


  /* ----------------------------------------------------------------- shell */

  function renderMain() {
    var c = current();
    var inner;

    if (ledgerlyMode() && c.page !== "progetto" && c.page !== "404") {
      return '<main class="l2-main" id="contenuto">' + viewLedgerlyPage() + '</main>';
    }

    if (onePageMode() && c.page !== "progetto" && c.page !== "404") {
      inner = '<div id="v3-home" class="one-page-section one-page-home">' + viewHome() + '</div>' +
        '<div id="v3-percorso" class="one-page-section">' + viewPercorso() + '</div>' +
        '<div id="v3-progetti" class="one-page-section">' + viewProgetti() + '</div>' +
        '<div id="v3-contatti" class="one-page-section">' + viewContatti() + '</div>';
      return '<main class="site-main v3-one-page" id="contenuto" data-shell>' + inner + '</main>';
    }

    if (c.page === "home") inner = viewHome();
    else if (c.page === "percorso") inner = viewPercorso();
    else if (c.page === "progetti") inner = viewProgetti();
    else if (c.page === "progetto") { var p = project(); inner = p ? viewProgetto(p) : view404(); }
    else if (c.page === "contatti") inner = viewContatti();
    else inner = view404();

    return '<main class="site-main" id="contenuto" data-shell>' + renderCrumb() + inner + '</main>';
  }

  function renderFooter() {
    if (ledgerlyMode()) return "";
    var data = d();
    return '<footer class="site-footer">' +
      '<div data-shell>' +
        '<span>SIMONE RIZZUTI, ' + esc(data.person.city) + '</span>' +
      '</div>' +
    '</footer>';
  }

  function render() {
    var ui = t();
    var root = document.getElementById("app");

    root.innerHTML =
      '<a class="skip-link" href="#contenuto"' + (onePageMode() ? ' data-scroll="contenuto"' : '') + '>' + esc(ui.skip) + '</a>' +
      '<div class="page">' + renderHeader() + renderMain() + renderFooter() + '</div>' +
      renderOverlay();

    document.title = pageTitle() + ", Simone Rizzuti";
    document.documentElement.lang = lang();
    document.body.style.overflow = state.menuOpen ? "hidden" : "";

    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", d().intro.meta);

    l2ScheduleScrollUi();
    l2WireV4EProjectMotion();
    l2WireHExperienceRail();
    l2WireV8SkillRepulsion();
    window.requestAnimationFrame(function () { misuraFrecceFigure(); });
  }

  /* Nella V4 H e G l'evidenziazione della voce scelta non appare e scompare in
     due punti diversi, ma è un unico rettangolo che scivola fra le righe.
     Il rettangolo misura la voce attiva a ogni cambio e segue ridimensionamento
     e caricamento dei font, così resta sempre allineata. */
  function l2WireHExperienceRail() {
    if (!v4Mode()) return;
    if (["h", "g"].indexOf(document.documentElement.getAttribute("data-experience-mode")) === -1) return;

    var rootAttr = document.documentElement;
    var rail = document.querySelector(".exp-b-rail");
    if (!rail || rail.querySelector(".exp-b-rail-indicator")) return;

    var indicator = document.createElement("span");
    indicator.className = "exp-b-rail-indicator";
    indicator.setAttribute("aria-hidden", "true");
    rail.prepend(indicator);

    /* Il filetto di divisione ha il suo punto di partenza scritto fisso nel
       CSS e non dipende da nessuna misura fatta qui. */
    function placeIndicator() {
      var scelta = rail.querySelector('[data-exp-b-choice="' +
        (rootAttr.getAttribute("data-exp-b-active") || "") + '"]');
      if (!scelta) {
        indicator.style.opacity = "0";
        return;
      }
      var bordoRail = rail.getBoundingClientRect();
      var bordoScelta = scelta.getBoundingClientRect();
      indicator.style.top = (bordoScelta.top - bordoRail.top) + "px";
      indicator.style.height = bordoScelta.height + "px";
      indicator.style.opacity = "1";
    }

    new MutationObserver(placeIndicator).observe(rootAttr, {
      attributes: true,
      attributeFilter: ["data-exp-b-active"]
    });
    window.addEventListener("resize", placeIndicator);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(placeIndicator);
    }
    placeIndicator();
  }

  /* Nella V4 E il progetto attivo segue soltanto un vero movimento del puntatore.
     Affidarsi a :hover durante una trasformazione farebbe cambiare bersaglio
     quando una riga scorre sotto al mouse, causando lampeggi e riaperture. */
  function l2WireV4EProjectMotion() {
    /* Il ridisegno generale a ogni clic nasceva in banco.js, che per una
       raccolta senza confini attaccava l'ascoltatore alla radice del documento
       e in V4 rimetteva in moto setV4Layout sempre. Corretto lì il 27 agosto,
       qui non serve più nessuna sospensione. */
    if (document.documentElement.getAttribute("data-v4-layout") !== "e") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var list = document.querySelector(".v4-project-list");
    if (!list) return;

    var rows = Array.prototype.slice.call(list.querySelectorAll(".v4-project-row"));
    rows.forEach(function (row) {
      var link = row.querySelector("a");
      var category = row.querySelector(".v4-project-category");
      var title = row.querySelector("h3");
      var tags = row.querySelector(".v4-project-tags");
      var period = row.querySelector(".v4-project-period");
      var projectState = row.querySelector(".v4-project-state");
      var rowRect = row.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();

      function place(name, element) {
        var rect = element.getBoundingClientRect();
        row.style.setProperty("--v4e-" + name + "-top", (rect.top - linkRect.top) + "px");
        row.style.setProperty("--v4e-" + name + "-right", (linkRect.right - rect.right) + "px");
        row.style.setProperty("--v4e-" + name + "-bottom", (linkRect.bottom - rect.bottom) + "px");
        row.style.setProperty("--v4e-" + name + "-left", (rect.left - linkRect.left) + "px");
      }

      row.style.setProperty("--v4e-row-height", rowRect.height + "px");
      place("category", category);
      place("title", title);
      place("tags", tags);
      place("period", period);
      place("state", projectState);
    });

    list.classList.add("is-v4e-motion-ready");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        list.classList.add("is-v4e-motion-enabled");
      });
    });

    var activeRow = null;
    var leaveTimer = 0;

    function activate(row) {
      if (!row || row === activeRow) return;
      window.clearTimeout(leaveTimer);
      if (activeRow) activeRow.classList.remove("is-v4e-active");
      activeRow = row;
      activeRow.classList.add("is-v4e-active");
    }

    function deactivate() {
      if (!activeRow) return;
      activeRow.classList.remove("is-v4e-active");
      activeRow = null;
    }

    list.addEventListener("pointermove", function (ev) {
      var row = ev.target.closest(".v4-project-row");
      if (row && list.contains(row)) activate(row);
    }, { passive: true });

    list.addEventListener("pointerleave", function () {
      window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(deactivate, 45);
    }, { passive: true });

    list.addEventListener("pointerenter", function () {
      window.clearTimeout(leaveTimer);
    }, { passive: true });

    list.addEventListener("focusin", function (ev) {
      activate(ev.target.closest(".v4-project-row"));
    });

    list.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!list.contains(document.activeElement)) deactivate();
      }, 0);
    });
  }

  /* In V8 desktop il puntatore esercita una piccola repulsione sui tag delle
     competenze. L'effetto dipende soltanto dalla distanza: finché il puntatore
     resta vicino a un tag, il tag rimane spostato, anche quando il mouse si
     ferma o sfiora il bordo della sezione. Il puntatore si segue su tutta la
     finestra, perché ascoltarlo solo sulla sezione faceva rientrare i tag non
     appena il mouse attraversava un elemento esterno, pur restando vicino.
     Il calcolo usa il centro non traslato di ogni riquadro, così la
     trasformazione non alimenta oscillazioni; il rientro è un'interpolazione
     smorzata, senza molla e senza modifiche alle dimensioni del layout. */
  var l2SkillRepulsionCleanup = null;

  function l2WireV8SkillRepulsion() {
    if (l2SkillRepulsionCleanup) {
      l2SkillRepulsionCleanup();
      l2SkillRepulsionCleanup = null;
    }

    if (document.documentElement.getAttribute("data-edizione") !== "v8") return;

    var section = document.getElementById("l2-skills");
    if (!section) return;

    var pointerQuery = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!pointerQuery.matches || motionQuery.matches) return;

    var tags = Array.prototype.slice.call(section.querySelectorAll(".l2-skills-grid li"));
    if (!tags.length) return;

    var states = tags.map(function (tag) {
      return { element: tag, x: 0, y: 0, targetX: 0, targetY: 0 };
    });
    var frame = 0;
    var scrollFrame = 0;
    var lastPointer = null;
    var influenceRadius = 92;
    var maximumShift = 5;
    var smoothing = 0.115;
    var proximityMargin = influenceRadius + 160;

    function animateRepulsion() {
      frame = 0;
      var moving = false;

      states.forEach(function (item) {
        item.x += (item.targetX - item.x) * smoothing;
        item.y += (item.targetY - item.y) * smoothing;

        if (Math.abs(item.targetX - item.x) < 0.015 && Math.abs(item.targetY - item.y) < 0.015) {
          /* A riposo lo spostamento scatta al pixel intero: il testo del tag
             torna nitido invece di restare fermo su una frazione di pixel. */
          item.targetX = Math.round(item.targetX);
          item.targetY = Math.round(item.targetY);
          item.x = item.targetX;
          item.y = item.targetY;
        } else {
          moving = true;
        }

        item.element.style.setProperty("--skill-repel-x", item.x.toFixed(3) + "px");
        item.element.style.setProperty("--skill-repel-y", item.y.toFixed(3) + "px");
      });

      if (moving) {
        frame = window.requestAnimationFrame(animateRepulsion);
      }
    }

    function scheduleAnimation() {
      if (!frame) frame = window.requestAnimationFrame(animateRepulsion);
    }

    /* Aggiorna gli obiettivi in base alla posizione del puntatore. L'unica
       lettura preliminare è il bordo della sezione: i singoli tag si misurano
       soltanto quando il puntatore è abbastanza vicino da poterli spostare. */
    function computeTargets(pointerX, pointerY) {
      var bounds = section.getBoundingClientRect();
      if (pointerX < bounds.left - proximityMargin || pointerX > bounds.right + proximityMargin ||
          pointerY < bounds.top - proximityMargin || pointerY > bounds.bottom + proximityMargin) {
        states.forEach(function (item) {
          item.targetX = 0;
          item.targetY = 0;
        });
        return;
      }

      states.forEach(function (item) {
        var rect = item.element.getBoundingClientRect();
        var centerX = rect.left + rect.width / 2 - item.x;
        var centerY = rect.top + rect.height / 2 - item.y;
        var deltaX = centerX - pointerX;
        var deltaY = centerY - pointerY;
        var distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        if (distance >= influenceRadius) {
          item.targetX = 0;
          item.targetY = 0;
          return;
        }

        if (distance < 0.001) {
          deltaX = 0;
          deltaY = -1;
          distance = 1;
        }

        var proximity = 1 - distance / influenceRadius;
        var shift = maximumShift * proximity * proximity;
        item.targetX = deltaX / distance * shift;
        item.targetY = deltaY / distance * shift;
      });
    }

    function repelFromPointer(ev) {
      lastPointer = { x: ev.clientX, y: ev.clientY };
      computeTargets(ev.clientX, ev.clientY);
      scheduleAnimation();
    }

    function returnToOrigin() {
      lastPointer = null;
      states.forEach(function (item) {
        item.targetX = 0;
        item.targetY = 0;
      });
      scheduleAnimation();
    }

    function pointerLeftWindow(ev) {
      if (!ev.relatedTarget) returnToOrigin();
    }

    /* Se la pagina scorre sotto un puntatore fermo, la distanza va ricalcolata
       sulle coordinate nuove: il tag resta spostato finché il puntatore gli
       resta vicino e rientra quando se ne allontana. */
    function recomputeAfterScroll() {
      scrollFrame = 0;
      if (!lastPointer) return;
      computeTargets(lastPointer.x, lastPointer.y);
      scheduleAnimation();
    }

    function onScroll() {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(recomputeAfterScroll);
    }

    window.addEventListener("pointermove", repelFromPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", returnToOrigin);
    document.addEventListener("pointerout", pointerLeftWindow, { passive: true });

    l2SkillRepulsionCleanup = function () {
      window.removeEventListener("pointermove", repelFromPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", returnToOrigin);
      document.removeEventListener("pointerout", pointerLeftWindow);
      if (frame) window.cancelAnimationFrame(frame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      states.forEach(function (item) {
        item.element.style.removeProperty("--skill-repel-x");
        item.element.style.removeProperty("--skill-repel-y");
      });
    };
  }

  /* ----------------------------------------------------------------- eventi */

  var L2_SCROLL_OFFSET = 80;
  var L2_SECTION_IDS = ["l2-projects", "l2-experience", "l2-skills", "l2-contact"];
  var l2ResizeFrame = 0;
  var l2ScrollUiFrame = 0;

  function l2SyncScrollUi() {
    l2ScrollUiFrame = 0;
    if (!ledgerlyMode()) return;

    var root = document.documentElement;
    var body = document.body;
    var scrollTop = Math.max(0, window.scrollY || root.scrollTop || 0);
    var scrollHeight = Math.max(root.scrollHeight, body ? body.scrollHeight : 0);
    var maxScroll = Math.max(0, scrollHeight - window.innerHeight);
    var progress = maxScroll ? Math.min(1, scrollTop / maxScroll) : 0;
    var progressBar = document.querySelector(".l2-scroll-progress");
    if (progressBar) progressBar.style.transform = "scaleX(" + progress.toFixed(5) + ")";

    /* Skyline e separatore sfumano insieme al 75% dell'altezza della hero.
       Il ritorno verso Home ripercorre la stessa curva; nessun timer e nessuna
       scomparsa improvvisa all'atterraggio sui Progetti. */
    var skyline = document.querySelector(".v8-hero-skyline");
    if (skyline) {
      var heroBounds = skyline.closest(".l2-hero").getBoundingClientRect();
      var skylineProgress = Math.max(0, Math.min(1,
        -heroBounds.top / Math.max(1, heroBounds.height * 0.75)));
      var skylineOpacity = 1 - skylineProgress * skylineProgress * (3 - 2 * skylineProgress);
      skyline.style.setProperty("--skyline-opacity", skylineOpacity.toFixed(4));
    }

    var activationY = scrollTop + Math.max(L2_SCROLL_OFFSET + 1, window.innerHeight * 0.45);
    var activeId = null;
    L2_SECTION_IDS.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      var sectionTop = scrollTop + section.getBoundingClientRect().top;
      if (sectionTop <= activationY) activeId = id;
    });
    if (maxScroll && scrollTop >= maxScroll - 2) {
      activeId = L2_SECTION_IDS[L2_SECTION_IDS.length - 1];
    }

    document.querySelectorAll(".l2-header [data-scroll]").forEach(function (link) {
      if (link.getAttribute("data-scroll") === activeId) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function l2ScheduleScrollUi() {
    if (l2ScrollUiFrame) return;
    l2ScrollUiFrame = window.requestAnimationFrame(l2SyncScrollUi);
  }

  function l2SetScrollPosition(value, behavior) {
    window.scrollTo({ left: 0, top: Math.max(0, value), behavior: behavior || "auto" });
    l2ScheduleScrollUi();
  }

  function l2ScrollToTarget(targetId) {
    var target = document.getElementById(targetId);
    if (!target) return false;
    var scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (targetId === "l2-top") {
      l2SetScrollPosition(0, scrollBehavior);
    } else {
      target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      l2ScheduleScrollUi();
    }
    return true;
  }

  window.addEventListener("scroll", function () {
    l2ScheduleScrollUi();
  }, { passive: true });
  window.addEventListener("resize", function () {
    if (l2ResizeFrame) window.cancelAnimationFrame(l2ResizeFrame);
    l2ResizeFrame = window.requestAnimationFrame(function () {
      l2ResizeFrame = 0;
      l2ScheduleScrollUi();
    });
  }, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      l2ScheduleScrollUi();
    });
  }

  function syncRoute() {
    var h = (window.location.hash || "#/").replace(/^#/, "") || "/";
    state.route = h;
    state.menuOpen = false;
    chiudiLente();   // cambiando pagina non deve restare un'immagine aperta sopra
    render();
    l2SetScrollPosition(0);
  }

  document.addEventListener("click", function (ev) {
    // Clic nel vuoto attorno all'immagine ingrandita: si chiude. Vale anche per
    // la cornice, che è spazio scuro quanto il fondo, ma non per la didascalia.
    if (lente && !lente.hidden &&
        (ev.target === lente || ev.target.classList.contains("lente-corpo") ||
         ev.target.classList.contains("lente-quadro"))) { chiudiLente(); return; }

    var experienceChoice = ev.target.closest("[data-exp-b-choice]");
    if (experienceChoice) {
      var experienceLayout = experienceChoice.closest(".exp-b-layout");
      var activePanel = experienceChoice.getAttribute("data-exp-b-choice");
      // La selezione cambia attributo e didascalia insieme, così in H il browser
      // può incrociare i due stati durante la transizione.
      var applicaSelezioneEsperienza = function () {
        document.documentElement.setAttribute("data-exp-b-active", activePanel);
        experienceLayout.querySelector(".exp-b-stage").setAttribute("aria-label", experienceChoice.innerText.replace(/\s+/g, " ").trim());
      };
      /* Tre casi senza transizione, che danno solo il cambio secco di prima.
         La voce è già quella, così i clic sulla riga non rimettono in moto
         nulla. C'è testo evidenziato in pagina, così chi lo sta selezionando
         non vede sparire la marcatura al rilascio. Fuori da H o senza API,
         comportamento identico alle altre modalità. */
      var modalitaCorrente = document.documentElement.getAttribute("data-experience-mode");
      var selezioneTestoAttiva = false;
      if (typeof window.getSelection === "function") {
        selezioneTestoAttiva = !window.getSelection().isCollapsed;
      }
      if (document.documentElement.getAttribute("data-exp-b-active") === activePanel ||
          selezioneTestoAttiva ||
          ["h", "g"].indexOf(modalitaCorrente) === -1 ||
          typeof document.startViewTransition !== "function") {
        applicaSelezioneEsperienza();
      } else {
        document.startViewTransition(applicaSelezioneEsperienza);
      }
      return;
    }

    // Il grafico si ingrandisce sopra la pagina invece di aprire una scheda
    // nuova. Con ctrl, cmd, shift o il tasto centrale si lascia fare al browser
    // quello che chi naviga si aspetta, cioè aprirlo a parte.
    var ingrandisci = ev.target.closest(".figure-zoom");
    if (ingrandisci && ev.button === 0 &&
        !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey &&
        !ev.target.closest(".figure-arrow")) {
      ev.preventDefault();
      var boxZ = ingrandisci.closest(".project-figures");
      var slide = ingrandisci.closest(".figure-slide");
      apriLente(boxZ, slide ? parseInt(slide.getAttribute("data-fig"), 10) : 0, ingrandisci);
      return;
    }

    var scrollLink = ev.target.closest("[data-scroll]");
    if (scrollLink && onePageMode()) {
      ev.preventDefault();
      var targetId = scrollLink.getAttribute("data-scroll");
      var target = document.getElementById(targetId);
      var menuWasOpen = state.menuOpen;
      state.menuOpen = false;
      if (menuWasOpen) {
        render();
        target = document.getElementById(targetId);
      }
      var ricostruita = false;
      if (!target) {
        /* Da una scheda di progetto la sezione non esiste ancora: si arriva
           alla pagina che la contiene e ci si posiziona dritto sulla
           sezione, senza scorrere tutta la pagina ricostruita. */
        var destinazioni = { "l2-projects": "/progetti", "v3-progetti": "/progetti" };
        var route = destinazioni[targetId] || "/";
        window.history.replaceState(null, "", "#" + route);
        state.route = route;
        render();
        ricostruita = true;
        target = document.getElementById(targetId);
      }
      if (target) {
        if (ricostruita) {
          /* Istantaneo davvero: auto seguirebbe il CSS, che qui scivola.
             Poi la sezione compare con un'onda morbida. */
          target.scrollIntoView({ behavior: "instant", block: "start" });
          target.classList.add("arrivo-onda");
        } else if (ledgerlyMode()) {
          l2ScrollToTarget(targetId);
        } else {
          target.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "start"
          });
        }
      }
      return;
    }

    var el = ev.target.closest("[data-action], [data-lang], [data-filter], .figure-tab," +
                              " [data-figstep], [data-lentestep]");
    if (!el) return;

    if (el.getAttribute("data-action") === "chiudi-lente") { chiudiLente(); return; }

    if (el.getAttribute("data-action") === "lente-nota") {
      notaAperta = !notaAperta;
      aggiornaNota();
      return;
    }

    if (el.hasAttribute("data-lentestep")) {
      mostraNellaLente(lenteIndice + parseInt(el.getAttribute("data-lentestep"), 10));
      return;
    }

    // I grafici si cambiano sul posto: un render() completo riporterebbe la
    // pagina in cima, e chi sta guardando i grafici è a metà scheda.
    if (el.classList.contains("figure-tab")) {
      var boxT = el.closest(".project-figures");
      mostraFigura(boxT, parseInt(el.getAttribute("data-fig"), 10), true);
      return;
    }
    if (el.hasAttribute("data-figstep")) {
      // Le frecce vivono dentro il link della foto: il clic deve scorrere
      // senza seguire l'indirizzo del link.
      ev.preventDefault();
      var boxF = el.closest(".project-figures");
      var passo = parseInt(el.getAttribute("data-figstep"), 10);
      mostraFigura(boxF, figuraAttiva(boxF) + passo, true);
      return;
    }

    if (el.hasAttribute("data-lang")) {
      state.lang = el.getAttribute("data-lang");
      try { window.localStorage.setItem(STORAGE_KEY, state.lang); } catch (e) { /* ignora */ }
      state.menuOpen = false;
      state.filter = null;   // le categorie sono tradotte: il filtro attivo non sopravvive al cambio lingua
      render();
      return;
    }

    if (el.hasAttribute("data-filter")) {
      var v = el.getAttribute("data-filter");
      state.filter = v === "" ? null : v;
      render();
      return;
    }

    var action = el.getAttribute("data-action");
    if (action === "experience-toggle") {
      var experienceWasOpen = el.getAttribute("aria-expanded") === "true";
      var experienceSection = el.closest("#l2-experience");
      Array.prototype.forEach.call(experienceSection.querySelectorAll(".exp-accordion-summary"), function (button) {
        button.setAttribute("aria-expanded", "false");
        var panel = document.getElementById(button.getAttribute("aria-controls"));
        if (panel) panel.hidden = true;
      });
      if (!experienceWasOpen) {
        el.setAttribute("aria-expanded", "true");
        var experiencePanel = document.getElementById(el.getAttribute("aria-controls"));
        if (experiencePanel) experiencePanel.hidden = false;
      }
      l2ScheduleScrollUi();
    }
    else if (action === "menu") { state.menuOpen = !state.menuOpen; render(); }
    // Ridisegno subito: se la voce toccata è la pagina corrente l'hash non cambia,
    // quindi hashchange non scatta e l'overlay resterebbe aperto.
    else if (action === "close-menu") { state.menuOpen = false; render(); }
  });

  /* La tendina Ordina per data nelle proposte di G. Il cambio di scelta non
     tocca l'indirizzo della pagina, ridisegna solo l'elenco con l'ordine nuovo. */
  document.addEventListener("change", function (ev) {
    var menu = ev.target.closest("[data-g-ordine]");
    if (!menu) return;
    state.gOrdine = menu.value;
    render();
  });

  document.addEventListener("keydown", function (ev) {
    // Il focus resta nella finestra modale finché questa è aperta. Alla
    // chiusura torna al grafico che l'ha aperta, senza spostare la pagina.
    if (lente && !lente.hidden && ev.key === "Tab") {
      var focusabili = Array.prototype.filter.call(
        lente.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
        function (el) { return el.offsetParent !== null; }
      );
      if (focusabili.length) {
        var primo = focusabili[0];
        var ultimo = focusabili[focusabili.length - 1];
        if (ev.shiftKey && (document.activeElement === primo || !lente.contains(document.activeElement))) {
          ev.preventDefault();
          ultimo.focus();
          return;
        }
        if (!ev.shiftKey && (document.activeElement === ultimo || !lente.contains(document.activeElement))) {
          ev.preventDefault();
          primo.focus();
          return;
        }
      }
    }
    // Con l'immagine aperta le frecce cambiano figura, come ci si aspetta da
    // qualunque visualizzatore.
    if (lente && !lente.hidden && lente.getAttribute("data-multiplo") === "si") {
      if (ev.key === "ArrowLeft")  { ev.preventDefault(); mostraNellaLente(lenteIndice - 1); return; }
      if (ev.key === "ArrowRight") { ev.preventDefault(); mostraNellaLente(lenteIndice + 1); return; }
    }
    if (ev.key !== "Escape") return;
    // Prima si chiude l'immagine ingrandita, che è quella davanti a tutto.
    if (chiudiLente()) return;
    if (state.menuOpen) { state.menuOpen = false; render(); }
  });

  /* Alcuni browser applicano direttamente lo stato hidden del pannello quando
     un controllo dichiara aria-controls. Questo osservatore mantiene allineati
     pannello, pulsante e geometria della pagina anche in quel caso e nei clic
     rapidi, senza ridisegnare l'intero sito. */
  var experiencePanelObserver = new MutationObserver(function (records) {
    var geometryChanged = false;

    records.forEach(function (record) {
      var panel = record.target;
      if (!panel.classList || !panel.classList.contains("exp-accordion-detail")) return;

      var item = panel.closest(".exp-accordion-item");
      var button = item ? item.querySelector(".exp-accordion-summary") : null;
      if (!button) return;

      var expanded = !panel.hidden;
      button.setAttribute("aria-expanded", String(expanded));
      geometryChanged = true;

      if (expanded) {
        var section = item.closest("#l2-experience");
        Array.prototype.forEach.call(section.querySelectorAll(".exp-accordion-detail"), function (otherPanel) {
          if (otherPanel !== panel && !otherPanel.hidden) otherPanel.hidden = true;
        });
      }
    });

    if (geometryChanged) l2ScheduleScrollUi();
  });

  experiencePanelObserver.observe(document.getElementById("app"), {
    subtree: true,
    attributes: true,
    attributeFilter: ["hidden"]
  });

  /* Chi scorre i grafici con il dito o con la rotellina non tocca i comandi, ma
     didascalia e linguette devono seguire lo stesso. Lo scorrimento non risale
     il DOM, quindi si ascolta in fase di cattura: così non serve riagganciare
     niente a ogni render(). Il conto si fa a scorrimento fermo. */
  var attesaScorrimento = null;
  document.addEventListener("scroll", function (ev) {
    var pista = ev.target;
    if (!pista.classList || !pista.classList.contains("figure-viewport")) return;
    var box = pista.closest(".project-figures");
    aggiornaIndicatoreLiquido(box, progressoFigura(pista));
    clearTimeout(attesaScorrimento);
    attesaScorrimento = setTimeout(function () {
      var centro = pista.scrollLeft + pista.clientWidth / 2;
      var vicina = 0, minimo = Infinity;
      Array.prototype.forEach.call(pista.querySelectorAll(".figure-slide"), function (d, i) {
        var distanza = Math.abs(d.offsetLeft + d.clientWidth / 2 - centro);
        if (distanza < minimo) { minimo = distanza; vicina = i; }
      });
      if (vicina !== figuraAttiva(box)) mostraFigura(box, vicina, false);
    }, 120);
  }, true);

  window.addEventListener("hashchange", syncRoute);
  window.addEventListener("resize", function () {
    window.requestAnimationFrame(function () { misuraFrecceFigure(); });
  });
  document.addEventListener("load", function (ev) {
    if (ev.target.matches && ev.target.matches(".project-figure img")) {
      misuraFrecceFigure(ev.target.closest(".project-figures"));
    }
  }, true);
  window.addEventListener("banco:variante", function () {
    state.menuOpen = false;
    state.filter = null;
    render();
    l2SetScrollPosition(0);
  });
  window.addEventListener("banco:v4-layout", function () {
    if (v4Mode()) render();
  });

  window.addEventListener("banco:experience-mode", function () {
    if (v4Mode()) render();
  });

  window.addEventListener("banco:g-layout", function () {
    if (v4Mode()) render();
  });

  window.addEventListener("banco:pagina", function () {
    render();
  });

  window.addEventListener("banco:hero", function () {
    if (v4Mode()) render();
  });

  state.lang = initialLang();
  syncRoute();

  /* Al primo caricamento tutto il sito compare con la stessa onda morbida
     dell'arrivo ai progetti. Il contenuto poi cambia senza ripetere
     l'animazione, che resta un fatto del caricamento. */
  var radiceApp = document.getElementById("app");
  if (radiceApp) radiceApp.classList.add("arrivo-onda");
})();
