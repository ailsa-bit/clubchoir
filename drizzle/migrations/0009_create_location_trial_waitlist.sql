CREATE TABLE public.trial_waitlist_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_label text NOT NULL,
  registration_id uuid REFERENCES public.session_registrations(id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  location text NOT NULL,
  source text NOT NULL DEFAULT 'manual',
  notes text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  added_by uuid,
  removed_at timestamp with time zone,
  removed_by uuid,
  CONSTRAINT trial_waitlist_first_name_length CHECK (length(btrim(first_name)) BETWEEN 1 AND 100),
  CONSTRAINT trial_waitlist_last_name_length CHECK (length(btrim(last_name)) BETWEEN 1 AND 100),
  CONSTRAINT trial_waitlist_email_length CHECK (length(btrim(email)) BETWEEN 3 AND 254),
  CONSTRAINT trial_waitlist_location_valid CHECK (location IN ('Montreal', 'Hudson', 'Saint-Hubert', 'Pointe-Claire')),
  CONSTRAINT trial_waitlist_source_valid CHECK (source IN ('manual', 'registration')),
  CONSTRAINT trial_waitlist_notes_length CHECK (length(notes) <= 2000)
);

GRANT SELECT ON public.trial_waitlist_entries TO authenticated;
GRANT ALL ON public.trial_waitlist_entries TO service_role;

ALTER TABLE public.trial_waitlist_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Administrators can view trial waitlist entries"
ON public.trial_waitlist_entries FOR SELECT TO authenticated
USING (public.has_role((select auth.uid()), 'admin'));

CREATE UNIQUE INDEX trial_waitlist_one_active_email_per_location_idx
ON public.trial_waitlist_entries (session_label, location, lower(email))
WHERE removed_at IS NULL;

CREATE INDEX trial_waitlist_queue_order_idx
ON public.trial_waitlist_entries (session_label, location, created_at, id)
WHERE removed_at IS NULL;

CREATE INDEX trial_waitlist_registration_id_idx
ON public.trial_waitlist_entries (registration_id);

