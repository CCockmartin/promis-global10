import { describe, expect, it } from "vitest";
import {
  scoreGlobal10,
  TableError,
  type V11Responses,
  type V12Responses,
} from "../src/index.js";
import { SYNTHETIC_TABLES } from "./fixtures/synthetic-tables.js";

// Synthetic respondent. Not real data.
const v12: V12Responses = {
  Global01: 3,
  Global02: 4,
  Global03: 3,
  Global04: 4,
  Global05: 3,
  Global06: 4,
  Global07r: 5, // pain 0-10 -> 3
  Global08r: 2, // already reversed on v1.2
  Global09r: 4,
  Global10r: 4, // already reversed on v1.2
};

// The same answers as they would be stored on a v1.1 form.
const v11: V11Responses = {
  Global01: 3,
  Global02: 4,
  Global03: 3,
  Global04: 4,
  Global05: 3,
  Global06: 4,
  Global07: 5,
  Global08: 4, // 6 - 2
  Global09: 4,
  Global10: 2, // 6 - 4
};

describe("scoreGlobal10", () => {
  it("sums the physical and mental raw scores (v1.2)", () => {
    const result = scoreGlobal10(v12, { version: "1.2" });
    expect(result.physical).toEqual({ complete: true, raw: 3 + 4 + 3 + 2 });
    expect(result.mental).toEqual({ complete: true, raw: 4 + 4 + 3 + 4 });
  });

  it("reverses fatigue and emotional problems only on v1.1", () => {
    const a = scoreGlobal10(v11, { version: "1.1" });
    const b = scoreGlobal10(v12, { version: "1.2" });
    expect(a.items).toEqual(b.items);
    expect(a.physical).toEqual(b.physical);
    expect(a.mental).toEqual(b.mental);
  });

  it("keeps Global01 and Global09r out of both summary scores", () => {
    const base = scoreGlobal10(v12, { version: "1.2" });
    const changed = scoreGlobal10({ ...v12, Global01: 1, Global09r: 1 }, { version: "1.2" });
    expect(changed.physical).toEqual(base.physical);
    expect(changed.mental).toEqual(base.mental);
    expect(changed.global01).toBe(1);
    expect(changed.global09r).toBe(1);
  });

  it("covers the full 4-20 raw range", () => {
    const worst: V12Responses = {
      Global02: 1, Global03: 1, Global04: 1, Global05: 1,
      Global06: 1, Global07r: 10, Global08r: 1, Global10r: 1,
    };
    const best: V12Responses = {
      Global02: 5, Global03: 5, Global04: 5, Global05: 5,
      Global06: 5, Global07r: 0, Global08r: 5, Global10r: 5,
    };
    expect(scoreGlobal10(worst, { version: "1.2" }).physical).toMatchObject({ raw: 4 });
    expect(scoreGlobal10(worst, { version: "1.2" }).mental).toMatchObject({ raw: 4 });
    expect(scoreGlobal10(best, { version: "1.2" }).physical).toMatchObject({ raw: 20 });
    expect(scoreGlobal10(best, { version: "1.2" }).mental).toMatchObject({ raw: 20 });
  });

  it("does not prorate: a skipped item leaves that scale unscored", () => {
    const result = scoreGlobal10({ ...v12, Global08r: null }, { version: "1.2" });
    expect(result.physical).toEqual({ complete: false, raw: null, missing: ["Global08r"] });
    expect(result.mental.complete).toBe(true);
  });

  it("rejects out-of-range and non-integer responses, naming the item", () => {
    expect(() => scoreGlobal10({ ...v12, Global03: 6 }, { version: "1.2" })).toThrow(/Global03/);
    expect(() => scoreGlobal10({ ...v12, Global07r: 11 }, { version: "1.2" })).toThrow(/Global07r/);
    expect(() => scoreGlobal10({ ...v12, Global04: 2.5 }, { version: "1.2" })).toThrow(RangeError);
  });

  it("looks up T-scores from a caller-supplied table", () => {
    const result = scoreGlobal10(v12, { version: "1.2", tables: SYNTHETIC_TABLES });
    expect(result.physical).toEqual({
      complete: true,
      raw: 12,
      t: SYNTHETIC_TABLES.physical[12]!.t,
      se: SYNTHETIC_TABLES.physical[12]!.se,
    });
  });
});

describe("table validation", () => {
  it("rejects a table with a missing raw sum", () => {
    const physical = { ...SYNTHETIC_TABLES.physical } as Record<number, { t: number }>;
    delete physical[13];
    expect(() =>
      scoreGlobal10(v12, { version: "1.2", tables: { ...SYNTHETIC_TABLES, physical } }),
    ).toThrow(TableError);
  });

  it("rejects a table whose T-scores fall as the raw sum rises", () => {
    const mental = { ...SYNTHETIC_TABLES.mental, 10: { t: 1 } };
    expect(() =>
      scoreGlobal10(v12, { version: "1.2", tables: { ...SYNTHETIC_TABLES, mental } }),
    ).toThrow(/must not decrease/);
  });

  it("rejects raw sums outside 4-20", () => {
    const mental = { ...SYNTHETIC_TABLES.mental, 21: { t: 99 } };
    expect(() =>
      scoreGlobal10(v12, { version: "1.2", tables: { ...SYNTHETIC_TABLES, mental } }),
    ).toThrow(/unexpected raw sums 21/);
  });
});
