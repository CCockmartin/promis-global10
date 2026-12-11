import type { TScoreTables } from "../../src/index.js";

/**
 * SYNTHETIC TEST TABLE. NOT THE OFFICIAL PROMIS CONVERSION TABLE.
 *
 * The values are made up (a straight line) so the lookup code can be tested
 * without redistributing the HealthMeasures tables. Never use them to
 * interpret a real person's score.
 */
function linear(start: number, step: number) {
  const table: Record<number, { t: number; se: number }> = {};
  for (let raw = 4; raw <= 20; raw++) {
    table[raw] = { t: Number((start + (raw - 4) * step).toFixed(1)), se: 4.0 };
  }
  return table;
}

export const SYNTHETIC_TABLES: TScoreTables = {
  physical: linear(20, 2.5),
  mental: linear(22, 2.4),
};
