import { telHref } from "@/lib/phone";
import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Star, Phone, ExternalLink, Loader2, Navigation, Map as MapIcon, ArrowRight, Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import CatalogFilters from "@/components/CatalogFilters";
import { matchesCatalogFilters, sortCatalog } from "@/lib/catalogFilters";
import { fetchCatalog } from "@/lib/catalogQuery";
import { safeUrl, safeImageUrl } from "@/lib/safeUrl";
import { clubAge, clubCategoryLabels, clubLocation, clubPrice } from "@/lib/clubDisplay";
import { useLanguage } from "@/hooks/useLanguage";
import ClubInitialAvatar from "@/components/ClubInitialAvatar";
import TwoGisBadge from "@/components/TwoGisBadge";
import { mapCoordinates, mapAddressQueries } from "@/lib/mapLocation";

const mapStrings = {
  kz: { title: "🏫 Орталықтар мен үйірмелер", geocoding: "геокодтау…", nearby: "Менің жанымда", profile: "Профиль", call: "Қоңырау", open_profile: "Профильді ашу", phone: "Қоңырау шалу", all_clubs: "Барлық орталықтар", no_clubs: "Бұл қалада әзірге үйірмелер жоқ", show_map: "Картаны көрсету", hide_map: "Картаны жасыру" },
  ru: { title: "🏫 Центры и кружки", geocoding: "геокодинг…", nearby: "Рядом со мной", profile: "Профиль", call: "Звонок", open_profile: "Открыть профиль", phone: "Позвонить", all_clubs: "Все центры", no_clubs: "Пока нет кружков в этом городе", show_map: "Показать карту", hide_map: "Скрыть карту" },
  en: { title: "🏫 Centers & clubs", geocoding: "geocoding…", nearby: "Near me", profile: "Profile", call: "Call", open_profile: "Open profile", phone: "Call", all_clubs: "All centers", no_clubs: "No clubs in this city yet", show_map: "Show map", hide_map: "Hide map" },
};

// Fix default marker icons (Vite asset URLs)
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface Club {
  id: string;
  name_ru: string;
  name_kz?: string | null;
  name_en?: string | null;
  address: string | null;
  phone: string | null;
  rating: number | null;
  reviews_count: number | null;
  twogis_rating: number | null;
  twogis_reviews_count: number | null;
  price_from: number | null;
  price_currency: string | null;
  categories: string[] | null;
  age_min: number | null;
  age_max: number | null;
  avatar_url: string | null;
  twogis_url?: string | null;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  lat?: number;
  lng?: number;
  approximate?: boolean;
}

const CITY_CENTERS: Record<string, [number, number]> = {
  "Актау": [43.6532, 51.1973],
  "Алматы": [43.2389, 76.8897],
  "Астана": [51.1605, 71.4704],
  "Шымкент": [42.3417, 69.5901],
  "Жанаозен": [43.3406, 52.8597],
  "Караганда": [49.8047, 73.1094],
  "Актобе": [50.2839, 57.1660],
  "Атырау": [47.0945, 51.9238],
  "Тараз": [42.9000, 71.3667],
  "Павлодар": [52.2873, 76.9674],
  "Семей": [50.4111, 80.2275],
  "Костанай": [53.2198, 63.6354],
  "Кызылорда": [44.8488, 65.4823],
  "Уральск": [51.2333, 51.3667],
  "Петропавловск": [54.8657, 69.1387],
  "Темиртау": [50.0547, 72.9646],
  "Туркестан": [43.2974, 68.2517],
  "Кокшетау": [53.2858, 69.3954],
  "Талдыкорган": [45.0156, 78.3739],
  "Экибастуз": [51.7244, 75.3225],
  "Усть-Каменогорск": [49.9787, 82.6147],
};

