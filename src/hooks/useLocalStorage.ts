import { useRef, useState } from "react";

/**
 * LocalStorage-backed state. Persist in the setter itself so writes happen
 * synchronously with the state transition instead of in a later effect.
 * Storage can be unavailable (private browsing, disabled storage, quota full),
 * so persistence is best-effort while in-memory state continues to work.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const storageKey = `movieku:${key}`;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });

  const currentValue = useRef(value);
  const setAndPersist = (next: T | ((current: T) => T)) => {
    const resolved = typeof next === "function"
      ? (next as (current: T) => T)(currentValue.current)
      : next;
    currentValue.current = resolved;
    setValue(resolved);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(resolved));
    } catch {
      // Keep the app usable even when storage is blocked or full.
    }
  };

  return [value, setAndPersist] as const;
}
