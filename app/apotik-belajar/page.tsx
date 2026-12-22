import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Icon from "@/components/Icon";
import { PageHeader } from "@/components/Topbar";
import { learningPath } from "@/lib/data";
import LearningHub from "./LearningHub";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Apotik Belajar" };

export default function ApotikPage() {
  return (
    <>
      <PageHeader title="Apotik Belajar" subtitle="Temukan cara belajar yang paling cocok untukmu." />
      <Hero
        eyebrow="LEARNING HUB"
        title="Belajar lebih seru, satu langkah setiap hari."
        text="Latihan soal, flashcard, video, dan simulasi dalam satu tempat."
        cta="Mulai eksplorasi"
        ctaHref="#eksplorasi"
        icon={"\uE65F"}
      />
      <LearningHub />

      <section className={`card ${styles.path} reveal`} style={{ ["--i" as string]: 8 }} aria-labelledby="path-title">
        <h2 id="path-title" className="title-md">
          Rekomendasi untukmu
        </h2>
        <ol className={styles.steps}>
          {learningPath.map((s, i) => (
            <li key={s.n} className={styles.step} data-current={i === 0 || undefined}>
              <span className={styles.stepNum}>{s.n}</span>
              <span className={styles.stepBody}>
                <span className={styles.stepTitle}>{s.title}</span>
                <span className={styles.stepTime}>{s.time}</span>
              </span>
              {i < learningPath.length - 1 && <Icon code={"\uE5C8"} size={20} className={styles.stepArrow} />}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
