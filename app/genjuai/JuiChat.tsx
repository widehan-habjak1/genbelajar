"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Icon from "@/components/Icon";
import { notesDigest, useSavedNotes } from "@/lib/notes";
import { profileDigest, useProfile, useSchedule } from "@/lib/profile";
import { useStoredState } from "@/lib/useStoredState";
import styles from "./page.module.css";

type Chat = { id: string; title: string; messages: UIMessage[]; pending?: string };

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

const suggestions = ["Beri contoh soal", "Jelaskan diskriminan", "Buat rangkuman", "Uji pemahamanku"];

const transport = new DefaultChatTransport({ api: "/api/genjuai" });

// Format ringan: baris baru, judul (#), **tebal**, `kode`, dan daftar. Cukup untuk jawaban Jui tanpa library markdown.
function inline(line: string): ReactNode[] {
  return line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((chunk, i) => {
    if (chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4) return <strong key={i}>{chunk.slice(2, -2)}</strong>;
    if (chunk.startsWith("`") && chunk.endsWith("`") && chunk.length > 2) return <code key={i} className={styles.inlineCode}>{chunk.slice(1, -1)}</code>;
    return chunk;
  });
}

function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l));
  return (
    <>
      {lines.map((line, i) => {
        const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
        return (
          <Fragment key={i}>
            {heading ? <strong className={styles.msgHeading}>{inline(heading[1].replace(/\*\*/g, ""))}</strong> : inline(line.replace(/^\s*[-*]\s+/, "• "))}
            {i < lines.length - 1 && <br />}
          </Fragment>
        );
      })}
    </>
  );
}

const textOf = (m: UIMessage) => m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");

function ChatPane({ chat, onSave }: { chat: Chat; onSave: (id: string, messages: UIMessage[], sentPending: boolean) => void }) {
  const { messages, sendMessage, status, error, regenerate } = useChat({ id: chat.id, messages: chat.messages, transport });
  const { notes } = useSavedNotes();
  const { profile } = useProfile();
  const [schedule] = useSchedule();
  // Catatan siswa (judul + subjudul) ikut dikirim supaya GenjuAI paham konteks belajarnya.
  const context = () => ({ body: { notes: notesDigest(notes), profile: profileDigest(profile, schedule) } });
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const send = (text: string) => {
    const value = text.trim();
    if (!value || busy) return;
    sendMessage({ text: value }, context());
    setInput("");
  };

  return (
    <>
      <div className={styles.messages} ref={scrollRef} aria-live="polite" aria-busy={busy}>
        {messages.length === 0 && (
          <div className={styles.empty}>
            <Icon code={"\uF8EA"} size={36} className="float" />
            <p>Halo! Mau belajar apa hari ini?</p>
          </div>
        )}
        {messages.map((m) => {
          const text = textOf(m);
          if (!text) return null;
          return (
            <div key={m.id} className={m.role === "user" ? styles.userMsg : styles.juiMsg}>
              <p className={styles.msgText}>
                <RichText text={text} />
              </p>
            </div>
          );
        })}
        {status === "submitted" && (
          <div className={`${styles.juiMsg} ${styles.typing}`} aria-label="GenjuAI sedang mengetik">
            <span />
            <span />
            <span />
          </div>
        )}
        {error && (
          <div className={`${styles.juiMsg} ${styles.errorMsg}`} role="alert">
            <p className={styles.msgText}>Maaf, GenjuAI gagal menjawab. Cek koneksimu lalu coba lagi.</p>
            <button type="button" className={styles.retry} onClick={() => regenerate(context())}>
              <Icon code={"\uE5D5"} size={16} /> Coba lagi
            </button>
          </div>
        )}
      </div>

      <div className={styles.suggestions}>
        {suggestions.map((s) => (
          <button key={s} type="button" className={styles.suggestion} onClick={() => send(s)} disabled={busy}>
            {s}
          </button>
        ))}
      </div>

      <form
        className={styles.inputBar}
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <button type="button" className={styles.attach} aria-label="Lampirkan file">
          <Icon code={"\uE226"} size={23} />
        </button>
        <label htmlFor="jui-input" className="sr-only">
          Tulis pertanyaanmu
        </label>
        <input id="jui-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tulis pertanyaanmu..." autoComplete="off" maxLength={4000} />
        <button type="submit" className={styles.send} aria-label="Kirim" disabled={!input.trim() || busy}>
          <Icon code={"\uE163"} size={26} />
        </button>
      </form>
    </>
  );
}

// Riwayat Jui disimpan di localStorage supaya tidak hilang saat halaman di-refresh.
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

const noopSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noopSubscribe, () => true, () => false);
const newChatId = () => `chat-${Date.now().toString(36)}`;
const emptyChat = (): Chat => ({ id: newChatId(), title: "Percakapan baru", messages: [] });

