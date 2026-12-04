import { CalendarDays, SlidersHorizontal, X } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AGE_FILTERS, EVENT_KINDS, type EventFilters } from "@/lib/events";
import { KIND_LABELS } from "./eventLabels";

export const EMPTY_EVENT_FILTERS: EventFilters = { date: "all", age: null, price: null, kind: null };
const UI = {
  ru: { filters: "Фильтры", date: "Когда", age: "Возраст ребёнка", price: "Стоимость", kind: "Тип события", allDates: "Все даты", allAges: "Любой возраст", allPrices: "Любая стоимость", allKinds: "Все события", today: "Сегодня", weekend: "Выходные", week: "Эта неделя", free: "Бесплатно", paid: "Платно", years: "лет", reset: "Сбросить" },
  kz: { filters: "Сүзгілер", date: "Қашан", age: "Баланың жасы", price: "Құны", kind: "Оқиға түрі", allDates: "Барлық күндер", allAges: "Кез келген жас", allPrices: "Кез келген баға", allKinds: "Барлық оқиғалар", today: "Бүгін", weekend: "Демалыс күндері", week: "Осы апта", free: "Тегін", paid: "Ақылы", years: "жас", reset: "Тазалау" },
  en: { filters: "Filters", date: "When", age: "Child’s age", price: "Price", kind: "Event type", allDates: "All dates", allAges: "Any age", allPrices: "Any price", allKinds: "All events", today: "Today", weekend: "Weekend", week: "This week", free: "Free", paid: "Paid", years: "yrs", reset: "Reset" },
};

export default function AfishaFilters({ value, onChange }: { value: EventFilters; onChange: (value: EventFilters) => void }) {
  const { lang } = useLanguage();
  const ui = UI[lang];
  const active = value.date !== "all" || value.age || value.price || value.kind;
  const fields = [
    { key: "date" as const, label: ui.date, all: ui.allDates, options: ["today", "weekend", "week"].map(v => ({ value: v, label: ui[v as "today" | "weekend" | "week"] })) },
    { key: "age" as const, label: ui.age, all: ui.allAges, options: AGE_FILTERS.map(v => ({ value: v, label: `${v.replace("-", "–")} ${ui.years}` })) },
    { key: "price" as const, label: ui.price, all: ui.allPrices, options: [{ value: "free", label: ui.free }, { value: "paid", label: ui.paid }] },
    { key: "kind" as const, label: ui.kind, all: ui.allKinds, options: EVENT_KINDS.map(v => ({ value: v, label: KIND_LABELS[v][lang] })) },
  ];
  return (
    <section className="afisha-filters" aria-label={ui.filters}>
      <div className="flex items-center justify-between mb-4 min-h-8">
        <h2 className="flex items-center gap-2 text-base font-bold"><SlidersHorizontal size={18} className="text-primary" />{ui.filters}</h2>
        {active && <Button variant="ghost" size="sm" onClick={() => onChange(EMPTY_EVENT_FILTERS)}><X />{ui.reset}</Button>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {fields.map(field => <div key={field.key} className="min-w-0">
          <label id={`filter-${field.key}`} className="block mb-2 text-xs font-semibold text-muted-foreground">{field.label}</label>
          <Select value={value[field.key] || "all"} onValueChange={v => onChange({ ...value, [field.key]: v === "all" && field.key !== "date" ? null : v } as EventFilters)}>
            <SelectTrigger aria-labelledby={`filter-${field.key}`} className={value[field.key] && value[field.key] !== "all" ? "border-primary bg-primary/5 font-semibold" : ""}>
              {field.key === "date" && <CalendarDays size={14} className="shrink-0 text-primary mr-1" />}<SelectValue />
            </SelectTrigger>
            <SelectContent><SelectItem value="all">{field.all}</SelectItem>{field.options.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>)}
      </div>
    </section>
  );
}