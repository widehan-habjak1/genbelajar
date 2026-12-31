"use client";

import { useEffect, useState } from "react";
import styles from "./SummaryProgress.module.css";

export type StepId = "read" | "info" | "analyze" | "search" | "write" | "save";
export type SummaryMode = "teks" | "pdf" | "tugas" | "youtube";

export type Progress = {
  step: StepId;
  startedAt: number;
  pdf?: { page: number; total: number; photo?: boolean };
  title: string;
  headings: string[];
};

const LABELS: Record<StepId, string> = {
  read: "Membaca PDF",
  info: "Mengambil info video",
  analyze: "Memahami materi",
  search: "Mencari isi video di web",
  write: "Menyusun catatan",
  save: "Menyimpan ke Catatan Materi",
};

/** Urutan langkah per mode; langkah sebelum yang aktif dianggap selesai. */
export const STEPS: Record<SummaryMode, StepId[]> = {
  teks: ["analyze", "write", "save"],
  tugas: ["analyze", "write", "save"],
  pdf: ["read", "analyze", "write", "save"],
  youtube: ["info", "search", "write", "save"],
};

function useElapsed(startedAt: number) {
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return Math.max(0, Math.round((now - startedAt) / 1000));
}

/** Proses AI utama Beranda yang terlihat: langkah nyata dari stream + pratinjau catatan yang sedang ditulis. */
export default function SummaryProgress({ mode, progress }: { mode: SummaryMode; progress: Progress }) {
  const steps = STEPS[mode];
  const current = steps.indexOf(progress.step);
  const elapsed = useElapsed(progress.startedAt);
  const writing = progress.step === "write" || progress.step === "save";

  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <span className={styles.badge}>
          <span className={styles.orb} aria-hidden="true" />
          Jui · Rangkum
        </span>
        <span className={styles.time} aria-hidden="true">
          {elapsed} dtk
        </span>
      </div>

      <ol className={styles.steps}>
        {steps.map((id, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          const detail = id === "read" && progress.pdf ? `${progress.pdf.photo ? "halaman bergambar" : "halaman"} ${progress.pdf.page}/${progress.pdf.total}` : null;
          return (
            <li key={id} className={styles.step} data-state={state} aria-current={state === "active" ? "step" : undefined}>
              <span className={styles.dot} aria-hidden="true">
                {state === "done" ? "✓" : null}
              </span>
              <span className={styles.label}>
                {LABELS[id]}
                {state === "done" && <span className="sr-only"> (selesai)</span>}
                {detail && state === "active" && <span className={styles.detail}> · {detail}</span>}
              </span>
            </li>
          );
        })}
      </ol>

      {writing && (
        <div className={styles.preview} aria-hidden="true">
          <p className={styles.previewTitle}>
            {progress.title || "\u00a0"}
            {progress.step === "write" && <span className={styles.caret} />}
          </p>
          <ul className={styles.previewList}>
            {progress.headings.map((h, i) => (
              <li key={i} className={styles.previewItem}>
                {h}
              </li>
            ))}
            {progress.step === "write" && <li className={styles.skeleton} />}
          </ul>
        </div>
      )}
    </div>
  );
}
