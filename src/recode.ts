/**
 * Recoding rules from the PROMIS Global Health scoring manual
 * (HealthMeasures, version dated 3/6/2017, Tables 2-3 and Appendix 2).
 */

/**
 * Collapse the 0-10 pain rating onto the 1-5 scale used in the
 * Global Physical Health raw score. Higher means less pain.
 *
 *   0 -> 5,  1-3 -> 4,  4-6 -> 3,  7-9 -> 2,  10 -> 1
 */
export function recodePain(rating: number): number {
  assertIntegerInRange("pain", rating, 0, 10);
  if (rating === 0) return 5;
  if (rating <= 3) return 4;
  if (rating <= 6) return 3;
  if (rating <= 9) return 2;
  return 1;
}

/**
 * Reverse a 1-5 response so that a higher score means better functioning.
 * Needed for the fatigue and emotional-problems items on v1.0/v1.1 forms only;
 * the v1.2 form already stores them reversed.
 */
export function reverse5(value: number): number {
  assertIntegerInRange("value", value, 1, 5);
  return 6 - value;
}

export function assertIntegerInRange(
  label: string,
  value: number,
  min: number,
  max: number,
): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(
      `${label}: expected an integer from ${min} to ${max}, got ${String(value)}`,
    );
  }
}
