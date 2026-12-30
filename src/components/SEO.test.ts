import { describe, expect, it } from "vitest";
import { buildCanonicalUrl } from "./SEO";

describe("buildCanonicalUrl", () => {
  it("builds the page URL from the public site address", () => {
    expect(buildCanonicalUrl("/club/center-1")).toBe("https://bala-hub.kz/club/center-1");
  });

  it("keeps only cat and city for filtered pages", () => {
    expect(buildCanonicalUrl("/search?q=math&cat=tutors&sub=sat&city=Aktau&sort=popular"))
      .toBe("https://bala-hub.kz/search?cat=tutors&city=Aktau");
  });

  it("omits empty and unrelated parameters", () => {
    expect(buildCanonicalUrl("/clubs?q=math&cat=&city="))
      .toBe("https://bala-hub.kz/clubs");
  });
});
