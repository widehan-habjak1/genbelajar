import Link from "next/link";
import CountUp from "@/components/CountUp";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import { HomeTopbar } from "@/components/Topbar";
import { Greeting, JuiFloat, SummaryPrompt, TodayLabel, TodoPanel } from "@/components/home/HomeWidgets";
import { agenda, courses, student, type Tone } from "@/lib/data";
import styles from "./page.module.css";

const metrics: { label: string; value: string; sub: string; icon: string; tone: Tone }[] = [
  { label: "Materi selesai", value: "12", sub: "dari 18", icon: "\uE02F", tone: "blue" },
  { label: "Tugas aktif", value: "2", sub: "perlu dikumpulkan", icon: "\uE2E6", tone: "green" },
  { label: "Waktu belajar", value: "4j 20m", sub: "minggu ini", icon: "\uE8B5", tone: "orange" },
  { label: "Poin belajar", value: "860", sub: "total poin", icon: "\uE8D0", tone: "purple" },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <HomeTopbar />

      <section className={styles.hero}>
        <Greeting name={student.firstName} />
        <p className={`${styles.heroSub} reveal`} style={{ ["--i" as string]: 1 }}>
          Siap lanjut belajar hari ini?
        </p>
        <SummaryPrompt />
      </section>

      <section className={styles.metrics} aria-label="Ringkasan belajar">
        {metrics.map((m, i) => (
          <div key={m.label} className={`card card-hover tone-${m.tone} ${styles.metric} reveal`} style={{ ["--i" as string]: 3 + i }}>
            <span className={`icon-tile ${styles.metricIcon}`}>
              <Icon code={m.icon} size={19} />
            </span>
            <div>
              <p className={styles.metricLabel}>{m.label}</p>
              <p className={styles.metricValue}>
                <CountUp value={m.value} />
              </p>
              <p className={styles.metricSub}>{m.sub}</p>
            </div>
          </div>
        ))}
      </section>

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
          <ul className={styles.agendaList}>
            {agenda.map((a) => (
              <li key={a.time} className={`tone-${a.tone} ${styles.agendaItem}`}>
                <span className={styles.agendaDot} aria-hidden="true" />
                <span className={styles.agendaTime}>{a.time}</span>
                <span>
                  <span className={styles.agendaTitle}>{a.title}</span>
                  <span className={styles.agendaDetail}>{a.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href="/ujian-tugas" className={`btn ${styles.agendaCta}`}>
            Buka kalender belajar <span className="arrow">→</span>
          </Link>
        </aside>
      </div>

      <JuiFloat />
    </div>
  );
}
