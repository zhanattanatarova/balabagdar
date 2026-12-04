import { describe, expect, it } from "vitest";
import { announcementIllustration } from "./announcementImages";

describe("announcement illustrations", () => {
  it("assigns a distinct illustration to each current Board announcement", () => {
    const covers = ["Каратэ Актау", "IQ Stars: Twinkle", "Algys kids: изостудия", "Baby Kids", "Центр Мадина"].map(announcementIllustration);
    expect(covers.every(Boolean)).toBe(true);
    expect(new Set(covers).size).toBe(5);
  });
});