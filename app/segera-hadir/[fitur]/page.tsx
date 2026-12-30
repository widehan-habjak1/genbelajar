import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import PageShell from "@/components/PageShell";
import { comingSoon } from "@/lib/data";
import styles from "./page.module.css";

type Props = { params: Promise<{ fitur: string }> };

// Semua halamannya sudah dibuat saat build, jadi tidak perlu tampilan tunggu.
export const instant = false;
export const generateStaticParams = () => comingSoon.map(({ slug }) => ({ fitur: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { fitur } = await params;
  return { title: comingSoon.find((c) => c.slug === fitur)?.title };
}

/** Halaman sementara untuk fitur yang sudah ada di desain tapi belum dibuat. */
export default async function ComingSoonPage({ params }: Props) {
  const { fitur } = await params;
  const feature = comingSoon.find((c) => c.slug === fitur);
  if (!feature) notFound();

  return (
    <PageShell title={feature.title} subtitle="Segera hadir.">
      <section className={`card ${styles.card}`}>
        <span className={styles.icon}>
          <Icon code={feature.icon} size={32} />
        </span>
        <h2 className="title-card">Fitur ini masih disiapkan</h2>
        <p className={styles.text}>{feature.text}</p>
        {feature.electa ? (
          <div className={styles.actions}>
            <a href={feature.electa.href} target="_blank" rel="noreferrer" className={`btn ${styles.back}`}>
              {feature.electa.label}
              <span className="sr-only">, tab baru</span>
            </a>
            <Link href="/#rangkum-pdf" className="btn btn-secondary">
              Rangkum PDF dengan Jui
            </Link>
          </div>
        ) : (
          <Link href="/" className={`btn ${styles.back}`}>
            Kembali ke Beranda
          </Link>
        )}
      </section>
    </PageShell>
  );
}
