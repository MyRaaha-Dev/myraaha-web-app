
DROP FUNCTION IF EXISTS public.upsert_user_activity(text, text, jsonb);

CREATE OR REPLACE FUNCTION public.upsert_user_activity(
  _route text,
  _module text,
  _context jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  INSERT INTO public.user_activity_state (user_id, last_route, last_module, last_context, updated_at)
  VALUES (uid, _route, _module, COALESCE(_context, '{}'::jsonb), now())
  ON CONFLICT (user_id) DO UPDATE
    SET last_route = EXCLUDED.last_route,
        last_module = EXCLUDED.last_module,
        last_context = COALESCE(EXCLUDED.last_context, public.user_activity_state.last_context),
        updated_at = now();
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_user_activity(text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_user_activity(text, text, jsonb) TO authenticated;
