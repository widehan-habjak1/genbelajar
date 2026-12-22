"use client";

import { useRef, useState } from "react";
import { shortDate, todayDay, useProfile, useSchedule, type Day, type ScheduleEntry } from "@/lib/profile";
import { filterForKelas, guessKelas, kelasOptions, parseScheduleSheet, type ParsedEntry } from "@/lib/scheduleParse";
import Modal from "./Modal";
import ScheduleWeek from "./ScheduleWeek";
import styles from "./profile.module.css";

type Result = { rombel: string | null; rombelOptions: string[]; entries: ScheduleEntry[]; warning: string | null };
/** table = tabel dikenali kode (bertanggal / mingguan); ai = GenjuAI membaca seluruh file. */
type Review =
  | { mode: "table"; fileName: string; title: string | null; options: string[]; all: ParsedEntry[] }
  | { mode: "ai"; fileName: string; text: string; result: Result };
type State =
  | { kind: "pick"; error?: string }
  | { kind: "work"; step: 0 | 1; mode: "table" | "ai"; fileName: string }
  | ({ kind: "review" } & Review);

const ACCEPT = ".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv";
const MAX_BYTES = 5 * 1024 * 1024;
const nowIso = () => new Date().toISOString();
const STEP_LABEL = { table: "GenjuAI merapikan nama mapel", ai: "GenjuAI menyusun jadwal" };
const fmtDate = (s: string) => `${shortDate(s)} ${s.slice(0, 4)}`;
/** Cadangan bila GenjuAI tidak bisa dihubungi: "BAHASA INGGRIS" → "Bahasa Inggris". */
const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s(/-])\S/g, (m) => m.toUpperCase());

const toEntry = (e: ParsedEntry): ScheduleEntry => ({ day: e.day as Day, date: e.date, start: e.start, end: e.end, subject: e.subject, teacher: e.teacher, room: e.room });

