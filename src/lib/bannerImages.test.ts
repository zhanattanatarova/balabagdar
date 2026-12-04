import { describe, expect, it } from "vitest";
import { bannerIllustration, shouldContainPoster } from "./bannerImages";

describe("banner image quality", () => {
  it("never stretches a small or vertical original across the banner", () => {
    expect(shouldContainPoster(500, 329)).toBe(true);
    expect(shouldContainPoster(1536, 1024)).toBe(true);
    expect(shouldContainPoster(2400, 3600)).toBe(true);
    expect(shouldContainPoster(2400, 1050)).toBe(false);
  });
  it("supplies three WebP resolutions for each of the five illustrations", () => {
    const titles = ["Белоснежка", "Цирк", "Steppe Science", "FEMO", "Юный эрудит"];
    const covers = titles.map(title => bannerIllustration(title, title === "Цирк" ? "show" : undefined));
    expect(new Set(covers.map(cover => cover.src)).size).toBe(5);
    for (const cover of covers) {
      expect(cover.srcSet).toContain("800.webp 800w");
      expect(cover.srcSet).toContain("1200.webp 1200w");
      expect(cover.srcSet).toContain("2400.webp 2400w");
    }
  });
});