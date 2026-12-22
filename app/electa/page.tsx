import type { Metadata } from "next";
import CountUp from "@/components/CountUp";
import Hero from "@/components/Hero";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import { PageHeader } from "@/components/Topbar";
import { modules, type Tone } from "@/lib/data";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "eLecta LMS" };

const stats: { label: string; value: string; icon: string; tone: Tone }[] = [
  { label: "Modul tersedia", value: "18", icon: "\uE02F", tone: "blue" },
  { label: "Modul selesai", value: "12", icon: "\uE2E6", tone: "green" },
  { label: "Waktu belajar", value: "4j 20m", icon: "\uE8B5", tone: "orange" },
];

const activity = ["Menyelesaikan 2 materi", "Mengumpulkan latihan", "Membuka modul Informatika"];

export default function ElectaPage() {
  return (
    <>
      <PageHeader title="eLecta LMS" subtitle="Lanjutkan pembelajaran digital dan pantau progres modul." />
      <Hero
        eyebrow="ELECTA LEARNING PORTAL"
        title="Belajar kapan saja, di mana saja."
        text="Semua modul dan aktivitas kelas digital dalam satu ruang."
        cta="Buka portal"
        ctaHref="#modul"
        icon={"\uE80C"}
      />

      <section className={styles.stats} aria-label="Ringkasan modul">
        {stats.map((s, i) => (
          <div key={s.label} className={`card card-hover tone-${s.tone} ${styles.stat} reveal`} style={{ ["--i" as string]: i + 2 }}>
            <Icon code={s.icon} size={27} style={{ color: "var(--tone)" }} />
            <div>
              <p className={styles.statLabel}>{s.label}</p>
              <p className={styles.statValue}>
                <CountUp value={s.value} />
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className={styles.layout}>
        <section id="modul" className={styles.modulesWrap} aria-labelledby="modul-title">
          <h2 id="modul-title" className={`${styles.sectionTitle} reveal`} style={{ ["--i" as string]: 5 }}>
            Modul pembelajaran
          </h2>
          <div className={styles.modules}>
            {modules.map((m, i) => (
              <article key={m.name} className={`card card-hover tone-${m.tone} ${styles.module} reveal`} style={{ ["--i" as string]: i + 6 }}>
                <div className={styles.moduleTop}>
                  <span className={`icon-tile ${styles.moduleIcon}`}>
                    <Icon code={"\uEA19"} size={28} />
                  </span>
                  <div>
                    <h3 className={styles.moduleName}>{m.name}</h3>
                    <p className={styles.moduleTopic}>{m.topic}</p>
                  </div>
                </div>
                <ProgressBar value={m.progress} label={`Progres modul ${m.name}`} className={styles.moduleBar} />
                <p className={styles.modulePct}>{m.progress}% selesai</p>
              </article>
            ))}
          </div>
        </section>

        <aside className={`card ${styles.sync} reveal`} style={{ ["--i" as string]: 7 }} aria-labelledby="sync-title">
          <h2 id="sync-title" className="title-md">
            Status sinkronisasi
          </h2>
          <div className={styles.syncStatus}>
            <span className={styles.syncIcon}>
              <Icon code={"\uE2BF"} size={24} />
            </span>
            <div>
              <p className={styles.syncTitle}>Terhubung</p>
              <p className={styles.syncText}>Data kelas terakhir diperbarui.</p>
            </div>
          </div>
          <h3 className={styles.activityTitle}>Aktivitas terakhir</h3>
          <ul className={styles.activity}>
            {activity.map((a) => (
              <li key={a}>
                <Icon code={"\uE86C"} size={18} />
                {a}
              </li>
            ))}
          </ul>
          <button type="button" className={`btn btn-soft ${styles.allBtn}`}>
            Lihat semua aktivitas <span className="arrow">→</span>
          </button>
        </aside>
      </div>
    </>
  );
}
