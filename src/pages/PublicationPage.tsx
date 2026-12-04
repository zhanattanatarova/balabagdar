import { telHref } from "@/lib/phone";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, MapPin, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import PublicationSource from "@/components/PublicationSource";
import SEO from "@/components/SEO";
import { formatEventDate } from "@/lib/events";
import EventClubLink, { type EventClub } from "@/components/events/EventClubLink";
import PhoneActions from "@/components/events/PhoneActions";
import EventCalendarButton from "@/components/events/EventCalendarButton";
import PublicationPhoto from "@/components/events/PublicationPhoto";

interface Publication {
  id: string;
  title: string;
  body: string;
  name: string;
  city: string;
  category: string;
  event_kind?: string | null;
  phone?: string;
  event_date: string | null;
  event_end_date: string | null;
  image_url: string | null;
  source_label: string | null;
  source_url: string | null;
  club_id: string | null;
  public_phone: string | null;
}

export default function PublicationPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const [post, setPost] = useState<Publication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [club, setClub] = useState<EventClub | null>(null);
  const ui = {
    ru: { back: "Назад", club: "Страница центра", missing: "Публикация недоступна", error: "Не удалось загрузить публикацию" },
    kz: { back: "Артқа", club: "Орталық парақшасы", missing: "Жарияланым қолжетімсіз", error: "Жарияланым жүктелмеді" },
    en: { back: "Back", club: "Center page", missing: "Publication unavailable", error: "Could not load publication" },
  }[lang];

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(false);
      const columns = "id,title,body,name,city,category,event_kind,event_date,event_end_date,image_url,source_label,source_url,club_id,public_phone" + (user ? ",phone" : "");
      const query = user ? supabase.from("announcements").select(columns) : supabase.from("announcements_public").select(columns);
      const { data, error: loadError } = await query.eq("id", id || "").maybeSingle();
      if (cancelled) return;
      setPost(data as unknown as Publication | null);
      const clubId = (data as unknown as Publication | null)?.club_id;
      if (clubId) {
        const { data: c } = await supabase.from("clubs").select("id,name_ru,name_kz,name_en,avatar_url").eq("id", clubId).maybeSingle();
        if (!cancelled) setClub(c as EventClub | null);
      }
      setError(Boolean(loadError));
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [id, user, authLoading]);

  return (
    <main className="max-w-3xl mx-auto px-4 py-6">
      <Button variant="ghost" asChild className="mb-5">
        <Link to={post?.category === "event" ? "/news" : "/board"}><ArrowLeft size={16} /> {ui.back}</Link>
      </Button>
      {loading ? <Loader2 className="animate-spin text-primary mx-auto" /> : !post ? (
        <h1 className="text-xl font-black">{error ? ui.error : ui.missing}</h1>
      ) : (
        <article>
          <SEO title={`${post.title} | BalaHub`} description={post.body.slice(0, 159)} path={`/publication/${post.id}`} />
          <h1 className="text-2xl font-black break-words">{post.title}</h1>
          {post.event_date && <p className="mt-3 font-bold text-primary">{formatEventDate(post.event_date, post.event_end_date, lang)}</p>}
          {post.category === "event" && <div className="mt-3"><EventCalendarButton event={post} /></div>}
          <p className="flex items-center gap-2 text-sm text-muted-foreground mt-3"><MapPin size={16} /> {post.city}</p>
          <PublicationPhoto publication={post} priority className="publication-detail-photo mt-5 rounded-lg" />
          <p className="mt-5 text-base whitespace-pre-line">{post.body}</p>
          <PublicationSource label={post.source_label} url={post.source_url} />
          <div className="mt-5 pt-4 border-t border-border flex flex-wrap justify-between gap-3 text-sm font-bold">
            <span className="text-muted-foreground">{post.name}</span>
            {post.phone && !post.public_phone && <a href={telHref(post.phone) || undefined} className="text-primary flex items-center gap-2"><Phone size={16} /> {post.phone}</a>}
          </div>
          <PhoneActions phone={post.public_phone} />
          <EventClubLink club={club} />
        </article>
      )}
    </main>
  );
}