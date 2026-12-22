"use client";

import { useEffect, useRef } from "react";
import styles from "./profile.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  variant?: "center" | "side";
  /** false = Esc / klik latar tidak menutup (mis. setup awal). */
  dismissible?: boolean;
  children: React.ReactNode;
};

/** Modal berbasis <dialog>: fokus terkunci di dalam, Esc menutup, latar tidak bisa diklik. */
export default function Modal({ open, onClose, label, variant = "center", dismissible = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      data-variant={variant}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      {open && <div className={styles.dialogBody}>{children}</div>}
    </dialog>
  );
}
