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
    var reverseLanguages = ["3.5", "4.5"].indexOf(document.documentElement.getAttribute("data-v5-experience-layout")) !== -1;
    var languageButtons = reverseLanguages
      ? '<button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">EN</button>' +
        '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">IT</button>'
      : '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">IT</button>' +
        '<button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">EN</button>';
    var mobileLanguageButtons = reverseLanguages
      ? '<button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">English</button>' +
        '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">Italiano</button>'
      : '<button type="button" data-lang="it" aria-pressed="' + (lang() === "it") + '">Italiano</button>' +
        '<button type="button" data-lang="en" aria-pressed="' + (lang() === "en") + '">English</button>';
    return '<header class="l2-header">' +
      '<nav class="l2-nav" aria-label="' + esc(italian ? "Navigazione principale" : "Main navigation") + '">' +
        '<a class="l2-mark" href="#l2-top" data-scroll="l2-top" aria-label="Simone Rizzuti">SR</a>' +
        '<ul class="l2-nav-links">' + links + '</ul>' +
        '<div class="l2-nav-actions">' +
          '<div class="l2-languages" role="group" aria-label="' + esc(t().langAria) + '">' +
            languageButtons +
          '</div>' +
        '</div>' +
        '<button type="button" class="l2-menu-button" data-action="menu" aria-expanded="' + state.menuOpen + '" aria-label="' + esc(state.menuOpen ? t().close : t().menu) + '">' +
          '<span></span><span></span>' +
        '</button>' +
      '</nav>' +
      '<div class="l2-scroll-track" aria-hidden="true">' +
        (v3Mode() ? '' : '<span class="l2-scroll-progress"></span>') +
      '</div>' +
      (v4Mode() ? '<div class="l2-mobile-menu' + (state.menuOpen ? ' is-open' : '') +
        '" aria-hidden="' + (!state.menuOpen) + '"' + (state.menuOpen ? '' : ' inert') + '><ul>' + mobileLinks +
        '<li class="l2-mobile-lang">' + mobileLanguageButtons + '</li>' +
      '</ul></div>' : (state.menuOpen ? '<div class="l2-mobile-menu"><ul>' + mobileLinks +
        '<li class="l2-mobile-lang">' + mobileLanguageButtons + '</li>' +
      '</ul></div>' : '')) +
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
      '<span class="g-ordine-etichetta">' + esc(italian ? "Ordina" : "Sort") + '</span>' +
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

  function gMobileProjectCard(p, m, italian) {
    var panelId = "gp-mobile-" + p.slug;
    return '<article class="gp-mobile-card">' +
      '<div class="gp-mobile-meta">' +
        '<span class="gp-b-cat">' + esc(p.category) + '</span>' +
        '<span>' + (m.periodo ? esc(m.periodo) + " / " : "") + esc(m.stato) + '</span>' +
      '</div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<button type="button" class="gp-mobile-toggle" data-action="project-mobile-toggle"' +
        ' aria-expanded="false" aria-controls="' + esc(panelId) + '">' +
        '<span>' + esc(italian ? "Mostra dettagli" : "Show details") + '</span>' +
        '<svg class="l2-icon" viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M6 9l6 6 6-6"></path>' +
        '</svg>' +
      '</button>' +
      '<div class="gp-mobile-panel" id="' + esc(panelId) + '" hidden>' +
        '<div class="gp-mobile-panel-inner">' +
          '<p>' + esc(p.subtitle) + '</p>' +
          gChips(p, italian) +
          '<a class="gp-mobile-open" href="#/progetti/' + esc(p.slug) + '">' +
            '<span>' + esc(italian ? "Apri la scheda completa" : "Open full project") + '</span>' +
            iconArrowUpRight() +
          '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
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
          '<span class="gp-e-titolo"><h3>' + esc(p.title) + '</h3></span>' +
          '<span class="gp-e-strumenti">' + gChips(p, italian) + '</span>' +
          '<span class="gp-e-meta"><span>' + (m.periodo ? esc(m.periodo) + " / " : "") + esc(m.stato) + '</span><span aria-hidden="true">' + iconArrowUpRight() + '</span></span>' +
          '<span class="gp-e-aperta"><span class="gp-e-interno">' +
            '<p class="gp-b-sub">' + esc(firstSentence(p.subtitle)) + '</p>' +
            gChips(p, italian) +
            '<span class="gp-e-vai"><span>' + esc(italian ? "Apri la scheda completa" : "Open full project") + '</span>' + iconArrowUpRight() + '</span>' +
          '</span></span>' +
        '</a>' + gMobileProjectCard(p, m, italian);
      }).join("") + '</div>';
    }
    return "";
  }

  function ledgerlyTimeline(title, entries) {
    return '<div class="l2-timeline"><h3>' + esc(title) + '</h3><ol>' + entries.map(function (entry, i) {
      return '<li' + (i < entries.length - 1 ? ' class="l2-has-next"' : '') + '>' +
        '<span class="l2-dot" aria-hidden="true"></span>' +
        '<p class="l2-period">' + esc(entry.period) + '</p>' +
        '<h4>' + esc(entry.role) + '</h4>' +
        '<p class="l2-institution">' + esc(entry.org) + '</p>' +
        experienceRichDetail(entry, true, "l2-entry-description") +
      '</li>';
    }).join("") + '</ol></div>';
  }

  function experienceRichDetail(entry, italian, leadClass) {
    var extra = "";
    if (Array.isArray(entry.highlights) && entry.highlights.length) {
      extra += '<dl class="exp-rich-highlights">' + entry.highlights.map(function (item) {
        return '<div><dt>' + esc(item[0]) + '</dt><dd>' + esc(item[1]) + '</dd></div>';
      }).join("") + '</dl>';
    }
    if (Array.isArray(entry.bullets) && entry.bullets.length) {
      extra += '<ul class="exp-rich-bullets">' + entry.bullets.map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join("") + '</ul>';
    }
    if (entry.thesis) {
      extra += '<p class="exp-rich-thesis"><strong>' + esc(italian ? "Tesi:" : "Thesis:") + '</strong> ' + esc(entry.thesis) + '</p>';
    }
    if (entry.note) {
      extra += '<p class="exp-rich-note">' + esc(entry.note) + '</p>';
    }
    return '<div class="exp-rich-detail"><p class="' + esc(leadClass) + '">' + esc(entry.detail) + '</p>' +
      (extra ? '<div class="exp-rich-extra">' + extra + '</div>' : '') + '</div>';
  }

  function mobileExperienceDetail(entry, italian, leadClass) {
    if (Array.isArray(entry.mobileBullets) && entry.mobileBullets.length) {
      return '<div class="exp-rich-detail"><div class="exp-rich-extra"><ul class="exp-rich-bullets">' +
        entry.mobileBullets.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join("") +
      '</ul></div></div>';
    }
    return experienceRichDetail(entry, italian, leadClass);
  }

  function experienceAccordionItem(entry, groupName, index, expanded, italian, concise) {
    var detailId = groupName + "-" + index + "-detail";
    return '<article class="exp-accordion-item">' +
      '<button type="button" class="exp-accordion-summary" data-action="experience-toggle" aria-expanded="' + String(expanded) + '" aria-controls="' + esc(detailId) + '">' +
        '<span class="exp-node" aria-hidden="true"></span>' +
        '<span class="exp-period">' + esc(entry.period) + '</span>' +
        '<span class="exp-heading"><strong>' + esc(entry.role) + '</strong><span>' + esc(entry.org) + '</span></span>' +
        '<span class="exp-toggle" aria-hidden="true"><span></span><span></span></span>' +
      '</button>' +
      '<div class="exp-accordion-detail' + (expanded && concise ? ' is-open' : '') + '" id="' + esc(detailId) + '"' + (expanded ? '' : ' hidden') + '>' + (concise ? mobileExperienceDetail(entry, italian, "exp-detail-lead") : experienceRichDetail(entry, italian, "exp-detail-lead")) + '</div>' +
    '</article>';
  }

  function experienceAColumn(title, entries, groupName, compact, italian) {
    return '<div class="exp-a-column' + (compact ? ' is-compact' : '') + '">' +
      '<h3>' + esc(title) + '</h3>' +
      '<div class="exp-a-stack">' + entries.map(function (entry, i) {
        return experienceAccordionItem(entry, groupName, i, !compact && i === 0, italian);
      }).join("") + '</div>' +
    '</div>';
  }

  function experienceALayout(jobs, education, italian) {
    return '<div class="exp-a-layout">' +
      experienceAColumn(italian ? "Esperienze professionali" : "Work Experience", jobs, "exp-a-work", false, italian) +
      experienceAColumn(italian ? "Formazione" : "Education", education, "exp-a-education", true, italian) +
    '</div>';
  }

  function experienceBChoice(entry, groupName, index, selected) {
    var panelId = "exp-b-" + groupName + "-" + index;
    return '<button type="button" class="exp-b-choice" data-exp-b-choice="' + esc(panelId) + '">' +
      '<span class="exp-b-period">' + esc(entry.period) + '</span>' +
      '<span class="exp-b-choice-copy"><strong>' + esc(entry.role) + '</strong><span>' + esc(entry.org) + '</span></span>' +
    '</button>';
  }

  function experienceBPanel(entry, groupName, index, label, selected, italian) {
    var panelId = "exp-b-" + groupName + "-" + index;
    return '<article class="exp-b-panel" data-exp-b-panel="' + esc(panelId) + '">' +
      '<p class="exp-b-label">' + esc(label) + '</p>' +
      '<p class="exp-b-panel-period">' + esc(entry.period) + '</p>' +
      '<h3>' + esc(entry.role) + '</h3>' +
      '<p class="exp-b-org">' + esc(entry.org) + '</p>' +
      experienceRichDetail(entry, italian, "exp-b-description") +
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
      return experienceBPanel(entry, "work", i, workLabel, i === 0, italian);
    }).join("") + education.map(function (entry, i) {
      return experienceBPanel(entry, "education", i, educationLabel, false, italian);
    }).join("");
    return '<div class="exp-b-layout"><nav class="exp-b-rail" aria-label="' + esc(italian ? "Seleziona un'esperienza" : "Select an experience") + '">' + choices + '</nav>' +
      '<div class="exp-b-stage" aria-live="polite">' + panels + '</div></div>';
  }

  function experienceCEducationItem(entry, italian) {
    return '<article class="exp-c-education-item"><span class="exp-c-node" aria-hidden="true"></span>' +
      '<p class="exp-period">' + esc(entry.period) + '</p><h4>' + esc(entry.role) + '</h4>' +
      '<p class="exp-c-org">' + esc(entry.org) + '</p>' + experienceRichDetail(entry, italian, "exp-c-description") + '</article>';
  }

  function experienceCLayout(jobs, education, italian) {
    return '<div class="exp-c-layout"><div class="exp-c-work"><h3>' + esc(italian ? "Esperienze professionali" : "Work Experience") + '</h3>' +
      '<div class="exp-c-work-stack">' + jobs.map(function (entry, i) {
        return experienceAccordionItem(entry, "exp-c-work", i, i === 0, italian);
      }).join("") + '</div></div>' +
      '<div class="exp-c-education"><h3>' + esc(italian ? "Formazione" : "Education") + '</h3>' +
      '<div class="exp-c-education-track">' + education.map(function (entry) { return experienceCEducationItem(entry, italian); }).join("") + '</div></div></div>';
  }

  function mobileExperienceGroup(title, entries, groupName, variant, italian) {
    return '<div class="mexp-group mexp-group--' + esc(variant) + '"><h3>' + esc(title) + '</h3>' +
      entries.map(function (entry, i) {
        return experienceAccordionItem(entry, groupName, i, false, italian, true);
      }).join("") + '</div>';
  }

  function mobileExperienceTimelineItem(entry, index, italian, headingTag) {
    var category = [2, 3, 5].indexOf(index) !== -1
      ? (italian ? "Esperienze professionali" : "Work Experience")
      : (italian ? "Formazione" : "Education");
    var tag = headingTag === "h4" ? "h4" : "h3";
    return '<li class="mexp-timeline-item"><span class="mexp-timeline-dot" aria-hidden="true"></span>' +
      '<p class="mexp-timeline-category">' + esc(category) + '</p>' +
      '<p class="mexp-timeline-period">' + esc(entry.period) + '</p>' +
      '<' + tag + '>' + esc(entry.role) + '</' + tag + '><p class="mexp-timeline-org">' + esc(entry.org) + '</p>' +
      mobileExperienceDetail(entry, italian, "mexp-timeline-detail") + '</li>';
  }

  function mobileExperienceLayout(layout, jobs, education, italian) {
    var workLabel = italian ? "Esperienze professionali" : "Work Experience";
    var educationLabel = italian ? "Formazione" : "Education";
    if (layout === "3.5" || layout === "4.5") {
      return '<div class="mexp mexp--accordion">' +
        mobileExperienceGroup(workLabel, jobs, "mexp-work", "accordion", italian) +
        mobileExperienceGroup(educationLabel, education, "mexp-education", "accordion", italian) + '</div>';
    }
    if (layout === "2") {
      return '<div class="mexp mexp--inline">' +
        mobileExperienceGroup(workLabel, jobs, "mexp-work", "inline", italian) +
        mobileExperienceGroup(educationLabel, education, "mexp-education", "inline", italian) + '</div>';
    }
    if (layout === "6") {
      return '<div class="mexp mexp--split-timeline">' +
        '<section class="mexp-timeline-section" aria-labelledby="mexp-work-heading"><h3 id="mexp-work-heading">' + esc(workLabel) + '</h3>' +
          '<div class="mexp--scroll-timeline"><span class="mexp-timeline-rail" aria-hidden="true"><span class="mexp-timeline-progress"></span></span><ol>' +
            jobs.map(function (entry, index) { return mobileExperienceTimelineItem(entry, index, italian, "h4"); }).join("") +
          '</ol></div></section>' +
        '<section class="mexp-timeline-section" aria-labelledby="mexp-education-heading"><h3 id="mexp-education-heading">' + esc(educationLabel) + '</h3>' +
          '<div class="mexp--scroll-timeline"><span class="mexp-timeline-rail" aria-hidden="true"><span class="mexp-timeline-progress"></span></span><ol>' +
            education.map(function (entry, index) { return mobileExperienceTimelineItem(entry, index, italian, "h4"); }).join("") +
          '</ol></div></section>' +
        '</div>';
    }
    return '<div class="mexp mexp--accordion">' +
      mobileExperienceGroup(workLabel, jobs, "mexp-work", "accordion", italian) +
      mobileExperienceGroup(educationLabel, education, "mexp-education", "accordion", italian) + '</div>';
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
        ? esc("Laureato magistrale in Economia e Finanza all'Università Ca' Foscari di Venezia") + '<br>' + esc("Commerciale Retail, Banca Sella, Torino")
        : esc("MSc in Economics and Finance") + "<br>" +
          esc("Ca' Foscari University of Venice") + "<br>" + esc("Retail Banker, Banca Sella, Turin"))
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
    var mobileExperienceChoice = v4 ? document.documentElement.getAttribute("data-v5-experience-layout") : "";
    var mobileExperiencePrototype = ["3.5", "4.5"].indexOf(mobileExperienceChoice) !== -1 &&
      window.matchMedia("(width < 1024px)").matches;
    var experiencePrototype = ["a", "b", "c", "h", "g"].indexOf(experienceMode) !== -1;
    var jobs = ((experiencePrototype || mobileExperiencePrototype)
      ? [data.experience[6], data.experience[2], data.experience[3], data.experience[5]]
      : [data.experience[6], data.experience[2], data.experience[3]]).filter(Boolean);
    var education = ((experiencePrototype || mobileExperiencePrototype)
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
    var versionFivePointFive = document.documentElement.getAttribute("data-v5-version") === "5.5" &&
      window.matchMedia("(width < 1024px)").matches;
    var groups = versionFivePointFive ? (italian ? [
      { title: "Finanza e metodi quantitativi", items: ["Analisi di bilancio", "Valutazione d'impresa", "Equity research", "Portafoglio e gestione del rischio", "Econometria applicata", "Dati panel e serie storiche", "Forecasting"] },
      { title: "Strumenti e software", items: ["Office", "Excel", "Python", "R", "Bloomberg", "Morningstar", "JustETF", "Claude Code", "Codex", "Obsidian"] },
      { title: "Lingue", items: ["Italiano madrelingua", "Inglese C1 - IELTS (7)", "Spagnolo B1"] }
    ] : [
      { title: "Finance & Quantitative Methods", items: ["Financial Statement Analysis", "Company Valuation", "Equity Research", "Portfolio & Risk Management", "Applied Econometrics", "Panel Data & Time Series", "Forecasting"] },
      { title: "Tools & Softwares", items: ["Office", "Excel", "Python", "R", "Bloomberg", "Morningstar", "JustETF", "Claude Code", "Codex", "Obsidian"] },
      { title: "Languages", items: ["Italian - Native", "English C1 - IELTS (7)", "Spanish B1"] }
    ]) : (italian ? [
      { title: "Finanza ed economia", items: ["Analisi finanziaria", "Finanza aziendale", "Valutazione d'impresa", "Mercati", "Econometria", "Gestione del rischio"] },
      { title: "Dati e tecnologia", items: ["Python", "R", "Excel", "Bloomberg", "Koyfin", "Obsidian"] },
      { title: "Lingue", items: ["Italiano", "English"] }
    ] : [
      { title: "Finance & Economics", items: ["Financial Analysis", "Corporate Finance", "Company Valuation", "Markets", "Econometrics", "Risk Management"] },
      { title: "Data & Technology", items: ["Python", "R", "Excel", "Bloomberg", "Koyfin", "Obsidian"] },
      { title: "Languages", items: ["Italian", "English"] }
    ]);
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

    /* Skyline di Venezia al fondo della hero anche su tablet e mobile, a tutto
       sangue da bordo a bordo: nessun taglio sui margini, il disegno prosegue
       oltre i bordi della pagina. Rispetto al desktop usa slice ancorato a
       destra e in basso, così ingrandisce ritagliando solo la parte sinistra;
       resa e sfumatura allo scorrimento sono nel foglio dei componenti
       responsive e in l2SyncScrollUi. */
    var heroSkyline = '<svg class="v8-hero-skyline" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
      '<svg class="v8-hero-panorama" x="0" y="0" width="100%" height="100%" viewBox="0 140 2172 498" preserveAspectRatio="xMaxYMax slice">' +
        '<image href="assets/venezia-skyline-v3.png" x="0" y="0" width="2172" height="724"/>' +
      '</svg>' +
      '<line x1="0" y1="100%" x2="100%" y2="100%" stroke="currentColor" stroke-width="1" opacity="0.24"/>' +
    '</svg>';
    return '<section id="l2-top" class="l2-hero">' +
      heroSkyline +
      '<div class="l2-hero-layout">' +
        '<div class="l2-hero-intro">' +
          /* Le distanze della home sono spacer elastici con pesi diversi,
             scelta del 3 settembre. Lo spazio fra l'ultimo paragrafo e i
             pulsanti cresce meno degli altri, con un minimo di 32 px. */
          '<div class="h-spacer h-spacer-alto" aria-hidden="true"></div>' +
          '<div class="l2-hero-identity">' +
            '<p class="l2-kicker">' + esc(italian ? "Laureato a ottobre 2026" : "Graduated October 2026") + '</p>' +
            '<h1>' + esc(data.person.name) + '</h1>' +
          '</div>' +
          '<div class="h-spacer h-spacer-medio" aria-hidden="true"></div>' +
          '<div class="l2-hero-copy">' +
            '<p class="l2-hero-lead">' + heroLeadHtml + '</p>' +
            (heroDetail ? '<p class="l2-hero-detail">' + esc(heroDetail) + '</p>' : '') +
          '</div>' +
          '<div class="h-spacer h-spacer-detto" aria-hidden="true"></div>' +
          '<div class="l2-hero-actions">' +
            '<a class="l2-primary" href="#l2-projects" data-scroll="l2-projects">' + esc(italian ? "Vedi progetti" : "View projects") + iconArrowDown() + '</a>' +
            '<a class="l2-secondary" href="#l2-contact" data-scroll="l2-contact">' + esc(italian ? "Contatti" : "Contacts") + '</a>' +
          '</div>' +
          '<div class="h-spacer h-spacer-fine" aria-hidden="true"></div>' +
        '</div>' +
        heroPanel +
      '</div>' +
      (v3 ? '' : '<div class="l2-hero-bottom"><a class="l2-scroll-cue" href="#l2-projects" data-scroll="l2-projects">' + esc(italian ? "Progetti" : "Projects") + ' <span aria-hidden="true">↓</span></a></div>') +
    '</section>' +
    '<section id="l2-projects" class="l2-section">' + projectsHeading +
      projectList +
    '</section>' +
    '<section id="l2-experience" class="l2-section">' + ledgerlySectionHeading(experienceTitle) +
      (mobileExperiencePrototype
        ? mobileExperienceLayout(mobileExperienceChoice, jobs, education, italian)
        : experiencePrototype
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
      '<div class="l2-contact-links"><a class="l2-secondary" href="' + esc(linkedin.url) + '" target="_blank" rel="noopener noreferrer">LinkedIn' + iconArrowUpRight() + '</a>' +
      '<a class="l2-secondary" href="' + esc(github.url) + '" target="_blank" rel="noopener noreferrer">GitHub' + iconArrowUpRight() + '</a>' +
      (cv
        ? '<a class="l2-text-action" href="' + esc(cv.url) + '" download>' + esc(italian ? "Scarica CV" : "Download CV") + '</a>'
        : '<span class="l2-text-action" aria-disabled="true">' + esc(italian ? "Scarica CV" : "Download CV") + '</span>') + '</div></div></div>' +
      '<footer class="l2-footer"><div><p>© 2026 Simone Rizzuti</p></div></footer>' +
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
    var fourPointFive = document.documentElement.getAttribute("data-v5-experience-layout") === "4.5" &&
      window.matchMedia("(width < 1024px)").matches;
    var invitoApertura = lang() === "it" ? "Tocca l’immagine per aprirla" : "Tap the image to view full screen";

    var linguette = !multiplo ? "" :
      '<div class="figure-tabs' + (fourPointFive ? ' figure-tabs--dots' : '') + '" role="tablist" aria-label="' + esc(ui.figuresLabel || ui.figureLabel) + '"' +
        (fourPointFive ? ' style="--figure-dot-start: ' + (4 * elenco.length + 14) + 'px; --figure-liquid-offset: 0px; --figure-liquid-width: 8px"' : '') + '>' +
        elenco.map(function (im, i) {
          return '<button type="button" class="figure-tab' + (fourPointFive ? ' figure-dot' : '') + '" role="tab" data-fig="' + i + '"' +
                 ' aria-selected="' + (i === 0) + '" aria-label="' + esc((ui.figureLabel || "Figure") + " " + (i + 1) + ": " + (im.tab || im.caption.split(".")[0])) + '"' +
                 (fourPointFive ? ' style="--figure-dot-left: ' + (4 * elenco.length + 14 - 8 * i) + 'px"' : '') + '>' +
                 (fourPointFive ? "" : '<span class="figure-tab-n">' + (i + 1) + '</span>' + esc(im.tab || im.caption.split(".")[0])) +
                 '</button>';
        }).join("") +
      '</div>';

    // Le frecce vivono dentro la cornice del zoom, quindi nascono prima
    // delle diapositive che le citano.
    var frecce = !multiplo ? "" :
      '<button type="button" class="figure-arrow" data-figstep="-1"' +
        ' aria-label="' + esc(ui.figurePrev) + '">&#8249;</button>' +
      '<button type="button" class="figure-arrow" data-figstep="1"' +
        ' aria-label="' + esc(ui.figureNext) + '">&#8250;</button>';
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
          (fourPointFive ? '' : '<span class="figure-full-overlay" aria-hidden="true">' +
            '<span>Full Image</span>' + iconExpandDiagonal() +
          '</span>') +
        '</a>' +
      '</div>';
    }).join("");

    var figure = '<figure class="project-figure">' +
        (fourPointFive ? '<p class="figure-prelude">' + esc(invitoApertura) + '<span class="figure-prelude-icon" aria-hidden="true">' + iconExpandDiagonal() + '</span></p>' : '') +
        '<div class="figure-stage">' + frecce +
          '<div class="figure-viewport">' + diapositive + '</div>' +
        '</div>' +
        linguette +
        '<figcaption aria-live="polite">' + esc(elenco[0].caption) +
          (fourPointFive ? '' : ' <span class="figure-hint">' + esc(ui.figureZoom) + '</span>') + '</figcaption>' +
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
  var lentePinch = null;
  var lentePan = null;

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
          '<div class="lente-viewport"><div class="lente-track"></div></div>' +
          '<div class="lente-dots" role="tablist"></div>' +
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
        icona(ICONE.prec) + '</button>' +
      '<button type="button" class="lente-comando lente-succ" data-lentestep="1">' +
        icona(ICONE.succ) + '</button>';
    document.body.appendChild(lente);

    // Aprendo o chiudendo la didascalia l'immagine cambia altezza, e quindi
    // larghezza. Si riallinea a movimento finito, non durante.
    lente.querySelector(".lente-nota-corpo")
         .addEventListener("transitionend", allineaNota);
    var lenteViewport = lente.querySelector(".lente-viewport");
    lenteViewport.addEventListener("touchstart", function (ev) {
      var attiva = lente.querySelector(".lente-slide[data-active] img");
      if (lente.hidden || !lente.hasAttribute("data-v5-gallery") || !attiva) return;
      if (ev.touches.length === 2) {
        var dx = ev.touches[0].clientX - ev.touches[1].clientX;
        var dy = ev.touches[0].clientY - ev.touches[1].clientY;
        lentePan = null;
        lentePinch = { distanza: Math.hypot(dx, dy), zoom: Number(attiva.dataset.zoom || 1) };
      } else if (ev.touches.length === 1 && Number(attiva.dataset.zoom || 1) > 1.01) {
        lentePan = {
          x: ev.touches[0].clientX,
          y: ev.touches[0].clientY,
          baseX: Number(attiva.dataset.panX || 0),
          baseY: Number(attiva.dataset.panY || 0)
        };
      }
    }, { passive: true });
    lenteViewport.addEventListener("touchmove", function (ev) {
      var attiva = lente.querySelector(".lente-slide[data-active] img");
      if (!attiva) return;
      if (lentePinch && ev.touches.length === 2) {
        var dx = ev.touches[0].clientX - ev.touches[1].clientX;
        var dy = ev.touches[0].clientY - ev.touches[1].clientY;
        if (!lentePinch.distanza) return;
        ev.preventDefault();
        var zoom = Math.max(1, Math.min(3, lentePinch.zoom * Math.hypot(dx, dy) / lentePinch.distanza));
        attiva.dataset.zoom = String(zoom);
        attiva.style.setProperty("--lente-zoom", zoom);
        aggiornaStatoZoomLente();
        limitaPanLente(attiva, Number(attiva.dataset.panX || 0), Number(attiva.dataset.panY || 0));
      } else if (lentePan && ev.touches.length === 1) {
        ev.preventDefault();
        limitaPanLente(attiva,
          lentePan.baseX + ev.touches[0].clientX - lentePan.x,
          lentePan.baseY + ev.touches[0].clientY - lentePan.y);
      }
    }, { passive: false });
    lenteViewport.addEventListener("touchend", function (ev) {
      if (ev.touches.length < 2) lentePinch = null;
      if (!ev.touches.length) lentePan = null;
    }, { passive: true });
    lenteViewport.addEventListener("touchcancel", function () { lentePinch = null; lentePan = null; }, { passive: true });
    window.addEventListener("resize", function () {
      allineaNota();
      misuraNotaLente();
      aggiornaStatoZoomLente();
    });
  }

  function diapositiveDi(box) {
    return box ? box.querySelectorAll(".figure-slide") : [];
  }

  function limitaPanLente(img, x, y) {
    var pista = lente.querySelector(".lente-viewport");
    var zoom = Number(img.dataset.zoom || 1);
    var limiteX = Math.max(0, (img.offsetWidth * zoom - pista.clientWidth) / 2);
    var zoomEsteso = pista.hasAttribute("data-zoomed");
    var limiteY = zoomEsteso
      ? Math.max(0, img.offsetHeight * zoom - pista.clientHeight)
      : Math.max(0, (img.offsetHeight * zoom - pista.clientHeight) / 2);
    var panX = Math.max(-limiteX, Math.min(limiteX, x));
    var panY = zoomEsteso
      ? Math.max(0, Math.min(limiteY, y))
      : Math.max(-limiteY, Math.min(limiteY, y));
    img.dataset.panX = String(panX);
    img.dataset.panY = String(panY);
    img.style.setProperty("--lente-pan-x", panX + "px");
    img.style.setProperty("--lente-pan-y", panY + "px");
  }

  function aggiornaStatoZoomLente() {
    var pista = lente && lente.querySelector(".lente-viewport");
    var attiva = lente && lente.querySelector(".lente-slide[data-active] img");
    if (!pista || !attiva) return;
    if (Number(attiva.dataset.zoom || 1) > 1.01) {
      var eraZoom = pista.hasAttribute("data-zoomed");
      if (eraZoom) pista.removeAttribute("data-zoomed");
      var quadro = lente.querySelector(".lente-quadro");
      var chiudi = lente.querySelector(".lente-chiudi");
      var pallini = lente.querySelector(".lente-dots");
      var riquadro = quadro.getBoundingClientRect();
      var immagine = pista.getBoundingClientRect();
      var chiusura = chiudi.getBoundingClientRect();
      var palliniRect = pallini.getBoundingClientRect();
      quadro.style.setProperty("--lente-zoom-top", Math.max(0, chiusura.bottom - riquadro.top + 12) + "px");
      quadro.style.setProperty("--lente-zoom-bottom", Math.max(0, riquadro.bottom - immagine.bottom) + "px");
      quadro.style.setProperty("--lente-dots-top", Math.max(0, palliniRect.top - riquadro.top) + "px");
      pista.setAttribute("data-zoomed", "");
    } else {
      pista.removeAttribute("data-zoomed");
    }
  }

  function preparaGalleriaLente() {
    var pista = lente.querySelector(".lente-viewport");
    var track = lente.querySelector(".lente-track");
    var pallini = lente.querySelector(".lente-dots");
    var diap = diapositiveDi(lenteBox);
    if (!lente.hasAttribute("data-v5-gallery")) {
      track.innerHTML = "";
      pallini.innerHTML = "";
      return;
    }
    var ui = t();
    track.innerHTML = Array.prototype.map.call(diap, function (d, i) {
      var img = d.querySelector("img");
      return '<div class="lente-slide" data-lente-fig="' + i + '"><img src="' + esc(img.getAttribute("src")) + '" alt="' + esc(img.getAttribute("alt") || "") + '"></div>';
    }).join("");
    pallini.setAttribute("aria-label", ui.figuresLabel || ui.figureLabel || "Figures");
    pallini.setAttribute("style", "--figure-dot-start: " + (4 * diap.length + 14) + "px; --figure-liquid-offset: 0px; --figure-liquid-width: 8px");
    pallini.innerHTML = Array.prototype.map.call(diap, function (d, i) {
      return '<button type="button" class="lente-dot" role="tab" data-lente-fig="' + i + '" aria-selected="' + (i === 0) + '" aria-label="' + esc((ui.figureLabel || "Figure") + " " + (i + 1) + ": " + (d.getAttribute("data-tab") || "")) + '" style="--figure-dot-left: ' + (4 * diap.length + 14 - 8 * i) + 'px"></button>';
    }).join("");
    Array.prototype.forEach.call(track.querySelectorAll("img"), function (img) {
      img.addEventListener("load", function () {
        allineaNota();
        misuraNotaLente();
      });
    });
    pista.scrollLeft = 0;
  }

  /* Porta nella lente la figura di indice dato. Le figure girano in tondo, così
     né la prima né l'ultima diventano un vicolo cieco. */
  function mostraNellaLente(indice, senzaScorrimento, progresso) {
    var diap = diapositiveDi(lenteBox);
    if (!diap.length) return;
    var n = diap.length;
    lenteIndice = ((indice % n) + n) % n;

    var scelta = diap[lenteIndice];
    var img = scelta.querySelector("img");
    var ui = t();

    var galleria = lente.hasAttribute("data-v5-gallery");
    if (galleria) {
      var pista = lente.querySelector(".lente-viewport");
      var diapositiveLente = lente.querySelectorAll(".lente-slide");
      Array.prototype.forEach.call(diapositiveLente, function (d, i) {
        if (i === lenteIndice) d.setAttribute("data-active", "");
        else d.removeAttribute("data-active");
      });
      Array.prototype.forEach.call(lente.querySelectorAll(".lente-dot"), function (pallino, i) {
        pallino.setAttribute("aria-selected", String(i === lenteIndice));
      });
      lentePan = null;
      aggiornaStatoZoomLente();
      if (pista && diapositiveLente[lenteIndice]) {
        var sinistra = diapositiveLente[lenteIndice].offsetLeft - (pista.clientWidth - diapositiveLente[lenteIndice].clientWidth) / 2;
        if (senzaScorrimento) {
          // L'apertura deve comparire già sulla figura scelta. L'override
          // temporaneo evita che scroll-behavior: smooth animi il salto da 0
          // alla posizione che era già attiva nel carosello normale.
          var comportamento = pista.style.scrollBehavior;
          pista.style.scrollBehavior = "auto";
          pista.scrollLeft = sinistra;
          void pista.offsetWidth;
          if (comportamento) pista.style.scrollBehavior = comportamento;
          else pista.style.removeProperty("scroll-behavior");
        } else pista.scrollTo({ left: sinistra, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        aggiornaIndicatoreLente(typeof progresso === "number" ? progresso : progressoLente(pista));
      }
    } else {
      var grande = lente.querySelector(".lente-image");
      grande.setAttribute("src", img.getAttribute("src"));
      grande.setAttribute("alt", img.getAttribute("alt") || "");
      // Se l'immagine è già nella cache è pronta subito, altrimenti si aspetta.
      grande.onload = allineaNota;
    }

    lente.querySelector(".lente-n").textContent = String(lenteIndice + 1);
    lente.querySelector(".lente-titolo").textContent = scelta.getAttribute("data-tab") || "";
    lente.querySelector(".lente-conta").textContent =
      n > 1 ? (lenteIndice + 1) + " " + ui.figureOf + " " + n : "";
    aggiornaDidascaliaLente(scelta);

    // Con una figura sola le frecce non servono e sparirebbero comunque a vuoto.
    lente.setAttribute("data-multiplo", n > 1 ? "si" : "no");

    /* Quando la lente è aperta, la sua pista è l'unica sorgente dello stato.
       Lasciare in moto anche il carosello normale (che resta sotto al dialogo)
       produceva due eventi scroll concorrenti: chiudendo durante una transizione
       si poteva quindi rientrare su una posizione intermedia. Il passaggio alla
       pista normale avviene una sola volta, in chiudiLente(). */
    allineaNota();
  }

  /* La didascalia deve cominciare e finire dove comincia e finisce l'immagine.
     Quanto sia larga l'immagine non si sa in anticipo, perché dipende dall'altezza
     che le resta una volta tolta la didascalia, e la didascalia cambia altezza a
     seconda di quanto testo ci sta per riga. Le due cose si inseguono, quindi si
     misura, si assegna e si rimisura finché il numero non si ferma. Tre giri
     bastano sempre, e avvengono tutti prima che lo schermo venga ridisegnato. */
  function allineaNota() {
    if (!lente || lente.hidden) return;
    var img = lente.querySelector(".lente-slide[data-active] img") || lente.querySelector(".lente-image");
    var nota = lente.querySelector(".lente-nota");
    if (!img.naturalWidth) return;          // immagine non ancora arrivata
    nota.style.maxWidth = "";
    for (var k = 0; k < 3; k++) {
      var w = Math.round(img.getBoundingClientRect().width);
      if (!w || nota.style.maxWidth === w + "px") break;
      nota.style.maxWidth = w + "px";
    }
  }

  /* In full view si riserva l'altezza della didascalia più lunga del progetto.
     Così, cambiando figura, il quadro e i pallini non cambiano mai posizione. */
  function misuraNotaLente() {
    if (!lente || lente.hidden || !lente.hasAttribute("data-v5-gallery") || !lenteBox) return;
    var nota = lente.querySelector(".lente-nota");
    var larghezza = Math.round(nota.getBoundingClientRect().width);
    /* Una larghezza degenerata misurerebbe una riserva assurda e nasconderebbe
       l'immagine. La misura resta dentro i limiti plausibili della pagina. */
    larghezza = Math.min(Math.max(larghezza, 240), 1170);
    var prova = nota.cloneNode(true);
    prova.className += " lente-nota--misura";
    prova.style.position = "absolute";
    prova.style.left = "-9999px";
    prova.style.top = "0";
    prova.style.bottom = "auto";
    prova.style.transform = "none";
    prova.style.visibility = "hidden";
    prova.style.pointerEvents = "none";
    prova.style.width = larghezza + "px";
    prova.style.maxWidth = "none";
    prova.style.height = "auto";
    prova.style.minHeight = "0";
    prova.style.flex = "0 0 auto";
    lente.appendChild(prova);
    var testo = prova.querySelector(".lente-nota-corpo p");
    var altezza = 0;
    Array.prototype.forEach.call(diapositiveDi(lenteBox), function (diapositiva) {
      testo.textContent = diapositiva.getAttribute("data-caption") || "";
      altezza = Math.max(altezza, Math.ceil(prova.getBoundingClientRect().height));
    });
    prova.remove();
    if (altezza) lente.style.setProperty("--lente-nota-riserva", altezza + "px");
  }

  /* Ogni progetto conserva il posto della sua didascalia più lunga. La misura
     resta locale al relativo carosello: progetti con testi più brevi non si
     portano dietro il vuoto di quelli più descrittivi. */
  function misuraDidascalieFigure() {
    if (document.documentElement.getAttribute("data-v5-experience-layout") !== "4.5" ||
        !window.matchMedia("(width < 1024px)").matches) return;
    Array.prototype.forEach.call(document.querySelectorAll(".project-figures"), function (box) {
      var didascalia = box.querySelector("figcaption");
      var figure = box.querySelector(".project-figure");
      var diapositive = diapositiveDi(box);
      if (!didascalia || !figure || !diapositive.length) return;
      var larghezza = Math.round(didascalia.getBoundingClientRect().width);
      if (!larghezza) return;
      var prova = didascalia.cloneNode(true);
      prova.setAttribute("aria-hidden", "true");
      prova.style.position = "absolute";
      prova.style.left = "-9999px";
      prova.style.top = "0";
      prova.style.width = larghezza + "px";
      prova.style.height = "auto";
      prova.style.minHeight = "0";
      prova.style.margin = "0";
      prova.style.visibility = "hidden";
      prova.style.pointerEvents = "none";
      figure.appendChild(prova);
      var altezza = 0;
      Array.prototype.forEach.call(diapositive, function (diapositiva) {
        prova.textContent = diapositiva.getAttribute("data-caption") || "";
        altezza = Math.max(altezza, Math.ceil(prova.getBoundingClientRect().height));
      });
      prova.remove();
      didascalia.style.setProperty("--figure-caption-riserva", altezza + "px");
    });
  }

  function aggiornaNota() {
    var ui = t();
    var nota = lente.querySelector(".lente-nota");
    var testa = lente.querySelector(".lente-nota-testa");
    if (notaAperta) nota.setAttribute("data-aperta", ""); else nota.removeAttribute("data-aperta");
    testa.setAttribute("aria-expanded", String(notaAperta));
    testa.setAttribute("aria-label", notaAperta ? ui.figureNoteHide : ui.figureNoteShow);
  }

  /* Ruotando il telefono con la lente aperta le misure prese all'apertura
     diventano vecchie e in orizzontale il grafico spariva, bug segnalato da
     Simone il 3 settembre. Al resize la lente si rimisura e la diapositiva
     attiva torna centrata, senza animazioni. */
  function riallineaLenteAlRuotamento() {
    if (!lente || lente.hidden) return;
    misuraNotaLente();
    allineaNota();
    aggiornaStatoZoomLente();
    var pista = lente.querySelector(".lente-viewport");
    var attiva = lente.querySelector(".lente-slide[data-active]");
    if (pista && attiva) {
      var sinistra = attiva.offsetLeft - (pista.clientWidth - attiva.clientWidth) / 2;
      pista.style.scrollBehavior = "auto";
      pista.scrollLeft = sinistra;
      void pista.offsetWidth;
      pista.style.removeProperty("scroll-behavior");
    }
  }
  window.addEventListener("resize", riallineaLenteAlRuotamento, { passive: true });
  /* Su alcuni telefoni il cambio di orientamento arriva prima che il layout
     sia vero: una seconda passata a distanza sistema le misure definitive. */
  window.addEventListener("orientationchange", function () {
    window.setTimeout(riallineaLenteAlRuotamento, 300);
  });

  function apriLente(box, indice, trigger) {
    if (!lente) costruisciLente();
    var ui = t();
    lenteBox = box;
    lenteTrigger = trigger || document.activeElement;
    lente.setAttribute("aria-label", ui.figuresLabel || ui.figureLabel || "Full Image");
    if (document.documentElement.getAttribute("data-v5-experience-layout") === "4.5" &&
        window.matchMedia("(width < 1024px)").matches) {
      lente.setAttribute("data-v5-gallery", "");
    } else {
      lente.removeAttribute("data-v5-gallery");
    }
    lente.querySelector(".lente-chiudi").setAttribute("aria-label", ui.close);
    lente.querySelector(".lente-prec").setAttribute("aria-label", ui.figurePrev);
    lente.querySelector(".lente-succ").setAttribute("aria-label", ui.figureNext);
    lente.classList.remove("is-lente-transitioning");
    if (lente.hasAttribute("data-v5-gallery") &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lente.classList.add("is-lente-transitioning");
    }
    lente.hidden = false;
    document.body.classList.add("con-lente");
    preparaGalleriaLente();
    aggiornaNota();
    mostraNellaLente(indice, true);
    misuraNotaLente();
    lente.querySelector(".lente-chiudi").focus();
    window.requestAnimationFrame(function () { lente.classList.remove("is-lente-transitioning"); });
  }

  function chiudiLente() {
    if (!lente || lente.hidden || lente.classList.contains("is-lente-transitioning")) return false;
    var trigger = lenteTrigger;
    var boxDaRipristinare = lenteBox;
    var indiceDaRipristinare = lenteIndice;
    var transizione = lente.hasAttribute("data-v5-gallery") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function completaChiusura() {
      lente.hidden = true;
      lente.classList.remove("is-lente-transitioning");
      lentePinch = null;
      lentePan = null;
      lenteBox = null;
      lenteTrigger = null;
      document.body.classList.remove("con-lente");
      // Il carosello normale riceve lo stato finale in modo atomico: al primo
      // frame visibile dopo la chiusura, immagine, pallini e didascalia sono già
      // coerenti con l'ultima diapositiva vista nella lente.
      if (boxDaRipristinare && boxDaRipristinare.isConnected) {
        mostraFigura(boxDaRipristinare, indiceDaRipristinare, true);
      }
      if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
        trigger.focus({ preventScroll: true });
      }
    }
    if (transizione) {
      lente.classList.add("is-lente-transitioning");
      window.setTimeout(completaChiusura, 180);
    } else completaChiusura();
    return true;
  }

  /* Traduce la posizione reale della pista in un indice continuo. Non parte
     dall'indice selezionato: durante uno swipe lento conserva anche i decimali. */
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
    return posizioni.length - 1;
  }

  function progressoLente(pista) {
    var diapositive = pista.querySelectorAll(".lente-slide");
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
    return posizioni.length - 1;
  }

  /* La goccia è una sola: mentre la pista passa da una figura alla successiva
     allarga il suo corpo fra i due pallini e poi torna circolare. La larghezza
     e la posizione nascono dalla stessa misura continua dello scorrimento. */
  function aggiornaIndicatoreLiquido(box, progresso) {
    var rail = box && box.querySelector(".figure-tabs--dots");
    if (!rail) return;
    var frazione = progresso - Math.floor(progresso);
    var movimentoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var allungamento = movimentoRidotto ? 0 : 24 * Math.sin(Math.PI * frazione);
    rail.style.setProperty("--figure-liquid-offset", (progresso * 36 - allungamento / 2) + "px");
    rail.style.setProperty("--figure-liquid-width", (8 + allungamento) + "px");
  }

  function aggiornaIndicatoreLente(progresso) {
    if (!lente) return;
    var rail = lente.querySelector(".lente-dots");
    if (!rail || !rail.children.length) return;
    var frazione = progresso - Math.floor(progresso);
    var movimentoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var allungamento = movimentoRidotto ? 0 : 24 * Math.sin(Math.PI * frazione);
    rail.style.setProperty("--figure-liquid-offset", (progresso * 36 - allungamento / 2) + "px");
    rail.style.setProperty("--figure-liquid-width", (8 + allungamento) + "px");
  }

  /* Testo e figura sono un solo cambio di stato: la didascalia non aspetta lo
     snap finale, ma entra con una micro dissolvenza nel momento in cui cambia
     l'immagine attiva. Il ciclo evita che uno swipe rapido chiuda la transizione
     avviata dalla didascalia successiva. */
  function preparaCambioDidascalia(elemento, testo) {
    if (!elemento || elemento.getAttribute("data-caption-current") === testo) return false;
    elemento.setAttribute("data-caption-current", testo);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    var ciclo = Number(elemento.getAttribute("data-caption-cycle") || 0) + 1;
    elemento.setAttribute("data-caption-cycle", String(ciclo));
    elemento.classList.remove("is-caption-changing");
    void elemento.offsetWidth;
    elemento.classList.add("is-caption-changing");
    window.requestAnimationFrame(function () {
      if (elemento.getAttribute("data-caption-cycle") === String(ciclo)) {
        elemento.classList.remove("is-caption-changing");
      }
    });
    return true;
  }

  function aggiornaDidascaliaLente(scelta) {
    var corpo = lente && lente.querySelector(".lente-nota-corpo");
    var testo = scelta ? (scelta.getAttribute("data-caption") || "") : "";
    if (corpo && preparaCambioDidascalia(corpo, testo)) {
      corpo.querySelector("p").textContent = testo;
    }
  }

  function indiceDiapositivaAlCentro(pista, selettore) {
    var centro = pista.scrollLeft + pista.clientWidth / 2;
    var indice = 0, distanzaMinima = Infinity;
    Array.prototype.forEach.call(pista.querySelectorAll(selettore), function (diapositiva, i) {
      var distanza = Math.abs(diapositiva.offsetLeft + diapositiva.clientWidth / 2 - centro);
      if (distanza < distanzaMinima) {
        distanzaMinima = distanza;
        indice = i;
      }
    });
    return indice;
  }

  /* Durante uno swipe della lente si aggiorna il contenuto al superamento del
     centro, senza riordinare la pista o aspettare il timeout di fine scroll. */
  function sincronizzaLenteDuranteScorrimento(pista, indice, progresso) {
    if (!lente || indice === lenteIndice) return;
    var diapositive = diapositiveDi(lenteBox);
    var scelta = diapositive[indice];
    if (!scelta) return;
    lenteIndice = indice;
    Array.prototype.forEach.call(lente.querySelectorAll(".lente-slide"), function (d, i) {
      if (i === indice) d.setAttribute("data-active", ""); else d.removeAttribute("data-active");
    });
    Array.prototype.forEach.call(lente.querySelectorAll(".lente-dot"), function (pallino, i) {
      pallino.setAttribute("aria-selected", String(i === indice));
    });
    var ui = t();
    lente.querySelector(".lente-n").textContent = String(indice + 1);
    lente.querySelector(".lente-titolo").textContent = scelta.getAttribute("data-tab") || "";
    lente.querySelector(".lente-conta").textContent =
      diapositive.length > 1 ? (indice + 1) + " " + ui.figureOf + " " + diapositive.length : "";
    aggiornaDidascaliaLente(scelta);
    aggiornaIndicatoreLente(progresso);
    allineaNota();
  }

  /* Porta al centro la diapositiva scelta e allinea tutto il resto: le linguette,
     l'opacità dei vicini e la didascalia. Chiamata sia dai comandi sia dallo
     scorrimento con il dito, così i due modi non si contraddicono. */
  function mostraFigura(box, indice, scorri, progresso) {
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
    aggiornaIndicatoreLiquido(box, typeof progresso === "number" ? progresso : progressoFigura(pista));

    var didascalia = box.querySelector("figcaption");
    var suggerimento = didascalia && didascalia.querySelector(".figure-hint");
    if (didascalia && preparaCambioDidascalia(didascalia, scelta.getAttribute("data-caption") || "")) {
      didascalia.textContent = scelta.getAttribute("data-caption") + " ";
      if (suggerimento) didascalia.appendChild(suggerimento);
    }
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
          iconArrowLeft() +
          '<span>' + esc(lang() === "it" ? "Precedente" : "Previous") + '</span>' +
        '</a>' +
        '<a class="prossimo" href="#/progetti/' + esc(nx.slug) + '">' +
          '<span>' + esc(lang() === "it" ? "Successivo" : "Next") + '</span>' +
          iconArrowRight() +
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
    requestAnimationFrame(misuraDidascalieFigure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      misuraDidascalieFigure();
    });
  }

  /* Nel laboratorio V5 il pannello resta nel DOM mentre cambia stato. In questo
     modo il browser può animare davvero l'arrivo e la partenza, senza ricostruire
     tutta la pagina a ogni tocco del pulsante menu. */
  function setLedgerlyMobileMenuState(open) {
    if (!v4Mode()) {
      state.menuOpen = open;
      render();
      return;
    }
    var menu = document.querySelector(".l2-mobile-menu");
    if (!menu) {
      state.menuOpen = open;
      render();
      return;
    }
    state.menuOpen = open;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (open) menu.removeAttribute("inert");
    else menu.setAttribute("inert", "");
    Array.prototype.forEach.call(document.querySelectorAll('.l2-menu-button[data-action="menu"]'), function (button) {
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? t().close : t().menu);
    });
    document.body.style.overflow = open ? "hidden" : "";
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

  /* ----------------------------------------------------------------- eventi */

  var L2_SCROLL_OFFSET = 80;
  var L2_SECTION_IDS = ["l2-projects", "l2-experience", "l2-skills", "l2-contact"];
  var l2ResizeFrame = 0;
  var l2ScrollUiFrame = 0;

  function l2SyncMobileExperienceTimeline() {
    var timelines = document.querySelectorAll(".mexp--scroll-timeline");
    if (!timelines.length || !window.matchMedia("(width < 1024px)").matches) return;
    var readingLine = window.innerHeight * 0.62;
    timelines.forEach(function (timeline) {
      var bounds = timeline.getBoundingClientRect();
      var progress = Math.max(0, Math.min(1, (readingLine - bounds.top) / Math.max(1, bounds.height)));
      timeline.style.setProperty("--mexp-timeline-progress", progress.toFixed(4));
    });
  }

  function l2SyncScrollUi() {
    l2ScrollUiFrame = 0;
    l2SyncMobileExperienceTimeline();
    if (!ledgerlyMode()) return;

    var root = document.documentElement;
    var body = document.body;
    var scrollTop = Math.max(0, window.scrollY || root.scrollTop || 0);
    var scrollHeight = Math.max(root.scrollHeight, body ? body.scrollHeight : 0);
    var maxScroll = Math.max(0, scrollHeight - window.innerHeight);
    var progress = maxScroll ? Math.min(1, scrollTop / maxScroll) : 0;
    var progressBar = document.querySelector(".l2-scroll-progress");
    if (progressBar) progressBar.style.transform = "scaleX(" + progress.toFixed(5) + ")";

    /* Skyline e separatore sfumano insieme al 75% dell'altezza della hero,
       con la stessa curva del desktop della V8. Il ritorno verso Home
       ripercorre la medesima progressione. */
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

  var mobileProjectPanelCloseTimers = new WeakMap();
  var mobileExperiencePanelCloseTimers = new WeakMap();

  function v5MobileExperienceTransition() {
    var layout = document.documentElement.getAttribute("data-v5-experience-layout");
    return window.matchMedia("(width < 1024px)").matches && (layout === "3.5" || layout === "4.5");
  }

  function setMobileExperiencePanel(button, open) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    var closeTimer = mobileExperiencePanelCloseTimers.get(panel);
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      mobileExperiencePanelCloseTimers.delete(panel);
    }

    if (open) {
      panel.hidden = false;
      panel.classList.remove("is-open");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (!panel.hidden) panel.classList.add("is-open");
        });
      });
      return;
    }

    panel.classList.remove("is-open");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var closeDelay = reduceMotion ? 0 : 240;
    closeTimer = window.setTimeout(function () {
      if (!panel.classList.contains("is-open")) panel.hidden = true;
      mobileExperiencePanelCloseTimers.delete(panel);
    }, closeDelay);
    mobileExperiencePanelCloseTimers.set(panel, closeTimer);
  }

  function setMobileProjectPanel(button, open) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    var closeTimer = mobileProjectPanelCloseTimers.get(panel);
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      mobileProjectPanelCloseTimers.delete(panel);
    }

    if (open) {
      panel.hidden = false;
      panel.classList.remove("is-open");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (!panel.hidden) panel.classList.add("is-open");
        });
      });
      return;
    }

    panel.classList.remove("is-open");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var closeDelay = reduceMotion ? 0 : 240;
    closeTimer = window.setTimeout(function () {
      if (!panel.classList.contains("is-open")) panel.hidden = true;
      mobileProjectPanelCloseTimers.delete(panel);
    }, closeDelay);
    mobileProjectPanelCloseTimers.set(panel, closeTimer);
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
        var stage = experienceLayout.querySelector(".exp-b-stage");
        if (stage) {
          stage.setAttribute("aria-label", experienceChoice.innerText.replace(/\s+/g, " ").trim());
        }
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
        if (v4Mode()) setLedgerlyMobileMenuState(false);
        else {
          render();
          target = document.getElementById(targetId);
        }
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

    var mobileExperienceDetail = ev.target.closest(".mexp--accordion .exp-accordion-detail.is-open");
    if (mobileExperienceDetail && v5MobileExperienceTransition()) {
      var mobileExperienceSummary = document.querySelector('[aria-controls="' + mobileExperienceDetail.id + '"]');
      if (mobileExperienceSummary) mobileExperienceSummary.click();
      return;
    }

    var el = ev.target.closest("[data-action], [data-lang], [data-filter], .figure-tab, .lente-dot," +
                               " [data-figstep], [data-lentestep]");
    if (!el) {
      var mobileCard = ev.target.closest(".gp-mobile-card");
      if (mobileCard && !ev.target.closest(".gp-mobile-open")) {
        el = mobileCard.querySelector('[data-action="project-mobile-toggle"]');
      }
      if (!el) return;
    }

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

    if (el.classList.contains("lente-dot")) {
      mostraNellaLente(parseInt(el.getAttribute("data-lente-fig"), 10));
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
      var animateMobileExperience = v5MobileExperienceTransition();
      Array.prototype.forEach.call(experienceSection.querySelectorAll(".exp-accordion-summary"), function (button) {
        button.setAttribute("aria-expanded", "false");
        var panel = document.getElementById(button.getAttribute("aria-controls"));
        if (panel) {
          if (animateMobileExperience) setMobileExperiencePanel(button, false);
          else panel.hidden = true;
        }
      });
      if (!experienceWasOpen) {
        el.setAttribute("aria-expanded", "true");
        var experiencePanel = document.getElementById(el.getAttribute("aria-controls"));
        if (experiencePanel) {
          if (animateMobileExperience) setMobileExperiencePanel(el, true);
          else experiencePanel.hidden = false;
        }
      }
      l2ScheduleScrollUi();
    }
    else if (action === "project-mobile-toggle") {
      var projectWasOpen = el.getAttribute("aria-expanded") === "true";
      var projectList = el.closest(".gp-e-list");
      Array.prototype.forEach.call(projectList.querySelectorAll(".gp-mobile-toggle"), function (button) {
        button.setAttribute("aria-expanded", "false");
        setMobileProjectPanel(button, false);
      });
      if (!projectWasOpen) {
        el.setAttribute("aria-expanded", "true");
        setMobileProjectPanel(el, true);
      }
      l2ScheduleScrollUi();
    }
    else if (action === "menu") {
      var menuOpen = !state.menuOpen;
      if (v4Mode()) setLedgerlyMobileMenuState(menuOpen);
      else { state.menuOpen = menuOpen; render(); }
    }
    // Ridisegno subito: se la voce toccata è la pagina corrente l'hash non cambia,
    // quindi hashchange non scatta e l'overlay resterebbe aperto.
    else if (action === "close-menu") {
      if (v4Mode()) setLedgerlyMobileMenuState(false);
      else { state.menuOpen = false; render(); }
    }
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

  /* Chi scorre i grafici con il dito o con la rotellina non tocca i comandi,
     ma didascalia e linguette attraversano lo stesso centro della diapositiva.
     Lo scorrimento non risale il DOM, quindi si ascolta in cattura senza dover
     riagganciare nulla dopo un render. */
  document.addEventListener("scroll", function (ev) {
    var pista = ev.target;
    if (!pista.classList) return;
    if (pista.classList.contains("lente-viewport")) {
      // Gli ultimi eventi di una pista nascosta possono arrivare dopo la
      // chiusura: non devono più toccare lo stato del progetto precedente.
      if (!lente || lente.hidden || !lenteBox) return;
      var progressoLenteCorrente = progressoLente(pista);
      aggiornaIndicatoreLente(progressoLenteCorrente);
      var vicinaLente = indiceDiapositivaAlCentro(pista, ".lente-slide");
      if (vicinaLente !== lenteIndice) sincronizzaLenteDuranteScorrimento(pista, vicinaLente, progressoLenteCorrente);
      return;
    }
    if (!pista.classList.contains("figure-viewport")) return;
    var box = pista.closest(".project-figures");
    // In full screen la lente possiede lo stato. Il carosello sottostante non
    // deve poterlo riscrivere mentre la sua pista si assesta fuori vista.
    if (lente && !lente.hidden && lenteBox === box) return;
    aggiornaIndicatoreLiquido(box, progressoFigura(pista));
    var vicina = indiceDiapositivaAlCentro(pista, ".figure-slide");
    if (vicina !== figuraAttiva(box)) mostraFigura(box, vicina, false, progressoFigura(pista));
  }, true);

  window.addEventListener("hashchange", syncRoute);
  window.addEventListener("resize", misuraDidascalieFigure);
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

  window.addEventListener("banco:v5-experience-layout", function () {
    if (v4Mode()) render();
  });

  window.addEventListener("banco:v5-version", function () {
    if (v4Mode()) render();
  });

  /* Le prove mobile esistono soltanto sotto i 1024 px: al cambio di viewport si
     torna subito alla composizione V5 già presente sul desktop. */
  window.matchMedia("(width < 1024px)").addEventListener("change", function () {
    if (v4Mode() && document.documentElement.hasAttribute("data-v5-experience-layout")) render();
  });

  window.addEventListener("banco:pagina", function () {
    render();
  });

  state.lang = initialLang();
  syncRoute();

  /* Al primo caricamento tutto il sito compare con la stessa onda morbida
     dell'arrivo ai progetti. Il contenuto poi cambia senza ripetere
     l'animazione, che resta un fatto del caricamento. */
  var radiceApp = document.getElementById("app");
  if (radiceApp) radiceApp.classList.add("arrivo-onda");
})();
