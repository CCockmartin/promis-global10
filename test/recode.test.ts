import { describe, expect, it } from "vitest";
import { recodePain, reverse5 } from "../src/index.js";

describe("recodePain", () => {
  // Mapping from the scoring manual, Appendix 2.
  const expected: Array<[number, number]> = [
    [0, 5],
    [1, 4],
    [2, 4],
    [3, 4],
    [4, 3],
    [5, 3],
    [6, 3],
    [7, 2],
    [8, 2],
    [9, 2],
    [10, 1],
  ];

  it.each(expected)("pain %i collapses to %i", (rating, code) => {
    expect(recodePain(rating)).toBe(code);
  });

  it.each([-1, 11, 2.5, Number.NaN])("rejects %s", (bad) => {
    expect(() => recodePain(bad)).toThrow(RangeError);
  });
});

describe("reverse5", () => {
  it("mirrors the 1-5 scale", () => {
    expect([1, 2, 3, 4, 5].map(reverse5)).toEqual([5, 4, 3, 2, 1]);
  });

  it.each([0, 6, 1.5])("rejects %s", (bad) => {
    expect(() => reverse5(bad)).toThrow(RangeError);
  });
});
