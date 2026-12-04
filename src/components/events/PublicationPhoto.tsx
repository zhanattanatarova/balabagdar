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
  const thematic = /tyndamusic|концерт|оркестр/i.test(publication.title) ? concert
    : publication.event_kind === "competition" ? learning
    : publication.event_kind === "masterclass" || publication.category === "masterclass" ? workshop
    : publication.event_kind === "show" ? theatre
    : publication.event_kind === "holiday" ? festival : development;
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