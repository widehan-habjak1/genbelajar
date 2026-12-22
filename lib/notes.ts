"use client";

import { useCallback } from "react";
import type { NoteSection } from "@/lib/data";
import { useStoredState } from "@/lib/useStoredState";

/** Catatan yang dibuat AI perangkum di Beranda, disimpan di localStorage. */
export type SavedNote = {
  id: string;
  folderId: string; // id mapel siswa (mtk, bindo, …) atau folder otomatis "mapel-<slug>"
  folderName?: string; // nama folder untuk mapel di luar daftar siswa, mis. "Fisika"
  title: string;
  edited: string;
  source: string; // mis. "PDF: bab3.pdf", "Tugas: Esai Refleksi Pancasila"
  sections: NoteSection[];
  related: string[];
};

const EMPTY: SavedNote[] = [];

export function useSavedNotes() {
  const [notes, setNotes] = useStoredState<SavedNote[]>("notes", EMPTY);

  const addNote = useCallback(
    (note: SavedNote) => setNotes([note, ...readNotes()]),
    [setNotes],
  );
  const removeNote = useCallback(
    (id: string) => setNotes(readNotes().filter((n) => n.id !== id)),
    [setNotes],
  );

  return { notes, addNote, removeNote };
}

// Baca langsung dari storage supaya penambahan beruntun tidak saling menimpa.
function readNotes(): SavedNote[] {
  try {
    return JSON.parse(window.localStorage.getItem("genbelajar:notes") ?? "[]") as SavedNote[];
  } catch {
    return [];
  }
}

/** Ringkasan pendek catatan untuk konteks GenjuAI (judul + subjudul saja). */
export function notesDigest(notes: SavedNote[]) {
  return notes.slice(0, 12).map((n) => ({ folderId: n.folderId, title: n.title, headings: n.sections.map((s) => s.heading).slice(0, 6) }));
}
