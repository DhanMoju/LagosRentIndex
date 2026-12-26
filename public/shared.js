// Shared by index.html, compare.html and reports.html.
(function () {
  'use strict';
  var SRC = {
    edala: 'Edala Lagos Residential Market Report 2025, via Nairametrics',
    npc: 'Nigeria Property Centre averages, August 2026, via Legit.ng',
    legit: 'Legit.ng Ikorodu rent guide, 5 Sep 2026'
  };
  var TYPES = { self: 'Self-contain', mini: 'Mini-flat', two: '2-bedroom', three: '3-bedroom' };
  // [area, type, low, high, typical, source, ISO date, dateLabel, note]
  var ROWS = [
    ['Ikorodu','self',300000,400000,400000,'legit','2026-09-05','Sep 2026','Range from the guide. The typical figure is the average it quotes.'],
    ['Ikorodu','mini',500000,800000,700000,'legit','2026-09-05','Sep 2026','Room-and-parlour mini-flat.'],
    ['Ikorodu','two',700000,1500000,1200000,'npc','2026-08-31','Aug 2026','Listing average. Wider range seen: \u20A6350k to \u20A63m.'],
    ['Ikorodu','two',null,null,815000,'edala','2026-01-25','Jan 2026','Report average for 2025. Lower than the August 2026 listing average.'],
    ['Badagry','two',null,null,575000,'edala','2026-01-25','Jan 2026','Average only.'],
    ['Epe','two',null,null,605000,'edala','2026-01-25','Jan 2026','Average only.'],
    ['Ojo','two',null,null,967000,'edala','2026-01-25','Jan 2026','Average only.'],
    ['Alimosho','two',null,null,1000000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Mushin','two',null,null,1100000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Oshodi','two',null,null,1100000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Agege','two',null,null,1200000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Ajegunle','two',null,null,1400000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Festac','two',null,null,1500000,'edala','2026-01-25','Jan 2026','Average only, rounded in the report.'],
    ['Gbagada','two',null,null,2600000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Yaba','two',null,null,3000000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Ajah','two',null,null,3200000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Lekki Phase II','two',null,null,5100000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Ikeja','two',null,null,5200000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Lekki Phase I','two',null,null,8500000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Victoria Island','two',null,null,12500000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Ikoyi','two',null,null,15000000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Banana Island','two',null,null,15500000,'edala','2026-01-03','Jan 2026','Average only.'],
    ['Eko Atlantic','two',null,null,26600000,'edala','2026-01-03','Jan 2026','Average only.']
  ].map(function (r, i) {
    return { id: i, area: r[0], type: r[1], low: r[2], high: r[3], typical: r[4], src: r[5], iso: r[6], dlabel: r[7], note: r[8] };
  });
  // Neighbourhoods per area. Keep in step with src/hoods.js.
  var HOODS = {"Ikorodu": ["Odogunyan", "Laspotech (First Gate)", "Igbogbo", "Bayeku", "Imota", "Majidun", "Ikorodu Garage", "Agura", "Itamaga", "Ijede", "Ibeshe", "Ogolonto", "Isiu", "Oke-Eletu", "Ofin"], "Badagry": ["Badagry Town", "Ajara", "Topo", "Ikoga Zebbe", "Iworo", "Gbaji", "Mowo"], "Epe": ["Epe Town", "Eputu", "Poka", "Ejirin", "Itoikin", "Ibonwon", "Noforija", "Ketu-Ereyun"], "Ojo": ["Ojo Town", "Alaba", "Okokomaiko", "Iba", "Igbede", "Agboju", "Abule Osun", "Ajangbadi", "Volkswagen"], "Alimosho": ["Igando", "Egbeda", "Idimu", "Ikotun", "Ipaja", "Iyana Ipaja", "Akowonjo", "Shasha", "Egbe", "Isheri-Osun", "Ayobo", "Abesan", "Meiran", "Ijegun"], "Mushin": ["Idi-Oro", "Papa Ajao", "Ojuwoye", "Olorunsogo", "Daleko", "Ilasamaja", "Idi-Araba"], "Oshodi": ["Oshodi", "Isolo", "Ejigbo", "Okota", "Mafoluku", "Ajao Estate", "Bolade"], "Agege": ["Agege Central", "Pen Cinema", "Dopemu", "Oko-Oba", "Orile Agege", "Iju-Ishaga"], "Ajegunle": ["Layeni", "Boundary", "Tolu", "Wilmer", "Olodi-Apapa"], "Festac": ["Festac Town", "Amuwo Odofin", "Satellite Town", "Abule Ado", "Mile 2"], "Gbagada": ["Gbagada Phase 1", "Gbagada Phase 2", "Soluyi", "Medina", "Ifako", "Oworonshoki", "Bariga", "Pedro", "Anthony"], "Yaba": ["Sabo", "Alagomeji", "Onike", "Abule Ijesha", "Akoka", "Iwaya", "Jibowu", "Ebute Metta", "Adekunle", "Herbert Macaulay Way"], "Ajah": ["Sangotedo", "Abraham Adesanya", "Badore", "Ado Road", "Ogombo", "Awoyaya", "Lakowe", "Thomas Estate", "Jakande"], "Lekki Phase II": ["Chevron", "Ikota", "Osapa London", "Agungi", "Ologolo", "Igbo Efon", "Ilasan", "Ajiran", "Orchid Road"], "Ikeja": ["Ikeja GRA", "Allen Avenue", "Opebi", "Oregun", "Maryland", "Ogba", "Alausa", "Ojodu Berger", "Omole", "Magodo", "Agidingbi", "Adeniyi Jones"], "Lekki Phase I": ["Admiralty Way", "Oniru", "Elf", "Fola Osibo", "Freedom Way", "Lekki Gardens"], "Victoria Island": ["Adeola Odeku", "Ahmadu Bello Way", "Akin Adesola", "Ozumba Mbadiwe", "Idowu Taylor", "Tiamiyu Savage", "Kofo Abayomi", "Karimu Kotun"], "Ikoyi": ["Old Ikoyi", "Parkview", "Bourdillon", "Awolowo Road", "Gerrard Road", "Osborne"], "Banana Island": ["Banana Island"], "Eko Atlantic": ["Eko Atlantic"]};
  var AREAS = []; ROWS.forEach(function (r) { if (AREAS.indexOf(r.area) < 0) AREAS.push(r.area); });


  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return '\u20A6' + Math.round(n).toLocaleString('en-US'); };
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  function short(n) { return n >= 1e6 ? '\u20A6' + (Math.round(n / 1e5) / 10) + 'm' : '\u20A6' + Math.round(n / 1e3) + 'k'; }
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === false || v == null) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kids = [].concat(arguments[i]);
      kids.forEach(function (kid) { if (kid == null || kid === false) return; el.append(kid.nodeType ? kid : document.createTextNode(kid)); });
    }
    return el;
  }
  function fees(rent, a, l, c) {
    var agency = rent * a / 100, legal = rent * l / 100, caution = rent * c / 100;
    return { rent: rent, agency: agency, legal: legal, caution: caution, total: rent + agency + legal + caution, kept: rent + agency + legal };
  }
  function fit(row, rent) {
    if (row.low != null && row.high != null) return rent >= row.high ? 'yes' : rent >= row.low ? 'mid' : 'no';
    return rent >= row.typical ? 'yes' : 'no';
  }
  var FIT = { yes: ['fit-yes', 'Within budget'], mid: ['fit-mid', 'Possible'], no: ['fit-no', 'Above budget'] };
  function longDate(iso) { return iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
  function estimateFor(area, type) {
    var m = ROWS.filter(function (r) { return r.area === area && r.type === type; });
    m.sort(function (x, y) { return y.iso < x.iso ? -1 : 1; });
    return m.length ? m[0] : null;
  }

  /* ---------- crowd blend ---------- */
  var CROWD = {}, CROWD_HOODS = {}, BLEND_K = 10;
  function hoodsFor(area, type) { return CROWD_HOODS[area + '|' + type] || []; }
  function setCrowd(d) {
    CROWD = {}; CROWD_HOODS = {};
    if (d && d.hoods) d.hoods.forEach(function (g) { var k = g.area + '|' + g.type; (CROWD_HOODS[k] = CROWD_HOODS[k] || []).push(g); });
    if (d && d.groups) d.groups.forEach(function (g) { if (g.n >= d.minN && g.median != null) CROWD[g.area + '|' + g.type] = g; });
  }
  function blendOf(row) {
    var est = estimateFor(row.area, row.type), g = CROWD[row.area + '|' + row.type];
    if (!est || est.id !== row.id || !g || g.median == null) return null;
    var w = g.n / (g.n + BLEND_K);
    return { w: w, n: g.n, median: g.median, min: g.min, max: g.max, value: Math.round(((1 - w) * row.typical + w * g.median) / 1000) * 1000 };
  }
  // Cards for area and flat-type combinations that have enough reports but no published estimate.
  function crowdRows() {
    var out = [];
    Object.keys(CROWD).forEach(function (k) {
      var g = CROWD[k];
      if (!TYPES[g.type] || AREAS.indexOf(g.area) < 0 || estimateFor(g.area, g.type)) return;
      out.push({ id: 'c|' + k, area: g.area, type: g.type, low: g.min, high: g.max, typical: g.median, src: 'crowd', iso: '', dlabel: '', note: 'Based only on reports from visitors. No published estimate yet.', crowdOnly: true, n: g.n });
    });
    return out;
  }
  function loadCrowd() {
    return fetch('/api/reports').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { setCrowd(d); return d; });
  }
  function rbar(row, b) {
    var lo = row.low, hi = row.high;
    if (lo == null || hi == null) {
      if (!b) return null;
      lo = Math.min(row.typical, b.min); hi = Math.max(row.typical, b.max);
    } else if (b) { lo = Math.min(lo, b.min); hi = Math.max(hi, b.max); }
    if (!(hi > lo)) return null;
    var pos = function (v) { return clamp((v - lo) / (hi - lo) * 100, 0, 100) + '%'; };
    var track = h('div', { class: 'rbar-track' }, h('div', { class: 'rbar-fill' }),
      h('div', { class: 'rbar-mark', style: 'left:' + pos(row.typical), title: 'Estimate ' + fmt(row.typical) }),
      b ? h('div', { class: 'rbar-mark crowd', style: 'left:' + pos(b.median), title: 'People report ' + fmt(b.median) }) : null);
    return h('div', { class: 'rbar' }, track,
      h('div', { class: 'rbar-ends' }, h('span', { text: fmt(lo) }), h('span', { text: fmt(hi) })),
      h('div', { class: 'rbar-key' }, h('span', null, h('i'), 'Estimate ' + short(row.typical)), b ? h('span', null, h('i', { class: 'crowd' }), 'People report ' + short(b.median)) : null));
  }
  function commaInput(el, cb) {
    el.addEventListener('input', function () {
      var pos = el.selectionStart || 0, before = el.value.slice(0, pos).replace(/\D/g, '').length;
      var digits = el.value.replace(/\D/g, '').slice(0, 12);
      var out = digits ? Number(digits).toLocaleString('en-US') : '';
      el.value = out;
      var n = 0, i = 0;
      if (before > 0) { for (i = 0; i < out.length; i++) { if (/\d/.test(out[i])) n++; if (n === before) { i++; break; } } }
      try { el.setSelectionRange(i, i); } catch (e) {}
      if (cb) cb(digits ? parseInt(digits, 10) : 0);
    });
  }
  var KIND = { listing: 'Listing seen', agent: 'Agent quote', landlord: 'Landlord quote', paying: 'Rent paid' };
  var TYPE_ALL = { self: 'Self-contain', mini: 'Mini-flat', two: '2-bedroom', three: '3-bedroom', other: 'Other' };

  function reportRow(x) {
    var bits = [];
    [['agencyFee', 'Agency'], ['legalFee', 'Legal'], ['cautionFee', 'Caution']].forEach(function (p) { if (x[p[0]] != null) bits.push(p[1] + ' ' + fmt(x[p[0]])); });
    return h('li', { class: 'rep' },
      h('div', { class: 'rep-top' }, h('b', { text: x.area + (x.hood ? ', ' + x.hood : '') }), h('span', { class: 'rep-rent num', text: fmt(x.rent) })),
      h('div', { class: 'rep-meta', text: (TYPE_ALL[x.type] || 'Other') + ' \u00B7 ' + (KIND[x.kind] || '') + ' \u00B7 seen ' + longDate(x.seenOn) }),
      bits.length ? h('div', { class: 'rep-fees', text: 'Fees on top: ' + bits.join(' \u00B7 ') }) : null);
  }

  window.LRI = { crowdRows: crowdRows, HOODS: HOODS, hoodsFor: hoodsFor, reportRow: reportRow, SRC: SRC, TYPES: TYPES, ROWS: ROWS, AREAS: AREAS, $: $, fmt: fmt, clamp: clamp, short: short, h: h, fees: fees, fit: fit, FIT: FIT,
    longDate: longDate, estimateFor: estimateFor, setCrowd: setCrowd, blendOf: blendOf, loadCrowd: loadCrowd, rbar: rbar, commaInput: commaInput, KIND: KIND, TYPE_ALL: TYPE_ALL };
})();
