import { useState } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { safeImageUrl } from "@/lib/safeUrl";
import theatre from "@/assets/event-theatre.jpg";
import workshop from "@/assets/event-workshop.jpg";
import concert from "@/assets/event-concert.jpg";
import festival from "@/assets/event-festival.jpg";
import learning from "@/assets/category-languages.jpg";
import development from "@/assets/category-development.jpg";
import wildwood from "@/assets/wildwood.webp.asset.json";
import coverWorld from "@/assets/event-cover-world.jpg";
import coverErudite from "@/assets/event-cover-erudite.jpg";
import coverSnowWhite from "@/assets/event-cover-snowwhite.jpg";
import coverCircus from "@/assets/event-cover-circus.jpg";
import coverNewYear from "@/assets/event-cover-newyear.jpg";
import coverGnome from "@/assets/event-cover-gnome.jpg";
import coverMath from "@/assets/event-cover-math.jpg";
import coverScience from "@/assets/event-cover-science.jpg";
import coverChess from "@/assets/event-cover-chess.jpg";
import { announcementIllustration } from "@/lib/announcementImages";

// Distinct illustrations per recognisable event so listings never repeat one cover.
const TITLE_COVERS: [RegExp, string][] = [
  [/познание мира/i, coverWorld], [/юный эрудит/i, coverErudite], [/белоснежка/i, coverSnowWhite],
  [/цирк/i, coverCircus], [/новогодняя программа|жантурин/i, coverNewYear], [/гном/i, coverGnome],
  [/femo|математик/i, coverMath], [/science|ғылым|наук/i, coverScience], [/шахмат/i, coverChess],
];

export interface PhotographicPublication {
  title: string;
  image_url?: string | null;
  event_kind?: string | null;
  category?: string;
}

export default function PublicationPhoto({ publication, className = "", priority = false }: {
  publication: PhotographicPublication; className?: string; priority?: boolean;
}) {
  const { lang } = useLanguage();
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const original = safeImageUrl(publication.image_url);
  const isWildwood = /ведьмин лес|wildwood/i.test(publication.title);
  const titled = TITLE_COVERS.find(([re]) => re.test(publication.title))?.[1];
  const announcement = publication.category !== "event" ? announcementIllustration(publication.title) : undefined;
  const thematic = announcement || (titled ? titled : /tyndamusic|концерт|оркестр/i.test(publication.title) ? concert
    : publication.event_kind === "competition" ? learning
    : publication.event_kind === "masterclass" || publication.category === "masterclass" ? workshop
    : publication.event_kind === "show" ? theatre
    : publication.event_kind === "holiday" ? festival : development);
  const source = original || (isWildwood ? wildwood.url : null);
  const isIllustration = !source || failedSource === source;
  return (
    <div className={`publication-photo ${className}`}>
      <img src={isIllustration ? thematic : source || thematic} alt={isIllustration ? "" : publication.title}
        loading={priority ? "eager" : "lazy"} onError={() => setFailedSource(source)} />
      {isIllustration && <span className="publication-photo-note">{lang === "ru" ? "Иллюстрация" : lang === "kz" ? "Иллюстрация" : "Illustration"}</span>}
    </div>
  );
}