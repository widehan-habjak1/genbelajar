"use client";

import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Avatar from "@/components/profile/Avatar";
import EditProfile from "@/components/profile/EditProfile";
import ScheduleImport from "@/components/profile/ScheduleImport";
import ScheduleWeek from "@/components/profile/ScheduleWeek";
import { student } from "@/lib/data";
import { FOCUS, STYLES, THEMES, nextSession, scheduleEnded, sessionsOn, shortDate, todayDay, todayIso, useProfile, useSchedule } from "@/lib/profile";
import styles from "./page.module.css";

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

const badges = [
  { label: "4-day streak", emoji: "🔥", bg: "#ffe6d5" },
  { label: "12 materi selesai", emoji: "📚", bg: "#dcebff" },
  { label: "Tugas konsisten", emoji: "✅", bg: "#dbf5e6" },
  { label: "Top learner", emoji: "🏆", bg: "#ece3ff" },
];

export default function ProfileView() {
  const hydrated = useHydrated();
  const params = useSearchParams();
  const { profile, update } = useProfile();
  const [schedule] = useSchedule();
  const [editOpen, setEditOpen] = useState(false);
  const [importOpen, setImportOpen] = useState<boolean | null>(null);
  const [weekOpen, setWeekOpen] = useState(false);

  // ?jadwal=1 (dari Beranda) langsung membuka impor jadwal.
  const importShown = importOpen ?? (hydrated && params.get("jadwal") === "1" && (!schedule || !!scheduleEnded(schedule, todayIso())));

  const t = THEMES[profile.theme];
  const style = STYLES[profile.style];
  const today = todayDay();
  const todayClasses = schedule ? sessionsOn(schedule, todayIso(), today) : [];
  const next = schedule ? nextSession(schedule, todayIso()) : null;
  const ended = schedule ? scheduleEnded(schedule, todayIso()) : null;
  const unit = schedule?.kind === "dated" ? "sesi" : "pelajaran";

  const checklist = [
    { label: "Setup awal", done: profile.setupDone && !profile.skipped, action: () => update({ setupDone: false }) },
    { label: "Personalisasi profil", done: !!(profile.avatar || profile.bio || profile.status || profile.theme !== "genju"), action: () => setEditOpen(true) },
    { label: "Upload jadwal rombel", done: !!schedule, action: () => setImportOpen(true) },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const nextTodo = checklist.find((c) => !c.done);

  return (
    <>
      {/* Hero bertema */}
      <section className={`${styles.hero} reveal`} style={{ ["--i" as string]: 1, ["--from" as string]: t.from, ["--via" as string]: t.via, ["--to" as string]: t.to, ["--ink" as string]: t.ink }} aria-label="Profil">
        <span className={styles.blobA} aria-hidden="true" />
        <span className={styles.blobB} aria-hidden="true" />
        <div className={styles.heroInner}>
          <Avatar profile={profile} size={112} className={styles.heroAvatar} />
          <div className={styles.who}>
            <div className={styles.nameRow}>
              <h2 className={styles.name}>{profile.name}</h2>
              <span className={styles.handle}>@{profile.nickname.toLowerCase().replace(/\s+/g, "")}</span>
            </div>
            <div className={styles.tags}>
              <span className={styles.tag}>Kelas {profile.kelas}</span>
              <span className={styles.tag}>{profile.program}</span>
              <span className={styles.tag}>
                {style.emoji} {style.label}
              </span>
            </div>
            {profile.bio && <p className={styles.bio}>{profile.bio}</p>}
            {profile.interests.length > 0 && (
              <p className={styles.interests}>
                {profile.interests.map((x) => (
                  <span key={x}>#{x}</span>
                ))}
              </p>
            )}
          </div>
          {profile.status && (
            <p className={styles.status}>
              <span className="sr-only">Status: </span>
              {profile.status}
            </p>
          )}
          <div className={styles.heroActions}>
            <button type="button" className={styles.editBtn} onClick={() => setEditOpen(true)}>
              ✏️ Edit profil
            </button>
          </div>
        </div>
      </section>

      {/* Checklist profil */}
      {hydrated && doneCount < checklist.length && (
        <section className={`card ${styles.checklist} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="cl-title">
          <div className={styles.ring} style={{ ["--p" as string]: doneCount / checklist.length }} aria-hidden="true">
            <span>
              {doneCount}/{checklist.length}
            </span>
          </div>
          <div className={styles.clText}>
            <h2 id="cl-title" className={styles.clTitle}>
              {checklist.length - doneCount} langkah lagi biar profilmu lengkap
            </h2>
            <ul className={styles.clList}>
              {checklist.map((c) => (
                <li key={c.label} data-done={c.done || undefined}>
                  <span aria-hidden="true">{c.done ? "✅" : "⬜"}</span> {c.label}
                  <span className="sr-only">{c.done ? " (selesai)" : " (belum)"}</span>
                </li>
              ))}
            </ul>
          </div>
          {nextTodo && (
            <button type="button" className={styles.clBtn} onClick={nextTodo.action}>
              {nextTodo.label === "Upload jadwal rombel" ? "Upload jadwal 🗓️" : nextTodo.label === "Setup awal" ? "Mulai setup" : "Kustomisasi ✨"}
            </button>
          )}
        </section>
      )}

      {/* Bento */}
      <div className={styles.bento}>
        <section className={`${styles.tile} ${styles.tStyle} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="t-style">
          <p className={styles.tileKicker} id="t-style">
            Gaya belajar
          </p>
          <p className={styles.bigEmoji} aria-hidden="true">
            {style.emoji}
          </p>
          <p className={styles.tileTitle}>{style.label}</p>
          <p className={styles.tileText}>{style.tip}</p>
        </section>

        <section className={`${styles.tile} ${styles.tFocus} reveal`} style={{ ["--i" as string]: 4 }} aria-labelledby="t-focus">
          <p className={styles.tileKicker} id="t-focus">
            Jam fokus
          </p>
          <p className={styles.tileBig}>
            <span aria-hidden="true">{FOCUS[profile.focus].emoji}</span> {FOCUS[profile.focus].label}
          </p>
        </section>

        <section className={`${styles.tile} ${styles.tGoal} reveal`} style={{ ["--i" as string]: 5 }} aria-labelledby="t-goal">
          <p className={styles.tileKicker} id="t-goal">
            Target
          </p>
          <p className={styles.tileBig}>🎯 {profile.goal}</p>
        </section>

        <section className={`${styles.tile} ${styles.tSched} reveal`} style={{ ["--i" as string]: 6 }} aria-labelledby="t-sched">
          <p className={styles.tileKicker} id="t-sched">
            Jadwal {schedule?.rombel ? `· ${schedule.rombel}` : ""}
          </p>
          {schedule ? (
            <>
              <p className={styles.tileTitle}>{todayClasses.length ? `${todayClasses.length} ${unit} hari ini` : `Tidak ada ${unit} hari ini 😴`}</p>
              <ul className={styles.miniSched}>
                {todayClasses.slice(0, 4).map((e, i) => (
                  <li key={i}>
                    <span>{e.start}</span> {e.subject}
                  </li>
                ))}
              </ul>
              {ended && <p className={styles.tileText}>Jadwal di file ini sudah selesai ({shortDate(ended)}). Upload jadwal periode baru ya.</p>}
              {next && (
                <p className={styles.tileText}>
                  Berikutnya: {next.day} {shortDate(next.date!)} · {next.subject} {next.start}
                </p>
              )}
              <div className={styles.tileActions}>
                <button type="button" className={styles.tileBtn} onClick={() => setWeekOpen((v) => !v)} aria-expanded={weekOpen}>
                  {weekOpen ? "Tutup" : schedule.kind === "dated" ? "Lihat per minggu" : "Lihat seminggu"}
                </button>
                <button type="button" className={styles.tileLink} onClick={() => setImportOpen(true)}>
                  Ganti file
                </button>
              </div>
            </>
          ) : (
            <>
              <p className={styles.tileTitle}>Belum ada jadwal</p>
              <p className={styles.tileText}>Upload Excel jadwal rombel dari eLecta, agenda harianmu langsung terisi.</p>
              <button type="button" className={styles.tileBtn} onClick={() => setImportOpen(true)}>
                Upload jadwal
              </button>
            </>
          )}
        </section>

        <section className={`${styles.tile} ${styles.tSubjects} reveal`} style={{ ["--i" as string]: 7 }} aria-labelledby="t-subj">
          <p className={styles.tileKicker} id="t-subj">
            Mapel · {profile.subjects.length}
          </p>
          <ul className={styles.subjects}>
            {profile.subjects.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <section className={`${styles.tile} ${styles.tBadges} reveal`} style={{ ["--i" as string]: 8 }} aria-labelledby="t-badge">
          <p className={styles.tileKicker} id="t-badge">
            Pencapaian · {badges.length} badge
          </p>
          <ul className={styles.stickers}>
            {badges.map((b, i) => (
              <li key={b.label} className={styles.sticker} style={{ background: b.bg, ["--r" as string]: `${[-4, 3, -2, 5][i]}deg` }}>
                <span aria-hidden="true">{b.emoji}</span>
                {b.label}
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.tile} ${styles.tInfo} reveal`} style={{ ["--i" as string]: 9 }} aria-labelledby="t-info">
          <p className={styles.tileKicker} id="t-info">
            Info akademik
          </p>
          <dl className={styles.info}>
            {[
              ["NIS", student.nis],
              ["Wali kelas", student.waliKelas],
              ["Tahun ajaran", student.tahunAjaran],
              ["Bergabung", student.joined],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {weekOpen && schedule && (
        <section className={`card ${styles.weekCard}`} aria-label="Jadwal mingguan">
          <ScheduleWeek entries={schedule.entries} today={today} />
          <p className={styles.weekMeta}>
            Dari {schedule.fileName} · {schedule.entries.length} {unit}
          </p>
        </section>
      )}

      <EditProfile open={editOpen} onClose={() => setEditOpen(false)} />
      <ScheduleImport open={!!importShown} onClose={() => setImportOpen(false)} />
    </>
  );
}
