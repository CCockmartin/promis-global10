# promis-global10

[![CI](https://github.com/CCockmartin/promis-global10/actions/workflows/ci.yml/badge.svg)](https://github.com/CCockmartin/promis-global10/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Typed, tested TypeScript scoring for the PROMIS Global Health scale (Global-10), versions 1.1 and 1.2. Unofficial.

![Output of npm run demo: three synthetic respondents scored](docs/demo.svg)

*Real output of `npm run demo`. The respondents are synthetic and the T-score table is a made-up test fixture, not the official table.*

## Why this exists

At BuddyRise, an AI health companion for people with autoimmune conditions, I integrated the PROMIS Global-10 outcome measure with automated scoring and LLM-generated insights. Scoring it correctly has some catches: the v1.1 and v1.2 forms store two items in opposite directions, the 0-10 pain rating has to be collapsed onto a 1-5 scale, and the conversion tables are only valid when every item is answered.

This library does that scoring step and nothing else. I wrote it from the public HealthMeasures scoring manual, separately from the BuddyRise codebase, which stays private.

## What it does

- Recodes v1.1 and v1.2 responses into one scored form (pain 0-10 collapsed to 1-5; fatigue and emotional problems reversed only on v1.1, because v1.2 already stores them reversed).
- Computes the Global Physical Health raw score (Global03 + Global06 + Global07rc + Global08r) and the Global Mental Health raw score (Global02 + Global04 + Global05 + Global10r), each from 4 to 20.
- Reports Global01 and Global09r on their own, as the manual says.
- Refuses to score an incomplete scale and names the missing items. There is no prorating.
- Rejects out-of-range or non-integer answers with an error that names the item.
- Looks up T-scores from a conversion table **you supply**, after checking it: every raw sum from 4 to 20 present, and T-scores that never decrease as the raw sum rises.

## Usage

```ts
import { scoreGlobal10 } from "promis-global10";
import officialTables from "./my-promis-tables.json"; // you provide this, see Licensing

const result = scoreGlobal10(
  {
    Global01: 3, Global02: 4, Global03: 3, Global04: 4, Global05: 3,
    Global06: 4, Global07r: 5, Global08r: 2, Global09r: 4, Global10r: 4,
  },
  { version: "1.2", tables: officialTables },
);

result.physical; // { complete: true, raw: 12, t: ..., se: ... }
result.mental;   // { complete: true, raw: 15, t: ..., se: ... }
```

Without `tables`, you get the raw scores only. A skipped item looks like this:

```ts
result.physical; // { complete: false, raw: null, missing: ["Global08r"] }
```

## How to run

Requires Node 22.12 or later.

```bash
npm ci
npm test          # vitest with coverage thresholds
npm run typecheck
npm run demo      # scores three synthetic respondents
npm run build     # emits dist/
```

The package is marked `private` and is not published to npm.

## Licensing and what is not included

PROMIS is a registered trademark of the PROMIS Health Organization. This project is not affiliated with or endorsed by the PROMIS Health Organization or HealthMeasures.

- **No question wording.** The code uses item IDs (Global01 to Global10r) and numeric response codes only. Get the questionnaire from [HealthMeasures](https://www.healthmeasures.net/).
- **No official conversion tables.** The raw-sum-to-T-score tables are in Appendix 1 of the HealthMeasures scoring manual, which does not state redistribution terms. So this library takes the tables as input instead of shipping them. The table in `test/fixtures` is synthetic and exists only to test the lookup code.
- **Response pattern scoring is more accurate.** The manual prefers IRT response pattern scoring (the HealthMeasures Scoring Service) over lookup tables, especially when data is missing. This library implements the lookup table method.
- **Commercial use.** If you use PROMIS measures in a commercial product, check the current terms with HealthMeasures.

The MIT license covers this code only, not the PROMIS instruments.

## Stack

TypeScript (strict, `noUncheckedIndexedAccess`), Vitest with v8 coverage thresholds, GitHub Actions on Node 22 and 24. No runtime dependencies.

## Design decisions

- **Normalise first, then score.** Both versions are converted into one recoded item set (`recodeItems`), so the scoring code has a single path and the test suite can prove that the same answers give the same score on v1.1 and v1.2.
- **Missing means unscored, not zero.** An incomplete scale returns `complete: false` with the missing item IDs instead of a misleading low number. In a health product a wrong score is worse than no score.
- **Tables are data, validated on the way in.** Keeping the tables out of the code avoids a licensing problem, and validating them catches the most likely mistake: a value typed into the wrong row.
- **Errors name the item.** `Global07r: expected an integer from 0 to 10, got 11` is something a data team can act on.
- **Rules cite their source.** The recoding mapping is tested value by value against Appendix 2 of the manual.

## What I would do next

- Add the published PROMIS-to-EQ-5D-3L estimate (Revicki et al., 2009) as an optional output.
- Support the Global Physical 2a and Global Mental 2a short forms.
- Add a CSV batch scorer for research exports.
- Agree table redistribution terms with HealthMeasures, so validated tables could ship as an optional package.

## License

[MIT](LICENSE) for the code. PROMIS instruments and conversion tables are not covered by this license.
