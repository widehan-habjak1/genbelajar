"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import ListRow from "@/components/ListRow";
import PageShell from "@/components/PageShell";
import ProgressBar from "@/components/ProgressBar";
import SectionHeader from "@/components/SectionHeader";
import Segmented from "@/components/Segmented";
import StudentClass from "@/components/StudentClass";
import { useBookmarks } from "@/lib/courses";
import { chapterPaths, courses, recentCourses, student, type Course } from "@/lib/data";
import styles from "./page.module.css";

type Filter = "all" | "required" | "elective";
const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "required", label: "Wajib" },
  { value: "elective", label: "Pilihan" },
];

const groups = [
  { id: "required" as const, title: "Mata pelajaran wajib", list: courses.filter((c) => c.required) },
  { id: "elective" as const, title: "Mata pelajaran pilihan", list: courses.filter((c) => !c.required) },
];

const recent = recentCourses.flatMap((id) => {
  const course = courses.find((c) => c.id === id);
  const lesson = chapterPaths.find((p) => p.courseId === id)?.lessons.find((l) => l.status === "current");
  return course && lesson ? [{ course, title: lesson.title }] : [];
});

const BOOKMARKS_SHOWN = 3;
const order = (i: number) => ({ ["--i" as string]: i });
const hrefOf = (c: Course) => `/mata-pelajaran/${c.slug}`;

export default function CoursesView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [allBookmarks, setAllBookmarks] = useState(false);
  const { items } = useBookmarks();
  const bookmarks = allBookmarks ? items : items.slice(0, BOOKMARKS_SHOWN);
  const shown = groups.filter((g) => filter === "all" || g.id === filter);

  return (
    <PageShell
      title="Mata Pelajaran"
      subtitle={
        <>
          {courses.length} mata pelajaran, <StudentClass program />, semester {student.semester}.
        </>
      }
      action={<Segmented label="Tampilkan mata pelajaran" options={filters} value={filter} onChange={setFilter} />}
    >
      <div className={styles.top}>
        <section className={`card ${styles.card} reveal`} style={order(1)} aria-labelledby="recent-title">
          <SectionHeader id="recent-title" title="Terakhir dibuka" />
          <ul className={styles.list}>
            {recent.map(({ course, title }, i) => (
              <ListRow key={course.id} icon={course.icon} tone={course.tone} title={title} detail={`${course.name}, ${course.chapter}`}>
                <Link href={hrefOf(course)} className={`btn ${i === 0 ? "btn-primary" : "btn-secondary"}`}>
                  Lanjut<span className="sr-only"> {title}</span>
                </Link>
              </ListRow>
            ))}
          </ul>
        </section>

        <section className={`card ${styles.card} reveal`} style={order(2)} aria-labelledby="bookmark-title">
          <div className={styles.head}>
            <h2 id="bookmark-title" className="title-card">
              Bookmark
            </h2>
            {items.length > BOOKMARKS_SHOWN && (
              <button type="button" className={styles.more} aria-expanded={allBookmarks} onClick={() => setAllBookmarks(!allBookmarks)}>
                {allBookmarks ? "Ringkas" : `Semua (${items.length})`}
              </button>
            )}
          </div>
          {items.length > 0 ? (
            <ul className={styles.list}>
              {bookmarks.map((b) => (
                <ListRow
                  key={b.key}
                  icon={b.course.icon}
                  tone={b.course.tone}
                  title={
                    <Link href={hrefOf(b.course)} className={styles.rowLink}>
                      {b.title}
                    </Link>
                  }
                  detail={`${b.course.name}, ${b.chapter}`}
                >
                  <Icon code={"\uE866"} size={22} className={styles.mark} />
                </ListRow>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>Belum ada bookmark. Buka satu mapel, lalu ketuk ikon bookmark di materinya.</p>
          )}
        </section>
      </div>

      {shown.map((g, gi) => (
        <section key={g.id} className={styles.group} aria-labelledby={`${g.id}-title`}>
          <div className={`${styles.head} reveal`} style={order(3 + gi * 4)}>
            <h2 id={`${g.id}-title`} className={styles.groupTitle}>
              {g.title}
            </h2>
            <p className={styles.count}>{g.list.length} mapel</p>
          </div>
          <ul className={styles.grid}>
            {g.list.map((c, i) => (
              <li key={c.id} className="reveal" style={order(4 + gi * 4 + (i % 3))}>
                <Link href={hrefOf(c)} className={`card card-hover tone-${c.tone} ${styles.course}`}>
                  <span className={styles.courseTop}>
                    <span className={`icon-tile ${styles.icon}`}>
                      <Icon code={c.icon} size={24} />
                    </span>
                    <span className={styles.text}>
                      <span className={styles.name}>{c.name}</span>
                      <span className={styles.topic}>
                        {c.chapter}, {c.topic}
                      </span>
                    </span>
                    <Icon code={"\uE5CC"} size={22} className={styles.chevron} />
                  </span>
                  <ProgressBar value={c.progress} height={8} label={`Progres ${c.name}`} />
                  <span className={styles.foot}>
                    {c.done} dari {c.lessons} materi <strong>{c.progress}%</strong>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PageShell>
  );
}
