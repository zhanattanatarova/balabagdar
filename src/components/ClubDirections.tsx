import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import creativity from "@/assets/category-creativity.jpg";
import sport from "@/assets/category-sport.jpg";
import development from "@/assets/category-development.jpg";
import speech from "@/assets/category-speech.jpg";
import dance from "@/assets/category-dance.jpg";
import robotics from "@/assets/category-robotics.jpg";

const directions = [{ id: "creativity", image: creativity }, { id: "sport", image: sport }, { id: "development", image: development }, { id: "speech", image: speech }, { id: "dance", image: dance }, { id: "robotics", image: robotics }] as const;
export default function ClubDirections({ city }: { city: string }) {
  const { lang, t } = useLanguage();
  return <section className="category-section px-4 my-7" aria-label={lang === "ru" ? "Направления кружков" : lang === "kz" ? "Үйірме бағыттары" : "Club categories"}>
    <div className="flex items-center justify-between gap-2 mb-4"><h2 className="text-lg font-bold">{lang === "ru" ? "Направления кружков" : lang === "kz" ? "Үйірме бағыттары" : "Club categories"}</h2><Button variant="link" size="sm" asChild><Link to="/clubs">{lang === "ru" ? "Все" : lang === "kz" ? "Барлығы" : "All"}<ArrowRight /></Link></Button></div>
    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">{directions.map(d => <Link className="cat-card" key={d.id} to={`/search?${new URLSearchParams({ cat: d.id, city })}`}><img src={d.image} alt="" loading="lazy" className="cat-card-img object-cover" /><span className="category-label">{t(`cat.${d.id}`)}</span></Link>)}</div>
  </section>;
}