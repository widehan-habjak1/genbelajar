"use client";

import { useEffect, useRef, useState } from "react";

/** Progress bar yang "mengisi" saat masuk viewport (IntersectionObserver). */
export default function ProgressBar({
  value,
  height = 7,
  label,
  className = "",
}: {
  value: number;
  height?: number;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`progress ${className}`}
      style={{ height, borderRadius: height / 2 }}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="progress-fill"
        style={{ transform: shown ? `translateX(${value - 100}%)` : undefined, borderRadius: height / 2 }}
      />
    </div>
  );
}
