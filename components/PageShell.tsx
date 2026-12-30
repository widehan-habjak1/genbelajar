import Link from "next/link";
import type { ReactNode } from "react";
import JuiFloating from "./JuiFloating";
import styles from "./PageShell.module.css";

/** Kerangka halaman v3: pita kuning berisi judul, isi yang naik 72px menimpa pita, dan tombol Jui. */
export default function PageShell({
  title,
  subtitle,
  parent,
  action,
  size = "page",
  jui = true,
  pageName = typeof title === "string" ? title : undefined,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Halaman induk, tampil sebagai remah roti di atas judul. */
  parent?: { href: string; label: string; /** Nama halaman ini di remah roti, bawaan: judul. */ here?: string };
  /** Isi sisi kanan pita, mis. tab filter atau tombol. */
  action?: ReactNode;
  /** "hero" = judul 48px (Dashboard), "page" = 44px. */
  size?: "hero" | "page";
  /** Matikan di halaman Jui. */
  jui?: boolean;
  /** Nama halaman yang dibaca Jui. Isi sendiri kalau `title` bukan teks biasa. */
  pageName?: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className={styles.band}>
        <div className={`${styles.inner} ${styles.head}`} data-size={size}>
          <div className={styles.titles}>
            {parent && (
              <nav className={styles.crumbs} aria-label="Lokasi halaman">
                <Link href={parent.href}>{parent.label}</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{parent.here ?? title}</span>
              </nav>
            )}
            <h1 className={size === "hero" ? "title-hero" : "title-page"}>{title}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {action}
        </div>
      </header>
      <div className={`${styles.inner} ${styles.body} page-enter`} data-jui={jui}>{children}</div>
      {jui && <JuiFloating page={pageName} />}
    </>
  );
}