/** "1 langkah lagi": unggah Excel jadwal rombel (eLecta) → jadwal tersusun di GenBelajar. */
export default function ScheduleImport({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, update } = useProfile();
  const [, setSchedule] = useSchedule();
  const [state, setState] = useState<State>({ kind: "pick" });
  const [over, setOver] = useState(false);
  const [rombel, setRombel] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const close = () => {
    if (state.kind === "work") return;
    setState({ kind: "pick" });
    onClose();
  };

  const ask = async (fileName: string, text: string, pick?: string) => {
    setState({ kind: "work", step: 1, mode: "ai", fileName });
    try {
      const res = await fetch("/api/jadwal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fileName, text, rombel: pick, kelas: profile.kelas, program: profile.program, subjects: profile.subjects }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membaca jadwal.");
      const result = data as Result;
      if (!result.entries.length) throw new Error(result.warning ?? "Tidak ada jadwal pelajaran yang terbaca di file ini.");
      setRombel(result.rombel ?? "");
      setState({ kind: "review", mode: "ai", fileName, text, result });
    } catch (err) {
      setState({ kind: "pick", error: err instanceof Error ? err.message : "Gagal membaca jadwal." });
    }
  };

  /** Nama mapel mentah → nama rapi (GenjuAI), cadangan Title Case. */
  const tidy = async (raw: string[]) => {
    try {
      const res = await fetch("/api/jadwal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode: "names", names: raw, subjects: profile.subjects }),
      });
      const data = (await res.json()) as { map?: Record<string, string> };
      return (r: string) => data.map?.[r] ?? titleCase(r);
    } catch {
      return titleCase;
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(xlsx|csv)$/i.test(file.name)) return setState({ kind: "pick", error: "Format belum didukung. Pakai file .xlsx atau .csv (file .xls lama: buka di Excel lalu Save As .xlsx)." });
    if (file.size > MAX_BYTES) return setState({ kind: "pick", error: "File terlalu besar, maksimal 5 MB." });
    setState({ kind: "work", step: 0, mode: "table", fileName: file.name });
    try {
      const { readSheets, sheetsToText } = await import("@/lib/excelText");
      const sheets = await readSheets(file);
      const tables = sheets.map((s) => parseScheduleSheet(s.rows)).filter((t) => t !== null);
      const parsed = tables.flatMap((t) => t.entries);

      if (parsed.length) {
        // Format tabel dikenali: baca langsung, GenjuAI cukup merapikan nama mapel.
        setState({ kind: "work", step: 1, mode: "table", fileName: file.name });
        const name = await tidy([...new Set(parsed.map((e) => e.subject))]);
        const all = parsed
          .map((e) => ({ ...e, subject: name(e.subject) }))
          .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.start.localeCompare(b.start));
        const options = kelasOptions(tables.flatMap((t) => t.kelasCodes));
        setRombel(guessKelas(options, profile.program) ?? "");
        setState({ kind: "review", mode: "table", fileName: file.name, title: tables[0].title, options, all });
      } else {
        const { text } = sheetsToText(sheets);
        if (!text) throw new Error("File kosong atau tidak terbaca.");
        await ask(file.name, text);
      }
    } catch (err) {
      setState({ kind: "pick", error: err instanceof Error ? err.message : "File tidak bisa dibaca." });
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const review = state.kind === "review" ? state : null;
  const entries: ScheduleEntry[] = !review
    ? []
    : review.mode === "ai"
      ? review.result.entries
      : filterForKelas(review.all, rombel || null, review.options).map(toEntry);
  const dated = entries.length > 0 && entries.every((e) => e.date);
  const options = !review ? [] : review.mode === "ai" ? review.result.rombelOptions : review.options;

  const save = () => {
    if (!review || !entries.length) return;
    setSchedule({
      kind: dated ? "dated" : "weekly",
      rombel: review.mode === "ai" ? review.result.rombel : rombel || null,
      title: review.mode === "table" ? review.title : null,
      fileName: review.fileName,
      importedAt: nowIso(),
      entries,
    });
    // Mapel di jadwal yang belum ada di daftar siswa ikut ditambahkan.
    const extra = [...new Set(entries.map((e) => e.subject))].filter((s) => !profile.subjects.some((x) => x.toLowerCase() === s.toLowerCase()));
    if (extra.length) update({ subjects: [...profile.subjects, ...extra].slice(0, 20) });
    setState({ kind: "pick" });
    onClose();
  };

  return (
    <Modal open={open} onClose={close} label="Upload jadwal rombel" dismissible={state.kind !== "work"}>
      <div className={styles.imp}>
        <p className={styles.kicker}>1 langkah lagi</p>
        <h2 className={styles.h}>Upload jadwal rombel 🗓️</h2>
        <p className={styles.sub}>Pakai file Excel jadwal rombel yang biasa dibagikan lewat eLecta. GenBelajar membaca formatnya dan menyusun jadwalmu, termasuk jadwal yang mapelnya berganti tiap minggu.</p>

        {state.kind === "pick" && (
          <>
            <label
              className={styles.drop}
              data-over={over || undefined}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                onFile(e.dataTransfer.files[0]);
              }}
            >
              <span className={styles.dropIcon} aria-hidden="true">
                📄
              </span>
              <span className={styles.dropTitle}>Tarik file ke sini atau klik untuk pilih</span>
              <span className={styles.dropHint}>.xlsx atau .csv · maks 5 MB · semua sheet dibaca</span>
              <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            {state.error && (
              <p className={styles.error} role="alert">
                {state.error}
              </p>
            )}
          </>
        )}

        {state.kind === "work" && (
          <ol className={styles.steps} aria-live="polite">
            {["Membaca file Excel", STEP_LABEL[state.mode]].map((label, i) => {
              const s = i < state.step ? "done" : i === state.step ? "active" : "todo";
              return (
                <li key={label} className={styles.stepItem} data-state={s}>
                  <span className={styles.stepDot} aria-hidden="true">
                    {s === "done" ? "✓" : null}
                  </span>
                  {label}
                  {i === 0 && <span style={{ fontWeight: 400 }}> · {state.fileName}</span>}
                </li>
              );
            })}
          </ol>
        )}

        {review && (
          <>
            {review.mode === "table" && review.title && <p className={styles.fileTitle}>{review.title}</p>}
            {options.length > 1 && (
              <div className={styles.rombelBar}>
                <label htmlFor="rombel-pick">Rombel:</label>
                <select id="rombel-pick" className={styles.rombelSelect} value={rombel} onChange={(e) => setRombel(e.target.value)}>
                  {!options.includes(rombel) && <option value={rombel}>{rombel || "Pilih rombel"}</option>}
                  {options.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {review.mode === "ai" && rombel !== (review.result.rombel ?? "") && (
                  <button type="button" className={styles.btnGhost} style={{ height: 38 }} onClick={() => ask(review.fileName, review.text, rombel)}>
                    Muat jadwal rombel ini
                  </button>
                )}
              </div>
            )}
            {review.mode === "ai" && review.result.warning && <p className={styles.warn}>⚠️ {review.result.warning}</p>}
            {dated && (
              <p className={styles.sub} style={{ marginTop: 12 }}>
                📅 {entries.length} sesi · {fmtDate(entries[0].date!)} – {fmtDate(entries[entries.length - 1].date!)}
              </p>
            )}
            <ScheduleWeek entries={entries} today={todayDay()} />
            <div className={styles.row}>
              <button type="button" className={styles.link} onClick={() => setState({ kind: "pick" })}>
                Ganti file
              </button>
              <button type="button" className={styles.btnPrimary} onClick={save} disabled={!entries.length}>
                Simpan jadwal ({entries.length} {dated ? "sesi" : "pelajaran"})
              </button>
            </div>
          </>
        )}

        {state.kind === "pick" && (
          <div className={styles.row}>
            <span />
            <button type="button" className={styles.link} onClick={close}>
              Nanti aja
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
