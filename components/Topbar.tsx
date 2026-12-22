"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import styles from "./Topbar.module.css";

const notifications = [
  { icon: "\uE855", text: "Kelas Matematika mulai 10 menit lagi" },
  { icon: "\uE85D", text: "Esai Refleksi Pancasila dikumpulkan besok" },
  { icon: "\uE7F4", text: "Pengumuman baru dari wali kelas" },
];

function Actions({ wide = false }: { wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`${styles.actions} ${wide ? styles.actionsWide : ""}`}>
      <form className={styles.search} role="search" onSubmit={(e) => e.preventDefault()}>
        <Icon code={"\uE8B6"} size={19} className={styles.searchIcon} />
        <label className="sr-only" htmlFor={wide ? "search-home" : "search"}>
          Cari materi, tugas, atau catatan
        </label>
        <input
          id={wide ? "search-home" : "search"}
          type="search"
          placeholder="Cari materi, tugas, atau catatan"
          autoComplete="off"
        />
      </form>

      <div className={styles.notifWrap} ref={boxRef}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Notifikasi"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon code={"\uE7F4"} size={21} />
          <span className={styles.dot} aria-hidden="true" />
        </button>
        {open && (
          <div className={styles.popover} role="dialog" aria-label="Notifikasi">
            <p className={styles.popTitle}>Notifikasi</p>
            {notifications.map((n, i) => (
              <div key={n.text} className={`${styles.popItem} reveal`} style={{ ["--i" as string]: i }}>
                <Icon code={n.icon} size={18} />
                <span>{n.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <Link href="/genjuai" className={`btn btn-amber ${styles.jui}`}>
        <Icon code={"\uF8EA"} size={20} />
        Tanya GenjuAI
      </Link>
    </div>
  );
}

/** Header halaman: judul + subjudul di kiri, pencarian & aksi di kanan. */
export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className={styles.header}>
      <div className="reveal">
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      <Actions />
    </header>
  );
}

/** Header Beranda: pencarian lebar penuh. */
export function HomeTopbar() {
  return (
    <header className={styles.homeHeader}>
      <Actions wide />
    </header>
  );
}
