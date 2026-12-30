"use client";

import { useState } from "react";
import LearningPath from "@/components/LearningPath";
import { chapterPaths, courses, dashboardPaths } from "@/lib/data";
import styles from "./PathCard.module.css";

const paths = dashboardPaths.flatMap((id) => {
  const course = courses.find((c) => c.id === id);
  const lessons = chapterPaths.find((p) => p.courseId === id)?.lessons;
  return course && lessons ? [{ course, lessons }] : [];
});

/** Kartu "Jalur belajar" di Dashboard: pilih mapel, lalu lihat jalur bab yang sedang berjalan. */
export default function PathCard() {
  const [activeId, setActiveId] = useState(paths[0]?.course.id);
  // Saat halaman dibuka garis menunggu kartu muncul dulu; saat ganti mapel langsung tergambar.
  const [switched, setSwitched] = useState(false);
  const active = paths.find((p) => p.course.id === activeId);
  if (!active) return null;
  const { course, lessons } = active;
  const select = (id: string) => {
    setActiveId(id);
    setSwitched(true);
  };

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="path-title">
      <div className={styles.subjects} role="group" aria-label="Pilih mata pelajaran">
        {paths.map((p) => (
          <button key={p.course.id} type="button" className={styles.subject} aria-pressed={p.course.id === activeId} onClick={() => select(p.course.id)}>
            {p.course.name} <span className={styles.percent}>{p.course.progress}%</span>
          </button>
        ))}
      </div>

      <div className={styles.head}>
        <h2 id="path-title" className={styles.title}>
          {course.chapter}: {course.topic}
        </h2>
        <p className={styles.count}>
          {course.done} dari {course.lessons} materi
        </p>
      </div>

      <LearningPath key={course.id} lessons={lessons} href={`/mata-pelajaran/${course.slug}`} label={`Jalur materi ${course.name}`} delay={switched ? 0 : 500} />
    </section>
  );
}
