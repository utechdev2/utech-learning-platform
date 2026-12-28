-- UTECH LMS live security hardening
-- Run against project apcumwboaexfrnltomwp.

-- Remove broad API grants before adding the minimum required privileges.
REVOKE ALL PRIVILEGES ON TABLE
  public.profiles,
  public.courses,
  public.lessons,
  public.lesson_progress,
  public.quiz_attempts,
  public.certificates,
  public.labs,
  public.lab_attempts
FROM PUBLIC, anon, authenticated;

-- Profiles: users can read profiles allowed by RLS and edit presentation fields only.
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url) ON public.profiles TO authenticated;

-- Course catalogue and staff authoring remain protected by their existing RLS policies.
GRANT SELECT ON public.courses TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.courses TO authenticated;

-- Deliberately exclude quiz_answer from all direct API reads.
GRANT SELECT (
  id, course_id, slug, title, summary, points, quiz_question, quiz_options,
  position, published, created_at, updated_at, content, access_tier
) ON public.lessons TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.lessons TO authenticated;

GRANT SELECT ON public.labs TO anon, authenticated;

-- Progress remains user-managed, with ownership enforced by the existing ALL policy.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_progress TO authenticated;

-- Attempt history is read-only to learners. Only trusted server-side code records scores.
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT SELECT ON public.lab_attempts TO authenticated;

-- Public certificate verification remains read-only.
GRANT SELECT ON public.certificates TO anon, authenticated;

-- Remove direct learner writes to official attempt records.
DROP POLICY IF EXISTS "Users can manage own quiz attempts" ON public.quiz_attempts;
DROP POLICY IF EXISTS "Users can insert their lab attempts" ON public.lab_attempts;
DROP POLICY IF EXISTS "Users can update their lab attempts" ON public.lab_attempts;

-- Quiz evaluation and persistence happen in one trusted database function.
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_course_slug text,
  p_lesson_slug text,
  p_selected_answer integer
)
RETURNS TABLE (score integer, correct_answer integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_user_id uuid;
  v_correct_answer integer;
  v_options jsonb;
  v_score integer;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_selected_answer IS NULL OR p_selected_answer < 0 THEN
    RAISE EXCEPTION 'Invalid answer';
  END IF;

  SELECT l.quiz_answer, l.quiz_options
    INTO v_correct_answer, v_options
  FROM public.lessons AS l
  JOIN public.courses AS c ON c.id = l.course_id
  WHERE c.slug = p_course_slug
    AND l.slug = p_lesson_slug
    AND c.published = true
    AND l.published = true
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Published lesson not found';
  END IF;

  IF pg_catalog.jsonb_typeof(v_options) IS DISTINCT FROM 'array'
    OR p_selected_answer >= pg_catalog.jsonb_array_length(v_options) THEN
    RAISE EXCEPTION 'Invalid answer';
  END IF;

  v_score := CASE WHEN p_selected_answer = v_correct_answer THEN 100 ELSE 0 END;

  INSERT INTO public.quiz_attempts (user_id, course_slug, lesson_slug, score)
  VALUES (v_user_id, p_course_slug, p_lesson_slug, v_score);

  RETURN QUERY SELECT v_score, v_correct_answer;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_quiz_attempt(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(text, text, integer) TO authenticated;

-- Pin SECURITY DEFINER helpers to a safe search path; their table/function references
-- are schema-qualified in the function bodies.
ALTER FUNCTION private.is_admin() SET search_path = pg_catalog;
ALTER FUNCTION private.is_staff() SET search_path = pg_catalog;
