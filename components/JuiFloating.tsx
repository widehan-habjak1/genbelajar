"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Icon from "./Icon";
import styles from "./JuiFloating.module.css";

// Obrolan (dan AI SDK) baru diunduh saat tombol disentuh, supaya halaman lain tetap ringan.
const loadPanel = () => import("./jui/JuiPanel");
const JuiPanel = dynamic(loadPanel, { ssr: false, loading: () => <div className={styles.loading} /> });

/** Tombol Jui di setiap halaman, membesar jadi panel obrolan. */
export default function JuiFloating({ page }: { page?: string }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // panel dipasang saat pertama dibuka, lalu tetap ada
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Next menyimpan halaman yang ditinggalkan. Panelnya dikosongkan supaya saat kembali
  // tidak menimpa percakapan yang sudah dilanjutkan di halaman Jui.
  useEffect(
    () => () => {
      setOpen(false);
      setUsed(false);
    },
    [],
  );

  const show = () => {
    setUsed(true);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    // Tombol masih inert sampai render berikutnya.
    requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        data-open={open}
        inert={open}
        onClick={show}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        aria-label="Tanya Jui"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Icon code={"\uE65F"} size={28} />
      </button>
      <div className={styles.panel} data-open={open} inert={!open} role="dialog" aria-label="Obrolan dengan Jui" onKeyDown={onKeyDown}>
        {used && <JuiPanel page={page} open={open} onClose={close} />}
      </div>
    </>
  );
}
