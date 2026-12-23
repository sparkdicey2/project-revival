CREATE OR REPLACE FUNCTION public.reset_fitflow_device() RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE device_key text := public.fitflow_guest_key();
BEGIN
IF device_key IS NULL THEN RAISE EXCEPTION 'Device credential required'; END IF;
DELETE FROM public.guest_workout_sessions WHERE guest_id = device_key;
DELETE FROM public.guest_profiles WHERE id = device_key;
END; $$;
REVOKE ALL ON FUNCTION public.reset_fitflow_device() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reset_fitflow_device() TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.transfer_fitflow_device() RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE account_id uuid := auth.uid(); device_key text := public.fitflow_guest_key();
BEGIN
IF account_id IS NULL OR device_key IS NULL THEN RAISE EXCEPTION 'Account and device credential required'; END IF;
UPDATE public.profiles p SET preferences = g.preferences, display_name = COALESCE(NULLIF(g.preferences->>'displayName', ''), p.display_name) FROM public.guest_profiles g WHERE p.id = account_id AND g.id = device_key AND p.preferences = '{}'::jsonb;
INSERT INTO public.workout_sessions (id,user_id,completed_sets,duration_seconds,kcal,volume_kg,created_at) SELECT id,account_id,completed_sets,duration_seconds,kcal,volume_kg,created_at FROM public.guest_workout_sessions WHERE guest_id = device_key ON CONFLICT (id) DO NOTHING;
IF EXISTS (SELECT 1 FROM public.guest_workout_sessions g WHERE g.guest_id = device_key AND NOT EXISTS (SELECT 1 FROM public.workout_sessions s WHERE s.id = g.id AND s.user_id = account_id)) THEN RAISE EXCEPTION 'Progress transfer incomplete'; END IF;
DELETE FROM public.guest_workout_sessions WHERE guest_id = device_key;
DELETE FROM public.guest_profiles WHERE id = device_key;
END; $$;
REVOKE ALL ON FUNCTION public.transfer_fitflow_device() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.transfer_fitflow_device() TO authenticated;