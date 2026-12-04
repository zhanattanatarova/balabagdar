type Lang = "ru" | "kz" | "en";
type CountNoun = "center" | "event" | "review";
type Forms = readonly [string, string, string];

const WORDS: Record<Lang, Record<CountNoun, Forms>> = {
  ru: { center: ["центр", "центра", "центров"], event: ["событие", "события", "событий"], review: ["отзыв", "отзыва", "отзывов"] },
  kz: { center: ["орталық", "орталық", "орталық"], event: ["оқиға", "оқиға", "оқиға"], review: ["пікір", "пікір", "пікір"] },
  en: { center: ["center", "centers", "centers"], event: ["event", "events", "events"], review: ["review", "reviews", "reviews"] },
};

/** Russian one/few/many forms, including the 11–14 exception. */
export function pluralize(count: number, forms: Forms, lang: Lang = "ru"): string {
  const n = Math.abs(Math.trunc(count));
  if (lang === "kz") return forms[0];
  if (lang === "en") return n === 1 ? forms[0] : forms[2];
  const last = n % 10, lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
  if (last === 1) return forms[0];
  return last >= 2 && last <= 4 ? forms[1] : forms[2];
}

export function formatCount(count: number, noun: CountNoun, lang: Lang = "ru"): string {
  return `${count} ${pluralize(count, WORDS[lang][noun], lang)}`;
}