export default function JuiChat() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q")?.trim();
  const hydrated = useHydrated();

  const [stored, setStored] = useStoredState<Chat[] | null>(CHATS_KEY, null);
  const [activeId, setActiveId] = useStoredState<string | null>("jui-active", null);
  const chats = stored ?? starterChats;
  const active = chats.find((c) => c.id === activeId) ?? chats[0];

  // Baca versi terbaru dari storage supaya perubahan beruntun tidak saling menimpa.
  const update = useCallback(
    (fn: (cs: Chat[]) => Chat[]) => {
      const current = readChats();
      const next = fn(current);
      if (next !== current) setStored(next.slice(0, MAX_CHATS));
    },
    [setStored],
  );

  // Pertanyaan dari ?q= (Beranda / Catatan) jadi percakapan baru, lalu ?q= dibuang
  // supaya refresh tidak mengirim ulang pertanyaan yang sama.
  const handledQ = useRef(false);
  useEffect(() => {
    if (!q || handledQ.current) return;
    handledQ.current = true;
    const chat: Chat = { id: newChatId(), title: q.slice(0, 28), messages: [], pending: q };
    update((cs) => [chat, ...cs]);
    setActiveId(chat.id);
    router.replace("/genjuai", { scroll: false });
  }, [q, update, setActiveId, router]);

  const save = useCallback(
    (id: string, messages: UIMessage[], sentPending: boolean) =>
      update((cs) => {
        const c = cs.find((x) => x.id === id);
        if (!c) return cs;
        const firstUser = messages.find((m) => m.role === "user");
        const title = c.title === "Percakapan baru" && firstUser ? textOf(firstUser).slice(0, 28) : c.title;
        const pending = sentPending ? undefined : c.pending;
        const lastId = (list: UIMessage[]) => list.at(-1)?.id;
        const changed = messages.length !== c.messages.length || lastId(messages) !== lastId(c.messages) || title !== c.title || pending !== c.pending;
        if (!changed) return cs;
        const next: Chat = { ...c, title, pending, messages: messages.slice(-MAX_MESSAGES) };
        // Percakapan yang baru dipakai naik ke paling atas riwayat.
        return messages.length > c.messages.length ? [next, ...cs.filter((x) => x.id !== id)] : cs.map((x) => (x.id === id ? next : x));
      }),
    [update],
  );

  const newChat = () => {
    const blank = chats.find((c) => c.messages.length === 0 && !c.pending);
    if (blank) return setActiveId(blank.id);
    const chat = emptyChat();
    update((cs) => [chat, ...cs]);
    setActiveId(chat.id);
  };

  const removeChat = (c: Chat) => {
    if (!window.confirm(`Hapus percakapan "${c.title}"?`)) return;
    const rest = chats.filter((x) => x.id !== c.id);
    const next = rest.length ? rest : [emptyChat()];
    update(() => next);
    if (c.id === active.id) setActiveId(next[0].id);
  };

  return (
    <div className={styles.layout}>
      <nav className={`card ${styles.history} reveal`} style={{ ["--i" as string]: 1 }} aria-labelledby="hist-title">
        <h2 id="hist-title" className="title-sm">
          Percakapan
        </h2>
        <button type="button" className={`btn btn-navy ${styles.newChat}`} onClick={newChat}>
          <Icon code={"\uE145"} size={20} /> Percakapan baru
        </button>
        <p className={styles.historyLabel}>RIWAYAT</p>
        <ul className={styles.historyList}>
          {chats.map((c) => (
            <li key={c.id} className={`${styles.historyRow} reveal`}>
              <button type="button" className={styles.historyItem} aria-current={c.id === active.id ? "true" : undefined} onClick={() => setActiveId(c.id)}>
                <Icon code={"\uE0CA"} size={18} className={styles.historyIcon} />
                <span>{c.title}</span>
              </button>
              <button type="button" className={styles.historyDelete} onClick={() => removeChat(c)} aria-label={`Hapus percakapan ${c.title}`} title="Hapus">
                <Icon code={"\uE872"} size={16} />
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section className={`card ${styles.chat} reveal`} style={{ ["--i" as string]: 2 }} aria-label="Obrolan dengan GenjuAI">
        <header className={styles.chatHead}>
          <span className={styles.juiAvatar}>
            <Icon code={"\uF8EA"} size={25} />
          </span>
          <div>
            <p className={styles.juiName}>GenjuAI · Tanya</p>
            <p className={styles.juiStatus}>Study assistant · Online</p>
          </div>
        </header>

        {/* useChat hanya dibuat di browser, setelah riwayat dari localStorage terbaca. */}
        {hydrated ? <ChatPane key={active.id} chat={active} onSave={save} /> : <div className={styles.messages} />}

        <p className={styles.disclaimer}>GenjuAI dapat membuat kesalahan. Periksa kembali informasi penting.</p>
      </section>
    </div>
  );
}
