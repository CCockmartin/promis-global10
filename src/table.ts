/**
 * Raw-sum to T-score conversion tables.
 *
 * This library does not ship the official conversion tables. They are
 * published in Appendix 1 of the PROMIS Global Health scoring manual
 * (HealthMeasures), and their redistribution terms are not stated there.
 * Load them yourself from the manual and pass them in; `validateTable`
 * checks the shape before any score is computed.
 */

export interface TScoreEntry {
  /** T-score: mean 50, SD 10 in the US general population reference sample. */
  t: number;
  /** Standard error of the T-score, if your table provides it. */
  se?: number;
}

/** Maps every raw sum from 4 to 20 to a T-score. */
export type ScaleTable = Readonly<Record<number, TScoreEntry>>;

export interface TScoreTables {
  physical: ScaleTable;
  mental: ScaleTable;
}

export const RAW_MIN = 4;
export const RAW_MAX = 20;

export class TableError extends Error {
  override name = "TableError";
}

export function validateTable(name: string, table: ScaleTable): void {
  let previous = -Infinity;
  for (let raw = RAW_MIN; raw <= RAW_MAX; raw++) {
    const entry = table[raw];
    if (!entry || typeof entry.t !== "number" || !Number.isFinite(entry.t)) {
      throw new TableError(`${name} table: missing or invalid T-score for raw sum ${raw}`);
    }
    if (entry.se !== undefined && (!Number.isFinite(entry.se) || entry.se < 0)) {
      throw new TableError(`${name} table: invalid standard error for raw sum ${raw}`);
    }
    if (entry.t < previous) {
      throw new TableError(
        `${name} table: T-scores must not decrease as the raw sum rises (raw sum ${raw})`,
      );
    }
    previous = entry.t;
  }
  const extra = Object.keys(table)
    .map(Number)
    .filter((k) => !(Number.isInteger(k) && k >= RAW_MIN && k <= RAW_MAX));
  if (extra.length > 0) {
    throw new TableError(`${name} table: unexpected raw sums ${extra.join(", ")}`);
  }
}

export function validateTables(tables: TScoreTables): void {
  validateTable("physical", tables.physical);
  validateTable("mental", tables.mental);
}
