"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import SectionHeader from "@/components/SectionHeader";
import StatusTag from "@/components/StatusTag";
import { exams, isOpen, type TaskStatus, type Tone } from "@/lib/data";
import { taskHref, useTasks } from "@/lib/tasks";
import styles from "./DashboardCards.module.css";

const taskTag: Record<TaskStatus, { label: string; tone: Tone }> = {
  belum: { label: "Belum", tone: "orange" },
  dikerjakan: { label: "Dikerjakan", tone: "green" },
  "belum-mulai": { label: "Belum mulai", tone: "orange" },
  gagal: { label: "Gagal", tone: "orange" },
  terkumpul: { label: "Terkumpul", tone: "blue" },
};

/** Tugas yang belum dikumpulkan dan ujian, digabung menurut tanggal. */
export default function UpcomingCard() {
  const upcoming = [
    ...useTasks()
      .filter((t) => isOpen(t.status))
      .map((t) => ({ id: t.id, href: taskHref(t), date: t.date, title: t.title, when: t.due, icon: t.icon, ...taskTag[t.status] })),
    ...exams.map((e) => ({ id: e.date, href: "/ujian-tugas", date: e.date, title: e.title, when: e.when, icon: "\uF04C", label: "Ujian", tone: "purple" as Tone })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 4 }} aria-labelledby="upcoming-title">
      <SectionHeader id="upcoming-title" title="Tugas mendatang" href="/ujian-tugas" link="Semua" />
      <ul className={styles.lines}>
        {upcoming.map((u) => (
          <li key={u.id}>
            <Link href={u.href} className={`tone-${u.tone} ${styles.task}`}>
              <span className={`icon-tile ${styles.taskIcon}`}>
                <Icon code={u.icon} size={22} />
              </span>
              <span className={styles.text}>
                <span className={styles.taskTitle}>{u.title}</span>
                <span className={styles.when}>{u.when}</span>
              </span>
              <StatusTag tone={u.tone}>{u.label}</StatusTag>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
