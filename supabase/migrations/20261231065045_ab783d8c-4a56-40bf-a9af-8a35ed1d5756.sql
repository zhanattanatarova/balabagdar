DROP POLICY IF EXISTS "Club owners can read own club media" ON storage.objects;

ALTER POLICY "Club owners and admins can update own club media"
ON storage.objects
USING (
  bucket_id = 'club-media'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = (SELECT auth.uid()) AND user_roles.role = ANY (ARRAY['admin'::public.app_role, 'club_owner'::public.app_role]))
    OR EXISTS (SELECT 1 FROM public.clubs WHERE clubs.user_id = (SELECT auth.uid()))
  )
)
WITH CHECK (
  bucket_id = 'club-media'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = (SELECT auth.uid()) AND user_roles.role = ANY (ARRAY['admin'::public.app_role, 'club_owner'::public.app_role]))
    OR EXISTS (SELECT 1 FROM public.clubs WHERE clubs.user_id = (SELECT auth.uid()))
  )
);