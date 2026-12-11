/**
 * Item identifiers and response ranges for the PROMIS Global Health scale
 * (Global-10), versions 1.0/1.1 and 1.2.
 *
 * This file holds item IDs and numeric response codes only. It deliberately
 * contains no question wording: the item text belongs to the PROMIS Health
 * Organization and is distributed through HealthMeasures.
 */

export type Version = "1.1" | "1.2";

/** Item IDs as they appear on the v1.0 / v1.1 form. */
export const V11_ITEMS = [
  "Global01",
  "Global02",
  "Global03",
  "Global04",
  "Global05",
  "Global06",
  "Global07",
  "Global08",
  "Global09",
  "Global10",
] as const;

/** Item IDs as they appear on the v1.2 form. */
export const V12_ITEMS = [
  "Global01",
  "Global02",
  "Global03",
  "Global04",
  "Global05",
  "Global06",
  "Global07r",
  "Global08r",
  "Global09r",
  "Global10r",
] as const;

export type V11ItemId = (typeof V11_ITEMS)[number];
export type V12ItemId = (typeof V12_ITEMS)[number];

/** A response is an integer code, or null/undefined when the item was skipped. */
export type Response = number | null | undefined;

export type V11Responses = Partial<Record<V11ItemId, Response>>;
export type V12Responses = Partial<Record<V12ItemId, Response>>;

/** The pain item is answered on a 0-10 scale; every other item on 1-5. */
export const PAIN_ITEMS: ReadonlySet<string> = new Set(["Global07", "Global07r"]);

export function rangeFor(itemId: string): { min: number; max: number } {
  return PAIN_ITEMS.has(itemId) ? { min: 0, max: 10 } : { min: 1, max: 5 };
}
