DROP POLICY "Admins view email unsubscribes" ON public.email_unsubscribes;
CREATE POLICY "Admins view email unsubscribes" ON public.email_unsubscribes
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));