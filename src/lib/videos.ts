import { supabase } from "@/integrations/supabase/client";
import { instagramVideoUrl } from "./instagram";
import type { Tables } from "@/integrations/supabase/types";
export type Video = Tables<"videos"> & { coverSrc?: string; center?: { name_ru: string; name_kz: string | null; name_en: string | null } | null };
export type VideoScope = { city?: string; centerId?: string };
export function selectPublicVideos(rows: Video[], scope: VideoScope): Video[] {
  return rows.filter(row => row.is_published && instagramVideoUrl(row.instagram_url) && (scope.centerId ? row.center_id === scope.centerId : row.city === scope.city))
    .sort((a,b) => a.sort_order - b.sort_order || Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0,6);
}
export async function videoCover(path: string | null): Promise<string | undefined> {
  if (!path) return undefined;
  if (/^https:\/\//.test(path)) return path;
  const { data } = await supabase.storage.from("video-covers").createSignedUrl(path, 3600);
  return data?.signedUrl;
}
export async function loadPublicVideos(scope: VideoScope): Promise<Video[]> {
  let query = supabase.from("videos").select("*, center:clubs(name_ru,name_kz,name_en)").eq("is_published",true);
  query = scope.centerId ? query.eq("center_id",scope.centerId) : query.eq("city",scope.city || "");
  const { data,error } = await query.order("sort_order").order("created_at",{ascending:false}).limit(6);
  if (error) throw error;
  return Promise.all(selectPublicVideos((data || []) as Video[],scope).map(async row => ({...row, coverSrc: await videoCover(row.cover_url)})));
}
