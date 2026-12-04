import { useState } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { safeImageUrl } from "@/lib/safeUrl";
import { bannerIllustration, shouldContainPoster } from "@/lib/bannerImages";
import wildwood from "@/assets/wildwood.webp.asset.json";
import type { PhotographicPublication } from "./PublicationPhoto";

export default function BannerPhoto({ publication, priority }: { publication: PhotographicPublication; priority: boolean }) {
  const { lang } = useLanguage();
  const source = safeImageUrl(publication.image_url) || (/ведьмин лес|wildwood/i.test(publication.title) ? wildwood.url : "");
  const [failed, setFailed] = useState("");
  const [dimensions, setDimensions] = useState<{ source: string; width: number; height: number }>();
  const original = source && source !== failed;
  const measured = dimensions?.source === source ? dimensions : undefined;
  // Unknown sources start contained, so even the first paint cannot enlarge a tiny poster.
  const contained = !measured || shouldContainPoster(measured.width, measured.height);
  const illustration = bannerIllustration(publication.title, publication.event_kind);
  return <div className={`afisha-slide-photo ${original && contained ? "banner-original-contained" : ""}`}>
    {original ? <div className="banner-poster-zone"><img src={source} alt={publication.title}
      width={measured?.width} height={measured?.height}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "low"} decoding="async"
      onLoad={e => setDimensions({ source, width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
      onError={() => setFailed(source)} /></div> : <>
      <img src={illustration.src} srcSet={illustration.srcSet}
        sizes="(max-width: 767px) 800px, (max-width: 1279px) calc(100vw - 32px), 1200px"
        width={2400} height={1050} alt="" loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "low"} decoding="async" />
      <span className="publication-photo-note">{lang === "ru" ? "Иллюстрация" : lang === "kz" ? "Иллюстрация" : "Illustration"}</span>
    </>}
  </div>;
}