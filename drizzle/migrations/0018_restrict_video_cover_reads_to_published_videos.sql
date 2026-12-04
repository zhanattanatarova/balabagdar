DROP POLICY video_covers_read ON storage.objects;
CREATE POLICY video_covers_read ON storage.objects FOR SELECT TO anon, authenticated
USING (
 bucket_id = 'video-covers'
 AND EXISTS (
   SELECT 1 FROM public.videos v
   WHERE v.is_published = true AND v.cover_url = storage.objects.name
 )
);
CREATE POLICY video_covers_admin_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'video-covers' AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
COMMENT ON POLICY video_covers_read ON storage.objects IS 'Public access only to exact cover paths referenced by published videos; drafts and unused uploads are not public.';