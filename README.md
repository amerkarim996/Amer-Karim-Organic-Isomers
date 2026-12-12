# Amer Karim - Organic Isomers

The structural isomers behind a molecular formula, as a working page: the isomers themselves, how many there
are, the degree of unsaturation the formula allows, and whether two formulas are isomers of each other.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **The isomers of a formula**: the stored structures for `C4H10` (2), `C5H12` (3), `C6H14` (5), `C2H6O` (2),
  `C3H8O` (3) and the four alcohols of `C4H10O`, listed by name with the count.
- **The degree of unsaturation**: how many rings and double bonds a formula allows, so `C6H14` gives 0,
  `C6H12` gives 1 and `C6H6` gives 4, and a formula with more hydrogen than the carbon can carry is refused
  instead of being given a negative answer.
- **Same formula or not**: written in any order, `C4H10` and `H10C4` are the same compound, and a list of
  formulas is grouped by what they are isomers of.
- Refusals: an element that is not supported here (carbon, hydrogen, oxygen, nitrogen, chlorine and bromine
  are), a formula with no carbon, a formula with a character that is not understood, a formula whose isomer
  list is not stored, and an empty list.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the formula reader, the unsaturation count and the isomer lists, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/organic-isomers.test.mjs` - the suite.

## License

MIT, Amer Karim.