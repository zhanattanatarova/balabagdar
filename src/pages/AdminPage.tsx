import { telHref } from "@/lib/phone";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "@/hooks/use-toast";
import { Loader2, Copy, Plus, ArrowLeft, ChevronDown, Upload, X, ImagePlus } from "lucide-react";
import AdminClubStats from "@/components/AdminClubStats";
import AdminPastEvents from "@/components/AdminPastEvents";
import AdminCollections from "@/components/AdminCollections";
import AdminDeals from "@/components/AdminDeals";
import AdminBlog from "@/components/AdminBlog";
import AdminVideos from "@/components/AdminVideos";
import { EVENT_KINDS } from "@/lib/events";
import { KIND_LABELS } from "@/components/events/eventLabels";
import AdminTwoGisEditor from "@/components/AdminTwoGisEditor";
import { TAXONOMY } from "@/lib/categoriesTaxonomy";
import { uniqueCategories } from "@/lib/clubDisplay";
import CoordinatePicker from "@/components/CoordinatePicker";
import { validateImageFileDeep } from "@/lib/uploadValidation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { eventInputToIso } from "@/lib/events";

type Credential = { name: string; email: string; password: string; city: string };

const POST_CATEGORIES = [
  ["other", "Другое"],
  ["promo", "Акция"],
  ["trial", "Пробное занятие"],
  ["masterclass", "Мастер-класс"],
  ["job_seek", "Ищу работу"],
  ["specialist", "Нужен специалист"],
  ["nanny", "Ищу няню"],
  ["opening", "Мы открылись"],
] as const;

const CITIES = [
  "Алматы", "Астана", "Шымкент",
  "Актау", "Актобе", "Аркалык", "Атырау", "Балхаш", "Жанаозен", "Жезказган",
  "Караганда", "Кокшетау", "Костанай", "Кызылорда", "Павлодар",
  "Петропавловск", "Риддер", "Рудный", "Сатпаев", "Семей",
  "Талдыкорган", "Тараз", "Темиртау", "Туркестан", "Уральск",
  "Усть-Каменогорск", "Экибастуз", "Жетысай", "Капшагай", "Каскелен",
  "Кентау", "Лисаковск", "Степногорск", "Талгар", "Шахтинск",
  "Щучинск", "Аксай", "Аксу", "Алга", "Арысь",
  "Есик", "Жаркент", "Зыряновск", "Кандыагаш", "Шу",
  "Текели", "Ушарал", "Хромтау", "Шардара", "Шемонаиха",
  "Сарань", "Каратау", "Жанатас", "Аральск", "Казалинск"
].sort((a, b) => a.localeCompare(b, "ru"));

const CITY_2GIS_SLUG: Record<string, string> = {
  "Астана": "astana", "Алматы": "almaty", "Шымкент": "shymkent",
  "Актау": "aktau", "Жанаозен": "zhanaozen", "Караганда": "karaganda",
  "Актобе": "aktobe", "Атырау": "atyrau", "Тараз": "taraz",
  "Павлодар": "pavlodar", "Семей": "semey", "Костанай": "kostanay",
  "Кызылорда": "kyzylorda", "Уральск": "oral", "Петропавловск": "petropavl",
  "Темиртау": "temirtau", "Туркестан": "turkistan", "Кокшетау": "kokshetau",
  "Талдыкорган": "taldykorgan", "Экибастуз": "ekibastuz", "Усть-Каменогорск": "ust-kamenogorsk",
};

const build2GisUrl = (city: string, address: string) => {
  const slug = CITY_2GIS_SLUG[city] || "astana";
  return `https://2gis.kz/${slug}/search/${encodeURIComponent(address)}`;
};

const AdminPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { role, loading: roleLoading } = useUserRole();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [creds, setCreds] = useState<Credential[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "confirmed" | "cancelled">("all");
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userQuery, setUserQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "parent" | "club_owner" | "admin">("all");
  const [tab, setTab] = useState<"clubs" | "bookings" | "users" | "posts" | "past" | "collections" | "deals" | "blog" | "videos" | "stats" | "create">("clubs");
  const [clubs, setClubs] = useState<any[]>([]);
  const [clubsLoading, setClubsLoading] = useState(false);
  const [clubQuery, setClubQuery] = useState("");

  const [form, setForm] = useState({
    name: "",
    city: "Актау",
    categories: [] as string[],
    email: "",
    password: "",
    phone: "",
    address: "",
    description: "",
    instagram_url: "",
    twogis_url: "",
    price_from: "",
    age_min: "",
    age_max: "",
    latitude: null as number | null,
    longitude: null as number | null,
    avatar_url: "",
    gallery: [] as string[],
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [postSaving, setPostSaving] = useState(false);
  const [postUploading, setPostUploading] = useState(false);
  const [postForm, setPostForm] = useState({
    type: "event" as "event" | "announcement",
    category: "other",
    city: "Актау",
    title: "",
    body: "",
    event_date: "",
    event_end_date: "",
    name: "BalaHub",
    phone: "",
    image_url: "",
    age_min: "",
    age_max: "",
    price: "" as "" | "free" | "paid",
    price_from: "",
    event_kind: "",
    season: "",
    deal_until: "",
    discount_text: "",
    is_promoted: false,
  });

  const uploadFile = async (file: File): Promise<string> => {
    if (!user) throw new Error("Не авторизован");
    const result = await validateImageFileDeep(file);
    if ("error" in result) throw new Error(result.error);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${user.id}/admin/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("club-media").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: result.mime,
    });
    if (error) throw error;
    const { data } = supabase.storage.from("club-media").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadFile(file);
      setForm((f) => ({ ...f, avatar_url: url }));
    } catch (err: any) {
      toast({ title: "Ошибка загрузки", description: err.message, variant: "destructive" });
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploadingGallery(true);
    try {
      const urls = await Promise.all(files.map(uploadFile));
      setForm((f) => ({ ...f, gallery: [...f.gallery, ...urls] }));
    } catch (err: any) {
      toast({ title: "Ошибка загрузки", description: err.message, variant: "destructive" });
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const removeGalleryPhoto = (url: string) => {
    setForm((f) => ({ ...f, gallery: f.gallery.filter((g) => g !== url) }));
  };

  const handlePostImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostUploading(true);
    try {
      const url = await uploadFile(file);
      setPostForm((current) => ({ ...current, image_url: url }));
    } catch (error: any) {
      toast({ title: "Ошибка загрузки", description: error.message, variant: "destructive" });
    } finally {
      setPostUploading(false);
      e.target.value = "";
    }
  };

  const publishPost = async () => {
    if (!user || !postForm.title.trim() || !postForm.body.trim()) {
      toast({ title: "Заполните заголовок и текст", variant: "destructive" });
      return;
    }
    if (postForm.type === "event" && !postForm.event_date) {
      toast({ title: "Укажите дату и время события", variant: "destructive" });
      return;
    }
    if (postForm.type === "event" && postForm.event_end_date && postForm.event_end_date < postForm.event_date.slice(0, 10)) {
      toast({ title: "Дата окончания не может быть раньше начала", variant: "destructive" });
      return;
    }
    setPostSaving(true);
    const { error } = await supabase.from("announcements").insert({
      user_id: user.id,
      category: postForm.type === "event" ? "event" : postForm.category,
      title: postForm.title.trim(),
      body: postForm.body.trim(),
      city: postForm.city,
      name: postForm.name.trim(),
      phone: postForm.phone.trim(),
      image_url: postForm.image_url || null,
      event_date: postForm.type === "event" ? eventInputToIso(postForm.event_date) : null,
      event_end_date: postForm.type === "event" ? postForm.event_end_date || null : null,
      ...(postForm.type === "event" ? {
        age_min: postForm.age_min === "" ? null : Number(postForm.age_min),
        age_max: postForm.age_max === "" ? null : Number(postForm.age_max),
        is_free: postForm.price === "" ? null : postForm.price === "free",
        price_from: postForm.price === "paid" && postForm.price_from ? Number(postForm.price_from) : null,
        event_kind: postForm.event_kind || null,
      } : {}),
      season: postForm.season || null,
      ...(postForm.type === "announcement" && ["promo", "trial"].includes(postForm.category) ? {
        deal_until: postForm.deal_until || null,
        discount_text: postForm.discount_text.trim() || null,
        is_free: postForm.price === "" ? null : postForm.price === "free",
        price_from: postForm.price === "paid" && postForm.price_from ? Number(postForm.price_from) : null,
        is_promoted: postForm.is_promoted,
      } : {}),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    } as any);
    setPostSaving(false);
    if (error) {
      toast({ title: "Не удалось опубликовать", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: postForm.type === "event" ? "Событие опубликовано" : "Объявление опубликовано" });
    setPostForm((current) => ({
      ...current,
      title: "",
      body: "",
      event_date: "",
      event_end_date: "",
      phone: "",
      image_url: "",
      age_min: "",
      age_max: "",
      price: "",
      price_from: "",
      event_kind: "",
      season: "",
      deal_until: "",
      discount_text: "",
      is_promoted: false,
    }));
  };

  const toggleCategory = (c: string) => {
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(c)
        ? f.categories.filter((x) => x !== c)
        : [...f.categories, c],
    }));
  };

  useEffect(() => {
    if (!authLoading && !user) navigate("/");
  }, [authLoading, user, navigate]);

  const loadBookings = async () => {
    setBookingsLoading(true);
    const { data, error } = await supabase
      .from("bookings")
      .select("*, clubs(name_ru, city, phone)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    setBookings(data || []);
    setBookingsLoading(false);
  };

  const loadClubs = async () => {
    setClubsLoading(true);
    const { data, error } = await supabase
      .from("clubs")
      .select("id, name_ru, city, phone, categories, is_active, rating, reviews_count, twogis_rating, twogis_reviews_count, twogis_url, twogis_checked_at, created_at")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    setClubs(data || []);
    setClubsLoading(false);
  };

  const toggleClubActive = async (id: string, next: boolean) => {
    const { error } = await supabase.from("clubs").update({ is_active: next }).eq("id", id);
    if (error) return toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    setClubs((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: next } : c)));
    toast({ title: next ? "Кружок опубликован" : "Кружок скрыт" });
  };

  const loadUsers = async () => {
    setUsersLoading(true);
    const { data, error } = await (supabase as any).rpc("admin_list_users");
    if (error) toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    setUsers(data || []);
    setUsersLoading(false);
  };

  useEffect(() => {
    if (role === "admin") {
      loadBookings();
      loadUsers();
      loadClubs();
    }
  }, [role]);




  const updateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Ошибка", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Статус обновлён" });
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  };

  if (authLoading || roleLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }
  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-black mb-2">Доступ только для администратора</h1>
          <button className="mt-4 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-bold" onClick={() => navigate("/")}>На главную</button>
        </div>
      </div>
    );
  }

  const genPassword = () => Math.random().toString(36).slice(-10) + "A1!";
  const slugifyEmail = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, "") || "club";

  const fillAuto = () => {
    const base = slugifyEmail(form.name);
    setForm((f) => ({
      ...f,
      email: f.email || `${base}-${Math.floor(Math.random() * 9999)}@bala-hub.kz`,
      password: f.password || genPassword(),
    }));
  };

  const submit = async () => {
    if (!form.name || !form.city || !form.phone) {
      toast({ title: "Заполните название, город и телефон владельца", variant: "destructive" });
      return;
    }
    if (form.categories.length === 0) {
      toast({ title: "Выберите хотя бы одну категорию", variant: "destructive" });
      return;
    }
    const ageMin = parseInt(form.age_min, 10);
    const ageMax = parseInt(form.age_max, 10);
    const priceFrom = parseInt(form.price_from, 10);
    if (!Number.isFinite(ageMin) || !Number.isFinite(ageMax) || !Number.isFinite(priceFrom)) {
      toast({ title: "Заполните возраст от, возраст до и цену от", variant: "destructive" });
      return;
    }
    if (ageMin < 0 || ageMax > 99 || ageMin > ageMax || priceFrom < 0) {
      toast({ title: "Проверьте возраст и цену", description: "Возраст «от» не больше «до», цена не меньше 0", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-create-club", {
        body: {
          ...form,
          categories: uniqueCategories(form.categories),
          price_from: priceFrom,
          age_min: ageMin,
          age_max: ageMax,
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const c = (data as any).credentials;
      setCreds((prev) => [{ name: form.name, email: c.email, password: c.password, city: form.city }, ...prev]);
      toast({ title: "Кружок создан", description: `${c.email} / ${c.password}` });
      setForm({
        name: "", city: form.city, categories: [],
        email: "", password: "", phone: "", address: "", description: "",
        instagram_url: "", twogis_url: "", price_from: "",
        age_min: "", age_max: "", latitude: null, longitude: null,
        avatar_url: "", gallery: [],
      });
    } catch (e: any) {
      toast({ title: "Ошибка", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Скопировано" });
  };

  const copyAll = (c: Credential) => {
    copy(`${c.name}\nEmail: ${c.email}\nПароль: ${c.password}\nГород: ${c.city}`);
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8 pb-32">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-sm font-bold mb-4 text-muted-foreground">
          <ArrowLeft size={16} /> Назад
        </button>
        <h1 className="text-3xl font-black mb-1">Админ-панель</h1>
        <p className="text-muted-foreground mb-4">База платформы: кружки, заявки и пользователи</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {([
            ["clubs", `🏫 Кружки (${clubs.length})`],
            ["bookings", `📨 Заявки (${bookings.length})`],
            ["users", `👥 Пользователи (${users.length})`],
            ["posts", "📣 Публикации"],
            ["past", "🕓 Прошедшие"],
            ["deals", "🏷️ Акции"],
            ["collections", "✨ Подборки"],
            ["blog", "📖 Блог"],
            ["videos", { ru: "Видео", kz: "Бейнелер", en: "Videos" }[lang]],
            ["stats", "📊 Статистика"],
            ["create", "➕ Создать кружок"],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k as any)}
              className={`px-4 py-2 rounded-full text-xs font-black border ${tab === k ? "bg-primary text-primary-foreground border-foreground shadow-[2px_2px_0_0_hsl(var(--foreground))]" : "bg-card border-border"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "stats" && <AdminClubStats clubs={clubs} />}
        {tab === "past" && <AdminPastEvents />}
        {tab === "collections" && <AdminCollections />}
        {tab === "deals" && <AdminDeals />}
        {tab === "blog" && <AdminBlog />}
        {tab === "videos" && <AdminVideos />}

        {tab === "clubs" && (
          <div className="bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <h2 className="text-lg font-black">🏫 Все кружки и центры ({clubs.length})</h2>
              <button onClick={loadClubs} className="text-xs font-bold text-primary">Обновить</button>
            </div>
            <input
              value={clubQuery}
              onChange={(e) => setClubQuery(e.target.value)}
              placeholder="Поиск по названию, городу или телефону"
              className="w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm mb-3"
            />
            {clubsLoading ? (
              <div className="flex justify-center py-6"><Loader2 className="animate-spin" /></div>
            ) : (() => {
              const q = clubQuery.trim().toLowerCase();
              const list = clubs.filter((c) =>
                !q ||
                (c.name_ru || "").toLowerCase().includes(q) ||
                (c.city || "").toLowerCase().includes(q) ||
                (c.phone || "").toLowerCase().includes(q)
              );
              if (list.length === 0) return <p className="text-sm text-muted-foreground text-center py-6">Ничего не найдено</p>;
              return (
                <div className="space-y-2">
                  {list.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-muted border border-border">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-sm">
                            {c.name_ru || "Без названия"}{" "}
                            <span className="text-xs text-muted-foreground font-bold">· {c.city}</span>
                          </div>
                          <div className="text-xs mt-0.5">📞 <a href={telHref(c.phone) || undefined} className="font-bold text-primary">{c.phone || "—"}</a></div>
                          <div className="text-xs mt-0.5 text-muted-foreground">
                            BalaHub: ⭐ {c.rating ?? 0} ({c.reviews_count ?? 0}) · {(c.categories || []).length} направл.
                          </div>
                          <AdminTwoGisEditor
                            clubId={c.id}
                            rating={c.twogis_rating}
                            count={c.twogis_reviews_count}
                            url={c.twogis_url}
                            checkedAt={c.twogis_checked_at}
                            onSaved={(patch) => setClubs((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...patch } : x)))}
                          />
                          <div className="text-[10px] text-muted-foreground mt-1">
                            Создан: {c.created_at ? new Date(c.created_at).toLocaleDateString("ru") : "—"}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full text-center ${c.is_active ? "bg-green-light text-primary" : "bg-destructive/20 text-destructive"}`}>
                            {c.is_active ? "активен" : "скрыт"}
                          </span>
                          <button onClick={() => navigate(`/club/${c.id}`)} className="text-[10px] font-bold px-2 py-1 rounded-lg bg-primary text-primary-foreground">Открыть</button>
                          <button onClick={() => toggleClubActive(c.id, !c.is_active)} className="text-[10px] font-bold px-2 py-1 rounded-lg bg-card border border-border">
                            {c.is_active ? "Скрыть" : "Показать"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {tab === "create" && (<>
        <div className="bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))] space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2"><Plus size={20} /> Новый кружок</h2>

          <Field label="Название*" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <div>
            <Select label="Город*" value={form.city} options={CITIES} onChange={(v) => setForm({ ...form, city: v, twogis_url: form.address ? build2GisUrl(v, form.address) : form.twogis_url })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-muted-foreground">Категории и направления (можно несколько)</label>
            <p className="text-xs text-muted-foreground mt-1">Отметьте все виды занятий, которые есть в центре — например «АФК», «Английский язык», «Подготовка к школе», «Логопед». Это поможет родителям найти вас по фильтрам.</p>
            <div className="mt-3 space-y-3">
              {TAXONOMY.map((group) => {
                const groupLabel = t(`cat.${group.id}` as any);
                const groupActive = form.categories.includes(group.id);
                return (
                  <div key={group.id} className="border border-border rounded-2xl p-3 bg-muted/40">
                    <button
                      type="button"
                      onClick={() => toggleCategory(group.id)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-black transition-colors ${groupActive ? "bg-primary text-primary-foreground border-foreground" : "bg-card border-border hover:border-primary"}`}
                    >
                      {group.emoji} {groupLabel} {groupActive && "✓"}
                    </button>
                    {group.subs.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {group.subs.map((s) => {
                          const id = `${group.id}.${s}`;
                          const active = form.categories.includes(id);
                          const label = t(`${group.id}.${s}` as any);
                          return (
                            <button
                              type="button"
                              key={id}
                              onClick={() => toggleCategory(id)}
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors ${active ? "bg-primary text-primary-foreground border-foreground" : "bg-card border-border hover:border-primary"}`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {form.categories.length === 0 && (
              <p className="text-xs text-destructive mt-2">Выберите хотя бы одно направление</p>
            )}
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-muted-foreground">Главное фото (обложка)</label>
            <div className="mt-2 flex items-center gap-3">
              {form.avatar_url ? (
                <div className="relative">
                  <img src={form.avatar_url} alt="cover" className="w-24 h-24 rounded-2xl object-cover border border-foreground" />
                  <button type="button" onClick={() => setForm({ ...form, avatar_url: "" })}
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 border border-foreground">
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <label className="w-24 h-24 rounded-2xl border border-dashed border-border bg-muted flex items-center justify-center cursor-pointer hover:border-primary">
                  {uploadingAvatar ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} className="text-muted-foreground" />}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploadingAvatar} />
                </label>
              )}
              <p className="text-xs text-muted-foreground flex-1">Будет показано в карточке и шапке профиля</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-muted-foreground">Галерея (можно несколько)</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.gallery.map((url) => (
                <div key={url} className="relative">
                  <img src={url} alt="photo" className="w-20 h-20 rounded-xl object-cover border border-border" />
                  <button type="button" onClick={() => removeGalleryPhoto(url)}
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 border border-foreground">
                    <X size={10} />
                  </button>
                </div>
              ))}
              <label className="w-20 h-20 rounded-xl border border-dashed border-border bg-muted flex items-center justify-center cursor-pointer hover:border-primary">
                {uploadingGallery ? <Loader2 className="animate-spin" size={18} /> : <ImagePlus size={18} className="text-muted-foreground" />}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} disabled={uploadingGallery} />
              </label>
            </div>
          </div>

          <Field label="Адрес" value={form.address} onChange={(v) => setForm({ ...form, address: v, twogis_url: v ? build2GisUrl(form.city, v) : "" })} />
          <Field label="Телефон владельца* (для входа через Telegram)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <Field label="Instagram URL" value={form.instagram_url} onChange={(v) => setForm({ ...form, instagram_url: v })} />
          <Field label="2GIS URL (заполняется автоматически из адреса)" value={form.twogis_url} onChange={(v) => setForm({ ...form, twogis_url: v })} />
          <div className="grid grid-cols-3 gap-2">
            <Field label="Возраст от*" value={form.age_min} onChange={(v) => setForm({ ...form, age_min: v.replace(/\D/g, "") })} />
            <Field label="Возраст до*" value={form.age_max} onChange={(v) => setForm({ ...form, age_max: v.replace(/\D/g, "") })} />
            <Field label="Цена от (₸)*" value={form.price_from} onChange={(v) => setForm({ ...form, price_from: v.replace(/\D/g, "") })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-muted-foreground">Точка на карте</label>
            <div className="mt-2">
              <CoordinatePicker
                latitude={form.latitude}
                longitude={form.longitude}
                onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
                inputClassName="w-full mt-1 px-3 py-2.5 rounded-xl bg-muted border border-border text-sm font-bold focus:outline-none focus:border-primary"
                labelClassName="text-xs font-bold text-muted-foreground"
              />
            </div>
          </div>
          <Field label="Описание" value={form.description} onChange={(v) => setForm({ ...form, description: v })} multiline />

          <p className="text-xs text-muted-foreground pt-2 border-t-2 border-dashed border-border">
            Владелец войдёт через Telegram-бота по указанному номеру телефона. Email и пароль не нужны.
          </p>


          <button onClick={submit} disabled={submitting}
            className="w-full mt-3 bg-primary text-primary-foreground font-bold py-3.5 rounded-xl border border-foreground shadow-[3px_3px_0_0_hsl(var(--foreground))] disabled:opacity-50 flex items-center justify-center gap-2">
            {submitting ? <Loader2 className="animate-spin" size={18} /> : <>Создать кружок</>}
          </button>
        </div>

        {creds.length > 0 && (
          <div className="mt-6 bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
            <h2 className="text-lg font-black mb-3">Созданные кружки (в этой сессии)</h2>
            <div className="space-y-3">
              {creds.map((c, i) => (
                <div key={i} className="p-3 rounded-xl bg-muted border border-border">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold">{c.name} <span className="text-xs text-muted-foreground">· {c.city}</span></div>
                    <button onClick={() => copyAll(c)} className="text-xs font-bold flex items-center gap-1 text-primary">
                      <Copy size={12} /> Копировать всё
                    </button>
                  </div>
                  <div className="text-xs mt-1 font-mono">
                    <div>Email: <span className="font-bold">{c.email}</span></div>
                    <div>Пароль: <span className="font-bold">{c.password}</span></div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">⚠️ Сохраните пароли — они показываются только сейчас.</p>
          </div>
        )}
        </>)}

        {tab === "posts" && (
          <div className="bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))] space-y-4">
            <div>
              <h2 className="text-lg font-black">Новая публикация</h2>
              <p className="text-xs text-muted-foreground font-bold mt-1">Публикацию увидят все посетители, включая гостей.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={postForm.type === "event" ? "default" : "outline"} onClick={() => setPostForm({ ...postForm, type: "event" })}>
                Событие
              </Button>
              <Button type="button" variant={postForm.type === "announcement" ? "default" : "outline"} onClick={() => setPostForm({ ...postForm, type: "announcement", event_date: "" })}>
                Объявление
              </Button>
            </div>

            <Select label="Город*" value={postForm.city} options={CITIES} onChange={(city) => setPostForm({ ...postForm, city })} />

            {postForm.type === "announcement" && (
              <div>
                <Label>Категория</Label>
                <select value={postForm.category} onChange={(e) => setPostForm({ ...postForm, category: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm font-bold">
                  {POST_CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
            )}

            <div>
              <Label htmlFor="admin-post-title">Заголовок*</Label>
              <Input id="admin-post-title" value={postForm.title} maxLength={120} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder={postForm.type === "event" ? "Название события" : "Заголовок объявления"} />
            </div>

            {postForm.type === "event" && (
              <div>
                <Label htmlFor="admin-post-date">Дата события*</Label>
                <Input id="admin-post-date" type="date" value={postForm.event_date.slice(0, 10)} onChange={(e) => setPostForm({ ...postForm, event_date: e.target.value + (postForm.event_date.includes("T") ? "T" + postForm.event_date.split("T")[1] : "") })} />
                <Label htmlFor="admin-post-time">Время (необязательно, Актау UTC+5)</Label>
                <Input id="admin-post-time" type="time" disabled={!postForm.event_date} value={postForm.event_date.split("T")[1] || ""} onChange={(e) => setPostForm({ ...postForm, event_date: postForm.event_date.slice(0, 10) + (e.target.value ? "T" + e.target.value : "") })} />
                <Label htmlFor="admin-post-end">Дата окончания (необязательно)</Label>
                <Input id="admin-post-end" type="date" min={postForm.event_date.slice(0, 10)} value={postForm.event_end_date} onChange={(e) => setPostForm({ ...postForm, event_end_date: e.target.value })} />
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div><Label htmlFor="admin-post-agemin">Возраст от</Label><Input id="admin-post-agemin" type="number" min={0} max={18} value={postForm.age_min} onChange={(e) => setPostForm({ ...postForm, age_min: e.target.value })} /></div>
                  <div><Label htmlFor="admin-post-agemax">Возраст до</Label><Input id="admin-post-agemax" type="number" min={0} max={18} value={postForm.age_max} onChange={(e) => setPostForm({ ...postForm, age_max: e.target.value })} /></div>
                </div>
                <Label className="mt-3 block">Цена</Label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {([["", "Не указано"], ["free", "Бесплатно"], ["paid", "Платно"]] as const).map(([v, l]) => (
                    <Button key={v} type="button" size="sm" variant={postForm.price === v ? "default" : "outline"} onClick={() => setPostForm({ ...postForm, price: v })}>{l}</Button>
                  ))}
                </div>
                {postForm.price === "paid" && (<><Label htmlFor="admin-post-price">Цена от, ₸</Label><Input id="admin-post-price" type="number" min={0} value={postForm.price_from} onChange={(e) => setPostForm({ ...postForm, price_from: e.target.value })} /></>)}
                <Label htmlFor="admin-post-kind" className="mt-3 block">Тип события</Label>
                <select id="admin-post-kind" value={postForm.event_kind} onChange={(e) => setPostForm({ ...postForm, event_kind: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm font-bold">
                  <option value="">Не указан</option>
                  {EVENT_KINDS.map((k) => <option key={k} value={k}>{KIND_LABELS[k].ru}</option>)}
                </select>
              </div>
            )}

            {postForm.type === "announcement" && ["promo", "trial"].includes(postForm.category) && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="admin-deal-until">Действует до</Label><Input id="admin-deal-until" type="date" value={postForm.deal_until} onChange={(e) => setPostForm({ ...postForm, deal_until: e.target.value })} /></div>
                  <div><Label htmlFor="admin-deal-discount">Скидка</Label><Input id="admin-deal-discount" maxLength={30} placeholder="−20%, 1+1" value={postForm.discount_text} onChange={(e) => setPostForm({ ...postForm, discount_text: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([["", "Цена не указана"], ["free", "Бесплатно"], ["paid", "Платно"]] as const).map(([v, l]) => (
                    <Button key={v} type="button" size="sm" variant={postForm.price === v ? "default" : "outline"} onClick={() => setPostForm({ ...postForm, price: v })}>{l}</Button>
                  ))}
                </div>
                {postForm.price === "paid" && <Input type="number" min={0} placeholder="Цена, ₸" value={postForm.price_from} onChange={(e) => setPostForm({ ...postForm, price_from: e.target.value })} />}
                <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={postForm.is_promoted} onChange={(e) => setPostForm({ ...postForm, is_promoted: e.target.checked })} /> Реклама (показывать сверху)</label>
              </div>
            )}

            <div>
              <Label htmlFor="admin-post-season">Каникулы (сезон)</Label>
              <select id="admin-post-season" value={postForm.season} onChange={(e) => setPostForm({ ...postForm, season: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm font-bold">
                <option value="">Не относится к каникулам</option><option value="winter">Зимние</option><option value="spring">Весенние</option><option value="summer">Летние</option>
              </select>
            </div>

            <div>
              <Label htmlFor="admin-post-body">Текст*</Label>
              <Textarea id="admin-post-body" value={postForm.body} maxLength={2000} rows={6} onChange={(e) => setPostForm({ ...postForm, body: e.target.value })} placeholder="Описание, место, условия и другая важная информация" />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="admin-post-name">Автор / организатор</Label>
                <Input id="admin-post-name" value={postForm.name} maxLength={80} onChange={(e) => setPostForm({ ...postForm, name: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="admin-post-phone">Телефон</Label>
                <Input id="admin-post-phone" value={postForm.phone} maxLength={30} onChange={(e) => setPostForm({ ...postForm, phone: e.target.value })} placeholder="+7 ..." />
              </div>
            </div>

            <div>
              <Label>Фото</Label>
              {postForm.image_url ? (
                <div className="relative mt-2 w-fit">
                  <img src={postForm.image_url} alt="Фото публикации" className="w-36 h-28 rounded-xl object-cover border border-border" />
                  <Button type="button" size="icon" variant="destructive" aria-label="Удалить фото" onClick={() => setPostForm({ ...postForm, image_url: "" })} className="absolute -top-2 -right-2 h-7 w-7 rounded-full">
                    <X size={13} />
                  </Button>
                </div>
              ) : (
                <label className="mt-2 flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-muted text-sm font-bold cursor-pointer border border-dashed border-border">
                  {postUploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                  {postUploading ? "Загрузка..." : "Добавить фото"}
                  <input type="file" accept="image/*" className="hidden" onChange={handlePostImageUpload} disabled={postUploading} />
                </label>
              )}
            </div>

            <Button type="button" className="w-full" size="lg" onClick={publishPost} disabled={postSaving || postUploading}>
              {postSaving && <Loader2 size={16} className="animate-spin" />}
              Опубликовать
            </Button>
          </div>
        )}

        {tab === "bookings" && (
        <div className="mt-6 bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <h2 className="text-lg font-black">📨 Все заявки на бронь</h2>
            <button onClick={loadBookings} className="text-xs font-bold text-primary">Обновить</button>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {(["all", "pending", "confirmed", "cancelled"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${statusFilter === s ? "bg-primary text-primary-foreground border-foreground" : "bg-card border-border"}`}
              >
                {s === "all" ? "Все" : s === "pending" ? "Новые" : s === "confirmed" ? "Подтверждены" : "Отменены"}
                {" "}({s === "all" ? bookings.length : bookings.filter((b) => b.status === s).length})
              </button>
            ))}
          </div>

          {bookingsLoading ? (
            <div className="flex justify-center py-6"><Loader2 className="animate-spin" /></div>
          ) : bookings.filter((b) => statusFilter === "all" || b.status === statusFilter).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Заявок пока нет</p>
          ) : (
            <div className="space-y-2">
              {bookings
                .filter((b) => statusFilter === "all" || b.status === statusFilter)
                .map((b) => (
                  <div key={b.id} className="p-3 rounded-xl bg-muted border border-border">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0 flex-1">
                        <div className="font-black text-sm">{b.clubs?.name_ru || "—"} <span className="text-xs text-muted-foreground font-bold">· {b.clubs?.city}</span></div>
                        <div className="text-xs mt-1">
                          👶 <span className="font-bold">{b.child_name}</span>
                          {b.child_age ? <span className="text-muted-foreground"> · {b.child_age} лет</span> : null}
                        </div>
                        <div className="text-xs mt-0.5">📞 <a href={telHref(b.phone) || undefined} className="font-bold text-primary">{b.phone || "—"}</a></div>
                        <div className="text-xs mt-0.5">📅 <span className="font-bold">{b.booking_date}</span></div>
                        {b.message && <div className="text-xs mt-1 text-muted-foreground">💬 {b.message}</div>}
                        <div className="text-[10px] text-muted-foreground mt-1">{new Date(b.created_at).toLocaleString("ru")}</div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full text-center ${b.status === "confirmed" ? "bg-green-light text-primary" : b.status === "cancelled" ? "bg-destructive/20 text-destructive" : "bg-secondary/20 text-secondary"}`}>
                          {b.status}
                        </span>
                        {b.status !== "confirmed" && (
                          <button onClick={() => updateBookingStatus(b.id, "confirmed")} className="text-[10px] font-bold px-2 py-1 rounded-lg bg-primary text-primary-foreground">✓ Подтвердить</button>
                        )}
                        {b.status !== "cancelled" && (
                          <button onClick={() => updateBookingStatus(b.id, "cancelled")} className="text-[10px] font-bold px-2 py-1 rounded-lg bg-destructive/10 text-destructive">✕ Отменить</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
        )}

        {tab === "users" && (
        <div className="mt-6 bg-card border border-foreground rounded-3xl p-5 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <h2 className="text-lg font-black">👥 Пользователи ({users.length})</h2>
            <button onClick={loadUsers} className="text-xs font-bold text-primary">Обновить</button>
          </div>

          <input
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Поиск по телефону или имени"
            className="w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm mb-3"
          />

          <div className="flex flex-wrap gap-1.5 mb-3">
            {(["all", "parent", "club_owner", "admin"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${roleFilter === r ? "bg-primary text-primary-foreground border-foreground" : "bg-card border-border"}`}
              >
                {r === "all" ? "Все" : r === "parent" ? "Родители" : r === "club_owner" ? "Кружки/Центры" : "Админы"}
                {" "}({r === "all" ? users.length : users.filter((u) => (u.roles || []).includes(r)).length})
              </button>
            ))}
          </div>

          {usersLoading ? (
            <div className="flex justify-center py-6"><Loader2 className="animate-spin" /></div>
          ) : (() => {
            const q = userQuery.trim().toLowerCase();
            const list = users.filter((u) => {
              const okRole = roleFilter === "all" || (u.roles || []).includes(roleFilter);
              const okQ = !q || (u.phone || "").toLowerCase().includes(q) || (u.display_name || "").toLowerCase().includes(q);
              return okRole && okQ;
            });
            if (list.length === 0) return <p className="text-sm text-muted-foreground text-center py-6">Никого не найдено</p>;
            return (
              <div className="space-y-2">
                {list.map((u) => (
                  <div key={u.user_id} className="p-3 rounded-xl bg-muted border border-border">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="font-black text-sm">{u.display_name || "Без имени"}</div>
                        <div className="text-xs mt-0.5">📞 <a href={telHref(u.phone) || undefined} className="font-bold text-primary">{u.phone || "—"}</a></div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          Регистрация: {u.created_at ? new Date(u.created_at).toLocaleString("ru") : "—"}
                          {" · "}Вход: {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString("ru") : "—"}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 shrink-0">
                        {((u.roles || []).length ? u.roles : ["—"]).map((r: string) => (
                          <span key={r} className={`text-[10px] font-black px-2 py-0.5 rounded-full ${r === "admin" ? "bg-destructive/20 text-destructive" : r === "club_owner" ? "bg-secondary/20 text-secondary" : "bg-green-light text-primary"}`}>
                            {r === "parent" ? "родитель" : r === "club_owner" ? "кружок/центр" : r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
        )}

      </div>
    </div>
  );
};


const Field = ({ label, value, onChange, multiline }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) => (
  <div>
    <label className="text-xs font-bold uppercase text-muted-foreground">{label}</label>
    {multiline ? (
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3}
        className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm" />
    ) : (
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm" />
    )}
  </div>
);

const Select = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
  <div>
    <label className="text-xs font-bold uppercase text-muted-foreground">{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full px-3 py-2 rounded-xl bg-muted border border-border focus:outline-none focus:border-primary text-sm font-bold">
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

export default AdminPage;
