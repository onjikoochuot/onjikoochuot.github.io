import { expect, it } from "vitest";
import { parsePrice } from "./wb";
it("reads prices the way people type them", () => {
  expect(parsePrice("1.1735", 1.17)).toBe(1.1735); expect(parsePrice("1,1735", 1.17)).toBe(1.1735); expect(parsePrice("4,190.5", 4211)).toBe(4190.5); expect(parsePrice("39,500", 39800)).toBe(39500); expect(parsePrice(" 4190 ", 4211)).toBe(4190); expect(parsePrice("154,25", 155)).toBe(154.25);
});
it("refuses what it can't read", () => { for (const v of ["1.18.3", "", "abc", "-5", "1e5", "1,2,3"]) expect(parsePrice(v, 1.17)).toBeNaN(); });
