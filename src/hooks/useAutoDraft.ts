import { useEffect, useRef } from "react";
import { recordContext } from "@/hooks/useActivityTracker";

const STORAGE_PREFIX = "myraaha_draft:";
const FLUSH_MS = 500;

/**
 * useAutoDraft — lightweight per-module state autosave.
 *
 * Mirrors `values` to localStorage synchronously (survives reload for every
 * user, mock or real) and debounces a push into the activity tracker so
 * authenticated users can resume from any device.
 *
 * Restore: call `readAutoDraft(key)` on mount to hydrate initial state.
 */
export function useAutoDraft<T extends Record<string, unknown>>(key: string, values: T) {
  const storageKey = STORAGE_PREFIX + key;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(values));
    } catch {}
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      recordContext({ drafts: { [key]: values } as any });
    }, FLUSH_MS);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, JSON.stringify(values)]);
}

export function readAutoDraft<T extends Record<string, unknown>>(key: string): Partial<T> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<T>;
  } catch {
    return {};
  }
}

export default useAutoDraft;
