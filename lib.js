// Amer Karim Organic Isomers - the structural isomers behind a molecular formula, and how many there are (no DOM)
(function (root) {
  'use strict';

  // The structural isomers the course draws, by molecular formula.
  var ISOMERS = {
    'C4H10': ['butane', '2-methylpropane'],
    'C5H12': ['pentane', '2-methylbutane', '2,2-dimethylpropane'],
    'C6H14': ['hexane', '2-methylpentane', '3-methylpentane', '2,2-dimethylbutane', '2,3-dimethylbutane'],
    'C2H6O': ['ethanol', 'methoxymethane'],
    'C3H8O': ['propan-1-ol', 'propan-2-ol', 'methoxyethane'],
    'C4H10O': ['butan-1-ol', 'butan-2-ol', '2-methylpropan-1-ol', '2-methylpropan-2-ol']
  };

  var ALLOWED = ['C', 'H', 'O', 'N', 'Cl', 'Br'];

  // A molecular formula read into its atom counts, so C6H14 and H14C6 are the same compound.
  function parseFormula(formula) {
    var s = String(formula === undefined || formula === null ? '' : formula).trim();
    if (!s) throw new Error('اكتب الصيغة الجزيئية');
    var re = /([A-Z][a-z]?)(\d*)/g;
    var counts = {};
    var used = 0;
    var m;
    while ((m = re.exec(s)) !== null) {
      if (m[0] === '') break;
      used += m[0].length;
      var el = m[1];
      if (ALLOWED.indexOf(el) < 0) throw new Error('العنصر ' + el + ' مش مدعوم هنا (المتاح: ' + ALLOWED.join(', ') + ')');
      var n = m[2] === '' ? 1 : Number(m[2]);
      if (!isFinite(n) || n <= 0) throw new Error('عدد ذرات ' + el + ' مش صحيح');
      counts[el] = (counts[el] || 0) + n;
    }
    if (used !== s.length) throw new Error('الصيغة فيها حاجة مش مفهومة: ' + s);
    if (!counts.C) throw new Error('الصيغة العضوية لازم يكون فيها كربون');
    return counts;
  }

  // The formula written the usual way, carbon first then hydrogen then the rest alphabetically.
  function formatFormula(counts) {
    var order = ['C', 'H'].concat(Object.keys(counts).filter(function (e) {
      return e !== 'C' && e !== 'H';
    }).sort());
    return order.filter(function (e) { return counts[e]; }).map(function (e) {
      return e + (counts[e] > 1 ? counts[e] : '');
    }).join('');
  }

  function sameFormula(a, b) {
    var x = parseFormula(a), y = parseFormula(b);
    var keys = Object.keys(x).concat(Object.keys(y));
    for (var i = 0; i < keys.length; i++) if ((x[keys[i]] || 0) !== (y[keys[i]] || 0)) return false;
    return true;
  }

  // The degree of unsaturation: how many rings and double bonds the formula allows.
  function degreeOfUnsaturation(formula) {
    var c = parseFormula(formula);
    var h = c.H || 0, n = c.N || 0, x = (c.Cl || 0) + (c.Br || 0);
    var value = c.C - (h + x) / 2 + n / 2 + 1;
    if (Math.abs(value * 2 - Math.round(value * 2)) > 1e-9) throw new Error('الصيغة مش ممكنة: عدد الهيدروجين غلط');
    if (value < 0) throw new Error('الصيغة مش ممكنة: هيدروجين أكتر من اللي الكربون بيسمح بيه');
    return value;
  }

  // Every structural isomer stored for this formula.
  function isomers(formula) {
    var counts = parseFormula(formula);
    var key = formatFormula(counts);
    var list = ISOMERS[key];
    if (!list) throw new Error('ال isomers لـ ' + key + ' مش محفوظة (المحفوظ: ' + Object.keys(ISOMERS).join(', ') + ')');
    return list.slice();
  }

  function countIsomers(formula) {
    return isomers(formula).length;
  }

  // Two names are isomers of each other when their formulas match; this checks a list of formulas at once.
  function groupByFormula(formulas) {
    if (!Array.isArray(formulas) || formulas.length === 0) throw new Error('اكتب الصيغ المطلوب تجميعها');
    var groups = [];
    formulas.forEach(function (f) {
      var key = formatFormula(parseFormula(f));
      var hit = groups.filter(function (g) { return g.formula === key; })[0];
      if (hit) hit.members.push(f);
      else groups.push({ formula: key, members: [f] });
    });
    return groups;
  }

  var api = {
    ISOMERS: ISOMERS,
    parseFormula: parseFormula,
    formatFormula: formatFormula,
    sameFormula: sameFormula,
    degreeOfUnsaturation: degreeOfUnsaturation,
    isomers: isomers,
    countIsomers: countIsomers,
    groupByFormula: groupByFormula
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.OrganicIsomers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);