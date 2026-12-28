CREATE POLICY "Users can read own quiz attempts"
ON public.quiz_attempts
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);
