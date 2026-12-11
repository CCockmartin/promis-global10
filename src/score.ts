import {
  rangeFor,
  type Response,
  type V11Responses,
  type V12Responses,
  type Version,
} from "./items.js";
import { assertIntegerInRange, recodePain, reverse5 } from "./recode.js";
import { validateTables, type TScoreTables } from "./table.js";

/** Item values after recoding, in the v1.2 scored form (higher = better). */
export interface ScoredItems {
  Global01: number | null;
  Global02: number | null;
  Global03: number | null;
  Global04: number | null;
  Global05: number | null;
  Global06: number | null;
  Global07rc: number | null;
  Global08r: number | null;
  Global09r: number | null;
  Global10r: number | null;
}

export type ScaleResult =
  | { complete: true; raw: number; t?: number; se?: number }
  | { complete: false; raw: null; missing: string[] };

export interface Global10Result {
  version: Version;
  /** Global Physical Health: Global03 + Global06 + Global07rc + Global08r. */
  physical: ScaleResult;
  /** Global Mental Health: Global02 + Global04 + Global05 + Global10r. */
  mental: ScaleResult;
  /** Scored on its own, not part of either summary score. */
  global01: number | null;
  /** Scored on its own, not part of either summary score (Global09 on v1.1). */
  global09r: number | null;
  items: ScoredItems;
}

export type ScoreOptions =
  | { version: "1.1"; tables?: TScoreTables }
  | { version: "1.2"; tables?: TScoreTables };

const PHYSICAL = ["Global03", "Global06", "Global07rc", "Global08r"] as const;
const MENTAL = ["Global02", "Global04", "Global05", "Global10r"] as const;

function read(responses: Record<string, Response>, itemId: string): number | null {
  const value = responses[itemId];
  if (value === null || value === undefined) return null;
  const { min, max } = rangeFor(itemId);
  assertIntegerInRange(itemId, value, min, max);
  return value;
}

function map(value: number | null, fn: (v: number) => number): number | null {
  return value === null ? null : fn(value);
}

/**
 * Bring v1.1 or v1.2 responses into one recoded form.
 * Pain is always collapsed from 0-10 to 1-5; fatigue and emotional problems
 * are reversed only on v1.1, because the v1.2 form already stores them reversed.
 */
export function recodeItems(
  responses: V11Responses | V12Responses,
  version: Version,
): ScoredItems {
  const r = responses as Record<string, Response>;
  const shared = {
    Global01: read(r, "Global01"),
    Global02: read(r, "Global02"),
    Global03: read(r, "Global03"),
    Global04: read(r, "Global04"),
    Global05: read(r, "Global05"),
    Global06: read(r, "Global06"),
  };
  if (version === "1.1") {
    return {
      ...shared,
      Global07rc: map(read(r, "Global07"), recodePain),
      Global08r: map(read(r, "Global08"), reverse5),
      Global09r: read(r, "Global09"),
      Global10r: map(read(r, "Global10"), reverse5),
    };
  }
  return {
    ...shared,
    Global07rc: map(read(r, "Global07r"), recodePain),
    Global08r: read(r, "Global08r"),
    Global09r: read(r, "Global09r"),
    Global10r: read(r, "Global10r"),
  };
}

function scale(
  items: ScoredItems,
  ids: readonly (keyof ScoredItems)[],
  table: TScoreTables["physical"] | undefined,
): ScaleResult {
  const missing = ids.filter((id) => items[id] === null);
  // The manual's conversion tables are valid only when every item is answered,
  // so no prorating: an incomplete scale has no raw sum and no T-score.
  if (missing.length > 0) return { complete: false, raw: null, missing: [...missing] };
  const raw = ids.reduce((sum, id) => sum + (items[id] as number), 0);
  const entry = table?.[raw];
  return entry ? { complete: true, raw, t: entry.t, se: entry.se } : { complete: true, raw };
}

/** Score one completed PROMIS Global-10 questionnaire. */
export function scoreGlobal10(
  responses: V11Responses | V12Responses,
  options: ScoreOptions,
): Global10Result {
  if (options.tables) validateTables(options.tables);
  const items = recodeItems(responses, options.version);
  return {
    version: options.version,
    physical: scale(items, PHYSICAL, options.tables?.physical),
    mental: scale(items, MENTAL, options.tables?.mental),
    global01: items.Global01,
    global09r: items.Global09r,
    items,
  };
}
