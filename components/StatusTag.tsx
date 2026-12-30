import type { ReactNode } from "react";
import type { Tone } from "@/lib/data";
import styles from "./StatusTag.module.css";

/** Label status berwarna: titik + teks. */
export default function StatusTag({ tone, children }: { tone: Tone | "neutral"; children: ReactNode }) {
  return <span className={`tone-${tone} ${styles.tag}`}>{children}</span>;
}
