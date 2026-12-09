(function () {
  "use strict";
  var M = window.MotorePrevidenza;
  var STORAGE_KEY = "riz-lang";

  var T = {
    it: {
      salta: "Vai al simulatore", indietro: "Torna al progetto", kicker: "Simulatore · Tesi magistrale",
      titolo: "Fondo pensione o ETF? Il confronto con i propri numeri",
      lead: "Il modello Excel della tesi, reso interattivo. A parità di spesa, quale strada restituisce di più.",
      fatto1k: "Modello", fatto1v: "Excel della tesi", fatto2k: "Verifica", fatto2v: "543.140 valori identici", fatto3k: "Natura", fatto3v: "Solo illustrativa",
      parametri: "I dati di partenza", reset: "Ripristina", bustaPaga: "Come si versa nel fondo", busta1: "Busta paga", busta0: "Bonifico",
      avanzate: "Ipotesi di mercato",
      avanzateNota: "I valori iniziali sono quelli della tesi, ricavati da vent'anni di dati MSCI, COVIP e Crédit Agricole Vita.",
      aliqContributi: "Contributi previdenziali del lavoratore",
      passo1: "Spesa di tasca propria", tabPensione: "In pensione", tabAccumulo: "Prima della pensione",
      passo2nota: "Prima delle imposte finali. Nel caso dell'ETF il TFR, rimasto in azienda e già tassato, si aggiunge al capitale.",
      passo3nota: "Il fondo paga una rendita a vita. L'ETF finanzia gli stessi prelievi finché c'è capitale, e il resto va agli eredi.",
      g1titolo: "Come cresce il capitale", fp: "Fondo pensione", etf: "ETF", etfTot: "ETF, prelievi più eredità",
      g1nota: "Valore accumulato anno per anno, dall'adesione alla pensione.",
      g2titolo: "Quanto si riceve in pensione", tabTitolo: "E se si vivesse meno o più a lungo",
      colEta: "Età", colDiff: "Vantaggio", colConv: "Conviene", metodoTitolo: "Come funziona il calcolo", chiudi: "Chiudi",
      m1: "Nel fondo pensione entrano il versamento annuo, compreso il contributo del datore di lavoro, e il TFR. Il fondo cresce al rendimento netto scelto.",
      m2: "Il versamento nel fondo è deducibile e riduce l'IRPEF. Nell'ETF si investe la stessa spesa netta, cioè il versamento meno il contributo del datore e meno il risparmio d'imposta, mentre il TFR resta in azienda.",
      m3: "Alla pensione il fondo diventa una rendita a vita, calcolata con i coefficienti di Amundi SecondaPensione e tassata fra il 15 e il 9 per cento. L'ETF paga il 26 per cento sulle plusvalenze e passa in titoli di Stato.",
      m4: "Dall'ETF si preleva ogni anno la stessa cifra netta della rendita. Si confronta quanto ha incassato ciascuno, più il capitale che l'ETF lascia agli eredi, alla durata di vita stimata dalle tavole ISTAT. Se il fondo supera l'ETF a meno di un anno da quell'età, il caso è un pareggio, come nella tesi.",
      verifica: "I risultati coincidono con il file Excel della tesi. Su 388 combinazioni di dati, comprese le 288 della tesi, Excel ha ricalcolato ogni riga dei fogli di accumulo, di rendita e di riepilogo, e i 543.140 valori confrontati con questa pagina sono identici al centesimo.",
      avvertenza: "Simulazione a scopo illustrativo, con le ipotesi fiscali in vigore nel 2026. Non è una consulenza finanziaria o previdenziale.",
      piede: "Tesi magistrale, Università Ca' Foscari Venezia, relatrice Prof.ssa Agar Brugiavini",
      docTitolo: "Simulatore fondo pensione o ETF, Simone Rizzuti", lingua: "Lingua del sito",
      anni: "anni",
      limiti: function (a, b, u) { return "Valori ammessi da " + a + " a " + b + " " + u + "."; },
      c: {
        ral: ["Reddito annuo lordo", "Lo stipendio annuo prima di tasse e contributi."],
        etaInizio: ["Età di iscrizione", "L'età a cui si inizia a versare."],
        etaPensione: ["Età di pensione", "Da questa età in poi si incassa."],
        versamento: ["Versamento annuo, datore incluso", "Comprende il contributo del datore di lavoro. Il TFR si aggiunge a parte."],
        datore: ["Contributo del datore di lavoro", "Quota della RAL che il datore versa nel fondo."],
        rendEtf: ["Rendimento annuo dell'ETF", "MSCI ACWI in euro, 2005-2024, al netto di costi e bollo."],
        rendFp: ["Rendimento annuo del fondo", "Amundi SecondaPensione, media COVIP a vent'anni, al netto."],
        rendTfr: ["Rivalutazione del TFR in azienda", "Crescita netta del TFR lasciato al datore di lavoro."],
        rendObbl: ["Rendimento in pensione, lato ETF", "Titoli di Stato in cui passa il capitale dell'ETF."],
        rendRendita: ["Rivalutazione della rendita", "Crescita annua della rendita, gestione separata Crédit Agricole Vita."]
      },
      sugPensione: function (v) { return "Usa " + v + " anni, l'età stimata per la generazione"; },
      sugVersamento: function (v) { return "Usa " + v + ", il versamento suggerito"; },
      sugPensioneBreve: function (v) { return "Stima, " + v + " anni"; },
      sugVersamentoBreve: function (v) { return "Suggerito, " + v; },
      vKicker: function (e) { return "Risultato alla durata di vita stimata dall'ISTAT, " + e + " anni"; },
      vFp: "Con queste ipotesi conviene il fondo pensione",
      vEtf: "Con queste ipotesi conviene l'ETF",
      vTestoFp: function (e, d) { return "Alla durata di vita stimata di " + e + " anni il fondo pensione restituisce <strong>" + d + "</strong> in più dell'ETF, a parità di spesa."; },
      vTestoEtf: function (e, d) { return "Alla durata di vita stimata di " + e + " anni l'ETF lascia <strong>" + d + "</strong> in più del fondo pensione, fra prelievi e capitale agli eredi."; },
      vPari: "Pareggio, decide la longevità",
      vTestoPari: function (e, b) { return "Il fondo passa in vantaggio a " + b + " anni, a meno di un anno dalla durata di vita stimata di " + e + " anni, quindi il risultato dipende da quanto si vive. È la regola di pareggio usata nella tesi."; },
      vPareggio: function (e) { return " Il fondo passa in vantaggio a " + e + " anni."; },
      vMai: function (e) { return " Entro i " + e + " anni il fondo non recupera."; },
      vErrTitolo: "Combinazione fuori dal modello",
      vErrTesto: "Il modello della tesi copre età di pensione compatibili con le tavole Amundi e ISTAT. Provare un'età di pensione diversa.",
      p1testo: function (n, dat, ben) { return "In " + n + " anni, uguale per le due strade. Al netto del contributo del datore e del risparmio d'imposta di " + ben + " l'anno, TFR compreso."; },
      p2titolo: function (e) { return "Capitale a " + e + " anni"; },
      p3titolo: function (e) { return "Incassato fino a " + e + " anni"; },
      diCuiEredi: function (v) { return "di cui " + v + " agli eredi"; },
      g2nota: function (a, i) { return "Somme incassate dalla pensione in poi. Le linee tratteggiate segnano la durata di vita stimata dall'ISTAT (" + i + " anni), alla quale si legge il confronto, e quella della tavola Amundi con cui il fondo calcola la rendita (" + a + ")."; },
      tabNota: "Somme incassate fino a ciascuna età, eredità compresa per l'ETF. La riga evidenziata è la durata di vita stimata dall'ISTAT, alla quale la tesi legge il confronto.",
      tipEta: function (e) { return "A " + e + " anni"; },
      pareggio: "pareggio",
      ariaG1: function (e, f, t) { return "Grafico del capitale accumulato. A " + e + " anni il fondo pensione vale " + f + " e l'ETF " + t + "."; },
      ariaG2: function (e, f, t) { return "Grafico delle somme incassate in pensione. A " + e + " anni il fondo ha pagato " + f + " e l'ETF " + t + "."; }
    },
    en: {
      salta: "Skip to the simulator", indietro: "Back to the project", kicker: "Simulator · Master's thesis",
      titolo: "Pension fund or ETF? Compare them with your own numbers",
      lead: "The thesis Excel model, made interactive. For the same cost, see which route pays back more.",
      fatto1k: "Model", fatto1v: "The thesis Excel file", fatto2k: "Check", fatto2v: "543,140 identical values", fatto3k: "Purpose", fatto3v: "Illustration only",
      parametri: "Starting data", reset: "Reset", bustaPaga: "How contributions are paid", busta1: "Payroll", busta0: "Transfer",
      avanzate: "Market assumptions",
      avanzateNota: "Starting values are those of the thesis, based on twenty years of MSCI, COVIP and Crédit Agricole Vita data.",
      aliqContributi: "Employee social security rate",
      passo1: "Out-of-pocket cost", tabPensione: "In retirement", tabAccumulo: "Before retirement",
      passo2nota: "Before final taxes. For the ETF, severance pay (TFR) left with the employer, already taxed, is added to the capital.",
      passo3nota: "The fund pays a lifetime annuity. The ETF funds the same withdrawals while capital lasts, and what is left goes to the heirs.",
      g1titolo: "How the capital grows", fp: "Pension fund", etf: "ETF", etfTot: "ETF, withdrawals plus inheritance",
      g1nota: "Value accumulated year by year, from enrolment to retirement.",
      g2titolo: "What each option pays in retirement", tabTitolo: "What if life is shorter or longer",
      colEta: "Age", colDiff: "Advantage", colConv: "Ahead", metodoTitolo: "How the calculation works", chiudi: "Close",
      m1: "The pension fund receives the annual contribution, employer share included, and the severance pay (TFR). It grows at the chosen net return.",
      m2: "Contributions to the fund are tax deductible and lower income tax. The ETF receives the same net cost, that is the contribution minus the employer share and minus the tax saving, while the TFR stays with the employer.",
      m3: "At retirement the fund becomes a lifetime annuity, priced with Amundi SecondaPensione conversion rates and taxed between 15 and 9 per cent. The ETF pays 26 per cent on capital gains and moves into government bonds.",
      m4: "Each year the ETF pays out the same net amount as the annuity. The comparison adds up what each route has paid, plus the capital the ETF leaves to the heirs, at the life span estimated from the ISTAT tables. If the fund overtakes the ETF less than a year from that age, the case is a draw, as in the thesis.",
      verifica: "Results match the thesis Excel file. On 388 input combinations, including the 288 in the thesis, Excel recalculated every row of the accumulation, annuity and summary sheets, and the 543,140 values compared with this page are identical to the cent.",
      avvertenza: "Illustrative simulation under the Italian tax rules in force in 2026. It is not financial or pension advice.",
      piede: "Master's thesis, Ca' Foscari University of Venice, supervisor Prof. Agar Brugiavini",
      docTitolo: "Pension fund or ETF simulator, Simone Rizzuti", lingua: "Site language",
      anni: "yrs",
      limiti: function (a, b, u) { return "Allowed values from " + a + " to " + b + " " + u + "."; },
      c: {
        ral: ["Gross annual salary", "Yearly pay before taxes and social contributions."],
        etaInizio: ["Age at enrolment", "The age at which contributions start."],
        etaPensione: ["Retirement age", "Payouts start from this age."],
        versamento: ["Yearly contribution, employer included", "Includes the employer share. Severance pay (TFR) is added separately."],
        datore: ["Employer contribution", "Share of salary the employer pays into the fund."],
        rendEtf: ["Annual ETF return", "MSCI ACWI in euros, 2005-2024, net of fees and stamp duty."],
        rendFp: ["Annual pension fund return", "Amundi SecondaPensione, 20-year COVIP average, net."],
        rendTfr: ["TFR growth with the employer", "Net yearly growth of severance pay kept by the employer."],
        rendObbl: ["Return in retirement, ETF side", "Government bonds the ETF capital moves into."],
        rendRendita: ["Annuity growth", "Yearly increase of the annuity, Crédit Agricole Vita segregated fund."]
      },
      sugPensione: function (v) { return "Use " + v + ", the estimate for this generation"; },
      sugVersamento: function (v) { return "Use " + v + ", the suggested amount"; },
      sugPensioneBreve: function (v) { return "Estimate, age " + v; },
      sugVersamentoBreve: function (v) { return "Suggested, " + v; },
      vKicker: function (e) { return "Result at the ISTAT estimated life span, " + e + " years"; },
      vFp: "Under these assumptions the pension fund comes out ahead",
      vEtf: "Under these assumptions the ETF comes out ahead",
      vTestoFp: function (e, d) { return "At the estimated life span of " + e + " years the pension fund pays back <strong>" + d + "</strong> more than the ETF, for the same cost."; },
      vTestoEtf: function (e, d) { return "At the estimated life span of " + e + " years the ETF leaves <strong>" + d + "</strong> more than the pension fund, counting withdrawals and capital left to the heirs."; },
      vPari: "A draw, longevity decides",
      vTestoPari: function (e, b) { return "The fund moves ahead at age " + b + ", less than a year from the estimated life span of " + e + " years, so the result depends on how long one lives. This is the draw rule used in the thesis."; },
      vPareggio: function (e) { return " The fund moves ahead at age " + e + "."; },
      vMai: function (e) { return " By age " + e + " the fund does not catch up."; },
      vErrTitolo: "Combination outside the model",
      vErrTesto: "The thesis model covers retirement ages consistent with the Amundi and ISTAT tables. Try a different retirement age.",
      p1testo: function (n, dat, ben) { return "Over " + n + " years, the same for both routes. Net of the employer share and of a " + ben + " yearly tax saving, TFR included."; },
      p2titolo: function (e) { return "Capital at age " + e; },
      p3titolo: function (e) { return "Received up to age " + e; },
      diCuiEredi: function (v) { return "of which " + v + " to the heirs"; },
      g2nota: function (a, i) { return "Amounts received from retirement onwards. Dashed lines mark the ISTAT estimated life span (" + i + "), at which the comparison is read, and the Amundi table age the fund uses to price the annuity (" + a + ")."; },
      tabNota: "Amounts received up to each age, including the inheritance for the ETF. The highlighted row is the ISTAT estimated life span, at which the thesis reads the comparison.",
      tipEta: function (e) { return "At age " + e; },
      pareggio: "draw",
      ariaG1: function (e, f, t) { return "Chart of the accumulated capital. At age " + e + " the pension fund is worth " + f + " and the ETF " + t + "."; },
      ariaG2: function (e, f, t) { return "Chart of the amounts received in retirement. At age " + e + " the fund has paid " + f + " and the ETF " + t + "."; }
    }
  };

  var CONTROLLI = {
    base: [
      { k: "ral", min: 10000, max: 150000, step: 1000, tipo: "euro" },
      { k: "etaInizio", min: 20, max: 60, step: 1, tipo: "anni" },
      { k: "etaPensione", min: 60, max: 75, step: 1, tipo: "anni", sug: "pensione" },
      { k: "versamento", min: 0, max: 5300, step: 50, tipo: "euro", sug: "versamento" },
      { k: "datore", min: 0, max: 3, step: 0.05, tipo: "pct" }
    ],
    avanzati: [
      { k: "rendEtf", min: 0, max: 12, step: 0.1, tipo: "pct" },
      { k: "rendFp", min: 0, max: 8, step: 0.1, tipo: "pct" },
      { k: "rendTfr", min: 0, max: 5, step: 0.1, tipo: "pct" },
      { k: "rendObbl", min: 0, max: 5, step: 0.05, tipo: "pct" },
      { k: "rendRendita", min: 0, max: 5, step: 0.05, tipo: "pct" }
    ]
  };
  var TUTTI = CONTROLLI.base.concat(CONTROLLI.avanzati);

  var lang = iniziale();
  var vista = "pensione", cfgAcc = null, cfgRen = null, notaRen = "";
  function vistaGrafico() {
    var d = t(), pens = vista === "pensione";
    document.querySelectorAll("[data-vista]").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-vista") === vista));
    });
    $("leg-etf").textContent = pens ? d.etfTot : d.etf;
    $("g-nota").textContent = pens ? notaRen : d.g1nota;
    var cfg = pens ? cfgRen : cfgAcc;
    if (cfg) grafico($("g-grafico"), cfg);
  }
  var stato = copia(M.PREDEFINITI);
  var ultimo = null;

  function iniziale() {
    try { var s = localStorage.getItem(STORAGE_KEY); if (s === "it" || s === "en") return s; } catch (e) {  }
    return (navigator.language || "it").slice(0, 2).toLowerCase() === "it" ? "it" : "en";
  }
  function copia(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function $(id) { return document.getElementById(id); }
  function t() { return T[lang]; }
  function loc() { return lang === "it" ? "it-IT" : "en-GB"; }

  function euro(v) { return new Intl.NumberFormat(loc(), { style: "currency", currency: "EUR", maximumFractionDigits: 0, minimumFractionDigits: 0, useGrouping: "always" }).format(v); }
  function intero(v) { return new Intl.NumberFormat(loc(), { maximumFractionDigits: 0, useGrouping: "always" }).format(v); }
  function pct(v, d) { return new Intl.NumberFormat(loc(), { minimumFractionDigits: d, maximumFractionDigits: d }).format(v); }
  function compatto(v) {
    var a = Math.abs(v);
    if (a >= 1e6) return pct(v / 1e6, a >= 1e7 ? 0 : 1) + (lang === "it" ? " mln" : "M");
    if (a >= 1e3) return intero(v / 1e3) + (lang === "it" ? " mila" : "k");
    return intero(v);
  }
  function mostra(c, v) {
    if (c.tipo === "euro") return intero(v);
    if (c.tipo === "anni") return String(v);
    return pct(v * 100, c.k === "datore" ? 2 : 2);
  }
  function unita(c) { return c.tipo === "euro" ? "€" : c.tipo === "anni" ? t().anni : "%"; }
  function leggi(c, s) {
    s = String(s).replace(/\s|€|%/g, "");
    if (c.tipo === "pct") return parseFloat(s.replace(",", "."));
    return parseFloat(s.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", "."));
  }

  function vincola() {
    stato.etaInizio = Math.round(Math.min(60, Math.max(20, stato.etaInizio)));
    var minP = Math.max(60, stato.etaInizio + 1);
    stato.etaPensione = Math.round(Math.min(75, Math.max(minP, stato.etaPensione)));
    stato.ral = Math.min(150000, Math.max(10000, stato.ral));
    stato.datore = Math.min(0.03, Math.max(0, stato.datore));
    var minV = Math.min(5300, Math.ceil(stato.datore * stato.ral));
    stato.versamento = Math.min(5300, Math.max(minV, stato.versamento));
  }

  function costruisci(contenitore, lista) {
    lista.forEach(function (c) {
      var campo = document.createElement("div");
      campo.className = "sim-campo";
      campo.innerHTML =
        '<div class="sim-riga"><div><label class="sim-etichetta" for="in-' + c.k + '"></label><p class="sim-aiuto" id="aiuto-' + c.k + '"></p></div>' +
        '<div class="sim-valore"><input id="in-' + c.k + '" type="text" inputmode="decimal" autocomplete="off" aria-describedby="aiuto-' + c.k + '"><span></span></div></div>' +
        (c.sug ? '<button type="button" class="sim-suggerimento" id="sug-' + c.k + '" hidden></button>' : "");
      contenitore.appendChild(campo);
      var inp = $("in-" + c.k);
      function scala(v) { return c.tipo === "pct" ? v / 100 : v; }

      inp.addEventListener("input", function () {
        var v = leggi(c, inp.value);
        if (isFinite(v) && v >= c.min && v <= c.max) { stato[c.k] = scala(v); aggiorna(); }
      });
      inp.addEventListener("change", function () {
        var v = leggi(c, inp.value);
        if (isFinite(v)) stato[c.k] = scala(v);
        inp.blur(); aggiorna();
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); inp.blur(); return; }
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        var cur = c.tipo === "pct" ? stato[c.k] * 100 : stato[c.k];
        var v = Math.round((cur + (e.key === "ArrowUp" ? c.step : -c.step)) / c.step) * c.step;
        stato[c.k] = scala(Math.min(c.max, Math.max(c.min, v)));
        aggiorna(); inp.value = mostra(c, stato[c.k]);
      });
      inp.addEventListener("blur", function () { inp.value = mostra(c, stato[c.k]); });
      if (c.sug) $("sug-" + c.k).addEventListener("click", function () {
        stato[c.k] = c.sug === "pensione" ? M.etaPensioneSuggerita(stato.etaInizio) : M.versamentoSuggerito(stato.ral);
        aggiorna();
      });
    });
  }

  function sincronizzaControlli(tranne) {
    TUTTI.forEach(function (c) {
      var inp = $("in-" + c.k);
      if (document.activeElement !== inp) inp.value = mostra(c, stato[c.k]);
    });
    document.querySelectorAll("[data-busta]").forEach(function (b) {
      b.setAttribute("aria-checked", String(Number(b.getAttribute("data-busta")) === stato.bustaPaga));
    });
    $("sim-aliq").value = String(stato.aliqContributi);
    var sp = M.etaPensioneSuggerita(stato.etaInizio), sb = $("sug-etaPensione");
    sb.hidden = sp === stato.etaPensione || sp < Math.max(60, stato.etaInizio + 1) || sp > 75;
    sb.textContent = t().sugPensioneBreve(sp); sb.title = t().sugPensione(sp); sb.setAttribute("aria-label", sb.title);
    var sv2 = M.versamentoSuggerito(stato.ral), sb2 = $("sug-versamento");
    sb2.hidden = sv2 === stato.versamento || sv2 >= 5300 || sv2 < Math.ceil(stato.datore * stato.ral);
    sb2.textContent = t().sugVersamentoBreve(euro(sv2)); sb2.title = t().sugVersamento(euro(sv2)); sb2.setAttribute("aria-label", sb2.title);
  }

  function testi() {
    var d = t();
    document.documentElement.lang = lang;
    document.title = d.docTitolo;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var v = d[el.getAttribute("data-t")];
      if (typeof v === "string") el.textContent = v;
    });
    TUTTI.forEach(function (c) {
      var l = document.querySelector('label[for="in-' + c.k + '"]');
      l.textContent = d.c[c.k][0];
      var lim = d.limiti(mostra(c, c.tipo === "pct" ? c.min / 100 : c.min), mostra(c, c.tipo === "pct" ? c.max / 100 : c.max), unita(c));
      $("aiuto-" + c.k).textContent = d.c[c.k][1] + " " + lim;
      $("in-" + c.k).title = lim;
      l.parentNode.parentNode.querySelector(".sim-valore span").textContent = unita(c);
    });
    document.querySelectorAll("[data-chiudi]").forEach(function (b) { b.setAttribute("aria-label", d.chiudi); });
    var gl = document.querySelector(".sim-lingue"); if (gl) gl.setAttribute("aria-label", d.lingua);
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  function aggiorna(tranne) {
    vincola();
    sincronizzaControlli(tranne);
    var r = M.calcola(stato);
    ultimo = r;
    disegna(r);
  }

  function pareggio(r) {
    for (var i = 0; i < r.rendita.length; i++) if (r.rendita[i].differenza < 0) return r.rendita[i].eta;
    return null;
  }

  function disegna(r) {
    var d = t(), box = $("sim-verdetto");
    if (!r.valido) {
      box.className = "sim-verdetto errore";
      $("v-kicker").textContent = "";
      $("v-titolo").textContent = d.vErrTitolo;
      $("v-testo").textContent = d.vErrTesto;
      return;
    }

    var eA = r.orizzonti.amundi, eI = r.orizzonti.istat, hI = pct(r.etaIstat, 1);
    var rI = null; for (var k = 0; k < r.rendita.length; k++) if (r.rendita[k].eta === eI) { rI = r.rendita[k]; break; }
    var diff = rI.etfTotale - rI.fpCumulato, vinceFp = diff < 0;
    var pe = pareggio(r);
    var pari = pe !== null && Math.abs(pe - r.etaIstat) <= 1;
    box.className = "sim-verdetto" + (pari ? " pari" : vinceFp ? "" : " etf");
    $("v-kicker").textContent = d.vKicker(hI);
    $("v-titolo").textContent = pari ? d.vPari : vinceFp ? d.vFp : d.vEtf;
    $("v-testo").innerHTML = pari ? d.vTestoPari(hI, pe) :
      (vinceFp ? d.vTestoFp(hI, euro(-diff)) : d.vTestoEtf(hI, euro(diff))) +
      (pe ? (pe !== r.parametri.etaPensione ? d.vPareggio(pe) : "") : d.vMai(r.rendita[r.rendita.length - 1].eta));

    $("p1-cifra").textContent = euro(r.esborso.fp);
    $("p1-testo").textContent = d.p1testo(r.anni, euro(r.fiscale.quotaDatore), euro(r.fiscale.beneficio));
    $("p2-titolo").textContent = d.p2titolo(r.parametri.etaPensione);
    barre($("p2-barre"), [
      { nome: d.fp, v: r.montante.fp, parti: [["fp", r.montante.fp]] },
      { nome: d.etf, v: r.montante.etf, parti: [["etf", r.montante.etf]] }
    ]);
    $("p3-titolo").textContent = d.p3titolo(eI);
    barre($("p3-barre"), [
      { nome: d.fp, v: rI.fpCumulato, parti: [["fp", rI.fpCumulato]] },
      { nome: d.etf, v: rI.etfTotale, parti: [["etf", rI.etfCumulato], ["eredi", rI.etfEredi]],
        nota: rI.etfEredi > 0.5 ? d.diCuiEredi(euro(rI.etfEredi)) : "" }
    ]);

    var acc = r.accumulo;
    cfgAcc = ({
      x: acc.map(function (a) { return a.eta; }),
      serie: [{ cls: "fp", nome: d.fp, y: acc.map(function (a) { return a.fpLordo; }) },
              { cls: "etf", nome: d.etf, y: acc.map(function (a) { return a.etfConTfrNetto; }) }],
      aria: d.ariaG1(r.parametri.etaPensione, euro(r.montante.fp), euro(r.montante.etf))
    });

    var fine = Math.min(r.rendita.length, Math.max(r.orizzonti.amundi, r.orizzonti.istat, pe || 0) - r.parametri.etaPensione + 9);
    var ren = r.rendita.slice(0, fine);
    notaRen = d.g2nota(eA, r.orizzonti.istat);
    cfgRen = ({
      x: ren.map(function (a) { return a.eta; }),
      serie: [{ cls: "fp", nome: d.fp, y: ren.map(function (a) { return a.fpCumulato; }) },
              { cls: "etf", nome: d.etf, y: ren.map(function (a) { return a.etfTotale; }) }],
      marche: [{ x: r.orizzonti.istat, testo: "ISTAT " + r.orizzonti.istat }, { x: eA, testo: "Amundi " + eA }],
      incrocio: pe && pe > r.parametri.etaPensione ? pe : null,
      aria: d.ariaG2(eI, euro(rI.fpCumulato), euro(rI.etfTotale))
    });
    vistaGrafico();

    $("tab-nota").textContent = d.tabNota;
    var righe = r.rendita.filter(function (x) { return x.eta >= eI - 5 && x.eta <= eI + 5; });
    $("tab-corpo").innerHTML = righe.map(function (x) {
      var s = { eta: x.eta, fp: x.fpCumulato, etf: x.etfTotale, differenza: x.differenza, delta: x.eta - eI };
      var fp = s.differenza < 0;
      return '<tr' + (s.delta === 0 ? ' class="attesa"' : "") + '><td>' + s.eta + '</td><td>' + euro(s.fp) + '</td><td>' + euro(s.etf) +
        '</td><td class="sim-col-diff">' + euro(Math.abs(s.differenza)) + '</td><td><span class="sim-pill ' + (fp ? "fp" : "etf") + '">' +
        (fp ? (lang === "it" ? "Fondo" : "Fund") : "ETF") + "</span></td></tr>";
    }).join("");
  }

  function barre(el, righe) {
    var max = Math.max.apply(null, righe.map(function (r) { return r.v; })) || 1;
    el.innerHTML = righe.map(function (r) {
      return '<div><div class="sim-barra-testa"><span>' + r.nome + '</span><strong>' + euro(r.v) + '</strong></div><div class="sim-barra">' +
        r.parti.map(function (p) { return '<i class="' + p[0] + '" style="width:' + (Math.max(0, p[1]) / max * 100) + '%"></i>'; }).join("") +
        '</div>' + (r.nota ? '<p class="sim-barra-nota">' + r.nota + "</p>" : "") + "</div>";
    }).join("");
  }

  function scala(max) {
    if (max <= 0) return { max: 1, passo: 1 };
    var grezzo = max / 4, mag = Math.pow(10, Math.floor(Math.log10(grezzo)));
    var n = grezzo / mag, passo = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
    return { max: Math.ceil(max / passo) * passo, passo: passo };
  }

  function grafico(el, cfg) {
    el._cfg = cfg;
    el.setAttribute("aria-label", cfg.aria);
    var W = el.clientWidth, H = el.clientHeight;
    if (!W) return;
    var sx = W < 480 ? 46 : 64, pad = { l: sx, r: 12, t: 22, b: 28 };
    var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    var xs = cfg.x, n = xs.length;
    var maxY = 0;
    cfg.serie.forEach(function (s) { s.y.forEach(function (v) { if (v > maxY) maxY = v; }); });
    var sc = scala(maxY);
    function X(i) { return pad.l + (n > 1 ? i / (n - 1) * iw : 0); }
    function Xv(eta) { return X(eta - xs[0]); }
    function Y(v) { return pad.t + ih - v / sc.max * ih; }
    var h = [];
    h.push('<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">');
    for (var g = 0; g <= sc.max + 1e-9; g += sc.passo) {
      var y = Y(g);
      h.push('<line class="griglia" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y + '" y2="' + y + '"/>');
      h.push('<text class="asse" x="' + (pad.l - 8) + '" y="' + (y + 3.5) + '" text-anchor="end">' + (g === 0 ? "0" : compatto(g)) + "</text>");
    }
    var ogni = Math.max(1, Math.ceil(n / (W < 480 ? 6 : 10)));
    var passoEta = [1, 2, 5, 10].filter(function (p) { return p >= ogni; })[0] || 10;
    xs.forEach(function (e, i) {
      if (e % passoEta === 0 || i === 0 && n < 8) h.push('<text class="asse" x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + e + "</text>");
    });
    (cfg.marche || []).forEach(function (m, j) {
      if (m.x < xs[0] || m.x > xs[n - 1]) return;
      var x = Xv(m.x), destra = x > pad.l + iw - 70;
      h.push('<line class="marca" x1="' + x + '" x2="' + x + '" y1="' + pad.t + '" y2="' + (pad.t + ih) + '"/>');
      h.push('<text class="marca-testo" x="' + (x + (destra ? -6 : 6)) + '" y="' + (pad.t + 10 + j * 13) + '" text-anchor="' + (destra ? "end" : "start") + '">' + m.testo + "</text>");
    });
    cfg.serie.forEach(function (s) {
      var pts = s.y.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); });
      h.push('<polygon class="area ' + s.cls + '" points="' + X(0) + "," + Y(0) + " " + pts.join(" ") + " " + X(n - 1) + "," + Y(0) + '"/>');
      h.push('<polyline class="linea ' + s.cls + '" points="' + pts.join(" ") + '"/>');
    });
    if (cfg.incrocio) {
      var ii = cfg.incrocio - xs[0];
      h.push('<circle class="incrocio" cx="' + X(ii) + '" cy="' + Y(cfg.serie[0].y[ii]) + '" r="5"/>');
      var tx = X(ii), dx = tx < pad.l + 90 ? 10 : -10;
      h.push('<text class="marca-testo" x="' + (tx + dx) + '" y="' + (Y(cfg.serie[0].y[ii]) - 12) + '" text-anchor="' + (dx < 0 ? "end" : "start") + '">' + t().pareggio + " " + cfg.incrocio + "</text>");
    }
    h.push('<g class="hover" style="display:none"><line class="cursore" y1="' + pad.t + '" y2="' + (pad.t + ih) + '"/>' +
      cfg.serie.map(function (s) { return '<circle class="punto ' + s.cls + '" r="5"/>'; }).join("") + "</g>");
    h.push('<rect x="' + pad.l + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent"/>');
    h.push("</svg><div class=\"sim-tip\"></div>");
    el.innerHTML = h.join("");

    var svg = el.querySelector("svg"), grp = svg.querySelector(".hover"), tip = el.querySelector(".sim-tip");
    function muovi(ev) {
      var b = svg.getBoundingClientRect(), px = ev.clientX - b.left;
      var i = Math.round((px - pad.l) / iw * (n - 1));
      i = Math.max(0, Math.min(n - 1, i));
      var x = X(i);
      grp.style.display = "";
      grp.querySelector(".cursore").setAttribute("x1", x);
      grp.querySelector(".cursore").setAttribute("x2", x);
      var pts = grp.querySelectorAll(".punto");
      cfg.serie.forEach(function (s, k) { pts[k].setAttribute("cx", x); pts[k].setAttribute("cy", Y(s.y[i])); });
      tip.innerHTML = "<b>" + t().tipEta(xs[i]) + "</b>" + cfg.serie.map(function (s) {
        return '<span class="' + s.cls + '"><em>' + s.nome + "</em>" + euro(s.y[i]) + "</span>";
      }).join("");
      var tw = tip.offsetWidth, left = x + 14;
      if (left + tw > W) left = x - tw - 14;
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = Math.max(0, Math.min(Y(cfg.serie[0].y[i]), H - tip.offsetHeight) - 30) + "px";
      tip.classList.add("on");
    }
    function esci() { grp.style.display = "none"; tip.classList.remove("on"); }
    svg.addEventListener("pointermove", muovi);
    svg.addEventListener("pointerdown", muovi);
    svg.addEventListener("pointerleave", esci);
  }

  costruisci($("sim-controlli-base"), CONTROLLI.base);
  costruisci($("sim-controlli-avanzati"), CONTROLLI.avanzati);
  var ultimoApri = null;

  document.querySelectorAll("[data-apri]").forEach(function (b) {
    b.addEventListener("click", function () {
      var dl = $(b.getAttribute("data-apri"));
      ultimoApri = b;
      if (dl && dl.showModal) { dl.showModal(); document.documentElement.classList.add("sim-bloccato"); }
    });
  });
  document.querySelectorAll(".sim-dialogo").forEach(function (dl) {
    dl.addEventListener("click", function (ev) {
      if (ev.target === dl || ev.target.closest("[data-chiudi]")) dl.close();
    });
    dl.addEventListener("close", function () {
      document.documentElement.classList.remove("sim-bloccato");
      if (ultimoApri) ultimoApri.focus();
    });
  });
  document.querySelectorAll("[data-busta]").forEach(function (b) {
    b.addEventListener("click", function () { stato.bustaPaga = Number(b.getAttribute("data-busta")); aggiorna(); });
  });
  $("sim-aliq").addEventListener("change", function () { stato.aliqContributi = parseFloat(this.value); aggiorna(); });
  $("sim-reset").addEventListener("click", function () { stato = copia(M.PREDEFINITI); aggiorna(); });
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {  }
      testi(); aggiorna();
    });
  });
  var ridisegno;
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      cancelAnimationFrame(ridisegno);
      ridisegno = requestAnimationFrame(function () {
        var el = $("g-grafico"); if (el._cfg) grafico(el, el._cfg);
      });
    });
    ro.observe($("g-grafico"));
  }
  document.querySelectorAll("[data-vista]").forEach(function (b) {
    b.addEventListener("click", function () { vista = b.getAttribute("data-vista"); vistaGrafico(); });
  });
  testi();
  aggiorna();
})();
