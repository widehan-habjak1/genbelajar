"use client";

import Link from "next/link";
import { useState } from "react";
import ListRow from "@/components/ListRow";
import PageShell from "@/components/PageShell";
import SectionHeader from "@/components/SectionHeader";
import Segmented from "@/components/Segmented";
import StatusTag from "@/components/StatusTag";
import { examHistory, exams, grades, isOpen, SAMPLE_TODAY, statusLabel, type Task, type TaskStatus, type Tone } from "@/lib/data";
import { taskHref, tutorOf, useTasks } from "@/lib/tasks";
import styles from "./page.module.css";

type Tab = "all" | "tasks" | "exams" | "grades";
const tabs: { value: Tab; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "tasks", label: "Tugas" },
  { value: "exams", label: "Ujian" },
  { value: "grades", label: "Nilai & rapor" },
];

const openTask: Partial<Record<TaskStatus, { tone: Tone | "neutral"; button: string }>> = {
  belum: { tone: "orange", button: "Kerjakan" },
  dikerjakan: { tone: "green", button: "Lanjutkan" },
  "belum-mulai": { tone: "neutral", button: "Lihat" },
};

const order = (i: number) => ({ ["--i" as string]: i });
const count = (n: number) => ["Tidak ada", "Satu", "Dua", "Tiga", "Empat", "Lima"][n] ?? String(n);

/** Minggu terakhir di minggu yang sama, YYYY-MM-DD. */
const weekEnd = (iso: string) => {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
};
const examsThisWeek = exams.filter((e) => e.date >= SAMPLE_TODAY && e.date <= weekEnd(SAMPLE_TODAY)).length;

/** "Pendidikan Pancasila, Pak Dedi. Tutup hari ini, 23:59" */
function taskLine(t: Task) {
  const tutor = tutorOf(t);
  const due = t.date === SAMPLE_TODAY ? "hari ini, 23:59" : t.due.replace(", 23:59", "");
  return `${t.subject}${tutor ? `, ${tutor}` : ""}. Tutup ${due}`;
}

const titleLink = (t: Task) => (
  <Link href={taskHref(t)} className={styles.titleLink}>
    {t.title}
  </Link>
);

export default function PlannerView() {
  const [tab, setTab] = useState<Tab>("all");
  const tasks = useTasks();
  const open = tasks.filter((t) => isOpen(t.status));
  const sent = tasks.filter((t) => !isOpen(t.status));
  const tonight = open.filter((t) => t.date === SAMPLE_TODAY).length;
  const show = (...in_: Tab[]) => tab === "all" || in_.includes(tab);
  const [nextExam, ...laterExams] = exams;

  return (
    <PageShell
      title="Ujian & Tugas"
      subtitle={`${count(tonight)} tugas ${tonight ? "" : "yang "}tutup malam ini. ${count(examsThisWeek)} ujian minggu ini.`}
      action={<Segmented label="Tampilkan" options={tabs} value={tab} onChange={setTab} />}
    >
      <div className={styles.sections}>
        {show("tasks", "exams") && (
          <div className={styles.first} data-single={tab !== "all"}>
            {show("tasks") && (
              <section className={`card ${styles.card} reveal`} style={order(1)} aria-labelledby="active-title">
                <SectionHeader id="active-title" title="Tugas aktif" aside={`${open.length} tugas`} />
                {open.length > 0 ? (
                  <ul className={styles.list}>
                    {open.map((t) => {
                      const { tone, button } = openTask[t.status]!;
                      return (
                        <ListRow key={t.id} icon={t.icon} tone={t.tone} title={titleLink(t)} detail={taskLine(t)} wrap>
                          <div className={styles.actions}>
                            <StatusTag tone={tone}>{statusLabel[t.status]}</StatusTag>
                            <Link href={taskHref(t)} className={`btn ${t.status === "belum" ? "btn-primary" : "btn-secondary"}`}>
                              {button}
                              <span className="sr-only"> {t.title}</span>
                            </Link>
                          </div>
                        </ListRow>
                      );
                    })}
                  </ul>
                ) : (
                  <p className={styles.empty}>Semua tugas sudah dikumpulkan.</p>
                )}
              </section>
            )}

            {show("exams") && (
              <section className={`card ${styles.card} reveal`} style={order(2)} aria-labelledby="exam-title">
                <SectionHeader id="exam-title" title="Ujian mendatang" />
                <div className={styles.nextExam}>
                  <p className={styles.examWhen}>{nextExam.when}</p>
                  <h3 className="title-card">{nextExam.title}</h3>
                  <p>{nextExam.detail}</p>
                </div>
                <ul className={styles.list}>
                  {laterExams.map((e) => (
                    <ListRow key={e.date} icon={e.icon} tone={e.tone} title={e.title} detail={`${e.when}. ${e.detail}`} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {show("tasks", "grades") && (
          <div className={styles.second} data-single={tab !== "all"}>
            {show("tasks") && (
              <section className={`card ${styles.card} reveal`} style={order(3)} aria-labelledby="sent-title">
                <SectionHeader id="sent-title" title="Sudah dikumpulkan" href="/segera-hadir/riwayat" link="Riwayat" />
                <ul className={styles.list}>
                  {sent.map((t) => (
                    <ListRow key={t.id} icon={t.icon} tone={t.tone} title={titleLink(t)} detail={[t.sent?.text, t.sent?.at].filter(Boolean).join(", ")} wrap>
                      {t.status === "gagal" ? (
                        <Link href={taskHref(t)} className="btn btn-secondary">
                          Unggah ulang<span className="sr-only"> {t.title}</span>
                        </Link>
                      ) : t.sent?.score ? (
                        <StatusTag tone="green">Sudah dinilai</StatusTag>
                      ) : (
                        <StatusTag tone="blue">Terkirim</StatusTag>
                      )}
                    </ListRow>
                  ))}
                </ul>
              </section>
            )}

            {show("grades") && (
              <section id="nilai" className={`card ${styles.card} ${styles.anchor} reveal`} style={order(4)} aria-labelledby="grade-title">
                <SectionHeader id="grade-title" title="Nilai & rapor" href="/segera-hadir/rapor" link="Unduh rapor" />
                <ul className={styles.list}>
                  {grades.map((g) => (
                    <li key={g.title} className={styles.grade}>
                      <p className={`number-lg ${styles.score}`}>{g.score}</p>
                      <div className={styles.gradeText}>
                        <p className={styles.gradeTitle}>{g.title}</p>
                        <p className={styles.gradeNote}>{g.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {show("exams", "grades") && (
          <section className={`card ${styles.card} reveal`} style={order(5)} aria-labelledby="history-title">
            <SectionHeader id="history-title" title="Riwayat ujian" href="/segera-hadir/riwayat" link="Semua" />
            {/* role ditulis karena di ponsel barisnya jadi grid */}
            <table className={styles.table} role="table" aria-labelledby="history-title">
              <thead role="rowgroup">
                <tr role="row">
                  {["Ujian", "Mata pelajaran", "Tanggal", "Nilai", "Status"].map((h) => (
                    <th key={h} role="columnheader" scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {examHistory.map((e) => (
                  <tr key={e.title + e.subject} role="row">
                    <th role="rowheader" scope="row">
                      {e.title}
                    </th>
                    <td role="cell">{e.subject}</td>
                    <td role="cell">{e.date}</td>
                    <td role="cell">{e.score}</td>
                    <td role="cell">{e.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </PageShell>
  );
}
