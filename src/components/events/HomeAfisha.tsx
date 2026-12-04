import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useCityData } from "@/hooks/useCityData";
import { matchesEventFilters, upcomingCityEvents, formatEventDate } from "@/lib/events";
import { Button } from "@/components/ui/button";
import AfishaBanner from "./AfishaBanner";
import AfishaFilters, { EMPTY_EVENT_FILTERS } from "./AfishaFilters";
import PublicationPhoto from "./PublicationPhoto";

export default function HomeAfisha({ city }: { city: string }) {
  const { lang, t } = useLanguage();
  const { pubs, loading } = useCityData();
  const [filters, setFilters] = useState(EMPTY_EVENT_FILTERS);
  const events = upcomingCityEvents(pubs.filter(p => p.category === "event"), city);
  const active = filters.date !== "all" || filters.age || filters.price || filters.kind;
  const visible = events.filter(e => matchesEventFilters(e, filters));
  return <section className="home-afisha">
    <div className="afisha-topline"><h1 className="text-2xl font-extrabold">{t("nav.events")} <span className="text-sm font-medium text-muted-foreground">· {city}</span></h1><Button asChild variant="link" size="sm"><Link to="/news">{lang === "ru" ? "Вся афиша" : lang === "kz" ? "Барлық афиша" : "All events"}<ArrowRight /></Link></Button></div>
    {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" /></div> : events.length ? <AfishaBanner events={events} city={city} /> : <div className="mx-4 py-8 border-y border-border text-center"><CalendarDays className="mx-auto mb-3 text-primary" /><p className="font-semibold">{lang === "ru" ? "Пока нет предстоящих событий" : lang === "kz" ? "Алдағы оқиғалар әзірге жоқ" : "No upcoming events yet"}</p><Button variant="link" asChild><Link to="/news?action=create">{lang === "ru" ? "Добавить событие" : lang === "kz" ? "Оқиға қосу" : "Add event"}</Link></Button></div>}
    <AfishaFilters value={filters} onChange={setFilters} />
    {active && <div className="px-4 mt-5">
      {visible.length ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{visible.map(event => <Link key={event.id} className="min-w-0" to={`/publication/${event.id}`}><PublicationPhoto publication={event} className="afisha-card-photo rounded-lg" /><h2 className="text-sm font-bold mt-2 line-clamp-2">{event.title}</h2><p className="text-xs text-muted-foreground mt-1">{formatEventDate(event.event_date, event.event_end_date, lang)}</p></Link>)}</div> : <p className="py-4 text-center text-muted-foreground">{lang === "ru" ? "Ничего не нашлось" : lang === "kz" ? "Ештеңе табылмады" : "Nothing found"}</p>}
    </div>}
  </section>;
}