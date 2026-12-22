"use client";

import { useEffect, useState } from "react";

/** Angka yang menghitung naik saat halaman dibuka. Teks non-angka ditampilkan apa adanya. */
export default function CountUp({ value, duration = 700 }: { value: string; duration?: number }) {
  const target = /^\d+$/.test(value) ? Number(value) : null;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (target === null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = reduced ? 1 : Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return <>{target === null ? value : n}</>;
}
