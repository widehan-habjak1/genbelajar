import Link from "next/link";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import SectionHeader from "@/components/SectionHeader";
import StatusTag from "@/components/StatusTag";
import { activities, announcements, courses, exams, progressCards, quickAccess, tasks, type TaskStatus, type Tone } from "@/lib/data";
import styles from "./DashboardCards.module.css";

const taskTag: Record<TaskStatus, { label: string; tone: Tone }> = {
  belum: { label: "Belum", tone: "orange" },
  dikerjakan: { label: "Dikerjakan", tone: "green" },
  "belum-mulai": { label: "Belum mulai", tone: "orange" },
  terkumpul: { label: "Terkumpul", tone: "blue" },
};

/** Tugas yang belum dikumpulkan dan ujian, digabung menurut tanggal. */
const upcoming = [
  ...tasks.filter((t) => t.status !== "terkumpul").map((t) => ({ id: t.id, date: t.date, title: t.title, when: t.due, icon: t.icon, ...taskTag[t.status] })),
  ...exams.map((e) => ({ id: e.date, date: e.date, title: e.title, when: e.when, icon: "\uF04C", label: "Ujian", tone: "purple" as Tone })),
]
  .sort((a, b) => a.date.localeCompare(b.date))
  .slice(0, 3);

const order = (i: number) => ({ ["--i" as string]: i });

export function UpcomingCard() {
  return (
    <section className={`card ${styles.card} reveal`} style={order(5)} aria-labelledby="upcoming-title">
      <SectionHeader id="upcoming-title" title="Tugas mendatang" href="/ujian-tugas" link="Semua" />
      <ul className={styles.lines}>
        {upcoming.map((u) => (
          <li key={u.id}>
            <Link href="/ujian-tugas" className={`tone-${u.tone} ${styles.task}`}>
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

export function AnnouncementCard() {
  return (
    <section className={`card ${styles.card} reveal`} style={order(7)} aria-labelledby="news-title">
      <SectionHeader id="news-title" title="Pengumuman Genju" href="/segera-hadir/pengumuman" link="Semua" />
      <ul className={styles.lines}>
        {announcements.map((a) => (
          <li key={a.title} className={styles.news}>
            <p className={styles.taskTitle}>{a.title}</p>
            <p className={styles.when}>{a.when}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProgressCard() {
  return (
    <section className={`card ${styles.card} reveal`} style={{ ...order(8), gap: 18 }} aria-labelledby="progress-title">
      <SectionHeader id="progress-title" title="Progres belajar" href="/segera-hadir/laporan-mingguan" link="Laporan mingguan" />
      {progressCards.map(({ courseId, tone }) => {
        const course = courses.find((c) => c.id === courseId);
        return (
          course && (
            <div key={courseId} className={`tone-${tone} ${styles.progress}`}>
              <p className={styles.progressLabel}>
                {course.name} <span>{course.progress}%</span>
              </p>
              <ProgressBar value={course.progress} height={8} label={`Progres ${course.name}`} />
            </div>
          )
        );
      })}
    </section>
  );
}

export function ActivityCard() {
  return (
    <section className={`card ${styles.card} reveal`} style={order(9)} aria-labelledby="activity-title">
      <SectionHeader id="activity-title" title="Aktivitas terakhir" href="/segera-hadir/riwayat" link="Riwayat" />
      <ul className={styles.activities}>
        {activities.map((a) => (
          <li key={a.title} className={styles.activity}>
            <span className={styles.activityIcon}>
              <Icon code={a.icon} size={20} />
            </span>
            <span className={styles.text}>
              <span className={styles.activityTitle}>{a.title}</span>
              <span className={styles.when}>{a.when}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function QuickAccessCard() {
  return (
    <section className={`card ${styles.card} reveal`} style={{ ...order(10), gap: 10 }} aria-labelledby="quick-title">
      <SectionHeader id="quick-title" title="Akses cepat" />
      <ul className={styles.quick}>
        {quickAccess.map((q) => {
          const body = (
            <>
              <Icon code={q.icon} size={20} /> {q.label}
            </>
          );
          return (
            <li key={q.label}>
              {q.external ? (
                <a href={q.href} target="_blank" rel="noreferrer" className={styles.quickLink}>
                  {body}
                  <span className="sr-only">, tab baru</span>
                </a>
              ) : (
                <Link href={q.href} className={styles.quickLink}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
