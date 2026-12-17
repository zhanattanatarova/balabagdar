import { describe, it, expect } from "vitest";
import { matchesCatalogFilters, catalogGroups, sortCatalog } from "./catalogFilters";
const club = { name_ru: "Центр", categories: ["sport.football"], age_min: 5, age_max: 10, price_from: 10000 };
const matches = (patch: object, query: string) => matchesCatalogFilters({ ...club, ...patch }, new URLSearchParams(query));
describe("catalog filters", () => {
  it("separates doctors from activities using listed categories", () => {
    expect(matches({}, "type=specialists")).toBe(false);
    expect(matches({ categories: ["health.pediatrician"] }, "type=specialists")).toBe(true);
    expect(matches({ categories: ["health.pediatrician"] }, "type=activities")).toBe(false);
  });
  it("includes all existing groups in the unfiltered catalog", () => {
    expect(catalogGroups("").some(g => g.id === "kids_cafe")).toBe(true);
    expect(matches({ categories: ["kids_cafe"] }, "")).toBe(true);
  });
  it("matches the selected specialty and legacy group", () => {
    expect(matches({}, "cat=sport&sub=football")).toBe(true);
    expect(matches({}, "cat=sport&sub=boxing")).toBe(false);
    expect(matches({ categories: [], category: "sport" }, "cat=sport")).toBe(true);
  });
  it("uses supplied overlapping ages, excluding unknown and retired default", () => {
    expect(matches({}, "age=7-12")).toBe(true);
    expect(matches({}, "age=12%2B")).toBe(false);
    expect(matches({ age_min: null, age_max: null }, "age=3-7")).toBe(false);
    expect(matches({ age_min: 3, age_max: 18 }, "age=3-7")).toBe(false);
    expect(matches({}, "age=invalid")).toBe(true);
  });
  it("combines price, age and category without treating unknown price as free", () => {
    expect(matches({}, "cat=sport&age=7-12&price=10000")).toBe(true);
    expect(matches({}, "price=5000")).toBe(false);
    expect(matches({ price_from: null }, "price=10000")).toBe(false);
    expect(matches({ price_from: 0 }, "price=unknown")).toBe(true);
  });
  it("sorts unknown prices last and ignores nonexistent BalaHub reviews", () => {
    const rows = [{ ...club, name_ru: "A", price_from: null, rating: 5, reviews_count: 0 }, { ...club, name_ru: "B", rating: 4, reviews_count: 2 }];
    expect(sortCatalog(rows, "price")[0].name_ru).toBe("B");
    expect(sortCatalog(rows, "rating")[0].name_ru).toBe("B");
  });
});
