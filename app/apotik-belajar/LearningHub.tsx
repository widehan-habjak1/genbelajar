"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { learningTools } from "@/lib/data";
import styles from "./page.module.css";

const categories = ["Semua", "Latihan soal", "Flashcards", "Video", "Simulasi"];

export default function LearningHub() {
  const [cat, setCat] = useState("Semua");
  const list = cat === "Semua" ? learningTools : learningTools.filter((t) => t.category === cat);

  return (
    <>
      <div className="chips reveal" role="group" aria-label="Kategori" style={{ ["--i" as string]: 2, marginTop: 22 }}>
        {categories.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <div id="eksplorasi" className={styles.tools} key={cat}>
        {list.map((t, i) => (
          <article key={t.id} className={`card card-hover tone-${t.tone} ${styles.tool} reveal`} style={{ ["--i" as string]: i + 3 }}>
            <span className={`icon-tile ${styles.toolArt}`}>
              <Icon code={t.icon} size={38} />
            </span>
            <h2 className={styles.toolTitle}>{t.title}</h2>
            <p className={styles.toolDesc}>{t.desc}</p>
            <p className={styles.toolCount}>{t.count}</p>
            <button type="button" className={`btn btn-soft ${styles.toolBtn}`}>
              Buka sekarang <span className="arrow">→</span>
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
