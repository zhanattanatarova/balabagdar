import { supabase } from "@/integrations/supabase/client";

/** Fetch all city matches so filters never operate on a truncated first page. */
export async function fetchCatalog(city: string, search = "") {
  const clubs: any[] = [];
  const text = search.trim().replace(/[(),%_\\"]/g, " ").trim();
  for (let from = 0; ; from += 500) {
    let query = supabase.from("clubs").select("*").eq("city", city).eq("is_active", true).order("id").range(from, from + 499);
    if (text) query = query.or(["name_ru", "name_kz", "name_en", "address", "description_ru", "description_kz", "description_en"].map(key => `${key}.ilike.%${text}%`).join(","));
    const { data, error } = await query;
    if (error) throw error;
    clubs.push(...(data || []));
    if (!data || data.length < 500) return clubs;
  }
}
