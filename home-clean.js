(function () {
  "use strict";

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function ente(org) {
    return String(org || "").replace(/\s*\((?:IT|CH|ES|UK)\)\s*$/, "");
  }

  var ICONE_CF = (function () {
    var d = {
      fondo: '<path d="M3 9l9-5 9 5"/><path d="M3 9h18"/><path d="M6 11v7M10 11v7M14 11v7M18 11v7"/><path d="M3 20.5h18"/>',
      etf: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
      cresce: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
      datore: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12.5h18"/>',
      rendita: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h.01M12 15h.01M16 15h.01"/>',
      euro: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.6a4.2 4.2 0 1 0 0 6.8"/><path d="M7 10.8h6M7 13.4h6"/>',
      uscita: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/>'
    };
    var o = {};
    Object.keys(d).forEach(function (k) { o[k] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d[k] + '</svg>'; });
    return o;
  })();
  var ICONE = {
    freccia: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    giu: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10"/></svg>',
    esterno: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12"/></svg>',
    indietro: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>',
    zoom: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"/></svg>',
    piu: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2.5 6h7"/><path class="hc-vert" d="M6 2.5v7"/></svg>',
    apri: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5"/></svg>'
  };

  var SCHEDE = {
    "previdenza-vs-etf": {
      it: ["Fondo pensione o ETF per la pensione", "Un modello segue le due scelte dal primo stipendio alla pensione, tenendo conto di tasse, contratto di lavoro e durata della vita."],
      en: ["Pension fund or ETF for retirement", "A model follows both choices from the first salary to retirement, accounting for taxes, employment contract and life expectancy."],
      strumento: "Excel", img: ""
    },
    "valutazioni-estreme": {
      it: ["Quanto rende la Borsa americana dopo i periodi più cari", "Più di 140 anni di dati di Shiller per vedere come sono andati i rendimenti quando le azioni costavano di più rispetto agli utili."],
      en: ["What US stocks returned after their most expensive periods", "More than 140 years of Shiller's data on how returns behaved when stocks were most expensive relative to earnings."],
      strumento: "Python", img: "assets/valutazioni-estreme/storia.png"
    },
    "bitcoin-2030": {
      it: ["Quanto varrà Bitcoin a fine 2030", "Le stime di 72 persone in un mercato di previsione messe a confronto con un modello di intelligenza artificiale, e poi unite in un'unica previsione."],
      en: ["What Bitcoin will be worth at the end of 2030", "The forecasts of 72 people in a prediction market compared with an AI model, then combined into a single forecast."],
      strumento: "Python", img: "assets/bitcoin-2030/confronto.png"
    },
    "aiuti-alimentari-conflitti": {
      it: ["Aiuti alimentari americani e conflitti civili, replica di uno studio", "La replica di uno studio pubblicato, estesa per verificare se l'effetto degli aiuti cambia fra paesi più o meno democratici."],
      en: ["US food aid and civil conflict, replicating a published study", "A replication of a published study, extended to test whether the effect of aid changes between more and less democratic countries."],
      strumento: "R", img: "assets/aiuti-alimentari-conflitti/replica.png"
    },
    "eviso-analisi-bilancio": {
      it: ["Analisi di bilancio a mano e con l'intelligenza artificiale", "Il bilancio di eVISO analizzato con il metodo tradizionale e con GPT-4o, confrontando indice per indice i due risultati."],
      en: ["Financial statement analysis by hand and with AI", "eVISO's financial statements analysed with the traditional method and with GPT-4o, comparing the two results ratio by ratio."],
      strumento: "Excel", img: "assets/eviso-analisi-bilancio/manuale-contro-ia.png"
    }
  };

  var TESTI = {
    it: {
      nav: ["Progetti", "Esperienze", "Competenze", "Contatti"],
      navAria: "Navigazione principale", linguaAria: "Lingua del sito",
      ruolo: "Commerciale Retail in Banca Sella a Torino",
      sintesi: "Il mio percorso di studi si è concentrato sull'analisi aziendale, sullo studio dei mercati e sulla regolamentazione finanziaria, con un forte interesse per l'uso di modelli quantitativi e di intelligenza artificiale.",

      tappe: [["Banca Sella", "Commerciale Retail", "2026"], ["Laurea magistrale Ca' Foscari", "Economia e Finanza", "2026"], ["Geneva Graduate Institute", "Semestre di scambio", "2026"], ["BNL BNP Paribas", "Gestore Retail", "2025"]],
      vediProgetti: "Vedi progetti", contatti: "Contatti",
      progetti: "Progetti",
      apri: "Apri il progetto", simulatore: "Prova il simulatore",
      confronto: [["Fondo pensione", ["Contributi e TFR", "Contributo del datore di lavoro", "Rendita vitalizia"]], ["ETF", ["Stesso esborso personale", "TFR lasciato in azienda", "Patrimonio più disponibile"]]], o: "vs",
      esperienze: "Esperienze e formazione", lavoro: "Esperienze professionali", formazione: "Formazione",
      competenze: "Competenze e strumenti",
      gruppi: [
        ["Finanza e metodi quantitativi", ["Analisi di bilancio", "Valutazione d'impresa", "Equity research", "Portafoglio e gestione del rischio", "Econometria applicata", "Dati panel e serie storiche", "Forecasting"]],
        ["Strumenti e software", ["Excel", "Office", "Bloomberg", "Morningstar", "JustETF", "Python", "R", "Claude Code", "Codex", "Obsidian"]]
      ],
      lingue: "Lingue", livelli: [["Italiano", "Madrelingua"], ["Inglese", "C1, IELTS 7"], ["Spagnolo", "B1"]],
      contattiTit: "Contatti", scrivimi: "Entriamo in contatto", scriviEmail: "Scrivi una email", copia: "Copia", copiato: "Copiato", curriculum: "Curriculum", pdf: "PDF",
      piede: "© 2026 Simone Rizzuti",
      numeri: "Numeri chiave", precedente: "Progetto precedente", successivo: "Progetto successivo",
      tocca: "Tocca per ingrandire", clicca: "Clic per ingrandire"
    },
    en: {
      nav: ["Projects", "Experience", "Skills", "Contact"],
      navAria: "Main navigation", linguaAria: "Site language",
      ruolo: "Retail Banker at Banca Sella in Turin",
      sintesi: "My studies focused on corporate analysis, financial markets and financial regulation, with a strong interest in the use of quantitative models and AI.",
      tappe: [["Banca Sella", "Retail Banker", "2026"], ["MSc at Ca' Foscari", "Economics and Finance", "2026"], ["Geneva Graduate Institute", "Exchange semester", "2026"], ["BNL BNP Paribas", "Retail Relationship Manager", "2025"]],
      vediProgetti: "View projects", contatti: "Contact",
      progetti: "Projects",
      apri: "Open project", simulatore: "Try the simulator",
      confronto: [["Pension fund", ["Contributions and severance pay", "Employer contribution", "Lifetime annuity"]], ["ETF", ["Same personal outlay", "Severance pay left with the employer", "More accessible savings"]]], o: "vs",
      esperienze: "Experience & Education", lavoro: "Work Experience", formazione: "Education",
      competenze: "Skills & Tools",
      gruppi: [
        ["Finance and quantitative methods", ["Financial statement analysis", "Company valuation", "Equity research", "Portfolio and risk management", "Applied econometrics", "Panel data and time series", "Forecasting"]],
        ["Tools and software", ["Excel", "Office", "Bloomberg", "Morningstar", "JustETF", "Python", "R", "Claude Code", "Codex", "Obsidian"]]
      ],
      lingue: "Languages", livelli: [["Italian", "Native"], ["English", "C1, IELTS 7"], ["Spanish", "B1"]],
      contattiTit: "Contact", scrivimi: "Let’s get in touch", scriviEmail: "Send an email", copia: "Copy", copiato: "Copied", curriculum: "Résumé", pdf: "PDF",
      piede: "© 2026 Simone Rizzuti",
      numeri: "Key figures", precedente: "Previous project", successivo: "Next project",
      tocca: "Tap to enlarge", clicca: "Click to enlarge"
    }
  };

  var SEZIONI = ["hc-progetti", "hc-esperienze", "hc-competenze", "hc-contatti"];

  function contatto(data, label) {
    for (var i = 0; i < data.contact.length; i++) {
      if (data.contact[i].label === label) return data.contact[i];
    }
    return null;
  }

  function header(lang, data, progetto) {
    var T = TESTI[lang] || TESTI.it;
    var cv = contatto(data, lang === "it" ? "Curriculum" : "Résumé");
    var link = SEZIONI.map(function (id, i) {
      return '<a href="#' + id + '" data-scroll="' + id + '">' + esc(T.nav[i]) + '</a>';
    }).join("");
    return '<header class="hc-header"><div class="hc-w hc-barra">' +

      (progetto ? '<a class="hc-indietro" href="#hc-progetti" data-scroll="hc-progetti">' + ICONE.indietro + esc(T.nav[0]) + '</a>' : '') +
      '<a class="hc-nome" href="#hc-top" data-scroll="hc-top">Simone Rizzuti</a>' +
      '<nav class="hc-nav" aria-label="' + esc(T.navAria) + '">' + link + '</nav>' +
      '<div class="hc-lingua" role="group" aria-label="' + esc(T.linguaAria) + '">' +
        '<button type="button" data-lang="it" lang="it" aria-pressed="' + (lang === "it") + '">IT</button>' +
        '<button type="button" data-lang="en" lang="en" aria-pressed="' + (lang === "en") + '">EN</button>' +
      '</div>' +
      (cv ? '<a class="hc-bt hc-p hc-mini" href="' + esc(cv.url) + '" download>' + ICONE.giu + 'CV</a>' : '') +
    '</div></header>';
  }

  function schedaProgetto(p, T, lang, prima) {
    var s = SCHEDE[p.slug];
    if (!s) return "";
    var testo = s[lang] || s.it;
    var tipo = String(p.role || "").split(",")[0];
    var tag = '<div class="hc-tag"><span class="hc-tipo">' + esc(tipo) + '</span><span>' + esc(String(p.period || "").charAt(0).toUpperCase() + String(p.period || "").slice(1)) + '</span><span>' + esc(s.strumento) + '</span></div>';
    var href = "#/progetti/" + esc(p.slug);
    if (prima) {

      var ICV = [["cresce", "datore", "rendita"], ["euro", "datore", "uscita"]];
      var colonne = T.confronto.map(function (c, k) {
        return '<div class="hc-lato ' + (k ? "hc-le" : "hc-lf") + '"><b>' + ICONE_CF[k ? "etf" : "fondo"] + esc(c[0]) + '</b><ul>' +
          c[1].map(function (v, j) { return '<li>' + ICONE_CF[ICV[k][j]] + '<span>' + esc(v) + '</span></li>'; }).join("") + '</ul></div>';
      });
      return '<article class="hc-carta hc-pc hc-prima">' +
        '<div class="hc-tx">' + tag +
          '<h3>' + esc(testo[0]) + '</h3><p>' + esc(testo[1]) + '</p>' +
          '<div class="hc-az2">' +
            '<a class="hc-link" href="' + href + '">' + esc(T.apri) + ICONE.freccia + '</a>' +
            '<a class="hc-link" href="simulatore-previdenza.html">' + esc(T.simulatore) + ICONE.freccia + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="hc-fig"><div class="hc-confr">' + colonne[0] + '<span class="hc-oppure">' + esc(T.o) + '</span>' + colonne[1] + '</div></div>' +

        '<a class="hc-copri" href="' + href + '" tabindex="-1" aria-hidden="true"></a>' +
      '</article>';
    }
    return '<article class="hc-carta hc-pc">' +
      '<div class="hc-fig">' + (s.img ? '<img src="' + esc(s.img) + '" alt="" loading="lazy">' : '') + '</div>' +
      '<div class="hc-tx">' + tag +
        '<h3>' + esc(testo[0]) + '</h3><p>' + esc(testo[1]) + '</p>' +
        '<span class="hc-apri">' + esc(T.apri) + ICONE.freccia + '</span>' +
      '</div>' +
      '<a class="hc-copri" href="' + href + '" aria-label="' + esc(T.apri + ", " + testo[0]) + '"></a>' +
    '</article>';
  }

  var contaVoci = 0;
  function voce(e) {
    var dettaglio = e.detail ? (e.note ? '<b>' + esc(e.note) + '</b>' : '') + esc(e.detail) : "";
    var titolo = '<span class="hc-r">' + esc(e.role) + '</span>';

    var corpo = titolo + '<span class="hc-o">' + esc(ente(e.org)) + '</span>' +
      '<span class="hc-per">' + esc(e.period) + '</span>' +
      '<span class="hc-piu' + (dettaglio ? '' : ' hc-vuoto') + '">' + (dettaglio ? ICONE.piu : '') + '</span>';
    if (!dettaglio) return '<div class="hc-voce hc-fissa"><div class="hc-sum">' + corpo + '</div></div>';

    var id = "hc-voce-" + (++contaVoci);
    return '<div class="hc-voce"><button type="button" class="hc-sum" aria-expanded="false" aria-controls="' + id + '">' + corpo + '</button>' +
      '<div class="hc-det-wrap" id="' + id + '" role="region"><div class="hc-det-in"><div class="hc-det">' + dettaglio + '</div></div></div></div>';
  }

  function main(data, lang) {
    var T = TESTI[lang] || TESTI.it;
    var esp = data.experience || [];

    var lavoro = [6, 2, 3, 5].map(function (i) { return esp[i]; }).filter(Boolean);
    var studi = [0, 1, 4].map(function (i) { return esp[i]; }).filter(Boolean);

    var progetti = (data.projects || []).slice();
    var tesi = progetti.filter(function (p) { return p.slug === "previdenza-vs-etf"; })[0];
    var altri = progetti.filter(function (p) { return p.slug !== "previdenza-vs-etf"; });

    var email = contatto(data, "Email"), linkedin = contatto(data, "LinkedIn"), github = contatto(data, "GitHub");
    var cv = contatto(data, lang === "it" ? "Curriculum" : "Résumé");
    var canali = [
      linkedin && [linkedin.url, "LinkedIn", "", ICONE.esterno, true],
      github && [github.url, "GitHub", "", ICONE.esterno, true],
      cv && [cv.url, T.curriculum, T.pdf, ICONE.giu, false]
    ].filter(Boolean);

    return '<main class="hc-main" id="contenuto"><div class="hc-w">' +
      '<section class="hc-hero" id="hc-top">' +
        '<span class="hc-ancora" id="l2-top"></span>' +
        '<div class="hc-carta hc-intro">' +
          '<div class="hc-tx">' +
            '<h1>' + esc(data.person.name) + '</h1>' +
            '<p class="hc-ruolo">' + esc(T.ruolo) + '</p>' +
            '<p class="hc-lead">' + esc(T.sintesi) + '</p>' +
            '<div class="hc-az">' +
              '<a class="hc-bt hc-p" href="#hc-progetti" data-scroll="hc-progetti">' + esc(T.vediProgetti) + '</a>' +
              '<a class="hc-bt hc-s" href="#hc-contatti" data-scroll="hc-contatti">' + esc(T.contatti) + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="hc-breve"><ol class="hc-tappe">' + T.tappe.map(function (t, i) {
            return '<li' + (i === 0 ? ' class="hc-ora"' : '') + '><div class="hc-tappa"><b>' + esc(t[0]) + '</b><span>' + esc(t[2]) + '</span></div><p>' + esc(t[1]) + '</p></li>';
          }).join("") + '</ol></div>' +
        '</div>' +
      '</section>' +

      '<section class="hc-sez" id="hc-progetti">' +
        '<span class="hc-ancora" id="l2-projects"></span>' +
        '<div class="hc-sez-t"><h2>' + esc(T.progetti) + '</h2></div>' +
        '<div class="hc-prog">' +
          (tesi ? schedaProgetto(tesi, T, lang, true) : '') +
          altri.map(function (p) { return schedaProgetto(p, T, lang, false); }).join("") +
        '</div>' +
      '</section>' +

      '<section class="hc-sez" id="hc-esperienze">' +
        '<span class="hc-ancora" id="l2-experience"></span>' +
        '<div class="hc-sez-t"><h2>' + esc(T.esperienze) + '</h2></div>' +
        '<div class="hc-esp">' +
          '<div class="hc-carta"><h3>' + esc(T.lavoro) + '</h3>' + lavoro.map(voce).join("") + '</div>' +
          '<div class="hc-carta"><h3>' + esc(T.formazione) + '</h3>' + studi.map(voce).join("") + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="hc-sez" id="hc-competenze">' +
        '<span class="hc-ancora" id="l2-skills"></span>' +
        '<div class="hc-sez-t"><h2>' + esc(T.competenze) + '</h2></div>' +
        '<div class="hc-comp">' +
          T.gruppi.map(function (g) {
            return '<div class="hc-carta"><h3>' + esc(g[0]) + '</h3><div class="hc-chips">' + g[1].map(function (v) { return '<span>' + esc(v) + '</span>'; }).join("") + '</div></div>';
          }).join("") +
          '<div class="hc-carta hc-lingue"><h3>' + esc(T.lingue) + '</h3><dl>' + T.livelli.map(function (l) { return '<div><dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join("") + '</dl></div>' +
        '</div>' +
      '</section>' +

      '<section class="hc-sez" id="hc-contatti">' +
        '<span class="hc-ancora" id="l2-contact"></span>' +
        '<div class="hc-sez-t"><h2>' + esc(T.contattiTit) + '</h2></div>' +
        '<div class="hc-carta hc-cont">' +
          '<div class="hc-msg">' +
            '<p class="hc-msg-et">' + esc(T.scrivimi) + '</p>' +
            (email ? '<a class="hc-email" href="' + esc(email.url) + '">' + esc(email.value) + '</a>' +
              '<div class="hc-az">' +
                '<a class="hc-bt hc-p" href="' + esc(email.url) + '">' + esc(T.scriviEmail) + '</a>' +
                '<button type="button" class="hc-bt hc-s" data-copia="' + esc(email.value) + '" data-fatto="' + esc(T.copiato) + '">' + esc(T.copia) + '</button>' +
              '</div>' : '') +
          '</div>' +
          '<div class="hc-canali">' + canali.map(function (c) {
            return '<a href="' + esc(c[0]) + '"' + (c[4] ? ' target="_blank" rel="noopener noreferrer"' : '') + (c[3] === ICONE.giu ? ' download' : '') + '>' + esc(c[1]) + '<span>' + esc(c[2]) + c[3] + '</span></a>';
          }).join("") + '</div>' +
        '</div>' +
      '</section>' +

      '<footer class="hc-piede">' + esc(T.piede) + '</footer>' +
    '</div></main>';
  }

  function progetto(x, lang) {
    var T = TESTI[lang] || TESTI.it;
    var p = x.p;
    var periodo = String(p.period || "");
    var tag = '<p class="hc-tag"><span class="hc-tipo">' + esc(p.category) + '</span>' +
      (periodo ? '<span>' + esc(periodo.charAt(0).toUpperCase() + periodo.slice(1)) + '</span>' : '') +
      (p.stack || []).slice(0, 3).map(function (v) { return '<span>' + esc(v) + '</span>'; }).join("") + '</p>';
    var quante = (p.images || (p.image ? [p.image] : [])).length;
    var figura = x.figura;
    if (figura && quante) {
      var conta = '<div class="hc-conta">' +
        (quante > 1 ? '<span class="hc-n" aria-hidden="true">1 / ' + quante + '</span>' : '<span></span>') +
        '<span class="hc-zoom-tx">' + ICONE.zoom + '<span class="hc-tocca">' + esc(T.tocca) + '</span><span class="hc-clicca">' + esc(T.clicca) + '</span></span></div>';
      figura = figura.replace('<figcaption', conta + '<figcaption');
    }
    function titolo(q) { var sc = SCHEDE[q.slug]; return sc ? (sc[lang] || sc.it)[0] : q.title; }
    function vicino(q, cls, etichetta) {
      return '<a class="hc-vicino ' + cls + '" href="#/progetti/' + esc(q.slug) + '">' +
        '<span class="hc-vic-et">' + (cls === "hc-prec" ? ICONE.indietro : '') + esc(etichetta) + (cls === "hc-succ" ? ICONE.freccia : '') + '</span>' +
        '<b>' + esc(titolo(q)) + '</b></a>';
    }
    return '<article class="project hc-art">' +
      '<header class="project-head hc-ph">' + tag +
        (x.relatrice ? '<p class="project-relatrice">' + esc(x.relatrice) + '</p>' : '') +
        '<h1>' + esc(p.title) + '</h1>' +
        '<p class="measure">' + esc(p.subtitle) + '</p>' +
      '</header>' +
      figura +
      '<section class="hc-numeri" aria-label="' + esc(T.numeri) + '">' + x.numeri + '</section>' +
      (p.slug === "previdenza-vs-etf" && window.MotorePrevidenza ? provaHtml(lang) : '') +
      x.corpo + x.materiali + x.date +
      '<nav class="hc-vicini">' + vicino(x.pv, "hc-prec", T.precedente) + vicino(x.nx, "hc-succ", T.successivo) + '</nav>' +
    '</article>';
  }

  var PROVA_TX = {
    it: { tit: "Prova il modello", sott: "Scegli reddito, età di iscrizione e modo di aderire. Il risultato usa le stesse ipotesi delle mappe della tesi.",
      ral: "Reddito annuo lordo", eta: "Età di iscrizione", modo: "Modo di aderire", anni: "anni",
      modi: [["P1", "Con il datore"], ["P2", "Senza il datore"], ["P3", "Con il bonifico"]],
      fondo: "Conviene il fondo pensione", etf: "Conviene l'ETF", pari: "Pareggio, decide la longevità",
      lFondo: function (h) { return "in più con il fondo pensione rispetto all'ETF, a parità di spesa, fino alla vita stimata di " + h + " anni"; },
      lEtf: function (h) { return "in più con l'ETF rispetto al fondo pensione, a parità di spesa, fino alla vita stimata di " + h + " anni, contando il capitale lasciato agli eredi"; },
      lPari: function (h) { return "è l'età in cui il fondo pensione supera l'ETF, quasi uguale alla vita stimata di " + h + " anni, quindi il risultato dipende da quanto si vive"; },
      anniN: function (n) { return n + " anni"; },
      barre: function (e) { return "Valore totale a " + e + " anni"; }, fp: "Fondo pensione", etfNome: "ETF",
      eredi: function (v) { return "di cui " + v + " agli eredi"; },
      dett: function (v, pe, b, esito) { return (b && esito !== "pari" ? (esito === "etf" ? "Il fondo supererebbe l'ETF a " + b + " anni. " : "Il fondo supera l'ETF a " + b + " anni. ") : "") + "Versamento annuo " + v + ", pensione a " + pe + " anni."; },
      errore: "Con questi dati il modello non dà un risultato valido.",
      apri: "Apri il simulatore completo" },
    en: { tit: "Try the model", sott: "Choose income, age at enrolment and how you join. The result uses the same assumptions as the thesis maps.",
      ral: "Gross annual salary", eta: "Age at enrolment", modo: "How you join", anni: "years",
      modi: [["P1", "With employer"], ["P2", "Without employer"], ["P3", "Bank transfer"]],
      fondo: "The pension fund comes out ahead", etf: "The ETF comes out ahead", pari: "A draw, longevity decides",
      lFondo: function (h) { return "more with the pension fund than with the ETF, for the same outlay, up to the estimated life span of " + h + " years"; },
      lEtf: function (h) { return "more with the ETF than with the pension fund, for the same outlay, up to the estimated life span of " + h + " years, counting capital left to heirs"; },
      lPari: function (h) { return "is when the pension fund overtakes the ETF, close to the estimated life span of " + h + " years, so the result depends on how long one lives"; },
      anniN: function (n) { return "Age " + n; },
      barre: function (e) { return "Total value at age " + e; }, fp: "Pension fund", etfNome: "ETF",
      eredi: function (v) { return "of which " + v + " to heirs"; },
      dett: function (v, pe, b, esito) { return (b && esito !== "pari" ? (esito === "etf" ? "The fund would overtake the ETF at age " + b + ". " : "The fund overtakes the ETF at age " + b + ". ") : "") + "Annual contribution " + v + ", retirement at " + pe + "."; },
      errore: "With these inputs the model does not return a valid result.",
      apri: "Open the full simulator" }
  };
  var prova = { ral: 35000, eta: 35, modo: "P1" };
  var MODI = { P1: { datore: 0.015, bustaPaga: 1 }, P2: { datore: 0, bustaPaga: 1 }, P3: { datore: 0, bustaPaga: 0 } };
  function provaHtml(lang) {
    var X = PROVA_TX[lang] || PROVA_TX.it;
    return '<section class="hc-prova" data-lang="' + lang + '" aria-labelledby="hc-prova-tit">' +
      '<div class="hc-prova-in">' +
        '<div class="hc-prova-testa"><h2 id="hc-prova-tit">' + esc(X.tit) + '</h2>' +
        '<p class="hc-prova-sott">' + esc(X.sott) + '</p></div>' +
        '<div class="hc-prova-campi">' +
          '<label class="hc-campo hc-c-ral"><span>' + esc(X.ral) + '</span><span class="hc-input"><input type="text" inputmode="numeric" autocomplete="off" aria-label="' + esc(X.ral) + '" name="ral" data-min="10000" data-max="150000" value="' + migliaia(prova.ral, lang) + '"><i>€</i></span></label>' +
          '<label class="hc-campo hc-c-eta"><span>' + esc(X.eta) + '</span><span class="hc-input"><input type="text" inputmode="numeric" autocomplete="off" aria-label="' + esc(X.eta) + '" name="eta" data-min="20" data-max="60" value="' + prova.eta + '"><i>' + esc(X.anni) + '</i></span></label>' +
          '<div class="hc-campo hc-c-modo"><span id="hc-modo-l">' + esc(X.modo) + '</span><div class="hc-segm" role="radiogroup" aria-labelledby="hc-modo-l">' +
            X.modi.map(function (m) { return '<button type="button" role="radio" data-modo="' + m[0] + '" aria-checked="' + (prova.modo === m[0]) + '">' + esc(m[1]) + '</button>'; }).join("") +
          '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="hc-prova-esito" aria-live="polite">' +
        '<div class="hc-prova-sx">' +
          '<p class="hc-prova-v"></p>' +
          '<p class="hc-prova-n"></p><p class="hc-prova-t"></p>' +
          '<a class="hc-link" href="simulatore-previdenza.html">' + esc(X.apri) + ICONE.freccia + '</a>' +
        '</div>' +
        '<div class="hc-prova-dx">' +
          '<p class="hc-barre-t"></p>' +
          '<div class="hc-pbar hc-b-fp"><span class="hc-b-nome">' + esc(X.fp) + '</span><b></b><i><s></s></i></div>' +
          '<div class="hc-pbar hc-b-etf"><span class="hc-b-nome">' + esc(X.etfNome) + '</span><b></b><i><s></s><u></u></i><em></em></div>' +
          '<p class="hc-prova-d"></p>' +
        '</div>' +
      '</div>' +
    '</section>';
  }
  function migliaia(n, lang) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : "."); }
  function cifre(v) { var d = String(v).replace(/\D/g, ""); return d ? parseInt(d, 10) : NaN; }
  function euroProva(v, lang) {
    var n = String(Math.round(v / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : ".");
    return lang === "en" ? "€" + n : n + " €";
  }
  var contaFrame = 0, contaGen = 0;
  function fermaConteggio() { cancelAnimationFrame(contaFrame); contaGen++; }
  function scriviNumero(el, testo) {

    var fine = cifre(testo), inizio = cifre(el.textContent);
    fermaConteggio(); var gen = contaGen;
    if (calmo || isNaN(fine) || isNaN(inizio) || inizio === fine || !/€/.test(testo) || !/€/.test(el.textContent)) { el.textContent = testo; return; }
    var t0 = performance.now(), dur = 380, pre = testo.replace(/[\d.,]+/, "\u0000");
    var lang = /^€/.test(testo) ? "en" : "it";
    (function passo(t) {
      if (gen !== contaGen) return;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre.replace("\u0000", migliaia(Math.round((inizio + (fine - inizio) * e) / 100) * 100, lang));
      if (k < 1) contaFrame = requestAnimationFrame(passo); else el.textContent = testo;
    })(t0);
    setTimeout(function () { if (gen === contaGen) { fermaConteggio(); el.textContent = testo; } }, dur + 250);
  }
  function aggiornaProva() {
    var box = document.querySelector(".hc-prova"); var M = window.MotorePrevidenza;
    if (!box || !M) return;
    var lang = box.getAttribute("data-lang"), X = PROVA_TX[lang] || PROVA_TX.it;
    var ral = Math.min(150000, Math.max(10000, prova.ral)), eta = Math.min(60, Math.max(20, prova.eta));
    var m = MODI[prova.modo], pe = M.etaPensioneSuggerita(eta), vers = M.versamentoSuggerito(ral);
    var r = M.calcola({ ral: ral, etaInizio: eta, etaPensione: pe, versamento: vers, datore: m.datore, bustaPaga: m.bustaPaga });
    var q = function (c) { return box.querySelector(c); };
    var v = q(".hc-prova-v"), n = q(".hc-prova-n"), t = q(".hc-prova-t"), d = q(".hc-prova-d");
    if (!r.valido || !r.istat) { fermaConteggio(); box.setAttribute("data-esito", "errore"); v.textContent = X.errore; n.textContent = ""; t.textContent = ""; d.textContent = ""; return; }
    var sorpasso = null; for (var i = 0; i < r.rendita.length; i++) if (r.rendita[i].differenza < 0) { sorpasso = r.rendita[i].eta; break; }
    var riga = null; for (var k = 0; k < r.rendita.length; k++) if (r.rendita[k].eta === r.orizzonti.istat) { riga = r.rendita[k]; break; }
    var h = String(r.etaIstat).replace(".", lang === "en" ? "." : ",");
    var marg = riga.fpCumulato - riga.etfTotale, esito;
    if (sorpasso !== null && Math.abs(sorpasso - r.etaIstat) <= 1) esito = "pari";
    else esito = marg > 0 ? "fondo" : "etf";
    box.setAttribute("data-esito", esito);
    v.textContent = X[esito === "fondo" ? "fondo" : esito === "etf" ? "etf" : "pari"];
    if (esito === "pari") { fermaConteggio(); n.textContent = X.anniN(sorpasso); t.textContent = X.lPari(h); }
    else { scriviNumero(n, "+" + euroProva(Math.abs(marg), lang)); t.textContent = esito === "fondo" ? X.lFondo(h) : X.lEtf(h); }

    var max = Math.max(riga.fpCumulato, riga.etfTotale) || 1;
    q(".hc-barre-t").textContent = X.barre(r.orizzonti.istat);
    q(".hc-b-fp b").textContent = euroProva(riga.fpCumulato, lang);
    q(".hc-b-fp s").style.width = (riga.fpCumulato / max * 100) + "%";
    q(".hc-b-etf b").textContent = euroProva(riga.etfTotale, lang);
    q(".hc-b-etf s").style.width = (riga.etfCumulato / max * 100) + "%";
    q(".hc-b-etf u").style.width = (riga.etfEredi / max * 100) + "%";
    q(".hc-b-etf em").textContent = riga.etfEredi > 50 ? X.eredi(euroProva(riga.etfEredi, lang)) : "";
    d.textContent = X.dett(lang === "en" ? "€" + migliaia(vers, lang) : migliaia(vers, lang) + " €", pe, sorpasso, esito);
  }
  document.addEventListener("input", function (ev) {
    var i = ev.target; if (!i.closest || !i.closest(".hc-prova") || !i.name) return;
    var n = cifre(i.value); if (isNaN(n)) return;
    if (i.name === "ral" && n >= 10000 && n <= 150000) { prova.ral = n; aggiornaProva(); }
    if (i.name === "eta" && n >= 20 && n <= 60) { prova.eta = n; aggiornaProva(); }
  });
  document.addEventListener("change", function (ev) {
    var i = ev.target; if (!i.closest || !i.closest(".hc-prova") || !i.name) return;
    var n = cifre(i.value), lo = +i.getAttribute("data-min"), hi = +i.getAttribute("data-max");
    n = isNaN(n) ? prova[i.name] : Math.min(hi, Math.max(lo, n));
    prova[i.name] = n;
    i.value = i.name === "ral" ? migliaia(n, i.closest(".hc-prova").getAttribute("data-lang")) : n;
    aggiornaProva();
  });
  document.addEventListener("click", function (ev) {

    if (ev.target.closest && ev.target.closest(".hc-prova")) ev.stopImmediatePropagation();
    var b = ev.target.closest && ev.target.closest(".hc-prova [data-modo]"); if (!b) return;
    prova.modo = b.getAttribute("data-modo");
    b.parentNode.querySelectorAll("[data-modo]").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
    aggiornaProva();
  });

  function aggiornaConta() {
    document.querySelectorAll(".project-figure").forEach(function (f) {
      var n = f.querySelector(".hc-n"); if (!n) return;
      var slides = f.querySelectorAll(".figure-slide");
      var attiva = f.querySelector(".figure-slide[data-active]");
      var i = Array.prototype.indexOf.call(slides, attiva);
      n.textContent = (i < 0 ? 1 : i + 1) + " / " + slides.length;
    });
  }

  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function chiudiVoci() {
    document.querySelectorAll(".hc-voce.hc-aperta").forEach(function (v) {
      v.classList.remove("hc-aperta");
      v.querySelector("button.hc-sum").setAttribute("aria-expanded", "false");
    });
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") chiudiVoci(); });
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest(".hc-voce > button.hc-sum");
    if (!b) { if (!(ev.target.closest && ev.target.closest(".hc-det"))) chiudiVoci(); return; }
    var v = b.parentNode, apri = !v.classList.contains("hc-aperta");
    document.querySelectorAll(".hc-voce.hc-aperta").forEach(function (altra) {
      if (altra === v) return;
      altra.classList.remove("hc-aperta");
      altra.querySelector("button.hc-sum").setAttribute("aria-expanded", "false");
    });
    v.classList.toggle("hc-aperta", apri);
    b.setAttribute("aria-expanded", String(apri));
  });
  var osservatore = (!calmo && "IntersectionObserver" in window) ? new IntersectionObserver(function (voci) {
    voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add("hc-visto"); osservatore.unobserve(v.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function preparaEntrate() {
    if (!osservatore) return;
    document.querySelectorAll(".hc-art > *:not(.hc-entra)").forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return;
      el.classList.add("hc-entra"); osservatore.observe(el);
    });
  }
  var attesa = 0;
  new MutationObserver(function () {
    if (document.querySelector(".hc-prova:not([data-esito])")) aggiornaProva();
    if (attesa) return;
    attesa = requestAnimationFrame(function () { attesa = 0; aggiornaConta(); preparaEntrate(); });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-active"] });

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-copia]");
    if (!b || !navigator.clipboard) return;
    var testo = b.textContent;
    navigator.clipboard.writeText(b.getAttribute("data-copia")).then(function () {
      b.textContent = b.getAttribute("data-fatto");
      setTimeout(function () { b.textContent = testo; }, 1800);
    });
  });

  window.HomeClean = { header: header, main: main, progetto: progetto, sezioni: SEZIONI };
})();
