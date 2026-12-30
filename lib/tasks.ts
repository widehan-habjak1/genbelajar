"use client";

import { useCallback, useMemo } from "react";
import { courseDetails, courses, exams, SAMPLE_TODAY, tasks, type Task } from "@/lib/data";
import { shortDate, todayIso } from "@/lib/profile";
import { useStoredState } from "@/lib/useStoredState";

export type Method = "file" | "drive" | "link" | "text";
/** Draf atau kiriman siswa. `value` = nama file, alamat link, atau isi jawaban. */
export type Submission = { state: "draft" | "sent"; method: Method; value: string; size?: number; at: string };

export const taskHref = (t: Pick<Task, "slug">) => `/ujian-tugas/${t.slug}`;

export const tutorOf = (t: Task) => courseDetails[courses.find((c) => c.name === t.subject)?.id ?? ""]?.tutor;

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
/** "hari ini, 14:05" atau "21 Des, 14:05" (WIB). */
export function submittedAt(iso: string) {
  const at = new Date(iso);
  const day = todayIso(at);
  return `${day === todayIso() ? "hari ini" : shortDate(day)}, ${clock.format(at)}`;
}

export const submissionText = (s: Submission) => (s.method === "file" ? s.value : { drive: "Link Google Drive", link: "Link", text: "Jawaban tertulis" }[s.method]);

/** Minggu terakhir di minggu yang sama, YYYY-MM-DD. */
const weekEnd = (iso: string) => {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
};
export const examsThisWeek = exams.filter((e) => e.date >= SAMPLE_TODAY && e.date <= weekEnd(SAMPLE_TODAY)).length;

/** Draf dan kiriman per tugas. Baru disimpan di localStorage; belum ada server yang meneruskannya ke tutor. */
export function useSubmissions() {
  const [all, setAll] = useStoredState<Record<string, Submission>>("submissions", {});
  const save = useCallback((taskId: string, s: Submission) => setAll({ ...all, [taskId]: s }), [all, setAll]);
  return { all, save };
}

/** Daftar tugas dengan status terbaru dari draf dan kiriman siswa. */
export function useTasks(): Task[] {
  const { all } = useSubmissions();
  return useMemo(
    () =>
      tasks.map((t) => {
        const s = all[t.id];
        if (!s) return t;
        return s.state === "sent"
          ? { ...t, status: "terkumpul", sent: { text: submissionText(s), at: submittedAt(s.at) } }
          : { ...t, status: "dikerjakan", sent: undefined };
      }),
    [all],
  );
}

/* ------------------------------------------------------------------ */
/* Unggah file                                                          */
/* ------------------------------------------------------------------ */

export const FILE_TYPES = [".pdf", ".docx", ".pptx", ".jpg", ".jpeg", ".png"];
const MAX_FILE = 20 * 1024 * 1024;

export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Alasan file ditolak, atau null kalau boleh. */
export function fileProblem(file: File) {
  if (!FILE_TYPES.some((t) => file.name.toLowerCase().endsWith(t))) return "Jenis file ini belum bisa. Pakai PDF, DOCX, PPTX, JPG, atau PNG.";
  if (file.size > MAX_FILE) return `File ini ${fileSize(file.size)}, lebih dari batas 20 MB.`;
  if (file.size === 0) return "File ini kosong.";
  return null;
}

/** Tempat unggahan sungguhan nanti. Sekarang filenya hanya dibaca di browser (untuk memastikan bisa dibuka)
    dan tidak dikirim ke mana pun. `onProgress` menerima 0 sampai 100. */
export async function uploadFile(file: File, onProgress: (percent: number) => void, signal: AbortSignal) {
  const SHORTEST = 900; // file kecil terbaca seketika; bar tetap sempat terlihat
  const start = performance.now();
  let read = 0;
  let failed: unknown;
  const reader = file.stream().getReader();
  void (async () => {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        read += value.length;
      }
    } catch (e) {
      failed = e;
    }
  })();
  for (;;) {
    await new Promise((r) => setTimeout(r, 60));
    if (signal.aborted) return void reader.cancel().catch(() => {});
    if (failed) throw failed;
    const percent = Math.floor(Math.min(read / file.size, (performance.now() - start) / SHORTEST) * 100);
    onProgress(percent);
    if (percent >= 100) return;
  }
}
