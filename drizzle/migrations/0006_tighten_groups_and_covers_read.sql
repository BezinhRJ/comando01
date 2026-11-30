DROP POLICY IF EXISTS "Authenticated users read groups" ON public.groups;
CREATE POLICY "Members and staff read groups" ON public.groups FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.group_members gm WHERE gm.group_id = groups.id AND gm.user_id = auth.uid()));

DROP POLICY IF EXISTS "Covers are public" ON storage.objects;
CREATE POLICY "Public catalog covers are readable" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'covers' AND (storage.foldername(name))[1] IN ('shop','simulations'));
CREATE POLICY "Plan covers readable by allowed users" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'covers' AND (storage.foldername(name))[1] = 'plans' AND EXISTS (
  SELECT 1 FROM public.study_plans p WHERE p.id::text = (storage.foldername(objects.name))[2]
  AND (p.owner_id IS NULL OR p.owner_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'))));