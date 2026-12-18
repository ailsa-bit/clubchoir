CREATE OR REPLACE FUNCTION public.activate_on_paid_registration()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  target_user_id uuid;
  until_date date := CASE WHEN NEW.session_label = 'winter-spring-2027' THEN DATE '2027-05-20' ELSE DATE '2026-12-10' END;
BEGIN
  IF NEW.payment_status = 'paid' AND (TG_OP = 'INSERT' OR OLD.payment_status IS DISTINCT FROM 'paid') THEN
    SELECT id INTO target_user_id FROM auth.users WHERE LOWER(email) = LOWER(NEW.email) LIMIT 1;
    IF target_user_id IS NOT NULL THEN
      UPDATE public.profiles
         SET status = 'active',
             active_until = GREATEST(COALESCE(active_until, until_date), until_date)
       WHERE user_id = target_user_id;
    END IF;
    UPDATE public.members
       SET status = 'ACTIVE', payment_status = 'paid'
     WHERE LOWER(email) = LOWER(NEW.email) AND archived_at IS NULL;
  ELSIF TG_OP = 'UPDATE' AND OLD.payment_status = 'paid' AND NEW.session_label = 'winter-spring-2027' THEN
    -- Current-session payment was undone: the linked member record follows.
    UPDATE public.members
       SET payment_status = NEW.payment_status
     WHERE archived_at IS NULL
       AND LOWER(TRIM(payment_status)) = 'paid'
       AND (id = NEW.member_id OR (NEW.member_id IS NULL AND LOWER(email) = LOWER(NEW.email)));
    -- ...and the account returns to pending, unless another paid current-session
    -- registration shares the email or the account belongs to an administrator.
    IF NOT EXISTS (
      SELECT 1 FROM public.session_registrations r
       WHERE r.session_label = 'winter-spring-2027' AND r.payment_status = 'paid'
         AND r.id <> NEW.id AND LOWER(r.email) = LOWER(NEW.email)
    ) THEN
      UPDATE public.profiles p
         SET status = 'inactive', active_until = NULL
        FROM auth.users u
       WHERE u.id = p.user_id
         AND LOWER(u.email) = LOWER(NEW.email)
         AND NOT public.has_role(u.id, 'admin'::app_role);
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;