const CITY_SLUG: Record<string, string> = {
  "Астана": "astana", "Алматы": "almaty", "Шымкент": "shymkent",
  "Актау": "aktau", "Жанаозен": "zhanaozen", "Караганда": "karaganda",
  "Актобе": "aktobe", "Атырау": "atyrau", "Тараз": "taraz",
  "Павлодар": "pavlodar", "Семей": "semey", "Костанай": "kostanay",
  "Кызылорда": "kyzylorda", "Уральск": "oral", "Петропавловск": "petropavl",
  "Темиртау": "temirtau", "Туркестан": "turkistan", "Кокшетау": "kokshetau",
  "Талдыкорган": "taldykorgan", "Экибастуз": "ekibastuz", "Усть-Каменогорск": "ust-kamenogorsk",
};

// Geocode using Nominatim with localStorage cache
async function geocode(query: string, signal: AbortSignal): Promise<[number, number] | null> {
  const key = `geo:${query}`;
  try {
    const cached = localStorage.getItem(key);
    if (cached) return JSON.parse(cached);
  } catch {}
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      { headers: { "Accept-Language": "ru" }, signal: AbortSignal.any([signal, AbortSignal.timeout(7000)]) }
    );
    if (!res.ok) throw new Error("Geocoding unavailable");
    const data = await res.json();
    if (data?.[0]) {
      const coords: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      try { localStorage.setItem(key, JSON.stringify(coords)); } catch {}
      return coords;
    }
  } catch (error) { throw error; }
  return null;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [points, map]);
  return null;
}

