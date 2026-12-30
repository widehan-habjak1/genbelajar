"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { agenda, statusLabel, tasks, type TaskStatus, type Tone } from "@/lib/data";
import { nextSession, scheduleEnded, sessionsOn, shortDate, todayDay, todayIso, useProfile, useSchedule, type Day } from "@/lib/profile";
import styles from "@/app/page.module.css";

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

const noopSubscribe = () => () => {};

/** Nilai yang hanya dihitung di browser (jam & tanggal pengguna); server memakai fallback. */
function useClientValue(get: () => string, fallback: string) {
  return useSyncExternalStore(noopSubscribe, get, () => fallback);
}

export function Greeting({ name: fallbackName }: { name: string }) {
  const greeting = useClientValue(() => greetingFor(new Date().getHours()), "Selamat datang");
  const { profile, hasStored } = useProfile();
  const name = hasStored ? profile.nickname || fallbackName : fallbackName;
  return (
    <>
      {greeting}, {name}.
    </>
  );
}

export function TodayLabel() {
  const label = useClientValue(
    () =>
      new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" })
        .format(new Date())
        .toUpperCase(),
    "HARI INI",
  );
  return <p className={styles.agendaDate}>{label}</p>;
}

const pillClass: Record<TaskStatus, string> = {
  belum: "pill-orange",
  dikerjakan: "pill-green",
  "belum-mulai": "pill-orange",
  terkumpul: "pill-blue",
};

/** Panel "Perlu diselesaikan" dengan filter Semua / Mendatang. */
export function TodoPanel() {
  const [filter, setFilter] = useState<"semua" | "mendatang">("semua");
  const open = tasks.filter((t) => t.status !== "terkumpul");
  const list = filter === "semua" ? open.slice(0, 2) : open.slice(1, 3);

  return (
    <section className={`card ${styles.todo} reveal`} style={{ ["--i" as string]: 10 }} aria-labelledby="todo-title">
      <div className={styles.todoHead}>
        <h2 id="todo-title" className={styles.todoTitle}>
          Perlu diselesaikan
        </h2>
        <div className={styles.todoTabs} role="group" aria-label="Filter tugas">
          {(["semua", "mendatang"] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={styles.todoTab}>
              {f === "semua" ? "Semua" : "Mendatang"}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.todoList} key={filter}>
        {list.map((t, i) => (
          <Link href="/ujian-tugas" key={t.id} className={`${styles.todoRow} reveal`} style={{ ["--i" as string]: i }}>
            <div>
              <p className={styles.todoName}>{t.shortTitle}</p>
              <p className={styles.todoDue}>{t.due}</p>
            </div>
            <span className={`pill ${pillClass[t.status]} ${styles.todoPill}`}>{statusLabel[t.status]}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const TONES: Tone[] = ["blue", "orange", "green", "purple"];

/** Agenda Beranda: jadwal rombel hari ini (hasil impor Excel), atau contoh agenda + ajakan upload jadwal. */
export function TodayAgenda() {
  const [schedule] = useSchedule();
  const { profile } = useProfile();
  const today = useClientValue(() => todayDay() ?? "", "");
  const iso = useClientValue(() => todayIso(), "");
  const items = schedule
    ? sessionsOn(schedule, iso, (today || null) as Day | null).map((e, i) => ({
        time: e.start,
        title: e.subject,
        detail: [`${e.start}–${e.end}`, e.room, e.teacher].filter(Boolean).join(" · "),
        tone: TONES[i % TONES.length],
      }))
    : agenda;
  const next = schedule && iso ? nextSession(schedule, iso) : null;
  const ended = schedule && iso ? scheduleEnded(schedule, iso) : null;

  return (
    <>
      {schedule && items.length === 0 && (
        <p className={styles.agendaEmpty}>
          {schedule.kind === "dated" ? "Tidak ada sesi hari ini 🎉" : "Tidak ada pelajaran hari ini 🎉"}
          {next && (
            <>
              <br />
              Berikutnya: {next.day} {shortDate(next.date!)} · {next.subject} {next.start}
            </>
          )}
        </p>
      )}
      <ul className={styles.agendaList}>
        {items.map((a, i) => (
          <li key={`${a.time}-${i}`} className={`tone-${a.tone} ${styles.agendaItem}`}>
            <span className={styles.agendaDot} aria-hidden="true" />
            <span className={styles.agendaTime}>{a.time}</span>
            <span>
              <span className={styles.agendaTitle}>{a.title}</span>
              <span className={styles.agendaDetail}>{a.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      {(ended || (!schedule && profile.setupDone)) && (
        <Link href="/akun?jadwal=1" className={styles.agendaNudge}>
          <span aria-hidden="true">🗓️</span>
          <span>
            <strong>{ended ? "Jadwalmu sudah selesai" : "1 langkah lagi"}</strong>
            <span>{ended ? "Upload jadwal rombel periode baru dari eLecta" : "Upload jadwal rombel dari eLecta biar agendamu otomatis"}</span>
          </span>
        </Link>
      )}
    </>
  );
}
