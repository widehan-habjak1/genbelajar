"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { agenda, courses, statusLabel, tasks, type TaskStatus, type Tone } from "@/lib/data";
import { useSavedNotes, type SavedNote } from "@/lib/notes";
import { useStoredState } from "@/lib/useStoredState";
import { nextSession, profileDigest, scheduleEnded, sessionsOn, shortDate, todayDay, todayIso, useProfile, useSchedule, type Day } from "@/lib/profile";
import styles from "@/app/page.module.css";
import SummaryProgress, { STEPS, type Progress, type StepId } from "./SummaryProgress";

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

const noopSubscribe = () => () => {};

/** Nilai yang hanya dihitung di browser (jam & tanggal pengguna); server memakai fallback. */
function useClientValue(get: () => string, fallback: string) {
  return useSyncExternalStore(noopSubscribe, get, () => fallback);
}

export function Greeting({ name: fallbackName }: { name: string }) {
  const greeting = useClientValue(() => greetingFor(new Date().getHours()), "Selamat datang");
  const { profile, hasStored } = useProfile();
  const name = hasStored ? profile.nickname || fallbackName : fallbackName;
  return (
    <h1 className={`${styles.greeting} reveal`}>
      {greeting}, {name}!
    </h1>
  );
}

export function TodayLabel() {
  const label = useClientValue(
    () =>
      new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" })
        .format(new Date())
        .toUpperCase(),
    "HARI INI",
  );
  return <p className={styles.agendaDate}>{label}</p>;
}

type Mode = "teks" | "pdf" | "tugas" | "youtube";
type Status = { kind: "idle" } | { kind: "loading" } | { kind: "done"; note: SavedNote } | { kind: "error"; message: string };

const MAX_PDF = 50 * 1024 * 1024; // dibaca di browser, yang dikirim cuma teksnya
const MAX_PDF_UPLOAD = 4 * 1024 * 1024; // PDF hasil scan dikirim utuh; batas body Vercel 4,5 MB
const MIN_PDF_TEXT = 200;
const folderName = (n: SavedNote) => courses.find((c) => c.id === n.folderId)?.name ?? n.folderName ?? "Lainnya";
const newNoteId = () => `ai-${Date.now().toString(36)}`;
const nowMs = () => Date.now();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type StreamEvent =
  | { t: "stage"; stage: "search" | "write" }
  | { t: "partial"; title: string; headings: string[] }
  | { t: "done"; note: Omit<SavedNote, "id" | "edited"> }
  | { t: "error"; error: string };

/** Baca respons NDJSON /api/rangkum baris per baris. */
async function* readEvents(res: Response): AsyncGenerator<StreamEvent> {
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) yield JSON.parse(line) as StreamEvent;
    }
  }
}
const timeNow = () => new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date());

/**
 * Kotak AI di hero Beranda: rangkum topik, PDF, tugas, atau video YouTube
 * menjadi catatan dan simpan otomatis ke Catatan Materi.
 */
