"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { briefing, courses, isOpen, juiSuggestions } from "@/lib/data";
import { useSavedNotes, type SavedNote } from "@/lib/notes";
import type { extractPdf, PdfProgress } from "@/lib/pdfText";
import { profileDigest, useProfile, useSchedule } from "@/lib/profile";
import { useTasks } from "@/lib/tasks";
import styles from "./JuiCard.module.css";
import SummaryProgress, { STEPS, type Progress, type StepId, type SummaryMode } from "./SummaryProgress";

/** "tanya" = kirim ke obrolan Jui; sisanya merangkum jadi catatan. */
type Mode = "tanya" | SummaryMode;
type Status = { kind: "idle" } | { kind: "loading" } | { kind: "done"; note: SavedNote } | { kind: "error"; message: string };

const MAX_PDF_UPLOAD = 4 * 1024 * 1024; // cadangan kalau browser gagal membaca PDF; batas body Vercel 4,5 MB
const folderName = (n: SavedNote) => courses.find((c) => c.id === n.folderId)?.name ?? n.folderName ?? "Lainnya";
const newNoteId = () => `ai-${Date.now().toString(36)}`;
const nowMs = () => Date.now();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type PdfJob = { file: File; result: ReturnType<typeof extractPdf>; last: PdfProgress | null; stop: AbortController };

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

const summaryModes: { mode: SummaryMode; label: string; icon: string }[] = [
  { mode: "teks", label: "Rangkum topik", icon: "\uF071" },
  { mode: "tugas", label: "Rangkum tugas", icon: "\uE85D" },
  { mode: "youtube", label: "Rangkum YouTube", icon: "\uF06A" },
];

const placeholders: Record<Mode, string> = {
  tanya: "Tanya Jui soal pelajaran, tugas, atau jadwalmu",
  teks: "Topik yang mau dirangkum, mis. hak dan kewajiban",
  pdf: "Tambahkan instruksi (opsional), mis. fokus ke rumus",
  tugas: "Tambahkan instruksi (opsional), mis. fokus ke rumus",
  youtube: "Tambahkan instruksi (opsional), mis. fokus ke rumus",
};

const missing: Record<Mode, string> = {
  tanya: "Tulis pertanyaanmu dulu.",
  teks: "Tulis topik yang mau dirangkum dulu.",
  pdf: "Pilih file PDF dulu.",
  tugas: "Pilih tugasnya dulu.",
  youtube: "Tempel link YouTube dulu.",
};

const briefingWords = briefing.split(" ");

/**
 * Kartu Jui di Dashboard: briefing harian + input.
 * Teks biasa membuka obrolan Jui; PDF, topik, tugas, dan YouTube dirangkum
 * jadi catatan lalu tersimpan otomatis ke Catatan Materi.
 */
