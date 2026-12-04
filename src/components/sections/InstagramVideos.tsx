import { useEffect, useState } from "react";
import { ArrowUpRight, Instagram, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { BALAHUB_INSTAGRAM_URL, instagramVideoUrl } from "@/lib/instagram";
import { loadPublicVideos, type Video } from "@/lib/videos";
import { safeImageUrl } from "@/lib/safeUrl";
export default function InstagramVideos({city,centerId}: {city?: string; centerId?: string}) {
 const {lang,tField} = useLanguage();
 const [rows,setRows] = useState<Video[]>([]);
 useEffect(() => { let active=true; setRows([]); loadPublicVideos({city,centerId}).then(data => {if(active)setRows(data);}).catch(() => {if(active)setRows([]);}); return () => {active=false;}; },[city,centerId]);
 if(!rows.length)return null;
 const title = centerId ? {ru:"Видео о центре",kz:"Орталық туралы бейнелер",en:"Center videos"}[lang] : {ru:"BalaHub в Instagram",kz:"BalaHub Instagram-да",en:"BalaHub on Instagram"}[lang];
 return <section className="px-4 mt-8" aria-label={title}>
  <div className="flex items-center justify-between gap-3 mb-4 flex-wrap"><h2 className="section-title">{title}</h2><Button asChild variant="link" size="sm" className="px-0"><a href={BALAHUB_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{{ru:"Смотреть все в Instagram",kz:"Instagram-да бәрін көру",en:"View all on Instagram"}[lang]}<ArrowUpRight /></a></Button></div>
  <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-none">
   {rows.map(row => <a key={row.id} href={instagramVideoUrl(row.instagram_url) || BALAHUB_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="group shrink-0 snap-start w-40 sm:w-44 rounded-lg border border-border overflow-hidden bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={row.title || "Instagram"}>
    <div className="relative aspect-[9/16] bg-muted overflow-hidden">{safeImageUrl(row.coverSrc) ? <img src={safeImageUrl(row.coverSrc)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform group-hover:scale-105" /> : <div className="h-full flex items-center justify-center"><Instagram className="text-muted-foreground" size={40} /></div>}<span className="absolute inset-0 flex items-center justify-center"><span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><Play size={22} fill="currentColor" /></span></span></div>
    {(row.title || row.center) && <div className="p-3">{row.title && <p className="text-sm font-semibold line-clamp-2">{row.title}</p>}{row.center && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tField(row.center.name_ru,row.center.name_kz,row.center.name_en)}</p>}</div>}
   </a>)}
  </div>
 </section>;
}
