import { describe, expect, it } from "vitest";
import { getSectionAvailability, type SectionPub } from "./sectionAvailability";

const now = new Date("2026-12-30T07:00:00.000Z");
const base: SectionPub = {
  id: "1",
  category: "other",
  city: "Актау",
  event_date: null,
  event_end_date: null,
  season: null,
  deal_until: null,
  club_id: null,
};
const pub = (values: Partial<SectionPub>): SectionPub => ({ ...base, ...values });

describe("section availability", () => {
  it("hides every section when the city has no active public records", () => {
    expect(getSectionAvailability([], now)).toEqual({ board: false, deals: false, holidays: false });
  });

  it("shows the board for regular announcements but not for events or deals", () => {
    expect(getSectionAvailability([pub({ category: "event" }), pub({ id: "2", category: "promo" })], now).board).toBe(false);
    expect(getSectionAvailability([pub({ category: "other" })], now).board).toBe(true);
  });

  it("shows deals only while their Aktau validity date has not passed", () => {
    expect(getSectionAvailability([pub({ category: "promo", deal_until: "2026-12-29" })], now).deals).toBe(false);
    expect(getSectionAvailability([pub({ category: "trial", deal_until: "2026-12-30" })], now).deals).toBe(true);
  });

  it("shows holidays for an active seasonal publication in any season", () => {
    expect(getSectionAvailability([pub({ category: "event", season: "winter", event_date: "2026-12-29T10:00:00.000Z" })], now).holidays).toBe(false);
    expect(getSectionAvailability([pub({ category: "event", season: "summer", event_date: "2027-06-01T10:00:00.000Z" })], now).holidays).toBe(true);
  });
});
