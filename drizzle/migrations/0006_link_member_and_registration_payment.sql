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
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.sync_registration_on_member_unpaid()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF LOWER(TRIM(COALESCE(OLD.payment_status, ''))) = 'paid'
     AND LOWER(TRIM(COALESCE(NEW.payment_status, ''))) <> 'paid' THEN
    UPDATE public.session_registrations
       SET payment_status = 'unpaid', amount_paid = NULL
     WHERE session_label = 'winter-spring-2027'
       AND payment_status = 'paid'
       AND (member_id = NEW.id
            OR (member_id IS NULL
                AND LOWER(email) = LOWER(NEW.email)
                AND LOWER(first_name) = LOWER(NEW.first_name)
                AND LOWER(last_name) = LOWER(NEW.last_name)));
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.sync_registration_on_member_unpaid() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS sync_registration_on_member_unpaid ON public.members;
CREATE TRIGGER sync_registration_on_member_unpaid
AFTER UPDATE OF payment_status ON public.members
FOR EACH ROW EXECUTE FUNCTION public.sync_registration_on_member_unpaid();