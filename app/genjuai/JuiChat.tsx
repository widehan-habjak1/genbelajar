"use client";

import type { UIMessage } from "ai";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import RichText from "@/components/jui/RichText";
import { useJuiConversation } from "@/components/jui/useJuiConversation";
import { emptyChat, newChatId, textOf, useJuiChats, type Chat } from "@/lib/juiChats";
import styles from "./page.module.css";

const suggestions = ["Beri contoh soal", "Jelaskan diskriminan", "Buat rangkuman", "Uji pemahamanku"];

function ChatPane({ chat, onSave }: { chat: Chat; onSave: (id: string, messages: UIMessage[], sentPending: boolean) => void }) {
  const { messages, status, error, busy, send: sendText, retry } = useJuiConversation({ chat, onSave });
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const send = (text: string) => {
    if (sendText(text)) setInput("");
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
            <button type="button" className={styles.retry} onClick={retry}>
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

const noopSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

export default function JuiChat() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q")?.trim();
  const hydrated = useHydrated();

  const { chats, activeId, setActiveId, update, save } = useJuiChats();
  const active = chats.find((c) => c.id === activeId) ?? chats[0];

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
