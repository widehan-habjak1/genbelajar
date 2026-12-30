"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Segmented from "@/components/Segmented";
import { bookmarkKey, chaptersOf, useBookmarks } from "@/lib/courses";
import { student, type Course, type LessonStatus } from "@/lib/data";
import styles from "./page.module.css";

const statusText: Record<LessonStatus, string> = { done: "Selesai", current: "Sedang dipelajari", next: "Belum", quiz: "Kuis" };
const semesters = [
  { value: "1", label: "Semester 1" },
  { value: "2", label: "Semester 2" },
];

/** Kartu "Materi pembelajaran": daftar bab yang bisa dibuka, dengan bookmark per materi. */
export default function ChapterList({ course }: { course: Course }) {
  const chapters = chaptersOf(course);
  const [semester, setSemester] = useState(String(student.semester));
  const [open, setOpen] = useState<string[]>(() => chapters.filter((c) => c.active).map((c) => c.label));
  const { keys, toggle } = useBookmarks();

  // Bab di bawahnya meluncur ke posisi baru lewat transform, bukan animasi tinggi.
  const listRef = useRef<HTMLUListElement>(null);
  const before = useRef<number[] | null>(null);
  const tops = () => [...(listRef.current?.children ?? [])].map((el) => el.getBoundingClientRect().top);
  const toggleChapter = (label: string) => {
    before.current = tops();
    setOpen(open.includes(label) ? open.filter((l) => l !== label) : [...open, label]);
  };
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tops().forEach((top, i) => {
      const shift = old[i] - top;
      if (shift) listRef.current?.children[i].animate([{ transform: `translateY(${shift}px)` }, { transform: "none" }], { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });
  }, [open]);

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="chapters-title">
      <div className={styles.chaptersHead}>
        <h2 id="chapters-title" className="title-card">
          Materi pembelajaran
        </h2>
        <Segmented label="Pilih semester" size="sm" options={semesters} value={semester} onChange={setSemester} />
      </div>

      {semester !== String(student.semester) ? (
        <p className={styles.closed}>Materi semester {semester} belum dibuka.</p>
      ) : (
        <ul ref={listRef} className={styles.chapters}>
          {chapters.map((ch) => {
            const lessons = ch.lessons.filter((l) => l.status !== "quiz");
            const done = lessons.filter((l) => l.status === "done").length;
            const isOpen = open.includes(ch.label);
            const panelId = `bab-${ch.label.replace(/\W+/g, "-").toLowerCase()}`;
            return (
              <li key={ch.label}>
                <h3 className={styles.chapterTitle}>
                  <button type="button" className={styles.chapter} aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggleChapter(ch.label)}>
                    <span className={styles.chapterText}>
                      <span className={styles.chapterName}>
                        {ch.label}: {ch.topic}
                      </span>
                      <span className={styles.chapterMeta}>{ch.opens ? `Mulai ${ch.opens}` : `${done} dari ${lessons.length} materi selesai`}</span>
                    </span>
                    <Icon code={"\uE5CF"} size={24} className={styles.arrow} />
                  </button>
                </h3>
                <div id={panelId} hidden={!isOpen} className={styles.panel}>
                  {ch.opens ? (
                    <p className={styles.closed}>Materinya bisa dibuka mulai {ch.opens}.</p>
                  ) : (
                    <ol className={styles.lessons}>
                      {lessons.map((l, i) => {
                        const key = bookmarkKey(course.id, l.title);
                        const saved = keys.includes(key);
                        return (
                          <li key={l.title} className={styles.lesson} data-status={l.status} aria-current={l.status === "current" ? "step" : undefined}>
                            <span className={styles.node} aria-hidden="true">
                              {l.status === "next" ? i + 1 : <Icon code={l.status === "done" ? "\uE5CA" : "\uE037"} size={16} />}
                            </span>
                            <div className={styles.lessonText}>
                              <p className={styles.lessonTitle}>{l.title}</p>
                              {l.media && <p className={styles.media}>{l.media}</p>}
                            </div>
                            <p className={styles.status}>{statusText[l.status]}</p>
                            <button type="button" className={styles.bookmark} aria-pressed={saved} aria-label={`Bookmark ${l.title}`} onClick={() => toggle(key)}>
                              <Icon code={saved ? "\uE866" : "\uE867"} size={22} />
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
