import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const MODULE_RE = /^\/dashboard\/([^/?#]+)/;
const DEBOUNCE_MS = 500;
const HEARTBEAT_MS = 15_000;
const MAX_CONTEXT_BYTES = 8 * 1024;

type ContextPatch = Record<string, unknown>;

let contextBuffer: ContextPatch = {};
let lastFlushKey = "";

const cap = (obj: ContextPatch): ContextPatch => {
  try {
    const s = JSON.stringify(obj);
    if (s.length <= MAX_CONTEXT_BYTES) return obj;
    return { _truncated: true };
  } catch {
    return {};
  }
};

/**
 * Push partial context that gets merged into user_activity_state.last_context
 * on the next debounced flush. Called by modules (Compass, Roadmap, etc).
 */
export const recordContext = (patch: ContextPatch) => {
  contextBuffer = { ...contextBuffer, ...patch };
};

export const useActivityTracker = () => {
  const { user } = useAuth();
  const location = useLocation();
  const timerRef = useRef<number | null>(null);
  const heartbeatRef = useRef<number | null>(null);

  useEffect(() => {
    if (!user?.id || user.id === "00000000-0000-0000-0000-000000000000") return;

    const flush = async (opts?: { beacon?: boolean }) => {
      const route = location.pathname + location.search + location.hash;
      const mod = MODULE_RE.exec(location.pathname)?.[1] ?? null;
      const key = route + JSON.stringify(contextBuffer);
      if (key === lastFlushKey && !opts?.beacon) return;
      lastFlushKey = key;

      const ctx = cap({
        ...contextBuffer,
        scrollY: typeof window !== "undefined" ? window.scrollY : 0,
      });

      try {
        await supabase.rpc("upsert_user_activity" as any, {
          _route: route,
          _module: mod,
          _context: ctx as any,
        });
      } catch {
        // silent — this is fire-and-forget telemetry
      }
    };

    // Debounced route flush
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => flush(), DEBOUNCE_MS);

    // Heartbeat so long-idle sessions still persist current scroll/context
    if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
    heartbeatRef.current = window.setInterval(() => flush(), HEARTBEAT_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush({ beacon: true });
    };
    const onBeforeUnload = () => flush({ beacon: true });

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (heartbeatRef.current) window.clearInterval(heartbeatRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [user?.id, location.pathname, location.search, location.hash]);
};

export default useActivityTracker;
