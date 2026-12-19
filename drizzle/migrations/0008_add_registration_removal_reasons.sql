ALTER TABLE public.session_registrations
  ADD COLUMN removal_reason text,
  ADD COLUMN removal_details text,
  ADD COLUMN removed_at timestamp with time zone,
  ADD COLUMN removed_by uuid;

ALTER TABLE public.session_registrations
  ADD CONSTRAINT session_registrations_removal_reason_check
  CHECK (removal_reason IS NULL OR removal_reason IN ('not_interested', 'fall_2027', 'session_opt_out', 'trial_waitlist', 'other'));

GRANT SELECT (removal_reason, removal_details, removed_at) ON public.session_registrations TO authenticated;

CREATE INDEX session_registrations_active_session_location_idx
  ON public.session_registrations (session_label, location)
  WHERE removed_at IS NULL;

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