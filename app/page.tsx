import Link from "next/link";
import Icon from "@/components/Icon";
import PageShell from "@/components/PageShell";
import ProgressBar from "@/components/ProgressBar";
import HeroStats from "@/components/home/HeroStats";
import JuiCard from "@/components/home/JuiCard";
import { Greeting, TodayAgenda, TodayLabel, TodoPanel } from "@/components/home/HomeWidgets";
import { courses, heroMessage, student } from "@/lib/data";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <PageShell size="hero" title={<Greeting name={student.firstName} />} subtitle={heroMessage} action={<HeroStats />}>
      <JuiCard />

      <div className={styles.lower}>
        <div className={styles.leftCol}>
          <div className={styles.sectionHead}>
            <h2 className="title-lg">Lanjutkan pelajaran</h2>
            <Link href="/mata-pelajaran" className={styles.seeAll}>
              Lihat semua <span className="arrow">→</span>
            </Link>
          </div>

          <div className={styles.courses}>
            {courses.slice(0, 3).map((c, i) => (
              <article key={c.id} className={`card card-hover tone-${c.tone} ${styles.course} reveal`} style={{ ["--i" as string]: 7 + i }}>
                <div className={styles.courseTop}>
                  <span className={`icon-tile ${styles.courseIcon}`}>
                    <Icon code={c.icon} size={23} />
                  </span>
                  <div>
                    <h3 className={styles.courseName}>{c.name}</h3>
                    <p className={styles.courseTopic}>{c.topic}</p>
                  </div>
                </div>
                <p className={styles.courseMeta}>
                  {c.chapter} · {c.lessons} materi
                </p>
                <ProgressBar value={c.progress} height={8} label={`Progres ${c.name}`} />
                <div className={styles.courseFoot}>
                  <span className={styles.coursePct}>{c.progress}% selesai</span>
                  <Link href="/mata-pelajaran" className={`btn btn-soft ${styles.courseBtn}`}>
                    Buka materi <span className="arrow">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <TodoPanel />
        </div>

        <aside className={`card ${styles.agenda} reveal`} style={{ ["--i" as string]: 8 }} aria-labelledby="agenda-title">
          <h2 id="agenda-title" className="title-md">
            Kelas dan Agenda hari ini
          </h2>
          <TodayLabel />
          <TodayAgenda />
          <Link href="/ujian-tugas" className={`btn ${styles.agendaCta}`}>
            Buka kalender belajar <span className="arrow">→</span>
          </Link>
        </aside>
      </div>
    </PageShell>
  );
}