CREATE OR REPLACE FUNCTION public.add_trial_waitlist_entry(
  _first_name text,
  _last_name text,
  _email text,
  _location text,
  _notes text DEFAULT NULL,
  _registration_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  entry_id uuid;
  clean_first_name text := btrim(coalesce(_first_name, ''));
  clean_last_name text := btrim(coalesce(_last_name, ''));
  clean_email text := lower(btrim(coalesce(_email, '')));
  clean_notes text := btrim(coalesce(_notes, ''));
  linked_registration public.session_registrations%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  IF length(clean_first_name) NOT BETWEEN 1 AND 100 OR length(clean_last_name) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'First and last names are required and must be 100 characters or fewer' USING ERRCODE = '22023';
  END IF;
  IF length(clean_email) > 254 OR clean_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
    RAISE EXCEPTION 'Enter a valid email address' USING ERRCODE = '22023';
  END IF;
  IF _location NOT IN ('Montreal', 'Hudson', 'Saint-Hubert', 'Pointe-Claire') THEN
    RAISE EXCEPTION 'Choose a valid choir location' USING ERRCODE = '22023';
  END IF;
  IF length(clean_notes) > 2000 THEN
    RAISE EXCEPTION 'Notes must be 2000 characters or fewer' USING ERRCODE = '22023';
  END IF;

  IF _registration_id IS NOT NULL THEN
    SELECT * INTO linked_registration FROM public.session_registrations WHERE id = _registration_id;
    IF NOT FOUND OR linked_registration.location <> _location OR lower(linked_registration.email) <> clean_email THEN
      RAISE EXCEPTION 'The linked registration does not match this waitlist entry' USING ERRCODE = '22023';
    END IF;
  END IF;

  SELECT id INTO entry_id
    FROM public.trial_waitlist_entries
   WHERE session_label = coalesce(linked_registration.session_label, 'winter-spring-2027')
     AND location = _location
     AND lower(email) = clean_email
     AND removed_at IS NULL;
  IF entry_id IS NOT NULL THEN
    RAISE EXCEPTION 'This person is already on the trial waitlist for this location' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.trial_waitlist_entries (
    session_label, registration_id, first_name, last_name, email, location, source, notes, added_by
  ) VALUES (
    coalesce(linked_registration.session_label, 'winter-spring-2027'),
    _registration_id, clean_first_name, clean_last_name, clean_email, _location,
    CASE WHEN _registration_id IS NULL THEN 'manual' ELSE 'registration' END,
    clean_notes, auth.uid()
  )
  RETURNING id INTO entry_id;

  RETURN entry_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.add_trial_waitlist_entry(text, text, text, text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_trial_waitlist_entry(text, text, text, text, text, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.remove_trial_waitlist_entry(_entry_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.trial_waitlist_entries
     SET removed_at = now(), removed_by = auth.uid()
   WHERE id = _entry_id AND removed_at IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Waitlist entry not found or already removed' USING ERRCODE = 'P0002';
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.remove_trial_waitlist_entry(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_trial_waitlist_entry(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.remove_session_registration(
  _registration_id uuid,
  _reason text,
  _details text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  reg public.session_registrations%ROWTYPE;
  member_tags text[];
  prospect_note text;
  prospect_status text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  IF _reason NOT IN ('not_interested', 'fall_2027', 'session_opt_out', 'trial_waitlist', 'other') THEN
    RAISE EXCEPTION 'Choose a valid removal reason' USING ERRCODE = '22023';
  END IF;

  IF _details IS NOT NULL AND length(_details) > 2000 THEN
    RAISE EXCEPTION 'Removal details must be 2000 characters or fewer' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO reg
    FROM public.session_registrations
   WHERE id = _registration_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Registration not found' USING ERRCODE = 'P0002';
  END IF;

  IF reg.removed_at IS NOT NULL THEN
    RAISE EXCEPTION 'This registration has already been removed' USING ERRCODE = '22023';
  END IF;

  UPDATE public.session_registrations
     SET payment_status = 'withdrawn',
         removal_reason = _reason,
         removal_details = NULLIF(TRIM(COALESCE(_details, '')), ''),
         removed_at = now(),
         removed_by = auth.uid()
   WHERE id = reg.id;

  IF _reason = 'trial_waitlist' THEN
    PERFORM public.add_trial_waitlist_entry(
      reg.first_name, reg.last_name, reg.email, reg.location, _details, reg.id
    );
  END IF;

  IF _reason = 'not_interested' THEN
    member_tags := ARRAY['no-email'];
  ELSIF _reason = 'fall_2027' THEN
    member_tags := ARRAY['fall-2027', 'future-session'];
  ELSIF _reason = 'session_opt_out' THEN
    member_tags := ARRAY['no-email-' || reg.session_label];
  ELSIF _reason = 'trial_waitlist' THEN
    member_tags := ARRAY['trial-waitlist-' || reg.session_label];
  ELSE
    member_tags := ARRAY[]::text[];
  END IF;

  IF array_length(member_tags, 1) IS NOT NULL THEN
    UPDATE public.members
       SET crm_tags = (SELECT ARRAY(SELECT DISTINCT unnest(crm_tags || member_tags)))
     WHERE id = reg.member_id OR lower(email) = lower(reg.email);

    IF NOT FOUND THEN
      INSERT INTO public.members (first_name, last_name, email, location, status, payment_status, crm_tags, source)
      VALUES (
        reg.first_name,
        reg.last_name,
        lower(reg.email),
        reg.location,
        CASE WHEN _reason = 'not_interested' THEN 'INACTIVE' ELSE 'PROSPECT' END,
        '',
        member_tags,
        'registration-removal'
      );
    END IF;
  END IF;

  IF _reason = 'not_interested' THEN
    UPDATE public.prospects SET status = 'UNSUBSCRIBED' WHERE lower(email) = lower(reg.email);
  ELSIF _reason IN ('fall_2027', 'session_opt_out', 'trial_waitlist') THEN
    IF _reason = 'fall_2027' THEN
      prospect_status := 'PROSPECT';
      prospect_note := 'Interested in Fall 2027 after leaving ' || reg.session_label || '.';
    ELSIF _reason = 'session_opt_out' THEN
      prospect_status := 'PROSPECT';
      prospect_note := 'Removed from ' || reg.session_label || ' emails; kept as a prospect.';
    ELSE
      prospect_status := 'TRIAL_WAITLIST';
      prospect_note := 'Trial waitlist for ' || reg.session_label || '; contact if space is available.';
    END IF;

    INSERT INTO public.prospects (first_name, last_name, email, locations, status, notes)
    VALUES (reg.first_name, reg.last_name, lower(reg.email), ARRAY[reg.location], prospect_status, prospect_note)
    ON CONFLICT (lower(email)) DO UPDATE
      SET status = EXCLUDED.status,
          notes = CASE
            WHEN position(prospect_note IN public.prospects.notes) > 0 THEN public.prospects.notes
            WHEN public.prospects.notes = '' THEN prospect_note
            ELSE public.prospects.notes || E'\n' || prospect_note
          END,
          updated_at = now();
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.remove_session_registration(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_session_registration(uuid, text, text) TO authenticated, service_role;

INSERT INTO public.trial_waitlist_entries (
  session_label, registration_id, first_name, last_name, email, location,
  source, notes, created_at, added_by
)
SELECT session_label, id, first_name, last_name, lower(email), location,
       'registration', coalesce(removal_details, ''), removed_at, removed_by
  FROM public.session_registrations
 WHERE removal_reason = 'trial_waitlist'
   AND removed_at IS NOT NULL
   AND NOT EXISTS (
     SELECT 1 FROM public.trial_waitlist_entries entry
      WHERE entry.session_label = session_registrations.session_label
        AND entry.location = session_registrations.location
        AND lower(entry.email) = lower(session_registrations.email)
        AND entry.removed_at IS NULL
   );
