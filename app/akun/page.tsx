import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { PageHeader } from "@/components/Topbar";
import { student, type Tone } from "@/lib/data";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Akun Siswa" };

const metrics: { label: string; value: string; icon: string; tone: Tone }[] = [
  { label: "Kelas", value: student.kelas, icon: "\uE80C", tone: "blue" },
  { label: "Bergabung", value: student.joined, icon: "\uEBCC", tone: "orange" },
  { label: "Pencapaian", value: "4 badge", icon: "\uE7AF", tone: "purple" },
];

const academic = [
  ["NIS", student.nis],
  ["Program keahlian", student.program],
  ["Wali kelas", student.waliKelas],
  ["Tahun ajaran", student.tahunAjaran],
];

const badges: { label: string; icon: string; tone: Tone }[] = [
  { label: "4-day streak", icon: "\uEF55", tone: "orange" },
  { label: "12 materi selesai", icon: "\uEA19", tone: "blue" },
  { label: "Tugas konsisten", icon: "\uE2E6", tone: "green" },
  { label: "Top learner", icon: "\uE838", tone: "purple" },
];

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Akun Siswa" subtitle="Kelola profil, informasi akademik, dan pencapaianmu." />

      <section className={`card ${styles.profile} reveal`} style={{ ["--i" as string]: 1 }} aria-label="Profil">
        <span className={styles.avatar}>{student.initials}</span>
        <div className={styles.who}>
          <h2 className={styles.name}>{student.name}</h2>
          <p className={styles.role}>{student.role}</p>
          <span className={`pill pill-green ${styles.active}`}>Akun aktif</span>
        </div>
        <Link href="/pengaturan" className={`btn btn-soft ${styles.edit}`}>
          <Icon code={"\uE3C9"} size={18} /> Edit profil
        </Link>
      </section>

      <section className={styles.metrics} aria-label="Ringkasan akun">
        {metrics.map((m, i) => (
          <div key={m.label} className={`card card-hover tone-${m.tone} ${styles.metric} reveal`} style={{ ["--i" as string]: i + 2 }}>
            <Icon code={m.icon} size={28} style={{ color: "var(--tone)" }} />
            <div>
              <p className={styles.metricLabel}>{m.label}</p>
              <p className={styles.metricValue}>{m.value}</p>
            </div>
          </div>
        ))}
      </section>

      <div className={styles.lower}>
        <section className={`card ${styles.panel} reveal`} style={{ ["--i" as string]: 5 }} aria-labelledby="acad-title">
          <h2 id="acad-title" className="title-md">
            Informasi akademik
          </h2>
          <dl className={styles.info}>
            {academic.map(([k, v]) => (
              <div key={k} className={styles.infoRow}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`card ${styles.panel} reveal`} style={{ ["--i" as string]: 6 }} aria-labelledby="ach-title">
          <h2 id="ach-title" className="title-md">
            Pencapaian
          </h2>
          <ul className={styles.badges}>
            {badges.map((b, i) => (
              <li key={b.label} className={`tone-${b.tone} ${styles.badge} reveal`} style={{ ["--i" as string]: i + 7 }}>
                <Icon code={b.icon} size={30} className={styles.badgeIcon} />
                <span>{b.label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
