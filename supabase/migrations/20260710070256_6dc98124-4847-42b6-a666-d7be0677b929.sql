
-- 1) Reward unlock events: restrict UPDATE to only the `acknowledged` column.
DROP POLICY IF EXISTS "Users update own unlock events" ON public.reward_unlock_events;

CREATE POLICY "Users acknowledge own unlock events"
ON public.reward_unlock_events
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.reward_unlock_events_guard_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow toggling the `acknowledged` flag from client updates.
  -- Everything else must remain unchanged (writes go through unlock_reward()).
  IF NEW.user_id            IS DISTINCT FROM OLD.user_id
     OR NEW.milestone_key   IS DISTINCT FROM OLD.milestone_key
     OR NEW.test_type       IS DISTINCT FROM OLD.test_type
     OR NEW.milestone_percent IS DISTINCT FROM OLD.milestone_percent
     OR NEW.title           IS DISTINCT FROM OLD.title
     OR NEW.description     IS DISTINCT FROM OLD.description
     OR NEW.reward_emoji    IS DISTINCT FROM OLD.reward_emoji
     OR NEW.unlocked_at     IS DISTINCT FROM OLD.unlocked_at
  THEN
    RAISE EXCEPTION 'Only the acknowledged flag may be updated on reward_unlock_events';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reward_unlock_events_guard ON public.reward_unlock_events;
CREATE TRIGGER trg_reward_unlock_events_guard
BEFORE UPDATE ON public.reward_unlock_events
FOR EACH ROW EXECUTE FUNCTION public.reward_unlock_events_guard_update();

-- 2) Revoke EXECUTE on SECURITY DEFINER helpers that must NOT be callable via the
--    Data API (triggers and admin-only maintenance). Keep user-callable RPCs open.
REVOKE EXECUTE ON FUNCTION public.handle_new_user()                                  FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.generate_public_uid()                              FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.recompute_user_interest_profile()                  FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_community_member_count()                    FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_inspiration_counts()                        FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_peer_circle_member_count()                  FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_post_counts()                               FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.sync_ai_roadmap_self_discovery_stage_from_profile() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.backfill_explore_cards()                           FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.reward_unlock_events_guard_update()                FROM anon, authenticated, PUBLIC;
