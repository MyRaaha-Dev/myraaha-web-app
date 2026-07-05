import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface RoleCardsBundle {
  role_name: string | null;
  sector: string | null;
  source_table: string | null;
  career_card: any | null;
  story_card: any | null;
  challenge_card: any | null;
  explore_card: any | null;
}

interface Args {
  roleName?: string | null;
  sector?: string | null;
  sourceTable?: string | null;
  enabled?: boolean;
}

/**
 * Fetches the 4-card bundle (career / story / challenge / explore) for a
 * given role via the get_role_cards RPC. All three filters are optional; the
 * RPC returns the first matching set when only a subset is provided.
 */
export function useRoleCards({ roleName, sector, sourceTable, enabled = true }: Args) {
  const [data, setData] = useState<RoleCardsBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !roleName) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const { data: rpcData, error: rpcError } = await supabase.rpc(
          "get_role_cards" as any,
          {
            _role_name: roleName,
            _sector: sector ?? null,
            _source_table: sourceTable ?? null,
          } as any
        );
        if (cancelled) return;
        if (rpcError) {
          setError(rpcError.message);
          setData(null);
        } else {
          setData((rpcData as unknown as RoleCardsBundle) ?? null);
        }
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Failed to load role cards");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [roleName, sector, sourceTable, enabled]);

  return { data, loading, error };
}
