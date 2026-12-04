import snowMobile from "@/assets/event-wide-snowwhite-800.webp.asset.json";
import snowDesktop from "@/assets/event-wide-snowwhite-1200.webp.asset.json";
import snowRetina from "@/assets/event-wide-snowwhite-2400.webp.asset.json";
import circusMobile from "@/assets/event-wide-circus-800.webp.asset.json";
import circusDesktop from "@/assets/event-wide-circus-1200.webp.asset.json";
import circusRetina from "@/assets/event-wide-circus-2400.webp.asset.json";
import scienceMobile from "@/assets/event-wide-science-800.webp.asset.json";
import scienceDesktop from "@/assets/event-wide-science-1200.webp.asset.json";
import scienceRetina from "@/assets/event-wide-science-2400.webp.asset.json";
import mathMobile from "@/assets/event-wide-math-800.webp.asset.json";
import mathDesktop from "@/assets/event-wide-math-1200.webp.asset.json";
import mathRetina from "@/assets/event-wide-math-2400.webp.asset.json";
import eruditeMobile from "@/assets/event-wide-erudite-800.webp.asset.json";
import eruditeDesktop from "@/assets/event-wide-erudite-1200.webp.asset.json";
import eruditeRetina from "@/assets/event-wide-erudite-2400.webp.asset.json";

const set = (mobile: { url: string }, desktop: { url: string }, retina: { url: string }) => ({
  src: desktop.url,
  srcSet: `${mobile.url} 800w, ${desktop.url} 1200w, ${retina.url} 2400w`,
});
const images = {
  snowwhite: set(snowMobile, snowDesktop, snowRetina),
  circus: set(circusMobile, circusDesktop, circusRetina),
  science: set(scienceMobile, scienceDesktop, scienceRetina),
  math: set(mathMobile, mathDesktop, mathRetina),
  erudite: set(eruditeMobile, eruditeDesktop, eruditeRetina),
};
export function bannerIllustration(title: string, kind?: string | null) {
  if (/цирк/i.test(title)) return images.circus;
  if (/белоснежка|гном|спектакль|театр/i.test(title) || kind === "show") return images.snowwhite;
  if (/science|ғылым|наук/i.test(title)) return images.science;
  if (/femo|математик/i.test(title)) return images.math;
  return images.erudite;
}

/** Retina landscape banners need 2400 source pixels; portraits always remain contained. */
export function shouldContainPoster(width: number, height: number): boolean {
  return width < 2400 || height >= width;
}