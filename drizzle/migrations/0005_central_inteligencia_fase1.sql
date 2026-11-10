CREATE TABLE public.cv_folders (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, parent_id uuid REFERENCES public.cv_folders(id) ON DELETE CASCADE, name text NOT NULL, position integer NOT NULL DEFAULT 0, is_inbox boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_notes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, folder_id uuid REFERENCES public.cv_folders(id) ON DELETE SET NULL, code text NOT NULL DEFAULT '', title text NOT NULL DEFAULT 'Sem título', content text NOT NULL DEFAULT '', subject text, board text, career text, status text NOT NULL DEFAULT 'rascunho', tags text[] NOT NULL DEFAULT '{}', properties jsonb NOT NULL DEFAULT '{}', pinned boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), search tsvector GENERATED ALWAYS AS (to_tsvector('portuguese', coalesce(title,'') || ' ' || coalesce(content,''))) STORED);
CREATE INDEX cv_notes_user_idx ON public.cv_notes(user_id, updated_at DESC);
CREATE INDEX cv_notes_search_idx ON public.cv_notes USING gin(search);
CREATE TABLE public.cv_links (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, source_id uuid NOT NULL REFERENCES public.cv_notes(id) ON DELETE CASCADE, target_id uuid REFERENCES public.cv_notes(id) ON DELETE CASCADE, target_title text NOT NULL, kind text NOT NULL DEFAULT 'link', created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX cv_links_target_idx ON public.cv_links(target_id);
CREATE TABLE public.cv_versions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, note_id uuid NOT NULL REFERENCES public.cv_notes(id) ON DELETE CASCADE, title text NOT NULL, content text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_templates (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, name text NOT NULL, content text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_canvases (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, title text NOT NULL, data jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, note_id uuid NOT NULL REFERENCES public.cv_notes(id) ON DELETE CASCADE, ease numeric NOT NULL DEFAULT 2.5, interval_days integer NOT NULL DEFAULT 0, repetitions integer NOT NULL DEFAULT 0, due_on date NOT NULL DEFAULT current_date, UNIQUE(user_id, note_id));
CREATE TABLE public.cv_onboarding (user_id uuid PRIMARY KEY, steps jsonb NOT NULL DEFAULT '{}', completed_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_modules (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, title text NOT NULL, description text NOT NULL DEFAULT '', is_published boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.cv_module_access (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, module_id uuid NOT NULL REFERENCES public.cv_modules(id) ON DELETE CASCADE, expires_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id, module_id));
CREATE TABLE public.cv_module_notes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), module_id uuid NOT NULL REFERENCES public.cv_modules(id) ON DELETE CASCADE, code text NOT NULL, title text NOT NULL, content text NOT NULL DEFAULT '', position integer NOT NULL DEFAULT 0);
CREATE TABLE public.cv_module_links (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), source_id uuid NOT NULL REFERENCES public.cv_module_notes(id) ON DELETE CASCADE, target_id uuid REFERENCES public.cv_module_notes(id) ON DELETE CASCADE, target_title text NOT NULL);

CREATE OR REPLACE FUNCTION public.cv_has_module(_module_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.cv_module_access a WHERE a.module_id=_module_id AND a.user_id=auth.uid() AND (a.expires_at IS NULL OR a.expires_at>now())) $$;
REVOKE EXECUTE ON FUNCTION public.cv_has_module(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cv_has_module(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cv_note_code() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE p text; n int;
BEGIN
  IF NEW.code IS NULL OR NEW.code = '' THEN
    p := upper(left(regexp_replace(coalesce(NULLIF(NEW.subject,''),'DOS'),'[^A-Za-z]','','g') || 'XXX',3));
    SELECT count(*)+1 INTO n FROM public.cv_notes WHERE user_id = NEW.user_id;
    NEW.code := p || '-' || lpad(n::text,4,'0');
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER cv_notes_code BEFORE INSERT OR UPDATE ON public.cv_notes FOR EACH ROW EXECUTE FUNCTION public.cv_note_code();

DO $$ DECLARE t text; BEGIN
FOREACH t IN ARRAY ARRAY['cv_folders','cv_notes','cv_links','cv_versions','cv_templates','cv_canvases','cv_reviews','cv_onboarding'] LOOP
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
  EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  EXECUTE format('CREATE POLICY "owner all" ON public.%I FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)', t);
END LOOP;
FOREACH t IN ARRAY ARRAY['cv_modules','cv_module_access','cv_module_notes','cv_module_links'] LOOP
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
  EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  EXECUTE format('CREATE POLICY "admin all" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''))', t);
END LOOP; END $$;
CREATE POLICY "read published" ON public.cv_modules FOR SELECT TO authenticated USING (is_published);
CREATE POLICY "read own access" ON public.cv_module_access FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "read granted notes" ON public.cv_module_notes FOR SELECT TO authenticated USING (public.cv_has_module(module_id));
CREATE POLICY "read granted links" ON public.cv_module_links FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.cv_module_notes n WHERE n.id = source_id AND public.cv_has_module(n.module_id)));