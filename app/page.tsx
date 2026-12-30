import Link from "next/link";
import PageShell from "@/components/PageShell";
import HeroStats from "@/components/home/HeroStats";
import JuiCard from "@/components/home/JuiCard";
import PathCard from "@/components/home/PathCard";
import { Greeting, TodayAgenda, TodayLabel, TodoPanel } from "@/components/home/HomeWidgets";
import { heroMessage, student } from "@/lib/data";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <PageShell size="hero" title={<Greeting name={student.firstName} />} subtitle={heroMessage} action={<HeroStats />}>
      <JuiCard />

      <div className={styles.lower}>
        <PathCard />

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

      <TodoPanel />
    </PageShell>
  );
}
