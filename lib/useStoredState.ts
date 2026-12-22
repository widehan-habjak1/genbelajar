"use client";

import { useCallback, useSyncExternalStore } from "react";

const EVENT = "genbelajar:storage";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/**
 * State yang disimpan di localStorage (tetap ada setelah reload),
 * aman untuk server render: server selalu memakai `fallback`.
 */
export function useStoredState<T>(key: string, fallback: T): [T, (value: T) => void] {
  const storageKey = `genbelajar:${key}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );

  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }

  const set = useCallback(
    (next: T) => {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(EVENT));
    },
    [storageKey],
  );

  return [value, set];
}
