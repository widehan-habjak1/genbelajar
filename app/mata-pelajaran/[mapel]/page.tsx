import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import LearningPath from "@/components/LearningPath";
import PageShell from "@/components/PageShell";
import ProgressBar from "@/components/ProgressBar";
import SectionHeader from "@/components/SectionHeader";
import StudentClass from "@/components/StudentClass";
import { chapterPaths, courseDetails, courses, externalLinks, student } from "@/lib/data";
import ChapterList from "./ChapterList";
import styles from "./page.module.css";

type Props = { params: Promise<{ mapel: string }> };

// Semua halamannya sudah dibuat saat build, jadi tidak perlu tampilan tunggu.
export const instant = false;
export const generateStaticParams = () => courses.map(({ slug }) => ({ mapel: slug }));

const find = async (params: Props["params"]) => {
  const { mapel } = await params;
  return courses.find((c) => c.slug === mapel);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find(params))?.name };
}

const LESSON_HREF = "/segera-hadir/materi"; // halaman materi belum dibuat
const electa = externalLinks[0];
const order = (i: number) => ({ ["--i" as string]: i });

export default async function CoursePage({ params }: Props) {
  const course = await find(params);
  if (!course) notFound();

  const detail = courseDetails[course.id];
  const lessons = chapterPaths.find((p) => p.courseId === course.id)?.lessons ?? [];
  const current = lessons.findIndex((l) => l.status === "current");
  const info = [
    ["Tutor", detail?.tutor ?? "Belum diisi"],
    ["Jadwal", detail?.schedule ?? "Belum diisi"],
    ["Semester", `${student.semester} dari 2`],
    ...(detail?.chapterCount ? [["Jumlah bab", `${detail.chapterCount} bab`]] : []),
  ];
  const ask = (text: string) => `/genjuai?q=${encodeURIComponent(text)}`;
  const topic = current >= 0 ? `"${lessons[current].title}" (${course.name}, ${course.chapter})` : "";
  const start = detail?.formula ? "rumus" : "konsep";

  return (
    <PageShell
      parent={{ href: "/mata-pelajaran", label: "Mata Pelajaran" }}
      title={course.name}
      pageName={`Detail mapel, ${course.name}`}
      subtitle={
        <>
          Mapel {course.required ? "wajib" : "pilihan"}, <StudentClass />.{detail?.tutor && ` Tutor: ${detail.tutor}.`}
        </>
      }
      action={
        <div className={styles.actions}>
          {electa.external ? (
            <a href={electa.href} target="_blank" rel="noreferrer" className="btn btn-secondary">
              Buka di eLecta<span className="sr-only">, tab baru</span>
            </a>
          ) : (
            <Link href={electa.href} className="btn btn-secondary">
              Buka di eLecta
            </Link>
          )}
          <Link href={LESSON_HREF} className="btn btn-primary">
            Lanjut belajar
          </Link>
        </div>
      }
    >
      <div className={styles.row}>
        <section className={`card ${styles.path} reveal`} style={order(1)} aria-labelledby="path-title">
          <div className={styles.pathHead}>
            <h2 id="path-title" className={styles.pathTitle}>
              {course.chapter}: {course.topic}
            </h2>
            <p className={styles.pathCount}>
              {course.done} dari {course.lessons} materi
            </p>
          </div>
          <LearningPath lessons={lessons} href={LESSON_HREF} label={`Jalur materi ${course.name}`} delay={300} />
        </section>

        <section className={`card ${styles.card} reveal`} style={order(2)} aria-labelledby="about-title">
          <SectionHeader id="about-title" title="Gambaran umum" />
          {detail && <p className={styles.body}>{detail.description}</p>}
          <dl className={styles.info}>
            {info.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={`tone-${course.tone} ${styles.progress}`}>
            <p>
              Progres bab ini <span>{course.progress}%</span>
            </p>
            <ProgressBar value={course.progress} height={8} label="Progres bab ini" />
          </div>
        </section>
      </div>

      <div className={`${styles.row} ${styles.second}`}>
        <ChapterList course={course} />

        <div className={styles.side}>
          {detail?.goals && (
            <section className={`card ${styles.card} reveal`} style={order(4)} aria-labelledby="goals-title">
              <SectionHeader id="goals-title" title="Tujuan pembelajaran" />
              <ul className={styles.goals}>
                {detail.goals.map((g) => (
                  <li key={g.text} data-done={g.done || undefined}>
                    <Icon code={g.done ? "\uE86C" : "\uE836"} size={22} />
                    <span>
                      {g.text}
                      <span className="sr-only">, {g.done ? "tercapai" : "belum tercapai"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {current >= 0 && (
            <section className={`${styles.jui} reveal`} style={order(5)} aria-labelledby="ask-title">
              <div className={styles.juiHead}>
                <span className={styles.juiIcon}>
                  <Icon code={"\uE65F"} size={18} />
                </span>
                <h2 id="ask-title">Jui</h2>
              </div>
              <p className={styles.juiText}>
                Kamu sedang di materi {current + 1}. Mau dijelaskan dari contoh atau dari {start}nya dulu?
              </p>
              <ul className={styles.asks}>
                <li>
                  <Link href={ask(`Jelaskan materi ${topic}, mulai dari contoh`)}>Mulai dari contoh</Link>
                </li>
                <li>
                  <Link href={ask(`Jelaskan materi ${topic}, mulai dari ${start}nya`)}>Mulai dari {start}</Link>
                </li>
                <li>
                  <Link href={ask(`Buat 5 latihan soal tentang ${topic}`)}>Buat 5 latihan soal</Link>
                </li>
              </ul>
            </section>
          )}
        </div>
      </div>
    </PageShell>
  );
}
