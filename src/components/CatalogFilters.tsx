import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";
import { CATALOG_KEYS, catalogGroups } from "@/lib/catalogFilters";
import { TAXONOMY } from "@/lib/categoriesTaxonomy";

const strings = {
  ru: { title: "Фильтры центров", type: "Тип", direction: "Направление", specialty: "Занятие / специальность", age: "Возраст ребёнка", price: "Стоимость от, ₸", sort: "Сортировка", all: "Все", reset: "Сбросить фильтры", activities: "Кружки и секции", specialists: "Врачи и специалисты", education: "Детские сады и школы", leisure: "Досуг и лагеря", shops: "Магазины", unknown: "Стоимость уточняйте", popular: "По популярности", rating: "По рейтингу BalaHub", cheapest: "Сначала дешевле", name: "По названию", hint: "Типы определяются по указанным направлениям. Возраст и цена — только по заполненным данным; стоимость указана «от».", upTo: "До" },
  kz: { title: "Орталық сүзгілері", type: "Түрі", direction: "Бағыт", specialty: "Сабақ / мамандық", age: "Баланың жасы", price: "Бастапқы құны, ₸", sort: "Сұрыптау", all: "Барлығы", reset: "Сүзгілерді тазалау", activities: "Үйірмелер мен секциялар", specialists: "Дәрігерлер мен мамандар", education: "Балабақшалар мен мектептер", leisure: "Демалыс пен лагерьлер", shops: "Дүкендер", unknown: "Құнын нақтылаңыз", popular: "Танымалдығы бойынша", rating: "BalaHub рейтингі бойынша", cheapest: "Алдымен арзанырақ", name: "Атауы бойынша", hint: "Түрлер көрсетілген бағыттарға негізделген. Жас пен құн тек толтырылған деректер бойынша; бастапқы құн көрсетіледі.", upTo: "Дейін" },
  en: { title: "Center filters", type: "Type", direction: "Category", specialty: "Activity / specialty", age: "Child’s age", price: "Starting price, ₸", sort: "Sort by", all: "All", reset: "Reset filters", activities: "Clubs and activities", specialists: "Doctors and specialists", education: "Kindergartens and schools", leisure: "Leisure and camps", shops: "Shops", unknown: "Ask about price", popular: "Popularity", rating: "BalaHub rating", cheapest: "Lowest price first", name: "Name", hint: "Types use listed categories. Age and price filters only use supplied data; prices are starting prices.", upTo: "Up to" },
};
export default function CatalogFilters() {
  const { lang, t } = useLanguage();
  const s = strings[lang] || strings.ru;
  const [params, setParams] = useSearchParams();
  const update = (key: string, value: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value) next.set(key, value); else next.delete(key);
    if (key === "type") { next.delete("cat"); next.delete("sub"); }
    if (key === "cat") next.delete("sub");
    return next;
  }, { replace: true });
  const group = TAXONOMY.find(g => g.id === params.get("cat"));
  const field = (key: string, label: string, options: [string, string][]) => <label className="flex flex-col gap-1.5 text-xs font-bold min-w-0">
    {label}<select aria-label={label} value={params.get(key) || ""} onChange={e => update(key, e.target.value)} className="w-full min-w-0 rounded-lg border border-border bg-background text-foreground px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
      <option value="">{key === "sort" ? s.popular : s.all}</option>{options.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
    </select>
  </label>;
  return <section aria-label={s.title} className="mx-4 mb-4 p-4 rounded-2xl border border-border bg-card">
    <div className="flex items-center justify-between gap-3 mb-4"><h2 className="font-bold text-sm flex items-center gap-2"><SlidersHorizontal size={16} className="text-primary" />{s.title}</h2>
      {CATALOG_KEYS.some(k => params.get(k)) && <button className="text-xs font-bold text-primary" onClick={() => setParams(previous => { const next = new URLSearchParams(previous); CATALOG_KEYS.forEach(k => next.delete(k)); return next; }, { replace: true })}>{s.reset}</button>}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {field("type", s.type, ["activities", "specialists", "education", "leisure", "shops"].map(k => [k, s[k as keyof typeof s]]))}
      {field("cat", s.direction, catalogGroups(params.get("type") || "").map(g => [g.id, t(`cat.${g.id}` as any)]))}
      {field("sub", s.specialty, (group?.subs || []).map(sub => [sub, t(`${group?.id}.${sub}` as any)]))}
      {field("age", s.age, [["0-3", t("age.0_3")], ["3-7", t("age.3_7")], ["7-12", t("age.7_12")], ["12+", t("age.12_plus")]])}
      {field("price", s.price, [5000, 10000, 20000, 30000, 50000].map(n => [String(n), `${s.upTo} ${n.toLocaleString("ru-RU")} ₸`] as [string, string]).concat([["unknown", s.unknown]]))}
      {field("sort", s.sort, [["rating", s.rating], ["price", s.cheapest], ["name", s.name]])}
    </div><p className="text-xs text-muted-foreground mt-3">{s.hint}</p>
  </section>;
}
