"use client";

import { useRef, useState, type DragEvent } from "react";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import SectionHeader from "@/components/SectionHeader";
import Segmented from "@/components/Segmented";
import type { Task } from "@/lib/data";
import { FILE_TYPES, fileSize, type Method } from "@/lib/tasks";
import styles from "./page.module.css";
import type { FileState, Work } from "./useWork";

const methods: { value: Method; label: string }[] = [
  { value: "file", label: "Upload file" },
  { value: "drive", label: "Google Drive" },
  { value: "link", label: "Link lain" },
  { value: "text", label: "Tulis jawaban" },
];

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export default function SubmitCard({ task, work, words }: { task: Task; work: Work; words?: [number, number] }) {
  const cardRef = useRef<HTMLElement>(null);
  const sent = task.status === "terkumpul";
  // Tombol yang baru ditekan hilang saat isi kartu berganti, jadi fokus pindah ke kartunya.
  const focusCard = () => requestAnimationFrame(() => cardRef.current?.focus({ preventScroll: true }));

  return (
    <section ref={cardRef} tabIndex={-1} className={`card ${styles.card} ${styles.submit} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="submit-title">
      <SectionHeader id="submit-title" title={sent ? "Sudah dikumpulkan" : "Kumpulkan tugas"} />
      {sent ? (
        <>
          <div className={`tone-green ${styles.file}`}>
            <span className={`icon-tile ${styles.fileIcon} ${work.saved ? styles.pop : ""}`}>
              <Icon code={"\uE5CA"} size={22} />
            </span>
            <div className={styles.fileText}>
              <p className={styles.fileName}>{task.sent?.text}</p>
              <p className={styles.fileMeta}>Dikumpulkan {task.sent?.at}</p>
            </div>
          </div>
          {work.saved && (
            <div className={styles.actions}>
              <p className={styles.note}>{LOCAL_NOTE}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  work.reopen();
                  focusCard();
                }}
              >
                Ubah kiriman
              </button>
            </div>
          )}
        </>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (work.store("sent")) focusCard();
          }}
        >
          {task.sent && !work.file && (
            <p className={styles.failed}>
              <Icon code={"\uE001"} size={18} /> {task.sent.text}. Kecilkan filenya atau kumpulkan lewat Google Drive.
            </p>
          )}
          <Segmented size="lg" label="Cara mengumpulkan" options={methods} value={work.method} onChange={work.setMethod} />

          {work.method === "file" ? (
            <>
              <DropArea onPick={work.pickFile} />
              {work.file && <FileRow file={work.file} onRemove={work.removeFile} />}
            </>
          ) : work.method === "text" ? (
            <div className={styles.field}>
              <label htmlFor="answer">Jawabanmu</label>
              <textarea id="answer" rows={10} maxLength={30000} value={work.value} onChange={(e) => work.setValue(e.target.value)} aria-describedby="answer-count" />
              <p id="answer-count" className={styles.hint}>
                {countWords(work.value)} kata{words && `, dari ${words[0]} sampai ${words[1]} kata`}
              </p>
            </div>
          ) : (
            <div className={styles.field}>
              <label htmlFor="link">{work.method === "drive" ? "Link Google Drive" : "Link tugas"}</label>
              <input
                id="link"
                key={work.method}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={work.method === "drive" ? "https://drive.google.com/..." : "https://..."}
                value={work.value}
                onChange={(e) => work.setValue(e.target.value)}
                aria-describedby="link-hint"
              />
              <p id="link-hint" className={styles.hint}>
                {work.method === "drive" ? "Pastikan tutor bisa membuka filenya: atur akses ke siapa saja yang punya link." : "Misalnya Canva, YouTube, atau situs lain yang bisa dibuka tanpa masuk akun."}
              </p>
            </div>
          )}

          <div className={styles.actions}>
            <p className={styles.note} role="status" data-kind={work.note?.kind}>
              {work.note?.text || LOCAL_NOTE}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => work.store("draft")}>
              Simpan draf
            </button>
            <button type="submit" className="btn btn-primary">
              Kumpulkan
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

/** Hapus setelah kirimannya benar-benar sampai ke tutor (lihat uploadFile di lib/tasks.ts). */
const LOCAL_NOTE = "Versi contoh: tersimpan di perangkat ini, belum terkirim ke tutor.";

function DropArea({ onPick }: { onPick: (file: File) => void }) {
  const [over, setOver] = useState(false);
  const drag = (isOver: boolean) => (e: DragEvent) => {
    e.preventDefault();
    setOver(isOver);
  };
  return (
    <label
      className={styles.drop}
      data-over={over || undefined}
      onDragOver={drag(true)}
      onDragLeave={drag(false)}
      onDrop={(e) => {
        drag(false)(e);
        const file = e.dataTransfer.files[0];
        if (file) onPick(file);
      }}
    >
      <input
        type="file"
        className="sr-only"
        accept={FILE_TYPES.join(",")}
        aria-describedby="file-hint"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // supaya file yang sama bisa dipilih lagi
          if (file) onPick(file);
        }}
      />
      <Icon code={"\uE2C3"} size={40} className={styles.cloud} />
      <span className={styles.dropTitle}>Tarik file ke sini atau pilih dari perangkat</span>
      <span id="file-hint" className={styles.dropHint}>
        PDF, DOCX, PPTX, JPG, atau PNG. Maksimal 20 MB.
      </span>
    </label>
  );
}

function FileRow({ file, onRemove }: { file: FileState; onRemove: () => void }) {
  const tone = { running: "blue", ready: "green", failed: "orange" }[file.state];
  const icon = { running: "\uE873", ready: "\uE5CA", failed: "\uE001" }[file.state];
  const size = file.size ? `${fileSize(file.size)}. ` : "";
  return (
    <div className={`tone-${tone} ${styles.file}`}>
      <span key={file.state} className={`icon-tile ${styles.fileIcon} ${file.state === "ready" ? styles.pop : ""}`}>
        <Icon code={icon} size={22} />
      </span>
      <div className={styles.fileText}>
        <div className={styles.fileHead}>
          <p className={styles.fileName}>{file.name}</p>
          {file.state === "running" && <p className={styles.fileMeta}>Mengunggah, {file.percent}%</p>}
        </div>
        {file.state === "running" && <ProgressBar value={file.percent} height={8} label={`Mengunggah ${file.name}`} className={styles.uploadBar} />}
        <p className={styles.fileMeta} role="status">
          {file.state === "ready" && `${size}Siap dikumpulkan`}
          {file.state === "failed" && file.message}
        </p>
      </div>
      <button type="button" className={styles.remove} onClick={onRemove} aria-label={`${file.state === "running" ? "Batalkan unggahan" : "Hapus"} ${file.name}`}>
        <Icon code={"\uE5CD"} size={22} />
      </button>
    </div>
  );
}
