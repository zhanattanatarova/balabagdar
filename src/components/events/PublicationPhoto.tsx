import { useState } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { safeImageUrl } from "@/lib/safeUrl";
import wildwood from "@/assets/wildwood.webp.asset.json";
import { announcementIllustration } from "@/lib/announcementImages";
import { afishaIllustration } from "@/lib/afishaImages";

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
  const announcement = publication.category !== "event" ? announcementIllustration(publication.title) : undefined;
  const thematic = announcement || afishaIllustration(publication.title, publication.event_kind, publication.category);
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