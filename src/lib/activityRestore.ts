import { supabase } from "@/integrations/supabase/client";
import { safeRedirect } from "@/lib/security/redirectGuard";

export interface RestoredState {
  route: string;
  module: string | null;
  context: Record<string, unknown>;
}

/**
 * Fetch the last saved route/context for the current user. Returns null when
 * there is no saved state or the row is unavailable.
 */
export async function fetchLastActivity(): Promise<RestoredState | null> {
  try {
    const { data, error } = await supabase
      .from("user_activity_state")
      .select("last_route, last_module, last_context")
      .maybeSingle();
    if (error || !data?.last_route) return null;
    return {
      route: safeRedirect(data.last_route as string, "/dashboard"),
      module: (data.last_module as string | null) ?? null,
      context: ((data.last_context as any) || {}) as Record<string, unknown>,
    };
  } catch {
    return null;
  }
}

/**
 * Broadcast the restored context so any listening module (Compass, Roadmap, …)
 * can rehydrate its own local UI state (active tab, question cursor, scroll).
 */
export function broadcastRestoreContext(state: RestoredState) {
  try {
    window.dispatchEvent(
      new CustomEvent("myraaha:restore-context", { detail: state })
    );
    if (typeof state.context?.scrollY === "number") {
      // Defer to next tick so the destination route has time to mount.
      setTimeout(() => {
        window.scrollTo({ top: (state.context.scrollY as number) || 0, behavior: "auto" });
      }, 250);
    }
  } catch {
    // no-op
  }
}
