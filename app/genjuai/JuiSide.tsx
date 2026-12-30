"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import SectionHeader from "@/components/SectionHeader";
import { courses, isOpen, juiSkills, practice, recentCourses, SAMPLE_TODAY } from "@/lib/data";
import { examsThisWeek, useTasks } from "@/lib/tasks";
import styles from "./page.module.css";

const course = courses.find((c) => c.id === recentCourses[0])!;

/** Kolom kanan: data yang ikut dikirim ke Jui, dan hal yang bisa diminta. */
export default function JuiSide({ onPick }: { onPick: (starter: string) => void }) {
  const open = useTasks()
    .filter((t) => isOpen(t.status))
    .sort((a, b) => a.date.localeCompare(b.date));
  const next = open[0];
  const context = [
    { icon: course.icon, title: `${course.name}, ${course.chapter}`, detail: `${course.done} dari ${course.lessons} materi selesai` },
    {
      icon: "\uE85D",
      title: `${open.length} tugas, ${examsThisWeek} ujian`,
      detail: next ? `Terdekat ${next.date === SAMPLE_TODAY ? "malam ini, 23:59" : next.due}` : "Semua tugas sudah dikumpulkan",
    },
    { icon: "\uF092", title: `${practice.total} soal terakhir`, detail: `${practice.correct}% benar` },
  ];

  return (
    <div className={styles.side}>
      <section className={`card ${styles.sees} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="sees-title">
        <SectionHeader id="sees-title" title="Yang Jui lihat" />
        <ul className={styles.context}>
          {context.map((c) => (
            <li key={c.icon}>
              <span className={styles.contextIcon}>
                <Icon code={c.icon} size={20} />
              </span>
              <span className={styles.contextText}>
                <strong>{c.title}</strong>
                <span>{c.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`card ${styles.helps} reveal`} style={{ ["--i" as string]: 4 }} aria-labelledby="helps-title">
        <SectionHeader id="helps-title" title="Jui bisa bantu" />
        <ul className={styles.skills}>
          {juiSkills.map((s) => (
            <li key={s.label}>
              {s.href ? (
                <Link href={s.href} className={styles.skill}>
                  <Icon code={s.icon} size={20} /> {s.label}
                </Link>
              ) : (
                <button type="button" className={styles.skill} onClick={() => onPick(s.starter!)}>
                  <Icon code={s.icon} size={20} /> {s.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
