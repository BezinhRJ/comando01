DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users read own roles" ON public.user_roles
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage roles" ON public.user_roles
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.study_plans
  ADD COLUMN category text NOT NULL DEFAULT 'Institucional',
  ADD COLUMN cover_path text,
  ADD COLUMN access_level text NOT NULL DEFAULT 'FREE',
  ADD COLUMN owner_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD COLUMN source_plan_id uuid REFERENCES public.study_plans(id) ON DELETE SET NULL,
  ADD COLUMN review_threshold integer NOT NULL DEFAULT 60,
  ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.study_plans ADD CONSTRAINT study_plans_access_level_check CHECK (access_level IN ('FREE', 'SPECIAL', 'PRIVATE'));
ALTER TABLE public.study_plans ADD CONSTRAINT study_plans_review_threshold_check CHECK (review_threshold BETWEEN 0 AND 100);

ALTER TABLE public.missions
  ADD COLUMN sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN doctrine text[] NOT NULL DEFAULT '{}',
  ADD COLUMN attention text,
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.mission_progress
  ADD COLUMN studied_minutes integer NOT NULL DEFAULT 0;

CREATE TABLE public.plan_activations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.study_plans(id) ON DELETE CASCADE,
  start_date date NOT NULL DEFAULT current_date,
  target_date date,
  active boolean NOT NULL DEFAULT true,
  daily_hours numeric(4,1) NOT NULL DEFAULT 3,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, plan_id),
  CONSTRAINT plan_activations_daily_hours_check CHECK (daily_hours > 0 AND daily_hours <= 24)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_activations TO authenticated;
GRANT ALL ON public.plan_activations TO service_role;
ALTER TABLE public.plan_activations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own plan activations" ON public.plan_activations
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Staff read plan activations" ON public.plan_activations
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TABLE public.plan_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.study_plans(id) ON DELETE CASCADE,
  granted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, plan_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_access TO authenticated;
GRANT ALL ON public.plan_access TO service_role;
ALTER TABLE public.plan_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own plan access" ON public.plan_access
FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins manage plan access" ON public.plan_access
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.mission_source_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mission_id uuid NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  source_index integer NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, mission_id, source_index),
  CONSTRAINT mission_source_progress_index_check CHECK (source_index >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mission_source_progress TO authenticated;
GRANT ALL ON public.mission_source_progress TO service_role;
ALTER TABLE public.mission_source_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mission source progress" ON public.mission_source_progress
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Staff read mission source progress" ON public.mission_source_progress
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TABLE public.mission_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mission_id uuid NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  note text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, mission_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mission_notes TO authenticated;
GRANT ALL ON public.mission_notes TO service_role;
ALTER TABLE public.mission_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mission notes" ON public.mission_notes
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.mission_calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.study_plans(id) ON DELETE CASCADE,
  mission_id uuid REFERENCES public.missions(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  scheduled_date date NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  is_review boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mission_calendar_events TO authenticated;
GRANT ALL ON public.mission_calendar_events TO service_role;
ALTER TABLE public.mission_calendar_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own mission calendar" ON public.mission_calendar_events
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Staff read mission calendar" ON public.mission_calendar_events
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));
CREATE INDEX mission_calendar_events_user_date_idx ON public.mission_calendar_events(user_id, scheduled_date);

CREATE TABLE public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.study_plans(id) ON DELETE CASCADE,
  mission_id uuid NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  calendar_event_id uuid REFERENCES public.mission_calendar_events(id) ON DELETE SET NULL,
  studied_seconds integer NOT NULL DEFAULT 0,
  questions integer NOT NULL DEFAULT 0,
  correct_answers integer NOT NULL DEFAULT 0,
  accuracy numeric(5,2),
  studied_on date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT study_sessions_seconds_check CHECK (studied_seconds >= 0),
  CONSTRAINT study_sessions_questions_check CHECK (questions >= 0),
  CONSTRAINT study_sessions_correct_check CHECK (correct_answers >= 0 AND correct_answers <= questions),
  CONSTRAINT study_sessions_accuracy_check CHECK (accuracy IS NULL OR (accuracy >= 0 AND accuracy <= 100))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions TO authenticated;
GRANT ALL ON public.study_sessions TO service_role;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own study sessions" ON public.study_sessions
FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Staff read study sessions" ON public.study_sessions
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));
CREATE INDEX study_sessions_user_plan_idx ON public.study_sessions(user_id, plan_id, studied_on);

CREATE POLICY "Owners read own plans" ON public.study_plans
FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Users create personal plans" ON public.study_plans
FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND access_level = 'PRIVATE');
CREATE POLICY "Owners update own plans" ON public.study_plans
FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid() AND access_level = 'PRIVATE');
CREATE POLICY "Owners delete own plans" ON public.study_plans
FOR DELETE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Staff manage all plans" ON public.study_plans
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Owners read missions in own plans" ON public.missions
FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id = plan_id AND p.owner_id = auth.uid()));
CREATE POLICY "Owners manage missions in own plans" ON public.missions
FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id = plan_id AND p.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.study_plans p WHERE p.id = plan_id AND p.owner_id = auth.uid()));
CREATE POLICY "Staff manage all missions" ON public.missions
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Staff manage subjects" ON public.subjects
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Staff read all mission progress" ON public.mission_progress
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));
