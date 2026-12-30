"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import SectionHeader from "@/components/SectionHeader";
import { TEAMS_URL, agenda, nextClasses, type Tone } from "@/lib/data";
import { dayOf, scheduleEnded, sessionsOn, shortDate, todayIso, upcomingSessions, useProfile, useSchedule } from "@/lib/profile";
import { useClientValue } from "@/lib/useClientValue";
import styles from "./TodayCard.module.css";

type Row = { time: string; title: string; detail: string; tone?: Tone; online?: boolean };

const TONES: Tone[] = ["blue", "orange", "green", "purple"];
const ONLINE = /teams|online|daring/i;
/** Jam sekarang (WIB) sebagai HH:MM, dibandingkan dengan jam di jadwal. */
const nowTime = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).format(new Date());
const pad = (time: string) => time.replace(".", ":").padStart(5, "0");
const join = (parts: (string | null)[]) => parts.filter(Boolean).join(", ");

function AgendaRow({ row, canJoin }: { row: Row; canJoin?: boolean }) {
  return (
    <li className={`${row.tone ? `tone-${row.tone}` : ""} ${styles.row}`}>
      <span className={styles.time}>{row.time}</span>
      <span className={styles.text}>
        <span className={styles.title}>{row.title}</span>
        <span className={styles.detail}>{row.detail}</span>
      </span>
      {canJoin && (
        <a href={TEAMS_URL} target="_blank" rel="noreferrer" className={`btn ${styles.join}`}>
          Gabung<span className="sr-only"> {row.title} di Teams, tab baru</span>
        </a>
      )}
    </li>
  );
}

/** Kartu "Hari ini": sesi dari jadwal rombel (hasil impor Excel), atau contoh + ajakan unggah jadwal. */
export default function TodayCard() {
  const [schedule] = useSchedule();
  const { profile } = useProfile();
  const iso = useClientValue(() => todayIso(), "");
  const now = useClientValue(nowTime, "");

  const sessions = schedule && iso ? sessionsOn(schedule, iso, dayOf(iso)) : [];
  const today: Row[] = schedule
    ? sessions.map((e, i) => ({
        time: e.start,
        title: e.subject,
        detail: join([`Sampai ${e.end}`, e.room, e.teacher]),
        tone: TONES[i % TONES.length],
        online: ONLINE.test(e.room ?? ""),
      }))
    : agenda;
  const next: Row[] = schedule
    ? iso
      ? upcomingSessions(schedule, iso, 2).map(({ date, entry }) => ({
          time: dayOf(date).slice(0, 3),
          title: entry.subject,
          detail: join([shortDate(date), entry.start, entry.room]),
        }))
      : []
    : nextClasses.map((c) => ({ time: c.day, title: c.title, detail: c.detail }));
  // Tombol Gabung hanya di kelas online terdekat yang belum selesai.
  const joinIndex = today.findIndex((r, i) => r.online && (!schedule || pad(sessions[i].end) > now));
  const ended = schedule && iso ? scheduleEnded(schedule, iso) : null;

  return (
    <section className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 4 }} aria-labelledby="today-title">
      <SectionHeader id="today-title" title="Hari ini" aside={iso && `${dayOf(iso)}, ${shortDate(iso)}`} />

      {schedule && iso && today.length === 0 && <p className={styles.empty}>Tidak ada kelas hari ini.</p>}
      {today.length > 0 && (
        <ul className={styles.list}>
          {today.map((r, i) => (
            <AgendaRow key={`${r.time}-${i}`} row={r} canJoin={i === joinIndex} />
          ))}
        </ul>
      )}

      {next.length > 0 && (
        <>
          <h3 className={styles.sub}>Kelas berikutnya</h3>
          <ul className={styles.list}>
            {next.map((r, i) => (
              <AgendaRow key={i} row={r} />
            ))}
          </ul>
        </>
      )}

      {(ended || (!schedule && profile.setupDone)) && (
        <Link href="/akun?jadwal=1" className={styles.nudge}>
          <Icon code={"\uE9FC"} size={20} />
          <span>
            <strong>{ended ? "Jadwalmu sudah selesai" : "Ini masih contoh jadwal"}</strong>
            {ended ? "Unggah jadwal baru dari eLecta" : "Unggah jadwal rombel dari eLecta"}
          </span>
        </Link>
      )}
    </section>
  );
}
