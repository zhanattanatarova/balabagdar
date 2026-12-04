import { describe, expect, it } from "vitest";
import { formatCount, pluralize } from "./counts";

describe("count declension", () => {
  it("uses one/few/many and the teen exception for centers", () => {
    expect([0, 1, 2, 3, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111, 123].map(n => formatCount(n, "center"))).toEqual([
      "0 центров", "1 центр", "2 центра", "3 центра", "4 центра", "5 центров", "11 центров", "12 центров", "14 центров", "21 центр", "22 центра", "25 центров", "101 центр", "111 центров", "123 центра",
    ]);
  });
  it("applies the same rule to events and reviews", () => {
    expect([1, 2, 5, 11, 123].map(n => formatCount(n, "event"))).toEqual(["1 событие", "2 события", "5 событий", "11 событий", "123 события"]);
    expect([1, 2, 5, 11, 123].map(n => formatCount(n, "review"))).toEqual(["1 отзыв", "2 отзыва", "5 отзывов", "11 отзывов", "123 отзыва"]);
    expect(pluralize(112, ["центр", "центра", "центров"])).toBe("центров");
  });
  it("keeps Kazakh nouns invariant and English singular/plural", () => {
    expect(formatCount(123, "center", "kz")).toBe("123 орталық");
    expect(formatCount(1, "event", "en")).toBe("1 event");
    expect(formatCount(2, "review", "en")).toBe("2 reviews");
  });
});