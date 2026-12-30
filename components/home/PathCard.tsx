"use client";

import { useState } from "react";
import LearningPath from "@/components/LearningPath";
import { chapterPaths, courses } from "@/lib/data";
import styles from "./PathCard.module.css";

const paths = chapterPaths.flatMap((p) => {
  const course = courses.find((c) => c.id === p.courseId);
  if (!course) return [];
  // Kuis tidak dihitung sebagai materi.
  const lessons = p.lessons.filter((l) => l.status !== "quiz");
  const done = lessons.filter((l) => l.status === "done").length;
  return [{ course, lessons: p.lessons, done, total: lessons.length, percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0 }];
});

/** Kartu "Jalur belajar" di Dashboard: pilih mapel, lalu lihat jalur bab yang sedang berjalan. */
export default function PathCard() {
  const [activeId, setActiveId] = useState(paths[0]?.course.id);
  // Saat halaman dibuka garis menunggu kartu muncul dulu; saat ganti mapel langsung tergambar.
  const [switched, setSwitched] = useState(false);
  const active = paths.find((p) => p.course.id === activeId);
  if (!active) return null;
  const { course, lessons, done, total } = active;
  const select = (id: string) => {
    setActiveId(id);
    setSwitched(true);
  };

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="path-title">
      <div className={styles.subjects} role="group" aria-label="Pilih mata pelajaran">
        {paths.map((p) => (
          <button key={p.course.id} type="button" className={styles.subject} aria-pressed={p.course.id === activeId} onClick={() => select(p.course.id)}>
            {p.course.name} <span className={styles.percent}>{p.percent}%</span>
          </button>
        ))}
      </div>

      <div className={styles.head}>
        <h2 id="path-title" className={styles.title}>
          {course.chapter}: {course.topic}
        </h2>
        <p className={styles.count}>
          {done} dari {total} materi
        </p>
      </div>

      <LearningPath key={course.id} lessons={lessons} href="/mata-pelajaran" label={`Jalur materi ${course.name}`} delay={switched ? 0 : 500} />
    </section>
  );
}