export default function JuiCard() {
  const router = useRouter();
  const { addNote } = useSavedNotes();
  const { profile } = useProfile();
  const [schedule] = useSchedule();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("tanya");
  const [file, setFile] = useState<File | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [progress, setProgress] = useState<Progress | null>(null);
  const [runMode, setRunMode] = useState<SummaryMode>("teks");
  const fileRef = useRef<HTMLInputElement>(null);
  const pdfJob = useRef<PdfJob | null>(null);
  const pdfButtonRef = useRef<HTMLButtonElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const loading = status.kind === "loading";
  const openTasks = useTasks().filter((t) => isOpen(t.status));
  const task = openTasks.find((t) => t.id === taskId);

  // Tautan "/#rangkum-pdf" dari halaman Jui langsung membuka pilihan PDF.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (window.location.hash !== "#rangkum-pdf") return;
      window.history.replaceState(window.history.state, "", window.location.pathname);
      setMode("pdf");
      pdfButtonRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  /** PDF mulai dibaca begitu dipilih, jadi biasanya sudah siap saat siswa menekan Rangkum. */
  const readPdf = (f: File) => {
    if (pdfJob.current?.file === f) return pdfJob.current;
    pdfJob.current?.stop.abort();
    const stop = new AbortController();
    const job: PdfJob = {
      file: f,
      last: null,
      stop,
      result: import("@/lib/pdfText").then((m) =>
        m.extractPdf(
          f,
          (pdf) => {
            job.last = pdf;
            setProgress((p) => (p ? { ...p, pdf } : p));
          },
          stop.signal,
        ),
      ),
    };
    job.result.catch(() => {}); // galatnya ditampilkan saat dikirim
    pdfJob.current = job;
    return job;
  };

  const clear = () => {
    pdfJob.current?.stop.abort();
    pdfJob.current = null;
    setMode("tanya");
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
    setStatus({ kind: "idle" });
    if (m === "teks") textRef.current?.focus();
    if (m === "pdf") {
      fileRef.current?.click();
      void import("@/lib/pdfText").then((m) => m.loadPdfjs()).catch(() => {}); // siapkan sambil siswa memilih file
    }
    if (m === "youtube") requestAnimationFrame(() => urlRef.current?.focus());
  };

  const onFile = (f: File | undefined) => {
    if (!f) return clear();
    if (f.type !== "application/pdf") return setStatus({ kind: "error", message: "File harus berformat PDF." });
    setStatus({ kind: "idle" });
    setFile(f);
    readPdf(f);
  };

  /** Pil saran: isi input dengan awalan pertanyaan, siswa tinggal melengkapi. */
  const suggest = (starter: string) => {
    if (loading) return;
    clear();
    setStatus({ kind: "idle" });
    setText(starter);
    requestAnimationFrame(() => {
      textRef.current?.focus();
      textRef.current?.setSelectionRange(starter.length, starter.length);
    });
  };

  const ready =
    mode === "pdf" ? !!file : mode === "tugas" ? !!task : mode === "youtube" ? url.trim().length > 0 : text.trim().length > 0;

  const submit = async () => {
    if (loading) return;
    if (!ready) {
      setStatus({ kind: "error", message: missing[mode] });
      return;
    }
    if (mode === "tanya") {
      router.push(`/genjuai?q=${encodeURIComponent(text.trim())}`);
      return;
    }
    const body = new FormData();
    body.set("mode", mode);
    body.set("profile", JSON.stringify(profileDigest(profile, schedule)));
    body.set("text", text.trim());
    if (task) body.set("taskId", task.id);
    if (mode === "youtube") body.set("url", url.trim());

    const steps = STEPS[mode];
    const go = (step: StepId) => setProgress((p) => (p && steps.indexOf(step) > steps.indexOf(p.step) ? { ...p, step } : p));
    setRunMode(mode);
    setProgress({ step: steps[0], startedAt: nowMs(), title: "", headings: [] });
    setStatus({ kind: "loading" });
    try {
      if (file) {
        const job = readPdf(file);
        if (job.last) setProgress((p) => (p ? { ...p, pdf: job.last! } : p));
        const pdf = await job.result.catch((err: unknown) => {
          pdfJob.current = null; // supaya bisa dicoba lagi
          const kind = err instanceof Error ? err.name : "";
          if (kind === "PasswordException") throw new Error("PDF ini dikunci dengan kata sandi. Buka kuncinya dulu, lalu unggah lagi.");
          if (kind === "InvalidPDFException") throw new Error("PDF ini rusak atau unduhannya belum selesai. Unduh ulang dari eLecta, lalu coba lagi.");
          return null;
        });
        if (pdf) {
          body.set("pdfText", pdf.text);
          body.set("fileName", file.name);
          for (const { page, blob } of pdf.images) body.append("pdfImage", blob, `${page}.jpg`);
          if (pdf.pages < pdf.totalPages) body.set("pdfNote", `dibaca ${pdf.pages} dari ${pdf.totalPages} halaman`);
          else if (pdf.unseen > 0) body.set("pdfNote", `${pdf.unseen} halaman gambar belum terbaca`);
        } else if (file.size <= MAX_PDF_UPLOAD) {
          body.set("file", file);
        } else {
          throw new Error("PDF ini tidak bisa dibaca. Coba simpan ulang atau unggah per bab.");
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
      const note: SavedNote = { ...result, id: newNoteId(), edited: `Dibuat Jui · hari ini ${timeNow()}` };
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

  return (
    <section id="rangkum-pdf" className={`card ${styles.card} reveal`} style={{ ["--i" as string]: 1 }} aria-label="Jui">
      <div className={styles.briefing}>
        <span className={styles.avatar} aria-hidden="true">
          <Icon code={"\uE65F"} size={22} />
        </span>
        <div>
          <h2 className={styles.kicker}>Briefing hari ini</h2>
          <p className={styles.brief}>
            {briefingWords.map((word, i) => (
              <span key={i} style={{ ["--t" as string]: i / Math.max(1, briefingWords.length - 1) }}>
                {word}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>

      <form
        className={styles.form}
        aria-busy={loading}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className={styles.inputBar}>
          <label className="sr-only" htmlFor="jui-prompt">
            {mode === "tanya" ? "Pertanyaan untuk Jui" : "Topik atau instruksi rangkuman"}
          </label>
          <textarea
            ref={textRef}
            id="jui-prompt"
            rows={1}
            value={text}
            disabled={loading}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={placeholders[mode]}
          />
          <button ref={pdfButtonRef} type="button" className={styles.clip} aria-label="Lampirkan PDF" onClick={() => (mode === "pdf" ? fileRef.current?.click() : pickMode("pdf"))} disabled={loading}>
            <Icon code={"\uE226"} size={22} />
          </button>
          <button type="submit" className={styles.send} aria-label={mode === "tanya" ? "Kirim ke Jui" : "Rangkum ke Catatan"} disabled={loading}>
            {loading ? <span className={styles.spinner} aria-hidden="true" /> : <Icon code={"\uE5D8"} size={24} />}
          </button>
        </div>

        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => onFile(e.target.files?.[0])} />

        {mode === "pdf" && (
          <div className={styles.attach}>
            <Icon code={"\uE415"} size={18} />
            {file ? (
              <>
                <span className={styles.attachName}>{file.name}</span>
                <span className={styles.attachMeta}>{(file.size / 1024 / 1024).toFixed(1)} MB</span>
              </>
            ) : (
              <button type="button" className={styles.attachPick} onClick={() => fileRef.current?.click()} disabled={loading}>
                Pilih file PDF
              </button>
            )}
            <button type="button" className={styles.attachX} onClick={clear} aria-label={file ? "Hapus PDF" : "Batal"} disabled={loading}>
              <Icon code={"\uE5CD"} size={16} />
            </button>
          </div>
        )}
        {mode === "tugas" && (
          <div className={styles.taskPick} role="group" aria-label="Pilih tugas">
            {openTasks.map((t) => (
              <button key={t.id} type="button" aria-pressed={t.id === taskId} className={styles.taskOption} onClick={() => setTaskId(t.id)} disabled={loading}>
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
            <Icon code={"\uF06A"} size={18} />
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
              <Icon code={"\uE5CD"} size={16} />
            </button>
          </div>
        )}

        <div className={styles.chips}>
          <button type="button" aria-pressed={mode === "pdf"} className={styles.chip} onClick={() => pickMode("pdf")} disabled={loading}>
            <Icon code={"\uE415"} size={18} /> Rangkum PDF
          </button>
          {juiSuggestions.map((s) => (
            <button key={s.label} type="button" className={styles.chip} onClick={() => suggest(s.starter)} disabled={loading}>
              <Icon code={s.icon} size={18} /> {s.label}
            </button>
          ))}
          {summaryModes.map((m) => (
            <button key={m.mode} type="button" aria-pressed={mode === m.mode} className={styles.chip} onClick={() => pickMode(m.mode)} disabled={loading}>
              <Icon code={m.icon} size={18} /> {m.label}
            </button>
          ))}
        </div>
      </form>

      <div className={styles.live} aria-live="polite">
        {status.kind === "loading" && progress && <SummaryProgress mode={runMode} progress={progress} />}
        {status.kind === "error" && (
          <p className={styles.error} role="alert">
            {status.message}
          </p>
        )}
        {status.kind === "done" && (
          <div className={styles.result}>
            <span className={styles.resultIcon} aria-hidden="true">
              <Icon code={"\uE5CA"} size={18} />
            </span>
            <div className={styles.resultText}>
              <p className={styles.resultTitle}>{status.note.title}</p>
              <p className={styles.resultMeta}>
                Tersimpan di {folderName(status.note)} · {status.note.sections.length} bagian
              </p>
            </div>
            <Link href={`/catatan?note=${status.note.id}`} className="btn btn-navy">
              Buka catatan
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
