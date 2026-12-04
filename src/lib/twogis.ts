import { formatCount } from "./counts";
export type Lang = "ru" | "kz" | "en";

/** True only when the club has a real 2GIS rating recorded. */
export function hasTwoGisRating(rating: number | string | null | undefined): boolean {
  if (rating === null || rating === undefined || rating === "") return false;
  const n = Number(rating);
  return Number.isFinite(n) && n > 0;
}

export function formatTwoGisRating(rating: number | string): string {
  return Number(rating).toFixed(1);
}

/** "39 отзывов в 2GIS" / "2GIS-те 39 пікір" / "39 reviews on 2GIS" */
export function twoGisReviewsLabel(count: number | null | undefined, lang: Lang): string {
  const n = Number(count || 0);
  const label = formatCount(n, "review", lang);
  if (lang === "kz") return `2GIS-те ${label}`;
  return `${label} ${lang === "en" ? "on 2GIS" : "в 2GIS"}`;
}

/** Link to the reviews tab of the 2GIS firm page. */
export function twoGisReviewsUrl(url: string | null | undefined): string | null {
  if (!url || !/^https:\/\/(www\.)?2gis\.[a-z]+\//i.test(url)) return null;
  return url.replace(/\/+$/, "").replace(/\/tab\/reviews$/, "") + "/tab/reviews";
}
