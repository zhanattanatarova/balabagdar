import karate from "@/assets/board-karate.webp.asset.json";
import english from "@/assets/board-english.webp.asset.json";
import art from "@/assets/board-art.webp.asset.json";
import toddler from "@/assets/board-toddler.webp.asset.json";
import school from "@/assets/board-school.webp.asset.json";

const covers: [RegExp, string][] = [
  [/каратэ|kyokushin/i, karate.url],
  [/iq stars|twinkle|английск/i, english.url],
  [/algys|изостуди/i, art.url],
  [/baby kids|развитие речи/i, toddler.url],
  [/мадина|мад-групп/i, school.url],
];
export function announcementIllustration(title: string): string | undefined {
  return covers.find(([pattern]) => pattern.test(title))?.[1];
}