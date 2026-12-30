"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Nilai yang hanya dihitung di browser (jam & tanggal pengguna); server memakai fallback. */
export function useClientValue(get: () => string, fallback: string) {
  return useSyncExternalStore(noopSubscribe, get, () => fallback);
}
