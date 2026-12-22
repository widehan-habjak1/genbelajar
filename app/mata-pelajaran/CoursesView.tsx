"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import ProgressBar from "@/components/ProgressBar";
import { courses } from "@/lib/data";
import styles from "./page.module.css";

const filters = ["Semua", "Wajib", "Pilihan", "Favorit"] as const;
type Filter = (typeof filters)[number];

export default function CoursesView() {
  const [filter, setFilter] = useState<Filter>("Semua");

  const list = courses.filter((c) => {
    if (filter === "Wajib") return c.required;
    if (filter === "Pilihan") return !c.required;
    if (filter === "Favorit") return c.favorite;
    return true;
  });

  return (
    <>
      <div className="chips reveal" role="group" aria-label="Filter mata pelajaran" style={{ ["--i" as string]: 1 }}>
        {filters.map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <div className={styles.grid} key={filter}>
          {list.map((c, i) => (
            <article key={c.id} className={`card card-hover tone-${c.tone} ${styles.course} reveal`} style={{ ["--i" as string]: i + 2 }}>
              <div className={styles.top}>
                <span className={`icon-tile ${styles.icon}`}>
                  <Icon code={c.icon} size={30} />
                </span>
                <div>
                  <h2 className={styles.name}>{c.name}</h2>
                  <p className={styles.topic}>
                    {c.topic} · {c.lessons} materi
                  </p>
                </div>
              </div>
              <ProgressBar value={c.progress} label={`Progres ${c.name}`} className={styles.bar} />
              <div className={styles.foot}>
                <span className={styles.pct}>{c.progress}% selesai</span>
                <button type="button" className={`btn btn-soft ${styles.open}`}>
                  Buka materi <span className="arrow">→</span>
                </button>
              </div>
            </article>
          ))}
          {list.length === 0 && <p className={styles.empty}>Belum ada mata pelajaran di kategori ini.</p>}
        </div>

        <aside className={`card ${styles.target} reveal`} style={{ ["--i" as string]: 8 }} aria-labelledby="target-title">
          <h2 id="target-title" className="title-sm">
            Target minggu ini
          </h2>
          <p className={styles.targetPct}>68%</p>
          <p className={styles.targetSub}>4 dari 6 sesi selesai</p>
          <div className="tone-green">
            <ProgressBar value={68} label="Target minggu ini" />
          </div>
          <span className={`pill pill-orange ${styles.streak}`}>
            <Icon code={"\uEF55"} size={14} /> 4 hari streak
          </span>
        </aside>
      </div>
    </>
  );
}
