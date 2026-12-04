CREATE TABLE public.videos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 instagram_url text NOT NULL CHECK (instagram_url ~ '^https://(www\.)?instagram\.com/(reel|reels|p)/[A-Za-z0-9_-]+/?([?].*)?$'),
 cover_url text,
 title text,
 center_id uuid REFERENCES public.clubs(id) ON DELETE SET NULL,
 city text NOT NULL,
 is_published boolean NOT NULL DEFAULT true,
 sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.videos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.videos TO authenticated;
GRANT ALL ON public.videos TO service_role;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY videos_public_read ON public.videos FOR SELECT TO anon USING (is_published);
CREATE POLICY videos_authenticated_read ON public.videos FOR SELECT TO authenticated USING (is_published OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY videos_admin_insert ON public.videos FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY videos_admin_update ON public.videos FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY videos_admin_delete ON public.videos FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX videos_city_feed_idx ON public.videos(city, sort_order, created_at DESC) WHERE is_published;
CREATE INDEX videos_center_feed_idx ON public.videos(center_id, sort_order, created_at DESC) WHERE is_published;
CREATE POLICY video_covers_admin_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'video-covers' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_covers_admin_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'video-covers' AND (select public.has_role((select auth.uid()), 'admin'))) WITH CHECK (bucket_id = 'video-covers' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_covers_admin_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'video-covers' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY video_covers_read ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'video-covers');