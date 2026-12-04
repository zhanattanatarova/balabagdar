import chessMobile from "@/assets/event-preserved-chess-800.webp.asset.json";
import chessDesktop from "@/assets/event-preserved-chess-1200.webp.asset.json";
import chessRetina from "@/assets/event-preserved-chess-2400.webp.asset.json";
import newyearMobile from "@/assets/event-preserved-newyear-800.webp.asset.json";
import newyearDesktop from "@/assets/event-preserved-newyear-1200.webp.asset.json";
import newyearRetina from "@/assets/event-preserved-newyear-2400.webp.asset.json";
import gnomeMobile from "@/assets/event-preserved-gnome-800.webp.asset.json";
import gnomeDesktop from "@/assets/event-preserved-gnome-1200.webp.asset.json";
import gnomeRetina from "@/assets/event-preserved-gnome-2400.webp.asset.json";
import worldMobile from "@/assets/event-preserved-world-800.webp.asset.json";
import worldDesktop from "@/assets/event-preserved-world-1200.webp.asset.json";
import worldRetina from "@/assets/event-preserved-world-2400.webp.asset.json";
import snowMobile from "@/assets/event-preserved-snowwhite-800.webp.asset.json";
import snowDesktop from "@/assets/event-preserved-snowwhite-1200.webp.asset.json";
import snowRetina from "@/assets/event-preserved-snowwhite-2400.webp.asset.json";
import circusMobile from "@/assets/event-preserved-circus-800.webp.asset.json";
import circusDesktop from "@/assets/event-preserved-circus-1200.webp.asset.json";
import circusRetina from "@/assets/event-preserved-circus-2400.webp.asset.json";
import scienceMobile from "@/assets/event-preserved-science-800.webp.asset.json";
import scienceDesktop from "@/assets/event-preserved-science-1200.webp.asset.json";
import scienceRetina from "@/assets/event-preserved-science-2400.webp.asset.json";
import mathMobile from "@/assets/event-preserved-math-800.webp.asset.json";
import mathDesktop from "@/assets/event-preserved-math-1200.webp.asset.json";
import mathRetina from "@/assets/event-preserved-math-2400.webp.asset.json";
import eruditeMobile from "@/assets/event-preserved-erudite-800.webp.asset.json";
import eruditeDesktop from "@/assets/event-preserved-erudite-1200.webp.asset.json";
import eruditeRetina from "@/assets/event-preserved-erudite-2400.webp.asset.json";

const set = (mobile: { url: string }, desktop: { url: string }, retina: { url: string }) => ({
  src: desktop.url,
  srcSet: `${mobile.url} 800w, ${desktop.url} 1200w, ${retina.url} 2400w`,
});
const images = {
  world: set(worldMobile, worldDesktop, worldRetina),
  gnome: set(gnomeMobile, gnomeDesktop, gnomeRetina),
  newyear: set(newyearMobile, newyearDesktop, newyearRetina),
  chess: set(chessMobile, chessDesktop, chessRetina),
  snowwhite: set(snowMobile, snowDesktop, snowRetina),
  circus: set(circusMobile, circusDesktop, circusRetina),
  science: set(scienceMobile, scienceDesktop, scienceRetina),
  math: set(mathMobile, mathDesktop, mathRetina),
  erudite: set(eruditeMobile, eruditeDesktop, eruditeRetina),
};
export function bannerIllustration(title: string, _kind?: string | null) {
  // Exact event subjects take precedence over generic event kinds.
  if (/познание мира/i.test(title)) return images.world;
  if (/юный эрудит/i.test(title)) return images.erudite;
  if (/белоснежка/i.test(title)) return images.snowwhite;
  if (/цирк/i.test(title)) return images.circus;
  if (/новогодняя программа|жантурин/i.test(title)) return images.newyear;
  if (/гном/i.test(title)) return images.gnome;
  if (/femo|математик/i.test(title)) return images.math;
  if (/science|ғылым|наук/i.test(title)) return images.science;
  if (/шахмат/i.test(title)) return images.chess;
  return images.erudite;
}

/** Retina landscape banners need 2400 source pixels; portraits always remain contained. */
export function shouldContainPoster(width: number, height: number): boolean {
  return width < 2400 || height >= width;
}