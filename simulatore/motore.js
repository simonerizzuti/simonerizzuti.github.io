(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MotorePrevidenza = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var AMUNDI = [39.434, 38.4715, 37.5113, 36.5537, 35.5992, 34.6479, 33.6992, 32.753, 31.809, 29.9272, 28.9906, 28.0578, 27.1298, 26.2075, 25.2885, 24.3721, 23.4591, 22.5498, 21.6444, 19.8492, 18.9613, 18.9613, 18.9613, 18.9225, 18.0541, 17.1973, 16.3529, 15.5221, 14.7073, 13.9126, 13.1399];

  var ISTAT_M = [
    [25.5, 27.8, 30.1, 31.7, 33.2],
    [24.6, 27, 29.2, 30.7, 32.3],
    [23.8, 26.1, 28.3, 29.8, 31.4],
    [22.9, 25.2, 27.4, 28.9, 30.5],
    [22.1, 24.4, 26.5, 28, 29.6],
    [21.3, 23.5, 25.6, 27.1, 28.7],
    [20.5, 22.7, 24.7, 26.2, 27.8],
    [19.7, 21.8, 23.9, 25.4, 26.9],
    [19, 21, 23, 24.5, 26],
    [18.2, 20.2, 22.2, 23.6, 25.1],
    [17.5, 19.4, 21.3, 22.8, 24.2],
    [16.8, 18.7, 20.5, 21.9, 23.4],
    [16.1, 17.9, 19.7, 21.1, 22.5],
    [15.4, 17.2, 18.9, 20.3, 21.7],
    [14.7, 16.4, 18.1, 19.5, 20.8],
    [14.1, 15.7, 17.4, 18.7, 20],
    [13.4, 15, 16.6, 17.9, 19.2],
    [12.7, 14.3, 15.8, 17.1, 18.4],
    [12.1, 13.7, 15.1, 16.3, 17.6],
    [11.6, 13, 14.4, 15.6, 16.8],
    [11, 12.4, 13.7, 14.8, 16],
    [10.5, 11.8, 13, 14.1, 15.3],
    [9.9, 11.2, 12.3, 13.4, 14.5],
    [9.4, 10.6, 11.6, 12.7, 13.8],
    [8.8, 10.1, 11, 12, 13.1],
    [8.3, 9.5, 10.4, 11.3, 12.4],
    [7.8, 8.9, 9.8, 10.7, 11.7],
    [7.4, 8.4, 9.2, 10, 11],
    [6.9, 7.9, 8.6, 9.4, 10.4],
    [6.5, 7.5, 8.1, 8.7, 9.7],
    [6.1, 7.1, 7.6, 8.2, 9.1],
    [5.8, 6.7, 7.1, 7.6, 8.5],
    [5.4, 6.3, 6.6, 7.1, 7.9],
    [5, 5.9, 6.2, 6.6, 7.4],
    [4.7, 5.5, 5.8, 6.1, 6.9],
    [4.4, 5.1, 5.3, 5.6, 6.4]
  ];
  var ISTAT_F = [
    [30.8, 33, 34.7, 35.6, 36.7],
    [29.9, 32, 33.8, 34.6, 35.7],
    [28.9, 31.1, 32.9, 33.7, 34.8],
    [28, 30.2, 31.9, 32.7, 33.8],
    [27.1, 29.3, 31, 31.8, 32.9],
    [26.2, 28.4, 30.1, 30.9, 32],
    [25.3, 27.5, 29.2, 30, 31],
    [24.5, 26.6, 28.2, 29, 30.1],
    [23.6, 25.7, 27.3, 28.1, 29.2],
    [22.7, 24.8, 26.4, 27.2, 28.2],
    [21.9, 23.9, 25.5, 26.3, 27.3],
    [21, 23, 24.6, 25.4, 26.4],
    [20.2, 22.2, 23.8, 24.5, 25.5],
    [19.3, 21.3, 22.9, 23.6, 24.6],
    [18.5, 20.4, 22, 22.7, 23.7],
    [17.7, 19.6, 21.1, 21.9, 22.8],
    [16.9, 18.8, 20.3, 21, 21.9],
    [16.1, 17.9, 19.4, 20.2, 21.1],
    [15.3, 17.1, 18.6, 19.3, 20.2],
    [14.6, 16.3, 17.7, 18.4, 19.3],
    [13.8, 15.5, 16.9, 17.6, 18.5],
    [13.1, 14.8, 16.1, 16.8, 17.6],
    [12.4, 14, 15.3, 15.9, 16.8],
    [11.7, 13.3, 14.5, 15.1, 16],
    [11, 12.6, 13.7, 14.3, 15.2],
    [10.3, 11.8, 12.9, 13.6, 14.4],
    [9.7, 11.1, 12.2, 12.8, 13.6],
    [9.1, 10.4, 11.5, 12, 12.8],
    [8.5, 9.8, 10.8, 11.3, 12.1],
    [7.9, 9.2, 10.1, 10.6, 11.3],
    [7.3, 8.7, 9.4, 9.9, 10.6],
    [6.8, 8.1, 8.8, 9.2, 9.9],
    [6.3, 7.5, 8.2, 8.5, 9.3],
    [5.9, 7, 7.6, 7.9, 8.6],
    [5.4, 6.5, 7, 7.3, 8],
    [5, 6, 6.5, 6.8, 7.4]
  ];

  var PREDEFINITI = {
    etaInizio: 35,
    ral: 60000,
    versamento: 5300,
    etaPensione: 70,
    rendEtf: 0.08687176263961693,
    rendFp: 0.0451,
    rendObbl: 0.0225,
    rendRendita: 0.021895000000000005,
    aliqEtf: 0.26,
    rendTfr: 0.025,
    datore: 0.015,
    bustaPaga: 1,
    aliqContributi: 0.0919,
    aliqAggiuntiva: 0.01,
    sogliaAggiuntiva: 56224,
    annoCorrente: 2026
  };

  var ANNI_ACCUMULO = 55;
  var ANNI_RENDITA = 50;

  function round(x, d) {
    var p = Math.pow(10, d || 0);
    var v = Number((Math.abs(x) * p).toPrecision(15));
    return (x < 0 ? -1 : 1) * Math.round(v) / p;
  }
  function roundup(x) {
    var v = Number(Math.abs(x).toPrecision(15));
    return (x < 0 ? -1 : 1) * Math.ceil(v);
  }
  var INT = Math.floor;

  function irpefLorda(r) {
    return r <= 28000 ? 0.23 * r : r <= 50000 ? 6440 + 0.33 * (r - 28000) : 13700 + 0.43 * (r - 50000);
  }
  function detrLavoro(r) {
    return r <= 15000 ? 1955 : r <= 28000 ? 1910 + 1190 * (28000 - r) / 13000 : r <= 50000 ? 1910 * (50000 - r) / 22000 : 0;
  }
  function ulterioreDetr(r) {
    return r <= 20000 ? 0 : r <= 32000 ? 1000 : r <= 40000 ? 1000 * (40000 - r) / 8000 : 0;
  }
  function sommaCuneo(r) {
    return (r > 20000 ? 0 : r <= 8500 ? 0.071 : r <= 15000 ? 0.053 : 0.048) * r;
  }
  function ageShift(anno) {
    return anno <= 1907 ? 7 : anno <= 1917 ? 6 : anno <= 1927 ? 5 : anno <= 1938 ? 3 : anno <= 1947 ? 2 :
      anno <= 1957 ? 1 : anno <= 1966 ? 0 : anno <= 1977 ? -1 : anno <= 1989 ? -2 : anno <= 2001 ? -3 :
      anno <= 2014 ? -4 : anno <= 2020 ? -5 : -6;
  }
  function aliquotaUscita(anni) {
    return anni <= 15 ? 0.15 : anni >= 35 ? 0.09 : 0.15 - 0.003 * (anni - 15);
  }

  function versamentoSuggerito(ral) {
    return ral <= 20000 ? round(0.03 * ral, 0) : Math.min(5300, round((0.03 + 0.0015 * (ral - 20000) / 1000) * ral, 0));
  }

  function etaPensioneSuggerita(etaInizio, annoCorrente) {
    var nascita = (annoCorrente || 2026) - etaInizio;
    var j23 = (68 + 11 / 12 - 67.25) / 22;
    var j24 = nascita + 67 <= 2026 ? 67 : nascita + 67 <= 2027 ? 67 + 1 / 12 : nascita + 67 <= 2028 ? 67.25 :
      (67.25 + j23 * (nascita - 2028)) / (1 - j23);
    return roundup(j24);
  }

  function controlla(p) {
    var errori = [];
    var anni = p.etaPensione - p.etaInizio;
    var etaAmundi = p.etaPensione + ageShift(p.annoCorrente - p.etaInizio);
    if (p.etaPensione !== INT(p.etaPensione) || p.etaInizio !== INT(p.etaInizio)) errori.push("eta-intere");
    if (anni < 1 || anni > ANNI_ACCUMULO) errori.push("anni-versamento");
    if (p.etaPensione < 50 || p.etaPensione > 85) errori.push("tavole-istat");
    if (etaAmundi < 50 || etaAmundi > 80) errori.push("tavole-amundi");
    return errori;
  }

  function calcola(input) {
    var p = {}, k;
    for (k in PREDEFINITI) p[k] = PREDEFINITI[k];
    for (k in input || {}) if (input[k] !== undefined) p[k] = input[k];
    var errori = controlla(p);
    if (errori.length) return { valido: false, errori: errori, parametri: p };

    var ral = p.ral;

    var L12 = ral * p.aliqContributi + Math.max(0, ral - p.sogliaAggiuntiva) * p.aliqAggiuntiva;
    var L13 = ral - L12;
    var L14 = p.versamento - p.datore * ral;
    var L15 = Math.max(0, L13 - L14);
    var L16 = p.bustaPaga === 1 ? L15 : L13;
    var I15 = Math.max(0, irpefLorda(L13) - detrLavoro(L13) - ulterioreDetr(L13));
    var I16 = Math.max(0, irpefLorda(L15) - detrLavoro(L16) - ulterioreDetr(L16));
    var beneficio = I15 - I16 + sommaCuneo(L16) - sommaCuneo(L13);
    var aliqMarginale = L13 <= 28000 ? 0.23 : L13 <= 50000 ? 0.33 : 0.43;
    var anni = p.etaPensione - p.etaInizio;
    var tfr = ral / 13.5 - ral * 0.005;
    var t12 = tfr * 12;
    var aliqTfr = t12 <= 28000 ? 0.23 : t12 <= 50000 ? (0.23 * 28000 + 0.33 * (t12 - 28000)) / t12 :
      (0.23 * 28000 + 0.33 * 22000 + 0.43 * (t12 - 50000)) / t12;
    var quotaDatore = p.datore * ral;

    var acc = [], r = { F: 0, G: 0, J: 0, K: 0, P: 0, Q: 0, T: 0, U: 0 };
    for (var i = 0; i <= ANNI_ACCUMULO; i++) {
      var D = aliquotaUscita(i), E, F, G, I, J, K, O, P, Q, S, T, U;
      if (i === 0) { E = F = G = I = J = K = O = P = Q = S = T = U = 0; }
      else {
        E = p.versamento; F = r.F + E; G = E + r.G * (1 + p.rendFp);
        I = tfr; J = r.J + I; K = I + r.K * (1 + p.rendFp);
        O = p.versamento - quotaDatore - beneficio; P = r.P + O; Q = r.Q * (1 + p.rendEtf) + O;
        S = tfr; T = r.T + S; U = r.U * (1 + p.rendTfr) + S;
      }
      var H = G - F * D, L = K - J * D, R = Q - (Q - P) * p.aliqEtf, V = U - T * aliqTfr;
      acc.push({ eta: p.etaInizio + i, anno: i, aliquota: D, versatoFp: F, montanteFp: G, nettoFp: H,
        tfrFp: J, montanteTfr: K, nettoTfr: L, fpLordo: G + K, fpNetto: H + L,
        versatoEtf: P, montanteEtf: Q, nettoEtf: R, tfrAzienda: T, montanteTfrAz: U, nettoTfrAz: V,
        etfLordo: Q + U, etfNetto: R + V, etfConTfrNetto: Q + V, versamentoEtf: O });
      r = { F: F, G: G, J: J, K: K, P: P, Q: Q, T: T, U: U };
    }

    var nascita = p.annoCorrente - p.etaInizio;
    var aspettativa = AMUNDI[p.etaPensione + ageShift(nascita) - 50];
    var coeff = 1 / aspettativa;
    var etaAttesa = p.etaPensione + aspettativa;
    var a = acc[anni];
    var B10 = a.fpLordo, D10 = a.etfConTfrNetto;
    var B11 = a.versatoFp + a.tfrFp, D11 = a.versatoEtf + a.nettoTfrAz;
    var B12 = a.aliquota, D12 = p.aliqEtf;

    var ren = [], cumF = 0, cumJ = 0, Kprev = 0;
    for (var t = 1; t <= ANNI_RENDITA; t++) {
      var Dr = B10 * coeff * Math.pow(1 + p.rendRendita, t - 1);
      var Er = Dr * (B11 / B10) * B12;
      var Fr = Dr - Er;
      var Ir = t === 1 ? D10 - D12 * (D10 - D11) : Kprev * (1 + p.rendObbl);
      var Jr = Ir === 0 ? 0 : Math.min(Ir, Fr);
      var Kr = Math.max(0, Ir - Jr);
      cumF += Fr; cumJ += Jr;
      ren.push({ anno: t, eta: p.etaPensione + t - 1, renditaLorda: Dr, impostaFp: Er, renditaNetta: Fr,
        fpCumulato: cumF, etfCapitaleInizio: Ir, etfPrelievo: Jr, etfCumulato: cumJ, etfEredi: Kr,
        etfTotale: cumJ + Kr, differenza: cumJ + Kr - cumF });
      Kprev = Kr;
    }
    function riga(eta) { for (var x = 0; x < ren.length; x++) if (ren[x].eta === eta) return ren[x]; return null; }

    var ix = p.etaPensione - 50, m = ISTAT_M[ix], f = ISTAT_F[ix];
    var decenni = (nascita + p.etaPensione - 2025) / 10;
    var B18 = round(p.etaPensione + m[4] + ((m[4] - m[2]) / 2) * decenni, 1);
    var C18 = round(p.etaPensione + f[4] + ((f[4] - f[2]) / 2) * decenni, 1);
    var etaIstat = round(0.6 * B18 + 0.4 * C18, 1);

    var etaAmundiInt = INT(etaAttesa);
    var rA = riga(etaAmundiInt), rI = riga(INT(etaIstat));
    var idx = rA.anno;
    var scenari = [];
    for (var s = -5; s <= 5; s++) {
      var rr = ren[idx + s - 1];
      if (!rr) continue;
      scenari.push({ delta: s, anno: rr.anno, eta: rr.eta, fp: rr.fpCumulato, fpScarto: rr.fpCumulato - rA.fpCumulato,
        etfReddito: rr.etfCumulato, etfEredi: rr.etfEredi, etf: rr.etfTotale,
        differenza: rr.etfTotale - rr.fpCumulato, conviene: rr.etfTotale - rr.fpCumulato < 0 ? "FP" : "ETF" });
    }

    return {
      valido: true, parametri: p,
      fiscale: { contributiObbligatori: L12, redditoFiscale: L13, quotaLavoratore: L14, imponibileDedotto: L15,
        impostaSenza: I15, impostaCon: I16, beneficio: beneficio, aliqMarginale: aliqMarginale,
        tfr: tfr, aliqTfr: aliqTfr, quotaDatore: quotaDatore },
      anni: anni, nascita: nascita, aspettativa: aspettativa, coefficiente: coeff,
      etaAttesa: etaAttesa, etaIstat: etaIstat,
      orizzonti: { istat: INT(etaIstat), amundi: INT(etaAttesa) },
      montante: { fp: B10, etf: D10 },
      esborso: { fp: (p.versamento - quotaDatore - beneficio + tfr) * anni,
                 etf: (acc[1].versamentoEtf + tfr) * anni },
      aliquotaUscita: { fp: B12, etf: D12 },
      versatoTotale: { fp: B11, etf: D11 },
      impostaSwitch: D12 * (D10 - D11),
      amundi: { fp: rA.fpCumulato, etf: rA.etfCumulato, eredi: rA.etfEredi,
                fpTotale: rA.fpCumulato, etfTotale: rA.etfCumulato + rA.etfEredi },
      istat: rI ? { fp: rI.fpCumulato, etf: rI.etfTotale } : null,
      scenari: scenari,
      accumulo: acc.slice(0, anni + 1),
      rendita: ren
    };
  }

  return {
    PREDEFINITI: PREDEFINITI, calcola: calcola, controlla: controlla, ageShift: ageShift,
    versamentoSuggerito: versamentoSuggerito, etaPensioneSuggerita: etaPensioneSuggerita
  };
});
