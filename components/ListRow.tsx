import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import type { Tone } from "@/lib/data";
import styles from "./ListRow.module.css";

/** Baris daftar di dalam kartu: ikon berwarna, judul, keterangan, lalu isi bebas di kanan. */
export default function ListRow({ icon, tone, title, detail, wrap, children }: { icon: string; tone: Tone; title: ReactNode; detail: ReactNode; /** Di ponsel, isi kanan pindah ke bawah teks. */ wrap?: boolean; children?: ReactNode }) {
  return (
    <li className={`tone-${tone} ${styles.row}`} data-wrap={wrap}>
      <span className={`icon-tile ${styles.icon}`}>
        <Icon code={icon} size={22} />
      </span>
      <div className={styles.text}>
        <p className={styles.title}>{title}</p>
        <p className={styles.detail}>{detail}</p>
      </div>
      {children}
    </li>
  );
}
