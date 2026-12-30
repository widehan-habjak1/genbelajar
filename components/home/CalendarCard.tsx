"use client";

import SectionHeader from "@/components/SectionHeader";
import StatusTag from "@/components/StatusTag";
import { exams, isOpen, nextClasses, type Tone } from "@/lib/data";
import { dayOf, sessionsOn, todayIso, useSchedule } from "@/lib/profile";
import { useTasks } from "@/lib/tasks";
import { useClientValue } from "@/lib/useClientValue";
import styles from "./CalendarCard.module.css";

const WEEKDAYS = ["S", "S", "R", "K", "J", "S", "M"]; // Senin–Minggu
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const LEGEND: { label: string; tone: Tone }[] = [
  { label: "Kelas", tone: "blue" },
  { label: "Tugas", tone: "orange" },
  { label: "Ujian", tone: "purple" },
];

/** Kalender bulan ini. Satu tanggal satu warna: ujian menang atas tugas, tugas menang atas kelas. */
export default function CalendarCard() {
  const [schedule] = useSchedule();
  const tasks = useTasks();
  const iso = useClientValue(() => todayIso(), "");
  const [year, month] = iso ? iso.split("-").map(Number) : [0, 0];
  const count = iso ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 0;
  const days = Array.from({ length: count }, (_, i) => `${iso.slice(0, 8)}${String(i + 1).padStart(2, "0")}`);
  const offset = days[0] ? (new Date(days[0]).getUTCDay() + 6) % 7 : 0;

  const eventsOn = (date: string) => {
    const hasClass = schedule ? sessionsOn(schedule, date, dayOf(date)).length > 0 : nextClasses.some((c) => c.date === date);
    const hasTask = tasks.some((t) => t.date === date && isOpen(t.status));
    const hasExam = exams.some((e) => e.date === date);
    return LEGEND.filter((_, i) => [hasClass, hasTask, hasExam][i]);
  };

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 5 }} aria-labelledby="cal-title">
      <SectionHeader id="cal-title" title={iso ? `${MONTHS[month - 1]} ${year}` : "Kalender"} href="/segera-hadir/kalender" link="Buka kalender" />

      <div className={styles.body}>
        <div className={styles.grid} aria-hidden="true">
          {WEEKDAYS.map((d, i) => (
            <span key={i} className={styles.weekday}>
              {d}
            </span>
          ))}
        </div>
        <ol className={styles.grid}>
          {days.map((date, i) => {
            const events = eventsOn(date);
            const top = events.at(-1);
            return (
              <li
                key={date}
                className={`${top ? `tone-${top.tone}` : ""} ${styles.day}`}
                aria-current={date === iso ? "date" : undefined}
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              >
                {i + 1}
                {events.length > 0 && <span className="sr-only">, ada {events.map((e) => e.label.toLowerCase()).join(" dan ")}</span>}
              </li>
            );
          })}
        </ol>
      </div>

      <div className={styles.legend}>
        {LEGEND.map((l) => (
          <StatusTag key={l.label} tone={l.tone}>
            {l.label}
          </StatusTag>
        ))}
      </div>
    </section>
  );
}
