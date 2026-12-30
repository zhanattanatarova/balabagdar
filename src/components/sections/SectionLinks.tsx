import { Sparkles, Tent, Tag, BookOpen, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";
import { hasPublishedArticles } from "@/lib/publicData";
import { useSelectedCity } from "@/hooks/useSelectedCity";
import { useSectionAvailability } from "@/hooks/useSectionAvailability";

const LINKS = [
  { to: "/collections", icon: Sparkles, ru: "Подборки", kz: "Топтамалар", en: "Collections" },
  { to: "/holidays", icon: Tent, ru: "Каникулы", kz: "Каникулдар", en: "Holidays" },
  { to: "/deals", icon: Tag, ru: "Акции", kz: "Акциялар", en: "Deals" },
  { to: "/blog", icon: BookOpen, ru: "Блог", kz: "Блог", en: "Blog", blog: true },
];

export default function SectionLinks() {
  const { lang } = useLanguage();
  const [city] = useSelectedCity();
  const { loading: sectionsLoading, availability } = useSectionAvailability(city);
  const [blog, setBlog] = useState(false);
  useEffect(() => { hasPublishedArticles().then(setBlog); }, []);
  return (
    <nav aria-label="sections" className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {LINKS.filter((l) => {
        if (l.blog) return blog;
        if (l.to === "/holidays") return !sectionsLoading && availability.holidays;
        if (l.to === "/deals") return !sectionsLoading && availability.deals;
        return true;
      }).map((l) => (
        <Link key={l.to} to={l.to} className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-muted/50 border border-border text-xs font-semibold hover:border-primary">
          <l.icon size={15} className="text-primary" />{l[lang as "ru"] || l.ru}<ArrowUpRight size={13} className="text-muted-foreground ml-3" />
        </Link>
      ))}
    </nav>
  );
}
