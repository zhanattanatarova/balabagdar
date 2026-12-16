import { supabase } from "@/integrations/supabase/client";
import { instagramVideoUrl } from "./instagram";
import type { Tables } from "@/integrations/supabase/types";
export type Video = Tables<"videos"> & { coverSrc?: string; center?: { name_ru: string; name_kz: string | null; name_en: string | null } | null };
export type VideoScope = { city?: string; centerId?: string };
export function selectPublicVideos(rows: Video[], scope: VideoScope): Video[] {
  return rows.filter(row => row.is_published && instagramVideoUrl(row.instagram_url) && (scope.centerId ? row.center_id === scope.centerId : row.city === scope.city))
    .sort((a,b) => a.sort_order - b.sort_order || Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0,6);
}
/** Admin-only: signs any cover path directly (drafts and unsaved uploads included). */
export async function videoCover(path: string | null): Promise<string | undefined> {
  if (!path) return undefined;
  if (/^https:\/\//.test(path)) return path;
  const { data } = await supabase.storage.from("video-covers").createSignedUrl(path, 3600);
  return data?.signedUrl;
}
/** Guests have no storage access: the server signs covers of published videos only. */
async function publicCovers(rows: Video[]): Promise<Record<string, string>> {
  const covers: Record<string, string> = {};
  const stored: string[] = [];
  for (const row of rows) {
    if (!row.cover_url) continue;
    if (/^https:\/\//.test(row.cover_url)) covers[row.id] = row.cover_url; else stored.push(row.id);
  }
  if (!stored.length) return covers;
  const { data, error } = await supabase.functions.invoke("video-covers", { body: { ids: stored } });
  if (error) return covers;
  return { ...covers, ...((data?.covers || {}) as Record<string, string>) };
}
export async function loadPublicVideos(scope: VideoScope): Promise<Video[]> {
  let query = supabase.from("videos").select("*, center:clubs(name_ru,name_kz,name_en)").eq("is_published",true);
  query = scope.centerId ? query.eq("center_id",scope.centerId) : query.eq("city",scope.city || "");
  const { data,error } = await query.order("sort_order").order("created_at",{ascending:false}).limit(6);
  if (error) throw error;
  const rows = selectPublicVideos((data || []) as Video[],scope);
  const covers = await publicCovers(rows);
  return rows.map(row => ({...row, coverSrc: covers[row.id]}));
}
