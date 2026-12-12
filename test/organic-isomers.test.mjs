import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const I = require("../lib.js");

test("a formula read into atom counts, in any order", () => {
  assert.deepEqual(I.parseFormula("C6H14"), { C: 6, H: 14 });
  assert.deepEqual(I.parseFormula("H14C6"), { C: 6, H: 14 });
  assert.deepEqual(I.parseFormula("C2H5Cl"), { C: 2, H: 5, Cl: 1 });
  assert.deepEqual(I.parseFormula("C4H10O"), { C: 4, H: 10, O: 1 });
  assert.equal(I.formatFormula({ H: 14, C: 6 }), "C6H14");
  assert.equal(I.formatFormula({ O: 1, C: 4, H: 10 }), "C4H10O");
});

test("bad formulas are refused", () => {
  assert.throws(() => I.parseFormula(""), /اكتب الصيغة/);
  assert.throws(() => I.parseFormula("C6Xx14"), /مش مدعوم/);
  assert.throws(() => I.parseFormula("H14"), /لازم يكون فيها كربون/);
  assert.throws(() => I.parseFormula("C6H14!"), /مش مفهومة/);
});

test("two formulas are compared whatever order they are written in", () => {
  assert.equal(I.sameFormula("C4H10", "H10C4"), true);
  assert.equal(I.sameFormula("C4H10", "C4H10O"), false);
  assert.equal(I.sameFormula("C2H6O", "C2H6O"), true);
});

test("the degree of unsaturation", () => {
  assert.equal(I.degreeOfUnsaturation("C6H14"), 0);
  assert.equal(I.degreeOfUnsaturation("C6H12"), 1);
  assert.equal(I.degreeOfUnsaturation("C6H6"), 4);
  assert.equal(I.degreeOfUnsaturation("C4H10O"), 0);
  assert.equal(I.degreeOfUnsaturation("C2H3N"), 2);
  assert.equal(I.degreeOfUnsaturation("C2H5Cl"), 0);
  assert.throws(() => I.degreeOfUnsaturation("C2H7"), /هيدروجين أكتر/);
  assert.throws(() => I.degreeOfUnsaturation("C2H6Cl2"), /مش ممكنة|هيدروجين/);
});

test("the isomers behind a formula", () => {
  assert.deepEqual(I.isomers("C4H10"), ["butane", "2-methylpropane"]);
  assert.equal(I.countIsomers("C5H12"), 3);
  assert.equal(I.countIsomers("C6H14"), 5);
  assert.equal(I.countIsomers("C4H10O"), 4, "the four alcohols of C4H10O");
  assert.deepEqual(I.isomers("C3H8O"), ["propan-1-ol", "propan-2-ol", "methoxyethane"]);
  assert.throws(() => I.isomers("C7H16"), /مش محفوظة/);
});

test("a list of formulas grouped by what they are isomers of", () => {
  const groups = I.groupByFormula(["C4H10", "C4H10O", "H10C4", "C2H6O"]);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].formula, "C4H10");
  assert.deepEqual(groups[0].members, ["C4H10", "H10C4"]);
  assert.equal(groups[1].formula, "C4H10O");
  assert.throws(() => I.groupByFormula([]), /تجميعها/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.OrganicIsomers, "object");
  assert.equal(context.OrganicIsomers.countIsomers("C5H12"), 3);
});