const MapPage = ({ city }: { city: string }) => {
  const { lang, t, tField } = useLanguage();
  const mt = mapStrings[lang] || mapStrings.ru;
  const [clubs, setClubs] = useState<Club[]>([]);
  const [params, setParams] = useSearchParams();
  const searchQuery = params.get("q") || "";
  const { data, isLoading: loading, isError } = useQuery({ queryKey: ["catalog", city, searchQuery], queryFn: () => fetchCatalog(city, searchQuery) });
  const setSearchQuery = (value: string) => setParams(previous => { const next = new URLSearchParams(previous); if (value) next.set("q", value); else next.delete("q"); return next; }, { replace: true });
  const [geocoding, setGeocoding] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [showMap, setShowMap] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    setClubs((data || []).map(club => {
      const coords = mapCoordinates(club);
      return { ...club, lat: coords?.lat, lng: coords?.lng };
    }));
  }, [data]);

  useEffect(() => {
    if (!showMap || loading) return;
    const controller = new AbortController();
    const run = async () => {
      setGeocoding(true);
      try {
        for (const club of clubs) {
          if (controller.signal.aborted) break;
          if ((club.lat != null && club.lng != null) || !club.address) continue;
          const queries = mapAddressQueries(club.address, club.city);
          for (let i = 0; i < queries.length; i++) {
            if (controller.signal.aborted) break;
            try {
              const coords = await geocode(queries[i], controller.signal);
              if (coords && !controller.signal.aborted) {
                setClubs(prev => prev.map(c => c.id === club.id ? { ...c, lat: coords[0], lng: coords[1], approximate: i > 0 } : c));
                await new Promise(resolve => setTimeout(resolve, 1100));
                break;
              }
            } catch { /* One unresolvable address must not stop the remaining centers. */ }
            await new Promise(resolve => setTimeout(resolve, 1100));
          }
        }
      } catch { /* Stop requests if the external map service is unavailable. */ }
      finally { if (!controller.signal.aborted) setGeocoding(false); }
    };
    run();
    return () => { controller.abort(); setGeocoding(false); };
    // Geocode only when opening a loaded map, not after every resolved marker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMap, loading, city]);

  const filteredClubs = useMemo(() => sortCatalog(clubs.filter(club => matchesCatalogFilters(club, params)), params.get("sort") || ""), [clubs, params]);
  const center = CITY_CENTERS[city] || [48.0196, 66.9237];
  const markers = useMemo(() => filteredClubs.filter((c): c is Club & { lat: number; lng: number } => c.lat != null && c.lng != null && Number.isFinite(c.lat) && Number.isFinite(c.lng)), [filteredClubs]);

  const handleLocate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserPos(p);
        mapRef.current?.setView(p, 14);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const cityGisUrl = `https://2gis.kz/${CITY_SLUG[city] || "astana"}`;

  return (
    <div className="pb-24 max-w-6xl mx-auto">
      <div className="px-5 pt-8 pb-6 mb-5 bg-muted/70 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">{mt.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-bold inline-flex items-center gap-1 text-muted-foreground">
              <MapPin size={12} /> {city}
            </span>
            {geocoding && (
              <span className="text-[10px] font-bold text-primary inline-flex items-center gap-1">
                <Loader2 size={10} className="animate-spin" /> {mt.geocoding}
              </span>
            )}
          </div>
        </div>
        <a
          href={cityGisUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 bg-primary text-primary-foreground font-black text-xs px-3 py-2 rounded-xl"
          style={{ boxShadow: "var(--shadow-cartoon)" }}
        >
          <ExternalLink size={12} /> 2GIS
        </a>
      </div>

      <div className="px-4 mb-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={t("map.search")}
            placeholder={t("map.search")}
            className="w-full pl-9 pr-9 py-2 rounded-full text-xs font-bold bg-card border border-foreground/8 focus:outline-none focus:border-primary"
            style={{ boxShadow: "var(--shadow-cartoon)" }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted flex items-center justify-center"
              aria-label={t("common.clear")}
            >
              <X size={12} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowMap((v) => !v)}
          className={`inline-flex items-center gap-2 border border-foreground/8 font-black text-xs px-4 py-2 rounded-full shrink-0 ${showMap ? "bg-primary text-primary-foreground" : "bg-card"}`}
          style={{ boxShadow: "var(--shadow-cartoon)" }}
        >
          <MapIcon size={14} /> {showMap ? mt.hide_map : mt.show_map}
        </button>
        {showMap && (
          <button
            onClick={handleLocate}
            className="inline-flex items-center gap-2 bg-card border border-foreground/8 font-black text-xs px-4 py-2 rounded-full shrink-0"
            style={{ boxShadow: "var(--shadow-cartoon)" }}
          >
            <Navigation size={14} /> {mt.nearby}
          </button>
        )}
      </div>

      <CatalogFilters />

      {showMap && (
      <div
        className="mx-4 rounded-2xl overflow-hidden border border-foreground/8 bg-muted"
        style={{ boxShadow: "var(--shadow-cartoon-lg)", height: "55vh", minHeight: 360 }}
      >
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
          ref={(m) => {
            if (m) mapRef.current = m;
          }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers.map((club) => (
            <Marker
              key={club.id}
              position={[club.lat, club.lng]}
              eventHandlers={{ click: () => setSelected(club.id) }}
            >
              <Popup>
                <div className="font-bold text-sm">{club.name_ru}</div>
                {club.approximate && <div className="text-xs">{lang === "ru" ? "Примерно: микрорайон" : lang === "kz" ? "Шамамен: шағын аудан" : "Approximate: neighborhood"}</div>}
                {clubLocation(club.city, club.address) && <div className="text-xs opacity-70">{clubLocation(club.city, club.address)}</div>}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <Link
                    to={`/club/${club.id}`}
                    className="text-[11px] font-black bg-primary text-primary-foreground px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
                  >
                    {mt.profile} <ArrowRight size={10} />
                  </Link>
                  {telHref(club.phone) && (
                    <a href={telHref(club.phone) || undefined} className="text-[11px] font-black bg-muted px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                      <Phone size={10} /> {mt.call}
                    </a>
                  )}
                  {safeImageUrl(club.twogis_url) && (
                    <a href={safeUrl(club.twogis_url)} target="_blank" rel="noopener noreferrer" className="text-[11px] font-black bg-muted px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                      <ExternalLink size={10} /> 2GIS
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
          {userPos && (
            <Marker
              position={userPos}
              icon={L.divIcon({
                className: "",
                html: '<div style="width:18px;height:18px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 2px #3b82f6"></div>',
                iconSize: [18, 18],
              })}
            />
          )}
          <FitBounds points={markers.map((m) => [m.lat, m.lng])} />
        </MapContainer>
      </div>
      )}

      <div className="px-4 mt-5">
        <h2 className="section-title mb-3 flex items-center gap-2">
          <MapIcon size={16} /> {mt.all_clubs} — {city} ({filteredClubs.length})
        </h2>
        {isError ? <p role="alert" className="text-sm text-destructive">{lang === "ru" ? "Не удалось загрузить центры. Обновите страницу." : lang === "kz" ? "Орталықтарды жүктеу мүмкін болмады. Бетті жаңартыңыз." : "Could not load centers. Please refresh."}</p> : loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : filteredClubs.length === 0 ? (
          <div className="text-center py-10 text-sm text-muted-foreground font-bold">
            {t("home.not_found")}
          </div>
        ) : (
          <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredClubs.map((club) => {
              const clubName = tField(club.name_ru, club.name_kz, club.name_en);
              const categoryLabels = clubCategoryLabels(club.categories, t);
              return (
              <div
                key={club.id}
                onClick={() => {
                  setSelected(club.id === selected ? null : club.id);
                  if (club.lat && club.lng) mapRef.current?.setView([club.lat, club.lng], 15);
                }}
                className={`p-3 rounded-2xl text-left transition-all border cursor-pointer ${
                  selected === club.id ? "border-primary bg-yellow-light" : "border-foreground/8 bg-card"
                }`}
                style={{ boxShadow: "var(--shadow-cartoon)" }}
              >
                <div className="flex items-center gap-3">
                  {safeImageUrl(club.avatar_url) ? (
                    <img
                      src={safeImageUrl(club.avatar_url)}
                      alt=""
                      className="rounded-xl object-cover border border-foreground/5"
                      style={{ width: 52, height: 52 }}
                    />
                  ) : (
                    <ClubInitialAvatar name={clubName} size="md" className="h-[52px] w-[52px]" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm truncate">{clubName}</p>
                    <p className="text-[10px] text-muted-foreground font-bold truncate">{clubLocation(club.city, club.address)}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {clubAge(club.age_min, club.age_max, lang) && (
                        <span className="text-[9px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-lg">{clubAge(club.age_min, club.age_max, lang)}</span>
                      )}
                      {categoryLabels.map((category) => (
                        <span key={category.id} className="text-[9px] font-bold bg-muted px-1.5 py-0.5 rounded-lg">{category.label}</span>
                      ))}
                    </div>
                  </div>
                  {(club.reviews_count || 0) > 0 ? (
                    <div className="flex items-center gap-0.5 bg-yellow-light px-2 py-0.5 rounded-full shrink-0">
                      <Star size={10} className="text-primary fill-primary" />
                      <span className="text-xs font-black">{club.rating}</span>
                    </div>
                  ) : null}
                </div>
                <TwoGisBadge rating={club.twogis_rating} count={club.twogis_reviews_count} className="mt-2" />
                {club.price_from != null && club.price_from > 0 && (
                  <p className="text-[10px] font-bold text-primary mt-2">
                    {clubPrice(club.price_from, club.price_currency, lang)}
                  </p>
                )}
                {selected === club.id && (
                  <div className="mt-3 pt-3 border-t border-border flex flex-wrap gap-2">
                    <Link
                      to={`/club/${club.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 text-xs font-black bg-primary text-primary-foreground px-3 py-2 rounded-xl"
                    >
                      {mt.open_profile} <ArrowRight size={12} />
                    </Link>
                    {telHref(club.phone) && (
                      <a
                        href={telHref(club.phone) || undefined}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 text-xs font-black bg-muted px-3 py-2 rounded-xl"
                      >
                        <Phone size={12} /> {mt.phone}
                      </a>
                    )}
                    {safeImageUrl(club.twogis_url) && (
                      <a
                        href={safeUrl(club.twogis_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 text-xs font-black bg-muted px-3 py-2 rounded-xl"
                      >
                        <ExternalLink size={12} /> 2GIS
                      </a>
                    )}
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MapPage;
