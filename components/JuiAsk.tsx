import Link from "next/link";
import Icon from "./Icon";
import styles from "./JuiAsk.module.css";

/** Kartu Jui sesuai isi halaman: satu kalimat dan beberapa pertanyaan yang langsung dikirim ke halaman Jui. */
export default function JuiAsk({ text, asks, order }: { text: string; asks: { label: string; question: string }[]; order: number }) {
  return (
    <section className={`${styles.jui} reveal`} style={{ ["--i" as string]: order }} aria-labelledby="ask-title">
      <div className={styles.juiHead}>
        <span className={styles.juiIcon}>
          <Icon code={"\uE65F"} size={18} />
        </span>
        <h2 id="ask-title">Jui</h2>
      </div>
      <p className={styles.juiText}>{text}</p>
      <ul className={styles.asks}>
        {asks.map((a) => (
          <li key={a.label}>
            <Link href={`/genjuai?q=${encodeURIComponent(a.question)}`}>{a.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
