import { describe, expect, it } from "vitest";
import { afishaIllustration } from "./afishaImages";

describe("Afisha illustrations", () => {
  it("assigns a unique cover to every current event without reusing generic photos", () => {
    const events: [string, string][] = [
      ["КИО — олимпиада «Юный эрудит»", "competition"],
      ["КИО — олимпиада «Познание мира»", "competition"],
      ["Мультфильм «Дворняшка» в кинотеатрах Актау", "other"],
      ["Sky Cinema — 9D-кинотеатр 360° в Saya Park", "other"],
      ["Мастер-класс по рисованию на холсте", "masterclass"],
      ["Творческие субботы в MartaArt", "masterclass"],
      ["Кулинарный мастер-класс в Little Chef: бургер и пончики", "masterclass"],
      ["Весёлый вечер с аниматорами в Ethno Ақтау — каждое воскресенье", "holiday"],
      ["Цирк-шапито ELDORADO «100 минут вокруг света»", "show"],
      ["Новогодняя программа театра им. Н. Жантурина", "holiday"],
      ["Steppe Science Olympiad — зимняя онлайн-олимпиада", "competition"],
      ["Новогодний мастер-класс «Новогодний гном» в TAIGARA ART STUDIO", "masterclass"],
    ];
    const covers = events.map(([title, kind]) => afishaIllustration(title, kind, "event"));
    expect(new Set(covers).size).toBe(events.length);
  });

  it("uses Kazakh-child illustrations for generic creative and holiday events", () => {
    expect(afishaIllustration("Новый мастер-класс", "masterclass", "event")).toContain("afisha-crafts-kazakh");
    expect(afishaIllustration("Семейный праздник", "holiday", "event")).toContain("afisha-animators-kazakh");
  });
});
