CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  paid_reg RECORD;
  new_status text;
  new_until DATE;
  display text; parsed_first text; parsed_last text;
BEGIN
  SELECT location INTO paid_reg FROM public.session_registrations
   WHERE LOWER(email) = LOWER(NEW.email) AND session_label = 'winter-spring-2027' AND payment_status = 'paid'
   ORDER BY created_at DESC
   LIMIT 1;
  IF paid_reg IS NOT NULL THEN
    new_status := 'active'; new_until := DATE '2027-05-20';
  ELSE
    new_status := 'inactive'; new_until := NULL;
  END IF;
  INSERT INTO public.profiles (user_id, display_name, location, status, active_until)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    COALESCE(paid_reg.location, NEW.raw_user_meta_data->>'location'),
    new_status, new_until
  );
  IF NOT EXISTS (SELECT 1 FROM public.members WHERE LOWER(email) = LOWER(NEW.email)) THEN
    display := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'display_name'), ''), split_part(NEW.email, '@', 1));
    IF position(' ' IN display) > 0 THEN
      parsed_first := split_part(display, ' ', 1);
      parsed_last := TRIM(substring(display FROM position(' ' IN display) + 1));
    ELSE
      parsed_first := display; parsed_last := '';
    END IF;
    INSERT INTO public.members (first_name, last_name, email, location, status, joined)
    VALUES (parsed_first, parsed_last, NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'location', ''),
      CASE WHEN new_status = 'active' THEN 'ACTIVE' ELSE 'PROSPECT' END,
      CURRENT_DATE);
  END IF;
  RETURN NEW;
END;
$$;