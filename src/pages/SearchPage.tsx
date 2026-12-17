import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, MapPin, Search, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import CatalogFilters from "@/components/CatalogFilters";
import { matchesCatalogFilters, sortCatalog } from "@/lib/catalogFilters";
import { fetchCatalog } from "@/lib/catalogQuery";
import { safeImageUrl } from "@/lib/safeUrl";
import { useLanguage } from "@/hooks/useLanguage";
import BottomNav from "@/components/BottomNav";
import SEO from "@/components/SEO";
import { clubAge, clubCategoryLabels, clubLocation, clubPrice } from "@/lib/clubDisplay";
import ClubInitialAvatar from "@/components/ClubInitialAvatar";
import TwoGisBadge from "@/components/TwoGisBadge";
import { currentCity, subscribeCity } from "@/lib/city";
import { formatCount } from "@/lib/counts";

const SearchPage = () => {
  const navigate = useNavigate();
  const { t, tField, lang } = useLanguage();
  const [params, setParams] = useSearchParams();

  const cat = params.get("cat") || "";
  const sub = params.get("sub") || "";
  const q = params.get("q") || "";
  const city = params.get("city") || currentCity();

  const { data = [], isLoading: loading, isError } = useQuery({ queryKey: ["catalog", city, q], queryFn: () => fetchCatalog(city, q) });
  const clubs = useMemo(() => sortCatalog(data.filter(club => matchesCatalogFilters(club, params)), params.get("sort") || ""), [data, params]);
  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => setSearchInput(q), [q]);
  useEffect(() => subscribeCity(() => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.set("city", currentCity());
      return next;
    }, { replace: true });
  }), [setParams]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const catLabel = cat ? t(`cat.${cat}` as any) : "";
  const subLabel = cat && sub ? t(`${cat}.${sub}` as any) : "";
  const searchTitle = subLabel || catLabel || q || (city ? city : t("search.all_city"));


  return (
    <div className="min-h-screen bg-background pb-28 max-w-6xl mx-auto">
      <SEO
        title={`${searchTitle} — поиск кружков | BalaHub`.slice(0, 60)}
        description={`Подборка детских кружков, секций и центров${city ? ` в городе ${city}` : ""}${q ? ` по запросу «${q}»` : ""} с фильтрами по возрасту, цене и направлению.`.slice(0, 159)}
        path={`/search${params.toString() ? `?${params.toString()}` : ""}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${searchTitle} — BalaHub`,
          description: `Детские кружки и центры${city ? ` в городе ${city}` : ""}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: (clubs || []).slice(0, 20).map((c: any, i: number) => ({
              "@type": "ListItem",
              position: i + 1,
              name: tField(c, "name"),
              url: `https://bala-hub.kz/club/${c.id}`,
            })),
          },
        }}
      />
      {/* Header */}
      <div
        className="px-5 pt-8 pb-6 border-b border-border bg-muted/70"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center hover:bg-muted"
            aria-label={t("common.back")}
          >
            <ArrowLeft size={18} className="text-primary" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <MapPin size={11} /> {city}
            </p>
            <h1 className="text-2xl font-extrabold text-foreground truncate">
              {catLabel || (lang === "ru" ? "Центры и кружки" : lang === "kz" ? "Орталықтар мен үйірмелер" : "Centers and clubs")}
              {subLabel && <span className="opacity-90"> · {subLabel}</span>}
            </h1>
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" size={16} />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") update({ q: searchInput }); }}
            onBlur={() => update({ q: searchInput })}
            aria-label={t("home.search")}
            placeholder={t("home.search")}
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary border border-border"
          />
        </div>
      </div>

      <div className="mt-4"><CatalogFilters /></div>

      {/* Results */}
      <div className="px-4 pt-4">
        <p className="text-xs font-bold text-muted-foreground mb-2">
          {t("common.found")}: {loading ? "…" : formatCount(clubs.length, "center", lang)}
        </p>

        {isError ? <p role="alert">{lang === "ru" ? "Не удалось загрузить центры. Обновите страницу." : lang === "kz" ? "Бетті жаңартыңыз." : "Could not load centers. Please refresh."}</p> : loading ? (
          <div className="flex justify-center py-12"><Loader2 size={28} className="animate-spin text-primary" /></div>
        ) : clubs.length === 0 ? (
          <div className="cartoon-card text-center py-14 px-6">
            <div className="text-5xl mb-3">🔍</div>
            <h3 className="font-black text-lg">{t("home.not_found")}</h3>
            <p className="text-sm text-muted-foreground font-bold mt-1">
              {t("search.try_filters")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {clubs.map((club, i) => {
              const name = tField(club.name_ru, club.name_kz, club.name_en);
              const categoryLabels = clubCategoryLabels(club.categories, t);
              return (
                <Link
                  key={club.id}
                  to={`/club/${club.id}`}
                  className="block cartoon-card overflow-hidden cursor-pointer animate-slide-up"
                  style={{ animationDelay: `${i * 0.04}s`, animationFillMode: "both" }}
                >
                  <div className="relative h-28">
                    {safeImageUrl(club.avatar_url) ? (
                      <img src={safeImageUrl(club.avatar_url)} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-primary/10 flex items-center justify-center"><ClubInitialAvatar name={name} size="md" /></div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <h3 className="font-black text-xs leading-snug line-clamp-1">{name}</h3>
                    {club.reviews_count > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star size={11} className="text-secondary fill-secondary" />
                        <span className="text-xs font-black">{club.rating}</span>
                        <span className="text-[10px] text-muted-foreground font-bold">{formatCount(club.reviews_count, "review", lang)}</span>
                      </div>
                    )}
                    <TwoGisBadge rating={club.twogis_rating} count={club.twogis_reviews_count} className="mt-1" />
                    <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-bold">
                      <MapPin size={10} className="text-primary" />{clubLocation(club.city, club.address)}
                    </p>
                    {club.price_from > 0 && (
                      <p className="text-[10px] font-bold text-primary mt-1">
                        {clubPrice(club.price_from, club.price_currency, lang)}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {clubAge(club.age_min, club.age_max, lang) && (
                        <span className="text-[9px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-lg">{clubAge(club.age_min, club.age_max, lang)}</span>
                      )}
                      {categoryLabels.map((category) => (
                        <span key={category.id} className="text-[9px] font-bold bg-muted px-1.5 py-0.5 rounded-lg">{category.label}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default SearchPage;
