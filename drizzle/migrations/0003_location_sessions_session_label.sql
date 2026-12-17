ALTER TABLE public.location_sessions ADD COLUMN session_label text NOT NULL DEFAULT 'fall-2026';
ALTER TABLE public.location_sessions ALTER COLUMN session_label SET DEFAULT 'winter-spring-2027';
CREATE INDEX location_sessions_session_location_date_idx ON public.location_sessions (session_label, location, session_date);