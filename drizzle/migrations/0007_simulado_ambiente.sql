-- 0007_simulado_ambiente.sql
-- Ambiente de prova: deadline, comentário do professor, chat por questão

-- ── 1. Deadline e campos extras na tabela simulations ───────────────────────
ALTER TABLE public.simulations
  ADD COLUMN IF NOT EXISTS deadline_at         timestamptz,
  ADD COLUMN IF NOT EXISTS short_description   text,
  ADD COLUMN IF NOT EXISTS display_order       integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS image_key           text,
  ADD COLUMN IF NOT EXISTS short               text;

-- ── 2. Comentário do professor por questão ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.question_comments (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id     uuid NOT NULL REFERENCES public.simulation_questions(id) ON DELETE CASCADE,
  author_id       uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content         text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (question_id)   -- 1 comentário oficial por questão (do professor)
);
GRANT SELECT ON public.question_comments TO authenticated;
GRANT ALL    ON public.question_comments TO service_role;
ALTER TABLE public.question_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated reads comments after deadline"
  ON public.question_comments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.simulation_questions q
      JOIN public.simulations s ON s.id = q.simulation_id
      WHERE q.id = question_id
        AND (s.deadline_at IS NULL OR s.deadline_at < now())
    )
  );
CREATE POLICY "Staff inserts/updates comments"
  ON public.question_comments FOR ALL TO authenticated
  USING  (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

-- ── 3. Chat dos alunos por questão ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.question_chat (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.simulation_questions(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content     text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  created_at  timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.question_chat TO authenticated;
GRANT ALL            ON public.question_chat TO service_role;
ALTER TABLE public.question_chat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Chat visible after deadline"
  ON public.question_chat FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.simulation_questions q
      JOIN public.simulations s ON s.id = q.simulation_id
      WHERE q.id = question_id
        AND (s.deadline_at IS NULL OR s.deadline_at < now())
    )
  );
CREATE POLICY "Users post to chat after deadline"
  ON public.question_chat FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.simulation_questions q
      JOIN public.simulations s ON s.id = q.simulation_id
      WHERE q.id = question_id
        AND (s.deadline_at IS NULL OR s.deadline_at < now())
    )
  );

-- ── 4. Índices de performance ───────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_question_chat_question ON public.question_chat(question_id, created_at);
CREATE INDEX IF NOT EXISTS idx_simulation_questions_simulation ON public.simulation_questions(simulation_id, position);

-- ── 5. Selo C01 e ranking ───────────────────────────────────────────────────
-- Campo na tentativa: recebeu selo por ter enviado dentro do prazo
ALTER TABLE public.simulation_attempts
  ADD COLUMN IF NOT EXISTS seal_c01 boolean NOT NULL DEFAULT false;

-- View de ranking público (atualizada a cada submit)
CREATE OR REPLACE VIEW public.simulation_ranking AS
SELECT
  sa.simulation_id,
  sa.user_id,
  p.full_name,
  p.avatar_url,
  sa.score,
  sa.correct_count,
  sa.submitted_at,
  sa.seal_c01,
  RANK() OVER (
    PARTITION BY sa.simulation_id
    ORDER BY sa.score DESC, sa.correct_count DESC, sa.submitted_at ASC
  ) AS rank_position
FROM public.simulation_attempts sa
JOIN public.profiles p ON p.id = sa.user_id
WHERE sa.status = 'SUBMITTED'
  AND sa.submitted_at IS NOT NULL;

GRANT SELECT ON public.simulation_ranking TO authenticated;

-- Função auxiliar: submeter tentativa e calcular seal_c01 automaticamente
CREATE OR REPLACE FUNCTION public.submit_simulation_attempt(
  p_attempt_id    uuid,
  p_elapsed_secs  integer
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_sim_id    uuid;
  v_deadline  timestamptz;
  v_correct   integer;
  v_incorrect integer;
  v_annulled  integer;
  v_total     integer;
  v_score     numeric(5,2);
  v_seal      boolean;
BEGIN
  -- Garantir que a tentativa pertence ao usuário autenticado
  SELECT simulation_id INTO v_sim_id
    FROM simulation_attempts
   WHERE id = p_attempt_id AND user_id = auth.uid() AND status = 'IN_PROGRESS';
  IF NOT FOUND THEN RAISE EXCEPTION 'attempt_not_found'; END IF;

  -- Deadline do simulado
  SELECT deadline_at INTO v_deadline FROM simulations WHERE id = v_sim_id;

  -- Contagens a partir das respostas gravadas
  SELECT
    COUNT(*) FILTER (WHERE sa.selected_option = sq.correct_option AND sq.correct_option IS NOT NULL),
    COUNT(*) FILTER (WHERE sa.selected_option <> sq.correct_option AND sq.correct_option IS NOT NULL),
    COUNT(*) FILTER (WHERE sq.correct_option IS NULL)
  INTO v_correct, v_incorrect, v_annulled
  FROM simulation_answers sa
  JOIN simulation_questions sq ON sq.id = sa.question_id
  WHERE sa.attempt_id = p_attempt_id;

  v_total := GREATEST(v_correct + v_incorrect + v_annulled, 1);
  v_score := ROUND((v_correct::numeric / v_total) * 100, 2);
  v_seal  := (v_deadline IS NULL OR now() <= v_deadline);

  UPDATE simulation_attempts SET
    status         = 'SUBMITTED',
    submitted_at   = now(),
    elapsed_seconds = p_elapsed_secs,
    correct_count  = v_correct,
    incorrect_count= v_incorrect,
    annulled_count = v_annulled,
    score          = v_score,
    seal_c01       = v_seal
  WHERE id = p_attempt_id;
END;
$$;
