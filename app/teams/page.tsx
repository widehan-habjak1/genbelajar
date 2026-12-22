import type { Metadata } from "next";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import { PageHeader } from "@/components/Topbar";
import { classSchedule } from "@/lib/data";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Microsoft Teams" };

const TEAMS_URL = "https://teams.microsoft.com";

const reminders = [
  { icon: "\uE855", text: "10 menit sebelum kelas" },
  { icon: "\uE85D", text: "Tugas refleksi PPKn" },
  { icon: "\uE7F4", text: "Pengumuman baru" },
];
const history = ["Matematika · 12 Des", "Bahasa Indonesia · 10 Des", "Informatika · 8 Des"];

export default function TeamsPage() {
  return (
    <>
      <PageHeader title="Microsoft Teams" subtitle="Akses kelas, jadwal pertemuan, dan aktivitas kelas." />

      <div className={styles.grid}>
        <section className={`${styles.next} reveal`} style={{ ["--i" as string]: 1 }} aria-labelledby="next-title">
          <div>
            <p className={styles.eyebrow}>KELAS BERIKUTNYA</p>
            <h2 id="next-title" className={styles.nextTitle}>
              Matematika · Kelas X RPL
            </h2>
            <p className={styles.nextTime}>Hari ini · 13:00–14:30</p>
            <p className={styles.teacher}>Bersama Pak Budi Santoso</p>
            <a href={TEAMS_URL} target="_blank" rel="noreferrer" className={`btn btn-navy ${styles.join}`}>
              <Icon code={"\uE070"} size={18} /> Gabung kelas
            </a>
          </div>
          <span className={styles.illus} aria-hidden="true">
            <Icon code={"\uF233"} size={72} className="float" />
          </span>
        </section>

        <section className={`card ${styles.side} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="rem-title">
          <h2 id="rem-title" className="title-sm">
            Pengingat kelas
          </h2>
          <ul className={styles.iconList}>
            {reminders.map((r) => (
              <li key={r.text}>
                <Icon code={r.icon} size={18} className={styles.blue} />
                {r.text}
              </li>
            ))}
          </ul>
        </section>

        <section className={`card ${styles.schedule} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="sch-title">
          <h2 id="sch-title" className="title-md">
            Jadwal kelas
          </h2>
          <ol className={styles.timeline}>
            {classSchedule.map((c, i) => (
              <li key={c.time} className={`tone-${c.tone} ${styles.slot} reveal`} style={{ ["--i" as string]: i + 4 }}>
                <span className={styles.slotTime}>{c.time}</span>
                <span className={styles.marker} aria-hidden="true" />
                <span>
                  <span className={styles.slotSubject}>{c.subject}</span>
                  <span className={styles.slotRoom}>{c.room}</span>
                  <span className={`pill pill-blue ${styles.slotType}`}>{c.type}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.sideStack}>
          <section className={`card ${styles.side} reveal`} style={{ ["--i" as string]: 4 }} aria-labelledby="hist-title">
            <h2 id="hist-title" className="title-md">
              Riwayat pertemuan
            </h2>
            <ul className={`${styles.iconList} ${styles.history}`}>
              {history.map((h) => (
                <li key={h}>
                  <Icon code={"\uE889"} size={18} className={styles.muted} />
                  {h}
                </li>
              ))}
            </ul>
          </section>

          <section className={`card ${styles.side} ${styles.activity} reveal`} style={{ ["--i" as string]: 5 }} aria-labelledby="act-title">
            <h2 id="act-title" className="title-md">
              Aktivitas kelas
            </h2>
            <p className={styles.activityText}>2 tugas baru dan 1 pengumuman kelas.</p>
            <div className="tone-green">
              <ProgressBar value={70} label="Aktivitas kelas selesai" />
            </div>
            <p className={styles.activityPct}>70% aktivitas selesai</p>
            <a href={TEAMS_URL} target="_blank" rel="noreferrer" className={`btn btn-soft ${styles.openTeams}`}>
              Buka Microsoft Teams <span className="arrow">→</span>
            </a>
          </section>
        </div>
      </div>
    </>
  );
}
