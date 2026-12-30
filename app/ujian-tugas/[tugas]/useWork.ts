"use client";

import { useEffect, useRef, useState } from "react";
import { fileProblem, uploadFile, useSubmissions, type Method, type Submission } from "@/lib/tasks";

export type FileState = { name: string; size?: number; state: "running" | "ready" | "failed"; percent: number; message?: string };
type Note = { kind: "error" | "ok"; text: string };

const missing: Record<Method, string> = {
  file: "Pilih filenya dulu.",
  drive: "Tempel link Google Drive dulu.",
  link: "Tempel linknya dulu.",
  text: "Tulis jawabannya dulu.",
};

/** Rapikan alamat; null kalau bukan link web. */
function cleanUrl(raw: string) {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

/** Semua yang sedang dikerjakan siswa di kartu "Kumpulkan tugas".
    Isian yang belum disentuh memakai draf tersimpan. */
export function useWork(taskId: string) {
  const { all, save } = useSubmissions();
  const saved = all[taskId] as Submission | undefined;
  const [pickedMethod, setPickedMethod] = useState<Method>();
  const [pickedFile, setPickedFile] = useState<FileState | null>(); // undefined = belum disentuh, null = dihapus
  const [typed, setTyped] = useState<Partial<Record<Method, string>>>({});
  const [note, setNote] = useState<Note | null>(null);
  const upload = useRef<AbortController | null>(null);

  // Unggahan berhenti kalau siswa pindah halaman.
  useEffect(
    () => () => {
      if (!upload.current) return;
      upload.current.abort();
      upload.current = null;
      setPickedFile(undefined);
    },
    [],
  );

  const method = pickedMethod ?? saved?.method ?? "file";
  const savedFile: FileState | null = saved?.method === "file" ? { name: saved.value, size: saved.size, state: "ready", percent: 100 } : null;
  const file = pickedFile === undefined ? savedFile : pickedFile;
  const value = typed[method] ?? (saved?.method === method ? saved.value : "");
  const state = method === "file" ? (file?.state === "running" ? "running" : file?.state === "ready" ? "ready" : "empty") : value.trim() ? "ready" : "empty";

  const pickFile = async (picked: File) => {
    upload.current?.abort();
    upload.current = null;
    setNote(null);
    const base = { name: picked.name, size: picked.size, percent: 0 };
    const problem = fileProblem(picked);
    if (problem) return setPickedFile({ ...base, state: "failed", message: problem });

    const run = new AbortController();
    upload.current = run;
    setPickedFile({ ...base, state: "running" });
    try {
      await uploadFile(picked, (percent) => setPickedFile({ ...base, state: "running", percent }), run.signal);
      if (run.signal.aborted) return;
      setPickedFile({ ...base, state: "ready", percent: 100 });
      setNote(null);
    } catch {
      if (run.signal.aborted) return;
      setPickedFile({ ...base, state: "failed", message: "File gagal dibaca. Coba pilih lagi." });
    }
    upload.current = null;
  };

  /** Simpan sebagai draf atau kumpulkan. Mengembalikan true kalau berhasil. */
  const store = (next: Submission["state"]) => {
    const fail = (text: string) => {
      setNote({ kind: "error", text });
      return false;
    };
    let result = value.trim();
    if (state === "running") return fail("Tunggu sampai unggahannya selesai.");
    if (state === "empty") return fail(missing[method]);
    if (method === "file") result = file!.name;
    if (method === "drive" || method === "link") {
      const url = cleanUrl(result);
      if (!url) return fail("Link ini belum lengkap. Contoh: https://contoh.com/tugas");
      if (method === "drive" && !/^(drive|docs)\.google\.com$/.test(url.hostname)) return fail("Ini bukan link Google Drive. Pakai pilihan Link lain.");
      result = url.href;
    }
    save(taskId, { state: next, method, value: result, size: method === "file" ? file!.size : undefined, at: new Date().toISOString() });
    setNote({ kind: "ok", text: next === "draft" ? "Draf tersimpan di perangkat ini." : "" });
    return true;
  };

  return {
    saved,
    method,
    file,
    value,
    state,
    note,
    pickFile,
    store,
    setMethod: (m: Method) => {
      setPickedMethod(m);
      setNote(null);
    },
    setValue: (v: string) => {
      setTyped({ ...typed, [method]: v });
      setNote(null);
    },
    removeFile: () => {
      upload.current?.abort();
      upload.current = null;
      setPickedFile(null);
      setNote(null);
    },
    /** Buka lagi kiriman yang sudah dikumpulkan. */
    reopen: () => {
      if (saved) save(taskId, { ...saved, state: "draft" });
      setNote(null);
    },
  };
}
export type Work = ReturnType<typeof useWork>;
