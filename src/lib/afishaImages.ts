import theatre from "@/assets/event-theatre.jpg";
import concert from "@/assets/event-concert.jpg";
import learning from "@/assets/category-languages.jpg";
import development from "@/assets/category-development.jpg";
import coverWorld from "@/assets/event-cover-world.jpg";
import coverErudite from "@/assets/event-cover-erudite.jpg";
import coverSnowWhite from "@/assets/event-cover-snowwhite.jpg";
import coverCircus from "@/assets/event-cover-circus.jpg";
import coverNewYear from "@/assets/event-cover-newyear.jpg";
import coverGnome from "@/assets/event-cover-gnome.jpg";
import coverMath from "@/assets/event-cover-math.jpg";
import coverScience from "@/assets/event-cover-science.jpg";
import coverChess from "@/assets/event-cover-chess.jpg";
import canvas from "@/assets/afisha-canvas-kazakh.webp.asset.json";
import crafts from "@/assets/afisha-crafts-kazakh.webp.asset.json";
import cooking from "@/assets/afisha-cooking-kazakh.webp.asset.json";
import animators from "@/assets/afisha-animators-kazakh.webp.asset.json";
import movie from "@/assets/afisha-movie-kazakh.webp.asset.json";
import nineD from "@/assets/afisha-9d-kazakh.webp.asset.json";

// Event-specific fallbacks keep the current Afisha covers unique. Real posters
// are selected separately and always take precedence over these illustrations.
const TITLE_COVERS: [RegExp, string][] = [
  [/познание мира/i, coverWorld],
  [/юный эрудит/i, coverErudite],
  [/белоснежка/i, coverSnowWhite],
  [/цирк/i, coverCircus],
  [/новогодняя программа|жантурин/i, coverNewYear],
  [/гном/i, coverGnome],
  [/femo|математик/i, coverMath],
  [/science|ғылым|наук/i, coverScience],
  [/шахмат/i, coverChess],
  [/рисованию на холсте/i, canvas.url],
  [/творческие субботы|martaart/i, crafts.url],
  [/кулинарный|little chef|бургер|пончики/i, cooking.url],
  [/аниматорами|ethno/i, animators.url],
  [/дворняшка/i, movie.url],
  [/9d|360°|sky cinema/i, nineD.url],
];

export function afishaIllustration(title: string, eventKind?: string | null, category?: string): string {
  const titled = TITLE_COVERS.find(([pattern]) => pattern.test(title))?.[1];
  if (titled) return titled;
  if (/tyndamusic|концерт|оркестр/i.test(title)) return concert;
  if (eventKind === "competition") return learning;
  if (eventKind === "masterclass" || category === "masterclass") return crafts.url;
  if (eventKind === "show") return theatre;
  if (eventKind === "holiday") return animators.url;
  return development;
}
