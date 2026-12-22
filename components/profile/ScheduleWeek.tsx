"use client";

import { useState } from "react";
import { DAYS, shortDate, todayIso, type Day, type ScheduleEntry } from "@/lib/profile";
import styles from "./profile.module.css";

type Column = { key: string; label: string; today: boolean; list: ScheduleEntry[] };

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
/** Senin dari minggu yang memuat tanggal ini. */
const mondayOf = (s: string) => {
  const d = utc(s);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return iso(d);
};
const addDays = (s: string, n: number) => {
  const d = utc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};

/** "21 – 27 Des 2026", atau "28 Des 2026 – 3 Jan 2027" bila melewati tahun. */
const weekLabel = (mon: string) => {
  const sun = addDays(mon, 6);
  return mon.slice(0, 4) === sun.slice(0, 4) ? `${shortDate(mon)} – ${shortDate(sun)} ${sun.slice(0, 4)}` : `${shortDate(mon)} ${mon.slice(0, 4)} – ${shortDate(sun)} ${sun.slice(0, 4)}`;
};

function Grid({ columns }: { columns: Column[] }) {
  return (
    <div className={styles.week}>
      {columns.map((c) => (
        <section key={c.key} className={styles.day} data-today={c.today || undefined} aria-label={`Jadwal ${c.label}`}>
          <h3 className={styles.dayName}>
            {c.label}
            {c.today && <span>Hari ini</span>}
          </h3>
          <ul className={styles.dayList}>
            {c.list.map((e, i) => (
              <li key={`${e.start}-${i}`} className={styles.slot} style={{ ["--i" as string]: i }}>
                <p className={styles.slotTime}>
                  {e.start}–{e.end}
                </p>
                <p className={styles.slotSubject}>{e.subject}</p>
                {(e.teacher || e.room) && <p className={styles.slotMeta}>{[e.teacher, e.room].filter(Boolean).join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Jadwal bertanggal (mapel berganti tiap minggu): satu minggu per tampilan, dengan navigasi. */
function DatedWeeks({ entries }: { entries: ScheduleEntry[] }) {
  const weeks = [...new Set(entries.map((e) => mondayOf(e.date!)))].sort();
  const [idx, setIdx] = useState(() => {
    const now = mondayOf(todayIso());
    const i = weeks.findIndex((w) => w >= now);
    return i === -1 ? weeks.length - 1 : i;
  });
  const [dir, setDir] = useState(0);
  const week = weeks[Math.min(idx, weeks.length - 1)];
  const today = todayIso();
  const dates = [...new Set(entries.filter((e) => mondayOf(e.date!) === week).map((e) => e.date!))].sort();
  const columns = dates.map((d) => {
    const list = entries.filter((e) => e.date === d);
    return { key: d, label: `${list[0].day} · ${shortDate(d)}`, today: d === today, list };
  });
  const go = (n: number) => {
    setDir(n);
    setIdx((i) => Math.max(0, Math.min(weeks.length - 1, i + n)));
  };

  return (
    <div>
      <div className={styles.weekNav}>
        <button type="button" className={styles.weekBtn} onClick={() => go(-1)} disabled={idx <= 0} aria-label="Minggu sebelumnya">
          ‹
        </button>
        <p aria-live="polite">
          <strong>
            {weekLabel(week)}
          </strong>
          <span>
            Minggu {idx + 1} dari {weeks.length}
          </span>
        </p>
        <button type="button" className={styles.weekBtn} onClick={() => go(1)} disabled={idx >= weeks.length - 1} aria-label="Minggu berikutnya">
          ›
        </button>
      </div>
      <div key={week} className={styles.weekPane} data-dir={dir > 0 ? "next" : dir < 0 ? "prev" : undefined}>
        <Grid columns={columns} />
      </div>
    </div>
  );
}

/** Grid jadwal per hari (hari ini disorot). Jadwal bertanggal otomatis tampil per minggu. */
export default function ScheduleWeek({ entries, today }: { entries: ScheduleEntry[]; today?: Day | null }) {
  if (entries.length && entries.every((e) => e.date)) return <DatedWeeks entries={entries} />;
  const columns = DAYS.filter((d) => entries.some((e) => e.day === d)).map((d) => ({
    key: d,
    label: d,
    today: d === today,
    list: entries.filter((e) => e.day === d),
  }));
  return <Grid columns={columns} />;
}
