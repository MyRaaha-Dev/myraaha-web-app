
-- 1) Subjects the user wanted to take but couldn't
CREATE TABLE public.user_missed_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_name TEXT NOT NULL,
  reason TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_user_missed_subjects_user ON public.user_missed_subjects(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_missed_subjects TO authenticated;
GRANT ALL ON public.user_missed_subjects TO service_role;
ALTER TABLE public.user_missed_subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own missed subjects"
  ON public.user_missed_subjects FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_user_missed_subjects_updated_at
  BEFORE UPDATE ON public.user_missed_subjects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2) Subjects that specifically interest the user
CREATE TABLE public.user_favorite_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_name TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, subject_name)
);
CREATE INDEX idx_user_favorite_subjects_user ON public.user_favorite_subjects(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_favorite_subjects TO authenticated;
GRANT ALL ON public.user_favorite_subjects TO service_role;
ALTER TABLE public.user_favorite_subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own favorite subjects"
  ON public.user_favorite_subjects FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_user_favorite_subjects_updated_at
  BEFORE UPDATE ON public.user_favorite_subjects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) Marks from the Questions Preview screen ("Mark for review")
CREATE TABLE public.user_onboarding_review_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  section_id INTEGER NOT NULL,
  question_key TEXT NOT NULL,
  question_number INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, question_key)
);
CREATE INDEX idx_user_onboarding_review_marks_user ON public.user_onboarding_review_marks(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_onboarding_review_marks TO authenticated;
GRANT ALL ON public.user_onboarding_review_marks TO service_role;
ALTER TABLE public.user_onboarding_review_marks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own review marks"
  ON public.user_onboarding_review_marks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_user_onboarding_review_marks_updated_at
  BEFORE UPDATE ON public.user_onboarding_review_marks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
