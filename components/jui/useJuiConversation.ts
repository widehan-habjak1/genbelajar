"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useRef } from "react";
import type { Chat } from "@/lib/juiChats";
import { notesDigest, useSavedNotes } from "@/lib/notes";
import { useTasks } from "@/lib/tasks";
import { profileDigest, useProfile, useSchedule } from "@/lib/profile";

const transport = new DefaultChatTransport({ api: "/api/genjuai" });

/** Satu percakapan dengan Jui: kirim, simpan riwayat, coba lagi. Tampilannya diatur pemanggil. */
export function useJuiConversation({
  chat,
  onSave,
  page,
}: {
  chat: Chat;
  onSave: (id: string, messages: UIMessage[], sentPending: boolean) => void;
  /** Nama halaman yang sedang dibuka siswa, ikut dikirim sebagai konteks. */
  page?: string;
}) {
  const { messages, sendMessage, status, error, regenerate } = useChat({ id: chat.id, messages: chat.messages, transport });
  const { notes } = useSavedNotes();
  const { profile } = useProfile();
  const [schedule] = useSchedule();
  const tasks = useTasks();
  // Catatan siswa (judul + subjudul) ikut dikirim supaya Jui paham konteks belajarnya.
  const context = () => ({ body: { notes: notesDigest(notes), profile: profileDigest(profile, schedule), tasks: Object.fromEntries(tasks.map((t) => [t.id, t.status])), page } });
  const sentPending = useRef(false);
  const busy = status === "submitted" || status === "streaming";

  // Pertanyaan dari ?q= (beranda / catatan) dikirim sekali saat percakapan dibuka.
  useEffect(() => {
    if (!chat.pending || sentPending.current) return;
    const text = chat.pending;
    // Ditunda satu tick: di mode dev, StrictMode memasang komponen dua kali dan useChat membatalkan kiriman pertama.
    const timer = setTimeout(() => {
      sentPending.current = true;
      sendMessage({ text }, context());
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- kirim sekali saat dibuka
  }, [chat.pending, sendMessage]);

  // Simpan riwayat saat pertanyaan terkirim dan saat balasan selesai (tidak per potongan stream).
  useEffect(() => {
    if (status !== "streaming") onSave(chat.id, messages, sentPending.current);
  }, [status, messages, chat.id, onSave]);

  /** Mengembalikan false kalau kosong atau Jui masih menjawab. */
  const send = (text: string) => {
    const value = text.trim();
    if (!value || busy) return false;
    sendMessage({ text: value }, context());
    return true;
  };

  return { messages, status, error, busy, send, retry: () => regenerate(context()) };
}
