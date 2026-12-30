"use client";

import type { UIMessage } from "ai";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Segmented from "@/components/Segmented";
import { emptyChat, textOf, useJuiChats } from "@/lib/juiChats";
import RichText from "./RichText";
import { useJuiConversation } from "./useJuiConversation";
import { JUI_OFF } from "@/lib/juiError";
import styles from "./JuiPanel.module.css";

/** Isi panel Jui melayang. Satu percakapan per halaman, tersimpan di riwayat halaman Jui. */
export default function JuiPanel({ page, open, onClose }: { page?: string; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { save, setActiveId } = useJuiChats();
  const [chat] = useState(emptyChat);
  const [mode, setMode] = useState<"page" | "general">(page ? "page" : "general");
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const onSave = useCallback((id: string, messages: UIMessage[], sent: boolean) => save(id, messages, sent, true), [save]);
  const { messages, status, error, busy, send, retry } = useJuiConversation({ chat, onSave, page: mode === "page" ? page : undefined });

  // Di layar sentuh fokusnya ke panel, supaya keyboard tidak langsung menutupi obrolan.
  useEffect(() => {
    if (!open) return;
    const target = window.matchMedia("(pointer: coarse)").matches ? listRef.current : inputRef.current;
    target?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight });
  }, [messages, status]);

  const expand = () => {
    if (messages.length) setActiveId(chat.id);
    router.push("/genjuai");
  };

  const placeholder = mode === "page" ? "Tanya soal halaman ini" : "Tanya apa saja ke Jui";

  return (
    <div className={styles.body}>
      <header className={styles.head}>
        <span className={styles.avatar}>
          <Icon code={"\uE65F"} size={20} />
        </span>
        <div className={styles.titles}>
          <h2 className={styles.name}>Jui</h2>
          <p className={styles.reading}>{mode === "page" ? `Membaca: ${page}` : "Obrolan umum"}</p>
        </div>
        {/* Pindah halaman memutus jawaban yang sedang ditulis, jadi tunggu sampai selesai. */}
        <button type="button" className={styles.iconButton} onClick={expand} disabled={busy} aria-label="Buka di halaman Jui" title={busy ? "Tunggu Jui selesai menjawab" : "Buka di halaman Jui"}>
          <Icon code={"\uF1CE"} size={20} />
        </button>
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Tutup obrolan">
          <Icon code={"\uE5CD"} size={22} />
        </button>
      </header>

      {page && (
        <Segmented
          label="Jui membaca"
          size="sm"
          options={[
            { value: "page", label: "Halaman ini" },
            { value: "general", label: "Umum" },
          ]}
          value={mode}
          onChange={setMode}
        />
      )}

      <div ref={listRef} className={styles.messages} tabIndex={-1} role="log" aria-label="Percakapan" aria-busy={busy}>
        {messages.length === 0 && <p className={styles.jui}>{mode === "page" ? `Halo! Ada yang mau ditanyakan soal ${page}?` : "Halo! Mau belajar apa hari ini?"}</p>}
        {messages.map((m) => {
          const text = textOf(m);
          return text ? (
            <p key={m.id} className={m.role === "user" ? styles.user : styles.jui}>
              <RichText text={text} />
            </p>
          ) : null;
        })}
        {status === "submitted" && (
          <p className={`${styles.jui} ${styles.typing}`}>
            <span className="sr-only">Jui sedang mengetik</span>
            <i />
            <i />
            <i />
          </p>
        )}
        {error && (
          <div className={styles.jui} role="alert">
            <p>{error.message === JUI_OFF ? JUI_OFF : "Maaf, Jui gagal menjawab. Cek koneksimu lalu coba lagi."}</p>
            <button type="button" className={styles.retry} onClick={retry}>
              Coba lagi
            </button>
          </div>
        )}
      </div>

      <form
        className={styles.inputBar}
        onSubmit={(e) => {
          e.preventDefault();
          if (send(input)) setInput("");
        }}
      >
        <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" enterKeyHint="send" maxLength={4000} />
        <button type="submit" className={styles.send} aria-label="Kirim" disabled={busy}>
          <Icon code={"\uE5D8"} size={20} />
        </button>
      </form>
    </div>
  );
}
