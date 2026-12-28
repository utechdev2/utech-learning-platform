-- Staff-only access to lesson answer keys. See live migration lms_staff_quiz_authoring_access.
-- Staff-only access to answer keys for the lesson authoring workspace.
CREATE OR REPLACE FUNCTION public.get_lesson_quiz_answer(p_lesson_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_answer integer;
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_staff() THEN
    RAISE EXCEPTION 'Staff access required';
  END IF;

  SELECT l.quiz_answer INTO v_answer
  FROM public.lessons AS l
  WHERE l.id = p_lesson_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'Lesson not found'; END IF;
  RETURN v_answer;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_course_lesson_quiz_answers(p_course_ids uuid[])
RETURNS TABLE (course_id uuid, lesson_id uuid, quiz_answer integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_staff() THEN
    RAISE EXCEPTION 'Staff access required';
  END IF;

  RETURN QUERY
  SELECT l.course_id, l.id, l.quiz_answer
  FROM public.lessons AS l
  WHERE l.course_id = ANY(p_course_ids);
END;
$function$;

REVOKE ALL ON FUNCTION public.get_lesson_quiz_answer(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_course_lesson_quiz_answers(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_lesson_quiz_answer(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_course_lesson_quiz_answers(uuid[]) TO authenticated;
