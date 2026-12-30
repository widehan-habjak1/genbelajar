"use client";

import type { UIMessage } from "ai";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import Icon from "@/components/Icon";
import RichText from "@/components/jui/RichText";
import { useJuiConversation } from "@/components/jui/useJuiConversation";
import { emptyChat, groupChats, newChatId, textOf, titleFrom, useJuiChats, type Chat } from "@/lib/juiChats";
import { todayIso } from "@/lib/profile";
import { useClientValue } from "@/lib/useClientValue";
import JuiSide from "./JuiSide";
import { JUI_OFF } from "@/lib/juiError";
import styles from "./page.module.css";

type PaneProps = {
  chat: Chat;
  onSave: (id: string, messages: UIMessage[], sentPending: boolean) => void;
  input: string;
  setInput: (value: string) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
};

function ChatPane({ chat, onSave, input, setInput, inputRef }: PaneProps) {
  const { messages, status, error, busy, send, retry } = useJuiConversation({ chat, onSave });
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, status]);

  const submit = () => {
    if (send(input)) setInput("");
  };

  return (
    <>
      {/* tabIndex supaya obrolan panjang bisa digulir dengan keyboard */}
      <div ref={listRef} className={styles.messages} tabIndex={0} role="log" aria-label="Percakapan" aria-busy={busy}>
        {messages.length === 0 && !chat.pending && (
          <JuiBubble>
            <p>Halo! Mau belajar apa hari ini?</p>
          </JuiBubble>
        )}
        {messages.map((m) => {
          const text = textOf(m);
          if (!text) return null;
          return m.role === "user" ? (
            <p key={m.id} className={styles.user}>
              <RichText text={text} />
            </p>
          ) : (
            <JuiBubble key={m.id}>
              <p>
                <RichText text={text} />
              </p>
            </JuiBubble>
          );
        })}
        {status === "submitted" && (
          <JuiBubble>
            <p className={styles.typing}>
              <span className="sr-only">Jui sedang mengetik</span>
              <i />
              <i />
              <i />
            </p>
          </JuiBubble>
        )}
        {error && (
          <JuiBubble>
            <div role="alert">
              <p>{error.message === JUI_OFF ? JUI_OFF : "Maaf, Jui gagal menjawab. Cek koneksimu lalu coba lagi."}</p>
              <button type="button" className={styles.retry} onClick={retry}>
                Coba lagi
              </button>
            </div>
          </JuiBubble>
        )}
      </div>

      <form
        className={styles.inputBar}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={inputRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Tulis pesan untuk Jui"
          aria-label="Tulis pesan untuk Jui"
          enterKeyHint="send"
          maxLength={4000}
        />
        <Link href="/#rangkum-pdf" className={styles.clip} aria-label="Rangkum PDF di Beranda" title="Rangkum PDF di Beranda">
          <Icon code={"\uE226"} size={22} />
        </Link>
        <button type="submit" className={styles.send} aria-label="Kirim" disabled={busy}>
          <Icon code={"\uE5D8"} size={24} />
        </button>
      </form>
    </>
  );
}

function JuiBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.jui}>
      <span className={styles.avatar} aria-hidden="true">
        <Icon code={"\uE65F"} size={18} />
      </span>
      <div className={styles.bubble}>{children}</div>
    </div>
  );
}

export default function JuiChat() {
  const router = useRouter();
  const q = useSearchParams().get("q")?.trim();
  const today = useClientValue(() => todayIso(), ""); // kosong sampai riwayat di browser terbaca
  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false); // hanya berpengaruh di layar kecil
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { chats, activeId, setActiveId, update, save } = useJuiChats();
  const active = chats.find((c) => c.id === activeId) ?? chats[0];

  // Pertanyaan dari ?q= (Beranda, Catatan, dan kartu Jui) jadi obrolan baru, lalu ?q= dibuang
  // supaya refresh tidak mengirim ulang pertanyaan yang sama.
  const handledQ = useRef("");
  useEffect(() => {
    if (!q) handledQ.current = ""; // halaman ini disimpan Next, jadi pertanyaan berikutnya tetap harus diproses
    if (!q || handledQ.current === q) return;
    handledQ.current = q;
    const chat: Chat = { id: newChatId(), title: titleFrom(q), messages: [], pending: q };
    update((cs) => [chat, ...cs]);
    setActiveId(chat.id);
    router.replace("/genjuai", { scroll: false });
  }, [q, update, setActiveId, router]);

  const openChat = (id: string) => {
    setActiveId(id);
    setShowHistory(false);
  };

  const newChat = () => {
    // Obrolan kosong yang lama diganti, supaya tidak menumpuk dan yang baru masuk "Hari ini".
    const fresh = emptyChat();
    update((cs) => [fresh, ...cs.filter((c) => c.messages.length > 0 || c.pending)]);
    openChat(fresh.id);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const removeChat = (c: Chat) => {
    if (!window.confirm(`Hapus obrolan "${c.title}"?`)) return;
    const rest = chats.filter((x) => x.id !== c.id);
    const next = rest.length ? rest : [emptyChat()];
    update(() => next);
    if (c.id === active.id) setActiveId(next[0].id);
  };

  /** Isi kolom pesan dengan awalan, siswa tinggal melengkapi lalu mengirim. */
  const pick = (starter: string) => {
    setInput(starter);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(starter.length, starter.length);
    });
  };

  return (
    <div className={styles.layout}>
      <nav className={`card ${styles.history} reveal`} style={{ ["--i" as string]: 1 }} aria-label="Riwayat obrolan">
        <div className={styles.historyHead}>
          <button type="button" className="btn btn-primary" onClick={newChat}>
            Obrolan baru
          </button>
          <button type="button" className={`btn btn-secondary ${styles.historyToggle}`} aria-expanded={showHistory} aria-controls="jui-history" onClick={() => setShowHistory(!showHistory)}>
            Riwayat <Icon code={"\uE5CF"} size={18} />
          </button>
        </div>
        <div id="jui-history" className={styles.groups} data-open={showHistory}>
          {today &&
            groupChats(chats, today).map((g) => (
              <section key={g.label} aria-label={g.label}>
                <h2 className={styles.groupLabel}>{g.label}</h2>
                <ul className={styles.chats}>
                  {g.chats.map((c) => (
                    <li key={c.id}>
                      <button type="button" className={styles.chatLink} aria-current={c.id === active.id ? "true" : undefined} onClick={() => openChat(c.id)}>
                        {c.title}
                      </button>
                      <button type="button" className={styles.remove} onClick={() => removeChat(c)} aria-label={`Hapus obrolan ${c.title}`} title="Hapus">
                        <Icon code={"\uE872"} size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      </nav>

      <section className={`card ${styles.chat} reveal`} style={{ ["--i" as string]: 2 }} aria-label="Obrolan dengan Jui">
        {/* useChat hanya dibuat di browser, setelah riwayat dari localStorage terbaca. */}
        {today ? <ChatPane key={active.id} chat={active} onSave={save} input={input} setInput={setInput} inputRef={inputRef} /> : <div className={styles.messages} />}
        <p className={styles.disclaimer}>Jui bisa salah. Periksa lagi informasi penting.</p>
      </section>

      <JuiSide onPick={pick} />
    </div>
  );
}
