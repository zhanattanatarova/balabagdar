import { TAXONOMY, topGroup } from "./categoriesTaxonomy";
import { hasRealAge } from "./clubDisplay";

export const CATALOG_TYPES: Record<string, string[]> = {
  activities: ["development", "sport", "creativity", "music", "dance", "languages", "tutors", "it", "robotics", "swim", "scouts"],
  specialists: ["health", "speech", "special", "correction", "neuropsychology"],
  education: ["mini_garden", "garden", "school"],
  leisure: ["camp", "kids_cafe", "animators", "play_center"],
  shops: ["shops"],
};
export const CATALOG_KEYS = ["type", "cat", "sub", "age", "price", "sort", "q"];
export const AGE_RANGES: Record<string, [number, number]> = { "0-3": [0, 3], "3-7": [3, 7], "7-12": [7, 12], "12+": [12, 99] };
export function catalogGroups(type: string) {
  return TAXONOMY.filter(g => !CATALOG_TYPES[type] || CATALOG_TYPES[type].includes(g.id));
}
export function matchesCatalogFilters(club: any, params: URLSearchParams) {
  const categories: string[] = [...(club.categories || []), ...(club.category ? [club.category] : [])];
  const type = params.get("type") || "";
  const cat = params.get("cat");
  const sub = params.get("sub");
  if (CATALOG_TYPES[type] && !categories.some(c => CATALOG_TYPES[type].includes(topGroup(c)))) return false;
  if (cat && !categories.some(c => sub ? c === `${cat}.${sub}` : topGroup(c) === cat)) return false;
  const range = AGE_RANGES[params.get("age") || ""];
  if (range && (!hasRealAge(club.age_min, club.age_max) || (club.age_min ?? 0) > range[1] || (club.age_max ?? 99) < range[0])) return false;
  const price = params.get("price");
  if (price === "unknown" && club.price_from != null && club.price_from > 0) return false;
  if (price && /^\d+$/.test(price) && (!(club.price_from > 0) || club.price_from > Number(price))) return false;
  return true;
}
export function sortCatalog(clubs: any[], sort: string) {
  return [...clubs].sort((a, b) => {
    if (sort === "price") return (a.price_from > 0 ? a.price_from : Infinity) - (b.price_from > 0 ? b.price_from : Infinity) || a.name_ru.localeCompare(b.name_ru);
    if (sort === "rating") return ((b.reviews_count > 0 ? b.rating : 0) || 0) - ((a.reviews_count > 0 ? a.rating : 0) || 0) || a.name_ru.localeCompare(b.name_ru);
    if (sort === "name") return a.name_ru.localeCompare(b.name_ru);
    return (b.views_count || 0) - (a.views_count || 0) || a.name_ru.localeCompare(b.name_ru);
  });
}
