"use client";

import { useState } from "react";
import CountUp from "@/components/CountUp";
import Icon from "@/components/Icon";
import { exams, statusLabel, tasks, type TaskStatus, type Tone } from "@/lib/data";
import styles from "./page.module.css";

const stats: { label: string; value: string; icon: string; tone: Tone }[] = [
  { label: "Tugas aktif", value: "2", icon: "\uE85D", tone: "blue" },
  { label: "Ujian mendatang", value: "3", icon: "\uE878", tone: "orange" },
  { label: "Sudah dikumpulkan", value: "12", icon: "\uE2E6", tone: "green" },
  { label: "Rata-rata nilai", value: "88/100", icon: "\uE885", tone: "purple" },
];

const tabs = ["Semua", "Mendatang", "Dikumpulkan"] as const;
type Tab = (typeof tabs)[number];

const pillClass: Record<TaskStatus, string> = {
  belum: "pill-orange",
  dikerjakan: "pill-green",
  "belum-mulai": "pill-orange",
  terkumpul: "pill-blue",
};

const WEEKDAYS = ["M", "S", "S", "R", "K", "J", "S"]; // Minggu–Sabtu
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function MiniCalendar() {
  const [month, setMonth] = useState({ y: 2026, m: 11 }); // Desember 2026
  const [selected, setSelected] = useState(26);

  const firstDay = new Date(month.y, month.m, 1).getDay();
  const daysInMonth = new Date(month.y, month.m + 1, 0).getDate();
  const monthKey = `${month.y}-${String(month.m + 1).padStart(2, "0")}`;
  const examDays = new Set(exams.filter((e) => e.date.startsWith(monthKey)).map((e) => Number(e.date.slice(8))));

  const shift = (d: number) =>
    setMonth(({ y, m }) => {
      const date = new Date(y, m + d, 1);
      return { y: date.getFullYear(), m: date.getMonth() };
    });

  return (
    <section className={`card ${styles.calendar} reveal`} style={{ ["--i" as string]: 9 }} aria-labelledby="cal-title">
      <div className={styles.calHead}>
        <h2 id="cal-title" className="title-sm" aria-live="polite">
          {MONTHS[month.m]} {month.y}
        </h2>
        <div className={styles.calNav}>
          <button type="button" onClick={() => shift(-1)} aria-label="Bulan sebelumnya">
            <Icon code={"\uE5CB"} size={18} />
          </button>
          <button type="button" onClick={() => shift(1)} aria-label="Bulan berikutnya">
            <Icon code={"\uE5CC"} size={18} />
          </button>
        </div>
      </div>
      <div className={styles.calGrid} key={`${month.y}-${month.m}`}>
        {WEEKDAYS.map((d, i) => (
          <span key={i} className={styles.weekday}>
            {d}
          </span>
        ))}
        {Array.from({ length: firstDay }, (_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          return (
            <button
              key={day}
              type="button"
              className={styles.day}
              aria-pressed={selected === day}
              data-exam={examDays.has(day) || undefined}
              onClick={() => setSelected(day)}
              aria-label={`${day} ${MONTHS[month.m]}${examDays.has(day) ? ", ada ujian" : ""}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function PlannerView() {
  const [tab, setTab] = useState<Tab>("Semua");
  const list = tasks.filter((t) =>
    tab === "Semua" ? true : tab === "Dikumpulkan" ? t.status === "terkumpul" : t.status !== "terkumpul",
  );

  return (
    <>
      <section className={styles.stats} aria-label="Ringkasan">
        {stats.map((s, i) => (
          <div key={s.label} className={`card card-hover tone-${s.tone} ${styles.stat} reveal`} style={{ ["--i" as string]: i + 1 }}>
            <Icon code={s.icon} size={27} style={{ color: "var(--tone)" }} />
            <div>
              <p className={styles.statLabel}>{s.label}</p>
              <p className={styles.statValue}>
                <CountUp value={s.value} />
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="chips reveal" role="group" aria-label="Filter tugas" style={{ ["--i" as string]: 5, marginTop: 21 }}>
        {tabs.map((t) => (
          <button key={t} type="button" className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <section className={`card ${styles.taskCard} reveal`} style={{ ["--i" as string]: 6 }} aria-labelledby="task-title">
          <h2 id="task-title" className="title-md">
            Daftar tugas
          </h2>
          <ul className={styles.taskList} key={tab}>
            {list.map((t, i) => (
              <li key={t.id} className={`${styles.task} reveal`} style={{ ["--i" as string]: i }}>
                <Icon code={"\uE85D"} size={25} className={styles.taskIcon} />
                <div className={styles.taskBody}>
                  <p className={styles.taskTitle}>{t.title}</p>
                  <p className={styles.taskSubject}>{t.subject}</p>
                  <p className={styles.taskDue}>
                    <Icon code={"\uE8B5"} size={15} /> {t.due}
                  </p>
                </div>
                <span className={`pill ${pillClass[t.status]} ${styles.taskPill}`}>{statusLabel[t.status]}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.side}>
          <section className={`card ${styles.exams} reveal`} style={{ ["--i" as string]: 7 }} aria-labelledby="exam-title">
            <h2 id="exam-title" className="title-md">
              Jadwal ujian
            </h2>
            <ul className={styles.examList}>
              {exams.map((e) => (
                <li key={e.label} className={styles.exam}>
                  <span className={styles.examDate}>{e.label}</span>
                  <span>
                    <span className={styles.examSubject}>{e.subject}</span>
                    <span className={styles.examDetail}>{e.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <MiniCalendar />
        </div>
      </div>
    </>
  );
}
