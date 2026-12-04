import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { formatEventDate } from "@/lib/events";
import { calendarLocation } from "@/lib/eventCalendar";
import PublicationPhoto, { type PhotographicPublication } from "./PublicationPhoto";

interface BannerEvent extends PhotographicPublication {
  id: string; city: string; body: string; address?: string | null; event_date: string | null; event_end_date?: string | null;
  is_free?: boolean | null; price_from?: number | null;
}
export default function AfishaBanner({ events, city }: { events: BannerEvent[]; city: string }) {
  const { lang, t } = useLanguage();
  const [ref, api] = useEmblaCarousel({ loop: false, duration: 20 });
  const [selected, setSelected] = useState(0);
  const update = useCallback(() => setSelected(api?.selectedScrollSnap() || 0), [api]);
  useEffect(() => { if (!api) return; update(); api.on("select", update); api.on("reInit", update); return () => { api.off("select", update); api.off("reInit", update); }; }, [api, update]);
  const ui = { ru: { more: "Подробнее", next: "Следующее событие", prev: "Предыдущее событие", free: "Бесплатно", from: "от", slide: "Событие" }, kz: { more: "Толығырақ", next: "Келесі оқиға", prev: "Алдыңғы оқиға", free: "Тегін", from: "бастап", slide: "Оқиға" }, en: { more: "Details", next: "Next event", prev: "Previous event", free: "Free", from: "from", slide: "Event" } }[lang];
  const slides = events.slice(0, 5);
  if (!slides.length) return null;
  return <section className="afisha-banner" aria-label={`${t("nav.events")} · ${city}`} aria-roledescription="carousel">
    <div className="overflow-hidden" ref={ref}><div className="flex">
      {slides.map((event, index) => {
        const location = calendarLocation(event);
        return <div key={event.id} className="afisha-slide" aria-hidden={selected !== index}>
        <PublicationPhoto publication={event} priority={index === 0} className="afisha-slide-photo" />
        <div className="afisha-slide-shade" />
        <div className="afisha-slide-content">
          <span className="afisha-banner-label">{t("nav.events")} · {city}</span>
          <h2>{event.title}</h2>
          <p className="flex items-center gap-2"><CalendarDays size={16} />{formatEventDate(event.event_date, event.event_end_date, lang)}</p>
          {location && <p className="flex items-start gap-2"><MapPin size={16} className="shrink-0 mt-0.5" /><span>{location}</span></p>}
          <div className="flex items-center gap-4 mt-5 flex-wrap">
            <Button asChild tabIndex={selected === index ? 0 : -1}><Link to={`/publication/${event.id}`}>{ui.more}<ArrowUpRight /></Link></Button>
            <span className="font-semibold text-sm">{event.is_free ? ui.free : (event.price_from ?? 0) > 0 ? `${ui.from} ${event.price_from?.toLocaleString("ru-RU")} ₸` : ""}</span>
          </div>
        </div>
      </div>; })}
    </div></div>
    {slides.length > 1 && <div className="afisha-banner-controls">
      <div className="flex gap-1">{slides.map((e, i) => <Button key={e.id} size="icon" variant="ghost" className="afisha-dot" aria-label={`${ui.slide} ${i + 1}`} aria-current={selected === i ? "true" : undefined} onClick={() => api?.scrollTo(i)}><span /></Button>)}</div>
      <div className="flex gap-2"><Button size="icon" variant="outline" aria-label={ui.prev} title={ui.prev} disabled={!api?.canScrollPrev()} onClick={() => api?.scrollPrev()}><ChevronLeft /></Button><Button size="icon" variant="outline" aria-label={ui.next} title={ui.next} disabled={!api?.canScrollNext()} onClick={() => api?.scrollNext()}><ChevronRight /></Button></div>
    </div>}
  </section>;
}