import { describe, expect, it } from "vitest";
import { eventVenue } from "./eventVenue";

const event = { id: "event", title: "Workshop", city: "Актау", event_date: null, body: "", name: "BalaHub" };
describe("weekly event venue", () => {
  it("uses the supplied venue instead of the publisher", () => {
    expect(eventVenue({ ...event, body: "Место: TAIGARA ART STUDIO" })).toBe("Актау, TAIGARA ART STUDIO");
  });
  it("uses an explicit organizer or a real organizer name", () => {
    expect(eventVenue({ ...event, body: "Организатор: Wildwood" })).toBe("Wildwood");
    expect(eventVenue({ ...event, name: "TAIGARA ART STUDIO" })).toBe("TAIGARA ART STUDIO");
  });
  it("hides absent venues and publisher branding", () => {
    expect(eventVenue(event)).toBe("");
    expect(eventVenue({ ...event, name: "Администратор BalaHub" })).toBe("");
    expect(eventVenue({ ...event, name: null })).toBe("");
  });
});