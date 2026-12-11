/**
 * Scores three SYNTHETIC respondents. No real people, no real data.
 * The T-score table used here is a made-up test fixture, not the official one.
 */
import { scoreGlobal10, type ScaleResult, type V12Responses } from "../src/index.js";
import { SYNTHETIC_TABLES } from "../test/fixtures/synthetic-tables.js";

const respondents: Record<string, V12Responses> = {
  "synthetic-A": {
    Global01: 3, Global02: 4, Global03: 3, Global04: 4, Global05: 3,
    Global06: 4, Global07r: 5, Global08r: 2, Global09r: 4, Global10r: 4,
  },
  "synthetic-B": {
    Global01: 2, Global02: 2, Global03: 2, Global04: 3, Global05: 2,
    Global06: 3, Global07r: 8, Global08r: 1, Global09r: 2, Global10r: 3,
  },
  "synthetic-C (skipped fatigue)": {
    Global01: 4, Global02: 4, Global03: 4, Global04: 5, Global05: 4,
    Global06: 5, Global07r: 1, Global08r: null, Global09r: 5, Global10r: 5,
  },
};

const fmt = (s: ScaleResult) =>
  s.complete
    ? `raw ${String(s.raw).padStart(2)}  T ${s.t?.toFixed(1) ?? "-"}`
    : `not scored (missing ${s.missing.join(", ")})`;

console.log("PROMIS Global-10 v1.2 · synthetic respondents · test table (not official)\n");
for (const [id, responses] of Object.entries(respondents)) {
  const r = scoreGlobal10(responses, { version: "1.2", tables: SYNTHETIC_TABLES });
  console.log(id);
  console.log(`  physical  ${fmt(r.physical)}`);
  console.log(`  mental    ${fmt(r.mental)}`);
  console.log(`  pain 0-10 -> ${r.items.Global07rc}   Global01 ${r.global01}   Global09r ${r.global09r}\n`);
}
