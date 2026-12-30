import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import PageShell from "@/components/PageShell";
import styles from "./segera-hadir/[fitur]/page.module.css";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

/** Alamat yang tidak dikenal, termasuk mapel atau tugas yang tidak ada. */
export default function NotFound() {
  return (
    <PageShell title="Halaman tidak ditemukan" subtitle="Alamatnya salah atau halamannya sudah dipindah.">
      <section className={`card ${styles.card}`}>
        <span className={styles.icon}>
          <Icon code={"\uEA76"} size={32} />
        </span>
        <h2 className="title-card">Yuk, kembali belajar</h2>
        <p className={styles.text}>Buka lagi dari Beranda, atau cari materinya lewat tombol cari di atas.</p>
        <Link href="/" className={`btn ${styles.back}`}>
          Kembali ke Beranda
        </Link>
      </section>
    </PageShell>
  );
}
