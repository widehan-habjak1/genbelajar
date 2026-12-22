import Icon from "./Icon";
import styles from "./Hero.module.css";

/** Banner navy dengan ikon melayang (Apotik Belajar & eLecta LMS). */
export default function Hero({
  eyebrow,
  title,
  text,
  cta,
  ctaHref,
  icon,
}: {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  ctaHref: string;
  icon: string;
}) {
  return (
    <section className={`${styles.hero} reveal`} style={{ ["--i" as string]: 1 }}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{text}</p>
        <a href={ctaHref} className={`btn btn-amber ${styles.cta}`}>
          {cta} <span className="arrow">→</span>
        </a>
      </div>
      <div className={styles.art} aria-hidden="true">
        <span className={styles.ring} />
        <Icon code={icon} size={56} className="float" />
      </div>
    </section>
  );
}
