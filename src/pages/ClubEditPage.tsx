import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Save, Plus, Trash2, Clock, Camera, ImagePlus, X, Search, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "@/hooks/use-toast";
import { prepareImage } from "@/lib/uploadValidation";
import { CITIES } from "@/lib/cities";
import { hasRealAge, uniqueCategories } from "@/lib/clubDisplay";
import CoordinatePicker from "@/components/CoordinatePicker";

const categoryOptions = [
  "creativity", "sport", "development", "speech", "dance",
  "robotics", "swim", "music", "health", "tutors", "mini_garden", "garden", "school",
  "correction", "neuropsychology", "other",
];


const dayLabels: Record<string, Record<number, string>> = {
  ru: { 0: "Понедельник", 1: "Вторник", 2: "Среда", 3: "Четверг", 4: "Пятница", 5: "Суббота", 6: "Воскресенье" },
  kz: { 0: "Дүйсенбі", 1: "Сейсенбі", 2: "Сәрсенбі", 3: "Бейсенбі", 4: "Жұма", 5: "Сенбі", 6: "Жексенбі" },
  en: { 0: "Monday", 1: "Tuesday", 2: "Wednesday", 3: "Thursday", 4: "Friday", 5: "Saturday", 6: "Sunday" },
};

interface ScheduleItem {
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  max_slots: number;
  isNew?: boolean;
}

const STORAGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/club-media`;

type FormLang = "kz" | "ru" | "en";

const ClubEditPage = () => {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clubId, setClubId] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [formLang, setFormLang] = useState<FormLang>("kz");
  const [categories, setCategories] = useState<string[]>([]);
  const [catSearch, setCatSearch] = useState("");
  const [form, setForm] = useState({
    name_ru: "", name_kz: "", name_en: "",
    description_ru: "", description_kz: "", description_en: "",
    city: "Астана",
    address: "",
    phone: "",
    whatsapp: "",
    telegram: "",
    instagram: "",
    twogis_url: "",
    age_min: "",
    age_max: "",
    price_from: "",
  });
  const [coords, setCoords] = useState<{ lat: number | null; lng: number | null }>({ lat: null, lng: null });


  useEffect(() => {
    if (!user) return;
    const fetchClub = async () => {
      const { data } = await supabase.from("clubs").select("*").eq("user_id", user.id).limit(1);
      if (data?.[0]) {
        const c = data[0];
        setClubId(c.id);
        setAvatarUrl(c.avatar_url || "");
        showGallery(c.gallery || []);
        const cats: string[] = Array.isArray(c.categories) && c.categories.length > 0
          ? c.categories
          : (c.category ? [c.category] : []);
        setCategories(uniqueCategories(cats));
        setCoords({ lat: c.latitude ?? null, lng: c.longitude ?? null });
        setForm({
          name_ru: c.name_ru || "", name_kz: c.name_kz || "", name_en: c.name_en || "",
          description_ru: c.description_ru || "", description_kz: c.description_kz || "", description_en: c.description_en || "",
          city: c.city || "Астана",
          address: c.address || "",
          phone: c.phone || "",
          whatsapp: c.whatsapp || "",
          telegram: c.telegram || "",
          instagram: c.instagram || "",
          twogis_url: c.twogis_url || "",
          // 3–18 was the old database default, not a real value — ask the owner to fill it in
          age_min: hasRealAge(c.age_min, c.age_max) && c.age_min != null ? String(c.age_min) : "",
          age_max: hasRealAge(c.age_min, c.age_max) && c.age_max != null ? String(c.age_max) : "",
          price_from: c.price_from != null && c.price_from > 0 ? String(c.price_from) : "",
        });
        const { data: sched } = await supabase.from("club_schedules").select("*").eq("club_id", c.id).order("day_of_week");
        if (sched) setSchedules(sched.map((s) => ({ ...s, start_time: s.start_time?.slice(0, 5), end_time: s.end_time?.slice(0, 5) })));
      }
      setLoading(false);
    };
    fetchClub();
  }, [user]);

  // Saving a center and uploading its photos both require the club_owner role,
  // which someone adding their first center does not have yet.
  const ensureOwnerRole = async (userId: string): Promise<boolean> => {
    const { data: existingRoles, error: roleSelectErr } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (roleSelectErr) console.warn("[ClubEdit] role select error", roleSelectErr);
    if ((existingRoles || []).some((r) => r.role === "club_owner")) return true;
    const { error: roleErr } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role: "club_owner" });
    if (roleErr && roleErr.code !== "23505") {
      console.error("[ClubEdit] role insert error", roleErr);
      toast({ title: t("common.error"), description: "Не удалось присвоить роль владельца: " + roleErr.message, variant: "destructive" });
      return false;
    }
    return true;
  };

  // The gallery changes while photos are still uploading, so async handlers read the latest list here.
  const galleryRef = useRef<string[]>([]);
  const showGallery = (urls: string[]) => {
    galleryRef.current = urls;
    setGallery(urls);
  };

  // Photos of an existing center are stored right away, so they are not lost
  // when the owner leaves without filling in the required age and price.
  const savePhotos = async (photos: { avatar_url: string } | { gallery: string[] }) => {
    if (!user) return;
    if (!clubId) {
      toast({ title: t("edit.photo_uploaded"), description: t("edit.photo_needs_save") });
      return;
    }
    if (!(await ensureOwnerRole(user.id))) return;
    // A row the owner may not change is skipped without an error, so check that it came back.
    const { data, error } = await supabase.from("clubs").update(photos).eq("id", clubId).select("id");
    if (error || !data?.length) {
      console.error("[ClubEdit] photo save error", error);
      toast({ title: t("edit.photo_not_saved"), description: error?.message, variant: "destructive" });
      return;
    }
    toast({ title: t("edit.photo_saved") });
  };

  // `name` is the path without an extension: the extension follows the prepared file.
  const uploadFile = async (file: File, name: string): Promise<string | null> => {
    const result = await prepareImage(file);
    if ("error" in result) {
      toast({ title: t("common.error"), description: result.error, variant: "destructive" });
      return null;
    }
    if (!user || !(await ensureOwnerRole(user.id))) return null;
    const path = `${name}.${result.ext}`;
    const { error } = await supabase.storage.from("club-media").upload(path, result.file, { upsert: true, contentType: result.mime });
    if (error) {
      toast({ title: t("common.error"), description: error.message, variant: "destructive" });
      return null;
    }
    return `${STORAGE_URL}/${path}`;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);
    const url = await uploadFile(file, `${user.id}/avatar`);
    if (url) {
      const freshUrl = `${url}?t=${Date.now()}`;
      setAvatarUrl(freshUrl);
      await savePhotos({ avatar_url: freshUrl });
    }
    setUploadingAvatar(false);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;
    setUploadingGallery(true);
    const newUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const url = await uploadFile(files[i], `${user.id}/gallery_${Date.now()}_${i}`);
      if (url) newUrls.push(url);
    }
    if (newUrls.length > 0) {
      showGallery([...galleryRef.current, ...newUrls]);
      await savePhotos({ gallery: galleryRef.current });
    }
    setUploadingGallery(false);
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const removeGalleryImage = (index: number) => {
    showGallery(galleryRef.current.filter((_, i) => i !== index));
    if (clubId) void savePhotos({ gallery: galleryRef.current });
  };

  const handleSave = async () => {
    console.log("[ClubEdit] Save clicked", { userId: user?.id, clubId });
    if (!user) {
      toast({ title: t("common.error"), description: "Не авторизован. Войдите снова.", variant: "destructive" });
      return;
    }
    const ageMin = parseInt(form.age_min, 10);
    const ageMax = parseInt(form.age_max, 10);
    const priceFrom = parseInt(form.price_from, 10);
    if (!Number.isFinite(ageMin) || !Number.isFinite(ageMax) || !Number.isFinite(priceFrom)) {
      toast({ title: t("common.error"), description: "Заполните обязательные поля: возраст от, возраст до и цена от.", variant: "destructive" });
      return;
    }
    if (ageMin < 0 || ageMax > 99 || ageMin > ageMax) {
      toast({ title: t("common.error"), description: "Проверьте возраст: «от» должен быть не больше «до».", variant: "destructive" });
      return;
    }
    if (priceFrom < 0) {
      toast({ title: t("common.error"), description: "Цена не может быть отрицательной.", variant: "destructive" });
      return;
    }
    setSaving(true);

    try {
      if (!(await ensureOwnerRole(user.id))) {
        setSaving(false);
        return;
      }

      // Auto-fill empty name/description fields from whichever language was filled
      const anyName = (form.name_kz || form.name_ru || form.name_en || "Жаңа үйірме / Новый кружок").trim();
      const anyDesc = (form.description_kz || form.description_ru || form.description_en || "").trim();
      const safeForm = {
        ...form,
        name_ru: (form.name_ru || anyName).trim(),
        name_kz: (form.name_kz || anyName).trim(),
        name_en: (form.name_en || anyName).trim(),
        description_ru: form.description_ru || anyDesc,
        description_kz: form.description_kz || anyDesc,
        description_en: form.description_en || anyDesc,
        city: form.city || "Астана",
        age_min: ageMin,
        age_max: ageMax,
        price_from: priceFrom,
      };
      const cleanCategories = uniqueCategories(categories);
      const safeCategories = cleanCategories.length > 0 ? cleanCategories : ["other"];

      const payload = {
        ...safeForm,
        user_id: user.id, avatar_url: avatarUrl, gallery,
        categories: safeCategories, category: safeCategories[0],
        latitude: coords.lat, longitude: coords.lng,
      };
      console.log("[ClubEdit] payload", payload);
      let savedClubId = clubId;
      let error: any = null;

      if (clubId) {
        const res = await supabase.from("clubs").update(payload).eq("id", clubId);
        error = res.error;
      } else {
        const { data, error: insertError } = await supabase.from("clubs").insert(payload).select().single();
        error = insertError;
        if (data) { setClubId(data.id); savedClubId = data.id; }
      }

      if (error) {
        console.error("[ClubEdit] clubs save error", error);
        toast({ title: t("common.error"), description: error.message || "Не удалось сохранить", variant: "destructive" });
        setSaving(false);
        return;
      }

      if (savedClubId) {
        await supabase.from("club_schedules").delete().eq("club_id", savedClubId);
        if (schedules.length > 0) {
          const schedPayload = schedules.map((s) => ({
            club_id: savedClubId!,
            day_of_week: s.day_of_week,
            start_time: s.start_time,
            end_time: s.end_time,
            max_slots: s.max_slots,
          }));
          const { error: schedError } = await supabase.from("club_schedules").insert(schedPayload);
          if (schedError) {
            console.warn("[ClubEdit] schedules error", schedError);
            toast({ title: t("common.error"), description: "Профиль сохранён, но расписание не сохранилось: " + schedError.message, variant: "destructive" });
            setSaving(false);
            navigate("/dashboard");
            return;
          }
        }
      }

      toast({ title: t("edit.saved") });
      setSaving(false);
      navigate("/dashboard");
    } catch (e: any) {
      console.error("[ClubEdit] unexpected error", e);
      toast({ title: t("common.error"), description: e?.message || String(e), variant: "destructive" });
      setSaving(false);
    }
  };

  const update = (key: string, value: any) => setForm((p) => ({ ...p, [key]: value }));

  const addSchedule = () => {
    setSchedules((prev) => [...prev, { day_of_week: 0, start_time: "09:00", end_time: "10:00", max_slots: 10, isNew: true }]);
  };

  const updateSchedule = (index: number, field: string, value: any) => {
    setSchedules((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const removeSchedule = (index: number) => {
    setSchedules((prev) => prev.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  const inputCls = "w-full mt-1 px-4 py-3 rounded-xl bg-muted text-foreground text-sm font-bold placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";
  const labelCls = "text-xs font-bold text-muted-foreground";
  const textareaCls = inputCls + " resize-none";

  const days = dayLabels[lang] || dayLabels.ru;

  return (
    <div className="pb-24 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 px-4 pt-6 pb-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-black">{clubId ? t("dashboard.edit_profile") : t("dashboard.create_club")}</h1>
      </div>

      <div className="px-4 space-y-4">
        {/* Avatar & Gallery */}
        <div className="cartoon-card p-4 space-y-4">
          <p className="text-sm font-black">📷 Фото</p>
          
          {/* Avatar */}
          <div>
            <label className={labelCls}>Аватар кружка</label>
            <div className="mt-2 flex items-center gap-4">
              <div
                onClick={() => avatarInputRef.current?.click()}
                className="w-20 h-20 rounded-2xl border border-dashed border-primary/40 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary transition-colors"
              >
                {uploadingAvatar ? (
                  <Loader2 size={20} className="animate-spin text-primary" />
                ) : avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Camera size={24} className="text-primary/50" />
                )}
              </div>
              <div className="text-xs text-muted-foreground font-bold">
                Нажмите чтобы загрузить<br />или сменить аватар
              </div>
            </div>
            <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>

          {/* Gallery */}
          <div>
            <label className={labelCls}>Галерея (до 10 фото)</label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {gallery.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeGalleryImage(i)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive flex items-center justify-center"
                  >
                    <X size={10} className="text-destructive-foreground" />
                  </button>
                </div>
              ))}
              {gallery.length < 10 && (
                <button
                  onClick={() => galleryInputRef.current?.click()}
                  className="aspect-square rounded-xl border border-dashed border-primary/40 flex items-center justify-center hover:border-primary transition-colors"
                >
                  {uploadingGallery ? (
                    <Loader2 size={18} className="animate-spin text-primary" />
                  ) : (
                    <ImagePlus size={20} className="text-primary/50" />
                  )}
                </button>
              )}
            </div>
            <input ref={galleryInputRef} type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" />
          </div>
        </div>

        {/* Language selector */}
        <div className="cartoon-card p-4 space-y-2">
          <p className="text-sm font-black">🌐 Тіл / Язык анкеты</p>
          <p className="text-xs text-muted-foreground font-bold">Анкетаны бір тілде толтырыңыз — қалғаны автоматты түрде толтырылады.</p>
          <div className="flex gap-2 pt-1">
            {(["kz", "ru", "en"] as FormLang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setFormLang(l)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black border transition-all ${formLang === l ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-foreground border-transparent"}`}
              >
                {l === "kz" ? "🇰🇿 Қазақша" : l === "ru" ? "🇷🇺 Русский" : "🇬🇧 English"}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">📝 {t("edit.name")}</p>
          {formLang === "ru" && <div><label className={labelCls}>🇷🇺 Русский</label><input value={form.name_ru} onChange={(e) => update("name_ru", e.target.value)} placeholder="Название кружка" className={inputCls} /></div>}
          {formLang === "kz" && <div><label className={labelCls}>🇰🇿 Қазақша</label><input value={form.name_kz} onChange={(e) => update("name_kz", e.target.value)} placeholder="Үйірме атауы" className={inputCls} /></div>}
          {formLang === "en" && <div><label className={labelCls}>🇬🇧 English</label><input value={form.name_en} onChange={(e) => update("name_en", e.target.value)} placeholder="Club name" className={inputCls} /></div>}
        </div>

        {/* Description */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">📋 {t("edit.description")}</p>
          {formLang === "ru" && <div><label className={labelCls}>🇷🇺 Русский</label><textarea value={form.description_ru} onChange={(e) => update("description_ru", e.target.value)} rows={3} placeholder="Расскажите о вашем кружке..." className={textareaCls} /></div>}
          {formLang === "kz" && <div><label className={labelCls}>🇰🇿 Қазақша</label><textarea value={form.description_kz} onChange={(e) => update("description_kz", e.target.value)} rows={3} placeholder="Үйірмеңіз туралы..." className={textareaCls} /></div>}
          {formLang === "en" && <div><label className={labelCls}>🇬🇧 English</label><textarea value={form.description_en} onChange={(e) => update("description_en", e.target.value)} rows={3} placeholder="Tell about your club..." className={textareaCls} /></div>}
        </div>

        {/* Category & City */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">🏷️ {t("edit.category")} & {t("edit.city")}</p>

          <div>
            <label className={labelCls}>{t("edit.category")} (можно выбрать несколько)</label>

            {/* Selected chips */}
            {categories.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5 p-2 rounded-xl bg-primary/5 border border-primary/20">
                {categories.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
                  >
                    {t((c.includes(".") ? c : `cat.${c}`) as any) || c}
                    <button
                      type="button"
                      onClick={() => setCategories((prev) => prev.filter((x) => x !== c))}
                      className="w-4 h-4 rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/40 flex items-center justify-center"
                      aria-label="Remove"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setCategories([])}
                  className="ml-auto text-[10px] font-bold text-primary hover:underline px-1.5"
                >
                  Очистить
                </button>
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground font-bold">Категории не выбраны</p>
            )}

            {/* Search */}
            <div className="mt-3 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Поиск категорий..."
                className={inputCls + " pl-9"}
              />
              {catSearch && (
                <button
                  type="button"
                  onClick={() => setCatSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-muted-foreground/20 flex items-center justify-center"
                >
                  <X size={10} />
                </button>
              )}
            </div>

            {/* Options */}
            <div className="mt-2 flex flex-wrap gap-2 max-h-52 overflow-y-auto p-1">
              {(() => {
                const q = catSearch.trim().toLowerCase();
                const filtered = categoryOptions.filter((c) => {
                  if (!q) return true;
                  const label = (t(`cat.${c}` as any) || c).toLowerCase();
                  return label.includes(q) || c.toLowerCase().includes(q);
                });
                if (filtered.length === 0) {
                  return <p className="text-xs text-muted-foreground font-bold py-2 px-1">Ничего не найдено</p>;
                }
                return filtered.map((c) => {
                  const active = categories.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategories((prev) => active ? prev.filter((x) => x !== c) : uniqueCategories([...prev, c]))}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${active ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-foreground border-transparent hover:border-primary/40"}`}
                    >
                      {active && <Check size={12} />}
                      {t(`cat.${c}` as any) || c}
                    </button>
                  );
                });
              })()}
            </div>
          </div>
          <div>
            <label className={labelCls}>{t("edit.city")}</label>
            <select value={form.city} onChange={(e) => update("city", e.target.value)} className={inputCls}>
              {CITIES.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <div><label className={labelCls}>📍 {t("edit.address")}</label><input value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="ул. Абая, 15, 2 этаж" className={inputCls} /></div>
        </div>

        {/* Contacts */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">📞 {t("club.contacts")}</p>
          <div><label className={labelCls}>{t("edit.phone")}</label><input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+7 777 123 4567" className={inputCls} /></div>
          <div><label className={labelCls}>💬 {t("edit.whatsapp")}</label><input value={form.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} placeholder="+77771234567" className={inputCls} /></div>
          <div><label className={labelCls}>✈️ {t("edit.telegram")}</label><input value={form.telegram} onChange={(e) => update("telegram", e.target.value)} placeholder="@username" className={inputCls} /></div>
          <div><label className={labelCls}>📸 Instagram</label><input value={form.instagram} onChange={(e) => update("instagram", e.target.value)} placeholder="@username" className={inputCls} /></div>
          <div><label className={labelCls}>🗺️ 2GIS (ссылка на филиал)</label><input value={form.twogis_url} onChange={(e) => update("twogis_url", e.target.value)} placeholder="https://2gis.kz/aktau/firm/..." className={inputCls} /></div>
        </div>

        {/* Age & Price */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">👶 {t("edit.age_range")}</p>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Возраст от *</label><input type="number" inputMode="numeric" min={0} max={99} required value={form.age_min} onChange={(e) => update("age_min", e.target.value)} placeholder="3" className={inputCls} /></div>
            <div><label className={labelCls}>Возраст до *</label><input type="number" inputMode="numeric" min={0} max={99} required value={form.age_max} onChange={(e) => update("age_max", e.target.value)} placeholder="12" className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>💰 {t("edit.price")} (₸) *</label><input type="number" inputMode="numeric" min={0} required value={form.price_from} onChange={(e) => update("price_from", e.target.value)} placeholder="15000" className={inputCls} /></div>
        </div>

        {/* Location point */}
        <div className="cartoon-card p-4 space-y-3">
          <p className="text-sm font-black">📍 Точка на карте</p>
          <CoordinatePicker
            latitude={coords.lat}
            longitude={coords.lng}
            onChange={(lat, lng) => setCoords({ lat, lng })}
            inputClassName={inputCls}
            labelClassName={labelCls}
          />
        </div>

        {/* Schedule */}
        <div className="cartoon-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-black">📅 {t("club.schedule")}</p>
            <button onClick={addSchedule} className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg">
              <Plus size={14} /> Добавить
            </button>
          </div>

          {schedules.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">Нет расписания. Нажмите «Добавить» чтобы указать время занятий.</p>
          )}

          {schedules.map((sched, i) => (
            <div key={i} className="bg-muted rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <select
                  value={sched.day_of_week}
                  onChange={(e) => updateSchedule(i, "day_of_week", parseInt(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>{days[d]}</option>
                  ))}
                </select>
                <button onClick={() => removeSchedule(i)} className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                  <Trash2 size={14} className="text-destructive" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Начало</label>
                  <input
                    type="time"
                    value={sched.start_time}
                    onChange={(e) => updateSchedule(i, "start_time", e.target.value)}
                    className="w-full mt-0.5 px-2 py-2 rounded-lg bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Конец</label>
                  <input
                    type="time"
                    value={sched.end_time}
                    onChange={(e) => updateSchedule(i, "end_time", e.target.value)}
                    className="w-full mt-0.5 px-2 py-2 rounded-lg bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Мест</label>
                  <input
                    type="number"
                    value={sched.max_slots}
                    onChange={(e) => updateSchedule(i, "max_slots", parseInt(e.target.value) || 1)}
                    className="w-full mt-0.5 px-2 py-2 rounded-lg bg-card text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={saving || uploadingAvatar || uploadingGallery}
          className="w-full bg-primary text-primary-foreground font-bold text-base py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <><Save size={18} /> {t("edit.save")}</>}
        </button>
      </div>
    </div>
  );
};

export default ClubEditPage;
