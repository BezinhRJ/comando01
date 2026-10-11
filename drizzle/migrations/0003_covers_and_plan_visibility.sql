CREATE TABLE public.simulation_covers (
  simulation_key text PRIMARY KEY,
  cover_path text NOT NULL,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.simulation_covers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.simulation_covers TO authenticated;
GRANT ALL ON public.simulation_covers TO service_role;
ALTER TABLE public.simulation_covers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Simulation covers are public" ON public.simulation_covers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Staff manage simulation covers" ON public.simulation_covers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));

-- Personal plans visible only to owner
DROP POLICY "Authenticated users read published plans" ON public.study_plans;
CREATE POLICY "Authenticated users read published institutional plans" ON public.study_plans FOR SELECT TO authenticated
  USING (is_published AND owner_id IS NULL);

-- Institutional missions readable only with access
DROP POLICY "Authenticated users read missions" ON public.missions;
CREATE POLICY "Users read missions of accessible institutional plans" ON public.missions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id = missions.plan_id AND p.is_published AND p.owner_id IS NULL
    AND (p.access_level <> 'SPECIAL' OR EXISTS (SELECT 1 FROM public.plan_access a WHERE a.plan_id = p.id AND a.user_id = auth.uid() AND (a.expires_at IS NULL OR a.expires_at > now())))));

-- Storage policies for covers bucket
CREATE POLICY "Covers are public" ON storage.objects FOR SELECT USING (bucket_id = 'covers');
CREATE POLICY "Staff or plan owner upload covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'covers' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')
    OR ((storage.foldername(name))[1] = 'plans' AND EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id::text = (storage.foldername(name))[2] AND p.owner_id = auth.uid()))));
CREATE POLICY "Staff or plan owner update covers" ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'covers' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')
    OR ((storage.foldername(name))[1] = 'plans' AND EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id::text = (storage.foldername(name))[2] AND p.owner_id = auth.uid()))));
CREATE POLICY "Staff or plan owner delete covers" ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'covers' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')
    OR ((storage.foldername(name))[1] = 'plans' AND EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id::text = (storage.foldername(name))[2] AND p.owner_id = auth.uid()))));