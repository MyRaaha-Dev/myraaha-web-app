import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { recordContext } from "@/hooks/useActivityTracker";

/**
 * useModuleDraft — real-time per-module autosave & restore.
 *
 * - Persists a JSON draft under a stable `key` (e.g. "onboarding:education").
 * - Mirrors to localStorage immediately so restore works offline / for mock users.
 * - Also pushes the draft into the global activity tracker so it lands in
 *   `user_activity_state.last_context` for authenticated users, letting them
 *   resume from any device.
 * - Rehydrates on mount from (server → localStorage) in that order.
 *
 * Usage:
 *   const [draft, setDraft, ready] = useModuleDraft("onboarding:education", {
 *     step: "intro",
 *     subjectEntries: [],
 *   });
 */

const STORAGE_PREFIX = "myraaha_draft:";
const FLUSH_MS = 600;
const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export function useModuleDraft<T extends Record<string, unknown>>(
  key: string,
  initial: T
): [T, (patch: Partial<T> | ((prev: T) => T)) => void, boolean] {
  const { user } = useAuth();
  const [draft, setDraftState] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const timerRef = useRef<number | null>(null);
  const latestRef = useRef<T>(initial);
  const storageKey = STORAGE_PREFIX + key;

  // ── Rehydrate on mount ─────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      // 1. localStorage first (instant)
      let local: T | null = null;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) local = JSON.parse(raw) as T;
      } catch {}
      if (local && !cancelled) {
        latestRef.current = { ...initial, ...local };
        setDraftState(latestRef.current);
      }

      // 2. Server draft (if authenticated real user) overrides local
      if (user?.id && user.id !== MOCK_USER_ID) {
        try {
          const { data } = await supabase
            .from("user_activity_state")
            .select("last_context")
            .maybeSingle();
          const ctx = (data?.last_context as any) || {};
          const serverDraft = ctx?.drafts?.[key] as T | undefined;
          if (serverDraft && !cancelled) {
            latestRef.current = { ...initial, ...local, ...serverDraft };
            setDraftState(latestRef.current);
            try {
              localStorage.setItem(storageKey, JSON.stringify(latestRef.current));
            } catch {}
          }
        } catch {}
      }

      if (!cancelled) setReady(true);
    };
    hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, user?.id]);

  // ── Setter ─────────────────────────────────────────────────────────
  const setDraft = useCallback(
    (patch: Partial<T> | ((prev: T) => T)) => {
      setDraftState((prev) => {
        const next =
          typeof patch === "function"
            ? (patch as (p: T) => T)(prev)
            : ({ ...prev, ...patch } as T);
        latestRef.current = next;

        // Mirror to localStorage synchronously — survives reload
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}

        // Debounced push to activity tracker
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          recordContext({ drafts: { [key]: latestRef.current } as any });
        }, FLUSH_MS);

        return next;
      });
    },
    [key, storageKey]
  );

  return [draft, setDraft, ready];
}

export default useModuleDraft;
