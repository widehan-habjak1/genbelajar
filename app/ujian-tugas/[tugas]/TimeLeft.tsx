"use client";

import { useSyncExternalStore } from "react";
import { SAMPLE_TODAY } from "@/lib/data";
import { useTasks } from "@/lib/tasks";
import styles from "./page.module.css";

const wib = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" });

/** Menit sampai 23:59 WIB malam ini. */
function minutesLeft() {
  const [h, m] = wib.format(new Date()).split(":").map(Number);
  return 23 * 60 + 59 - (h * 60 + m);
}
const everyFewSeconds = (cb: () => void) => {
  const id = setInterval(cb, 5000);
  return () => clearInterval(id);
};

/** Sisa waktu di pita kuning: jam kalau tutup hari ini, selain itu jumlah hari. */
export default function TimeLeft({ taskId }: { taskId: string }) {
  const task = useTasks().find((t) => t.id === taskId)!;
  const minutes = useSyncExternalStore(everyFewSeconds, minutesLeft, () => null);
  if (task.status === "terkumpul") return null;

  const days = Math.round((Date.parse(task.date) - Date.parse(SAMPLE_TODAY)) / 864e5);
  let big: string;
  let small: string;
  if (days < 0) [big, small] = ["Lewat", `tutup ${task.due}`];
  else if (days > 0) [big, small] = [`${days} hari`, `lagi, tutup ${task.due}`];
  else if (minutes !== null && minutes < 60) [big, small] = [`${minutes} menit`, "lagi, tutup 23:59 malam ini"];
  else {
    big = minutes === null ? "--:--" : `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    small = "jam lagi, tutup 23:59 malam ini";
  }

  return (
    <div className={styles.time} role="group" aria-label="Sisa waktu">
      <p className={`number-lg ${styles.timeBig}`}>{big}</p>
      <p className={styles.timeSmall}>{small}</p>
    </div>
  );
}
