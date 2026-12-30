"use client";

import type { UIMessage } from "ai";
import { useCallback } from "react";
import { todayIso } from "@/lib/profile";
import { useStoredState } from "@/lib/useStoredState";

/* Riwayat percakapan Jui, dipakai halaman Jui dan panel melayang.
   Disimpan di localStorage supaya tidak hilang saat halaman di-refresh. */

export type Chat = { id: string; title: string; messages: UIMessage[]; pending?: string; /** Pesan terakhir (ms). Obrolan lama belum punya. */ updatedAt?: number };

export const textOf = (m: UIMessage) => m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");

const msg = (id: string, role: "user" | "assistant", text: string): UIMessage => ({ id, role, parts: [{ type: "text", text }] });

const starterChats: Chat[] = [
  {
    id: "kuadrat",
    title: "Persamaan Kuadrat",
    messages: [
      msg("k1", "user", "Bantu aku memahami persamaan kuadrat."),
      msg("k2", "assistant", "Tentu! Kita mulai dari bentuk umumnya:\n\n**ax² + bx + c = 0**, dengan a ≠ 0\n\na, b, dan c adalah konstanta. Mau coba satu contoh sederhana?"),
    ],
  },
  {
    id: "pancasila",
    title: "Ringkasan Pancasila",
    messages: [
      msg("p1", "user", "Ringkas hak dan kewajiban warga negara."),
      msg("p2", "assistant", "Hak adalah sesuatu yang kita terima, kewajiban adalah sesuatu yang harus kita lakukan. Keduanya harus seimbang agar kehidupan bernegara berjalan adil."),
    ],
  },
  {
    id: "inggris",
    title: "Latihan Bahasa Inggris",
    messages: [
      msg("i1", "user", "Kasih aku latihan reading singkat."),
      msg("i2", "assistant", "Baca kalimat ini lalu tentukan ide pokoknya:\n\n**“Regular practice builds strong habits.”**\n\nIde pokok: latihan rutin membentuk kebiasaan yang kuat."),
    ],
  },
  {
    id: "algoritma",
    title: "Konsep Algoritma",
    messages: [
      msg("a1", "user", "Apa itu algoritma?"),
      msg("a2", "assistant", "Algoritma adalah langkah-langkah logis untuk menyelesaikan masalah.\n\n**Input → Proses → Output**"),
    ],
  },
];

// Kunci storage tetap "jui-*" (nama lama) supaya riwayat chat yang sudah ada tidak hilang.
const CHATS_KEY = "jui-chats";
const MAX_CHATS = 30;
const MAX_MESSAGES = 80;

function readChats(): Chat[] {
  try {
    const raw = window.localStorage.getItem(`genbelajar:${CHATS_KEY}`);
    return raw ? (JSON.parse(raw) as Chat[]) : starterChats;
  } catch {
    return starterChats;
  }
}

const NEW_TITLE = "Obrolan baru";
export const newChatId = () => `chat-${Date.now().toString(36)}`;
export const emptyChat = (): Chat => ({ id: newChatId(), title: NEW_TITLE, messages: [] });

const isUntitled = (title: string) => title === NEW_TITLE || title === "Percakapan baru"; // nama lama di riwayat siswa
export const titleFrom = (text: string) => (text.length > 44 ? `${text.slice(0, 42).trimEnd()}…` : text);

/** Waktu obrolan. Yang lama dibaca dari id-nya, karena id berisi waktu dibuat. */
const timeOf = (c: Chat) => c.updatedAt ?? (/^chat-[0-9a-z]{8}$/.test(c.id) ? parseInt(c.id.slice(5), 36) : 0);

/** Riwayat dikelompokkan menurut hari; `today` YYYY-MM-DD. */
export function groupChats(chats: Chat[], today: string) {
  const labels = ["Hari ini", "Kemarin", "7 hari terakhir", "Sebelumnya"];
  const groupOf = (c: Chat) => {
    const days = Math.round((Date.parse(today) - Date.parse(todayIso(new Date(timeOf(c))))) / 864e5);
    return days <= 0 ? 0 : days === 1 ? 1 : days <= 7 ? 2 : 3;
  };
  return labels.map((label, i) => ({ label, chats: chats.filter((c) => groupOf(c) === i) })).filter((g) => g.chats.length > 0);
}

export function useJuiChats() {
  const [stored, setStored] = useStoredState<Chat[] | null>(CHATS_KEY, null);
  const [activeId, setActiveId] = useStoredState<string | null>("jui-active", null);
  const chats = stored ?? starterChats;

  // Baca versi terbaru dari storage supaya perubahan beruntun tidak saling menimpa.
  const update = useCallback(
    (fn: (cs: Chat[]) => Chat[]) => {
      const current = readChats();
      const next = fn(current);
      if (next !== current) setStored(next.slice(0, MAX_CHATS));
    },
    [setStored],
  );

  const save = useCallback(
    (id: string, messages: UIMessage[], sentPending: boolean, create = false) =>
      update((cs) => {
        const found = cs.find((x) => x.id === id);
        // Panel melayang baru menyimpan percakapannya setelah ada pesan pertama.
        const c = found ?? (create && messages.length ? { ...emptyChat(), id } : undefined);
        if (!c) return cs;
        const firstUser = messages.find((m) => m.role === "user");
        const title = isUntitled(c.title) && firstUser ? titleFrom(textOf(firstUser)) : c.title;
        const pending = sentPending ? undefined : c.pending;
        const lastId = (list: UIMessage[]) => list.at(-1)?.id;
        const changed = messages.length !== c.messages.length || lastId(messages) !== lastId(c.messages) || title !== c.title || pending !== c.pending;
        if (!changed) return cs;
        const next: Chat = { ...c, title, pending, messages: messages.slice(-MAX_MESSAGES) };
        // Obrolan yang baru dipakai naik ke paling atas riwayat.
        return messages.length > c.messages.length ? [{ ...next, updatedAt: Date.now() }, ...cs.filter((x) => x.id !== id)] : cs.map((x) => (x.id === id ? next : x));
      }),
    [update],
  );

  return { chats, activeId, setActiveId, update, save };
}
