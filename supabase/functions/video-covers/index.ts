import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Public by design: returns short-lived links only for covers of videos that are published.
const Body = z.object({ ids: z.array(z.string().uuid()).min(1).max(12) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await supabase.from("videos").select("id, cover_url")
      .in("id", parsed.data.ids).eq("is_published", true).not("cover_url", "is", null);
    if (error) throw new Error(error.message);
    const rows = (data || []).filter((row) => row.cover_url && !/^https?:\/\//.test(row.cover_url));
    const covers: Record<string, string> = {};
    if (rows.length) {
      const { data: signed, error: signError } = await supabase.storage.from("video-covers")
        .createSignedUrls(rows.map((row) => row.cover_url as string), 3600);
      if (signError) throw new Error(signError.message);
      rows.forEach((row, i) => { const url = signed?.[i]?.signedUrl; if (url) covers[row.id] = url; });
    }
    return json({ covers });
  } catch (error) {
    console.error("video-covers error:", (error as Error).message);
    return json({ error: "Internal error" }, 500);
  }
});