export function SummaryPrompt() {
  const { addNote } = useSavedNotes();
  const { profile } = useProfile();
  const [schedule] = useSchedule();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("teks");
  const [file, setFile] = useState<File | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [progress, setProgress] = useState<Progress | null>(null);
  const [runMode, setRunMode] = useState<Mode>("teks");
  const fileRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const loading = status.kind === "loading";
  const openTasks = tasks.filter((t) => t.status !== "terkumpul");
  const task = openTasks.find((t) => t.id === taskId);

  const clear = () => {
    setMode("teks");
    setFile(null);
    setTaskId(null);
    setUrl("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const pickMode = (m: Mode) => {
    if (loading) return;
    if (mode === m) return clear();
    clear();
    setMode(m);
    if (m === "pdf") fileRef.current?.click();
    if (m === "youtube") requestAnimationFrame(() => urlRef.current?.focus());
  };

  const onFile = (f: File | undefined) => {
    if (!f) return clear();
    if (f.type !== "application/pdf") return setStatus({ kind: "error", message: "File harus berformat PDF." });
    if (f.size > MAX_PDF) return setStatus({ kind: "error", message: "PDF terlalu besar, maksimal 50 MB." });
    setStatus({ kind: "idle" });
    setFile(f);
  };

  const ready =
    (mode === "teks") || (mode === "pdf" && !!file) || (mode === "tugas" && !!task) || (mode === "youtube" && url.trim().length > 0);

  const submit = async () => {
    if (loading) return;
    if (!ready) {
      setStatus({ kind: "error", message: mode === "pdf" ? "Pilih file PDF dulu." : mode === "tugas" ? "Pilih tugasnya dulu." : "Tempel link YouTube dulu." });
      return;
    }
    const body = new FormData();
    body.set("mode", mode);
    body.set("profile", JSON.stringify(profileDigest(profile, schedule)));
    body.set("text", text.trim() || (mode === "teks" ? "Bantuin aku belajar Pendidikan Pancasila" : ""));
    if (task) body.set("taskId", task.id);
    if (mode === "youtube") body.set("url", url.trim());

    const steps = STEPS[mode];
    const go = (step: StepId) => setProgress((p) => (p && steps.indexOf(step) > steps.indexOf(p.step) ? { ...p, step } : p));
    setRunMode(mode);
    setProgress({ step: steps[0], startedAt: nowMs(), title: "", headings: [] });
    setStatus({ kind: "loading" });
    try {
      if (file) {
        const { extractPdfText } = await import("@/lib/pdfText");
        const pdf = await extractPdfText(file, (page, total) => setProgress((p) => (p ? { ...p, pdf: { page, total } } : p))).catch(() => null);
        if (pdf && pdf.chars >= MIN_PDF_TEXT) {
          body.set("pdfText", pdf.text);
          body.set("fileName", file.name);
          if (pdf.pages < pdf.totalPages) body.set("pdfNote", `dibaca ${pdf.pages} dari ${pdf.totalPages} halaman`);
        } else if (file.size <= MAX_PDF_UPLOAD) {
          body.set("file", file);
        } else {
          throw new Error("PDF ini sepertinya hasil scan (tanpa teks) dan lebih dari 4 MB. Kompres dulu atau pakai PDF yang teksnya bisa diblok.");
        }
      }
      if (mode === "pdf") go("analyze");
      const res = await fetch("/api/rangkum", { method: "POST", body });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Gagal merangkum materi.");
      }
      let result: Omit<SavedNote, "id" | "edited"> | null = null;
      for await (const ev of readEvents(res)) {
        if (ev.t === "stage") go(ev.stage);
        else if (ev.t === "partial") setProgress((p) => (p ? { ...p, step: "write", title: ev.title, headings: ev.headings } : p));
        else if (ev.t === "done") result = ev.note;
        else throw new Error(ev.error);
      }
      if (!result) throw new Error("Gagal merangkum materi. Coba lagi sebentar lagi.");
      go("save");
      const note: SavedNote = { ...result, id: newNoteId(), edited: `Dibuat GenjuAI · hari ini ${timeNow()}` };
      addNote(note);
      await wait(450); // biar langkah "Menyimpan" sempat terlihat selesai
      setStatus({ kind: "done", note });
      setText("");
      clear();
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Gagal merangkum materi." });
    } finally {
      setProgress(null);
    }
  };

  const placeholder =
    mode === "teks" ? "Bantuin aku belajar Pendidikan Pancasila" : "Tambahkan instruksi (opsional), mis. fokus ke rumus";

  return (
    <div className={`${styles.promptWrap} reveal`} style={{ ["--i" as string]: 2 }}>
      <form
        className={styles.prompt}
        aria-busy={loading}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="sr-only" htmlFor="summary-prompt">
          Topik atau materi yang mau dirangkum
        </label>
        <textarea
          id="summary-prompt"
          rows={2}
          value={text}
          disabled={loading}
          maxLength={4000}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
        />

        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => onFile(e.target.files?.[0])} />

        {mode === "pdf" && file && (
          <div className={styles.attach}>
            <Image src="/figma/article-shortcut.svg" alt="" width={11} height={11} />
            <span className={styles.attachName}>{file.name}</span>
            <span className={styles.attachMeta}>{(file.size / 1024 / 1024).toFixed(1)} MB</span>
            <button type="button" className={styles.attachX} onClick={clear} aria-label="Hapus PDF" disabled={loading}>
              ×
            </button>
          </div>
        )}
        {mode === "tugas" && (
          <div className={styles.taskPick} role="radiogroup" aria-label="Pilih tugas">
            {openTasks.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={t.id === taskId} className={styles.taskOption} onClick={() => setTaskId(t.id)} disabled={loading}>
                <strong>{t.shortTitle}</strong>
                <span>
                  {t.subject} · {t.due}
                </span>
              </button>
            ))}
          </div>
        )}
        {mode === "youtube" && (
          <div className={styles.attach}>
            <Image src="/figma/youtube.svg" alt="" width={12} height={12} />
            <label className="sr-only" htmlFor="yt-url">
              Link video YouTube
            </label>
            <input
              ref={urlRef}
              id="yt-url"
              type="url"
              inputMode="url"
              className={styles.attachInput}
              placeholder="Tempel link YouTube, mis. https://youtu.be/…"
              value={url}
              disabled={loading}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button type="button" className={styles.attachX} onClick={clear} aria-label="Batal" disabled={loading}>
              ×
            </button>
          </div>
        )}

        <div className={styles.promptRow}>
          <div className={styles.promptChips}>
            <button type="button" aria-pressed={mode === "pdf"} className={`${styles.promptChip} ${styles.chipPdf}`} onClick={() => pickMode("pdf")} disabled={loading}>
              <Image src="/figma/article-shortcut.svg" alt="" width={11} height={11} />
              PDF Materi
            </button>
            <button type="button" aria-pressed={mode === "tugas"} className={`${styles.promptChip} ${styles.chipTask}`} onClick={() => pickMode("tugas")} disabled={loading}>
              <Image src="/figma/assignment-add.svg" alt="" width={10.3785} height={10.3785} />
              Tugas
            </button>
            <button type="button" aria-pressed={mode === "youtube"} className={`${styles.promptChip} ${styles.chipYt}`} onClick={() => pickMode("youtube")} disabled={loading}>
              <Image src="/figma/youtube.svg" alt="" width={12} height={12} />
              Youtube
            </button>
          </div>
          <button type="submit" className={styles.promptSend} aria-label="Rangkum ke Catatan Materi" disabled={loading} data-loading={loading || undefined}>
            {loading ? <span className={styles.spinner} aria-hidden="true" /> : <Image src="/figma/arrow-upward.svg" alt="" width={24} height={24} />}
          </button>
        </div>
      </form>

      <div aria-live="polite">
        {status.kind === "loading" && progress && <SummaryProgress mode={runMode} progress={progress} />}
        {status.kind === "error" && (
          <p className={`${styles.promptStatus} ${styles.promptError}`} role="alert">
            {status.message}
          </p>
        )}
        {status.kind === "done" && (
          <div className={styles.result}>
            <span className={styles.resultIcon} aria-hidden="true">
              ✓
            </span>
            <div className={styles.resultText}>
              <p className={styles.resultTitle}>{status.note.title}</p>
              <p className={styles.resultMeta}>
                Tersimpan di {folderName(status.note)} · {status.note.sections.length} bagian
              </p>
            </div>
            <Link href={`/catatan?note=${status.note.id}`} className={`btn ${styles.resultBtn}`}>
              Buka catatan <span className="arrow">→</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

const pillClass: Record<TaskStatus, string> = {
  belum: "pill-orange",
  dikerjakan: "pill-green",
  "belum-mulai": "pill-orange",
  terkumpul: "pill-blue",
};

/** Panel "Perlu diselesaikan" dengan filter Semua / Mendatang. */
export function TodoPanel() {
  const [filter, setFilter] = useState<"semua" | "mendatang">("semua");
  const open = tasks.filter((t) => t.status !== "terkumpul");
  const list = filter === "semua" ? open.slice(0, 2) : open.slice(1, 3);

  return (
    <section className={`card ${styles.todo} reveal`} style={{ ["--i" as string]: 10 }} aria-labelledby="todo-title">
      <div className={styles.todoHead}>
        <h2 id="todo-title" className={styles.todoTitle}>
          Perlu diselesaikan
        </h2>
        <div className={styles.todoTabs} role="group" aria-label="Filter tugas">
          {(["semua", "mendatang"] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={styles.todoTab}>
              {f === "semua" ? "Semua" : "Mendatang"}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.todoList} key={filter}>
        {list.map((t, i) => (
          <Link href="/ujian-tugas" key={t.id} className={`${styles.todoRow} reveal`} style={{ ["--i" as string]: i }}>
            <div>
              <p className={styles.todoName}>{t.shortTitle}</p>
              <p className={styles.todoDue}>{t.due}</p>
            </div>
            <span className={`pill ${pillClass[t.status]} ${styles.todoPill}`}>{statusLabel[t.status]}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Kartu GenjuAI melayang di pojok kanan bawah Beranda (bisa ditutup). */
export function JuiFloat() {
  const [hidden, setHidden] = useStoredState("jui-card-hidden", false);
  if (hidden) return null;
  return (
    <aside className={styles.juiFloat} aria-label="Bantuan GenjuAI">
      <button type="button" className={styles.juiClose} onClick={() => setHidden(true)} aria-label="Tutup kartu GenjuAI">
        ×
      </button>
      <p className={styles.juiEyebrow}>
        GENJUAI
        <Image src="/figma/psychology-alt.svg" alt="" width={13} height={13} />
      </p>
      <p className={styles.juiTitle}>Butuh bantuan?</p>
      <p className={styles.juiText}>Tanya materi yang belum kamu pahami.</p>
      <Link href="/genjuai" className={`btn ${styles.juiBtn}`}>
        Mulai ngobrol <span className="arrow">→</span>
      </Link>
    </aside>
  );
}

const TONES: Tone[] = ["blue", "orange", "green", "purple"];

/** Agenda Beranda: jadwal rombel hari ini (hasil impor Excel), atau contoh agenda + ajakan upload jadwal. */
export function TodayAgenda() {
  const [schedule] = useSchedule();
  const { profile } = useProfile();
  const today = useClientValue(() => todayDay() ?? "", "");
  const iso = useClientValue(() => todayIso(), "");
  const items = schedule
    ? sessionsOn(schedule, iso, (today || null) as Day | null).map((e, i) => ({
        time: e.start,
        title: e.subject,
        detail: [`${e.start}–${e.end}`, e.room, e.teacher].filter(Boolean).join(" · "),
        tone: TONES[i % TONES.length],
      }))
    : agenda;
  const next = schedule && iso ? nextSession(schedule, iso) : null;
  const ended = schedule && iso ? scheduleEnded(schedule, iso) : null;

  return (
    <>
      {schedule && items.length === 0 && (
        <p className={styles.agendaEmpty}>
          {schedule.kind === "dated" ? "Tidak ada sesi hari ini 🎉" : "Tidak ada pelajaran hari ini 🎉"}
          {next && (
            <>
              <br />
              Berikutnya: {next.day} {shortDate(next.date!)} · {next.subject} {next.start}
            </>
          )}
        </p>
      )}
      <ul className={styles.agendaList}>
        {items.map((a, i) => (
          <li key={`${a.time}-${i}`} className={`tone-${a.tone} ${styles.agendaItem}`}>
            <span className={styles.agendaDot} aria-hidden="true" />
            <span className={styles.agendaTime}>{a.time}</span>
            <span>
              <span className={styles.agendaTitle}>{a.title}</span>
              <span className={styles.agendaDetail}>{a.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      {(ended || (!schedule && profile.setupDone)) && (
        <Link href="/akun?jadwal=1" className={styles.agendaNudge}>
          <span aria-hidden="true">🗓️</span>
          <span>
            <strong>{ended ? "Jadwalmu sudah selesai" : "1 langkah lagi"}</strong>
            <span>{ended ? "Upload jadwal rombel periode baru dari eLecta" : "Upload jadwal rombel dari eLecta biar agendamu otomatis"}</span>
          </span>
        </Link>
      )}
    </>
  );
}
