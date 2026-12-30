import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./SectionHeader.module.css";

/** Judul kartu 20px + tautan atau teks kecil di kanan. */
export default function SectionHeader({ id, title, href, link, aside }: { id: string; title: ReactNode; href?: string; link?: string; aside?: ReactNode }) {
  return (
    <div className={styles.head}>
      <h2 id={id} className={`title-card ${styles.title}`}>
        {title}
      </h2>
      {href && link && /^https?:/.test(href) ? (
        <a href={href} target="_blank" rel="noreferrer" className={`${styles.aside} ${styles.link}`}>
          {link}
          <span className="sr-only">: {title}, tab baru</span>
        </a>
      ) : href && link ? (
        <Link href={href} className={`${styles.aside} ${styles.link}`}>
          {link}
          <span className="sr-only">: {title}</span>
        </Link>
      ) : (
        aside && <p className={styles.aside}>{aside}</p>
      )}
    </div>
  );
}
