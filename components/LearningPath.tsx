import Link from "next/link";
import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import type { Lesson, LessonStatus } from "@/lib/data";
import styles from "./LearningPath.module.css";

/* Geometri dari Figma "Kanvas jalur" 119:55. Posisi x dalam % supaya kanvas bisa menyempit. */
const PER_ROW = 5;
const ROW_GAP = 196;
const FIRST_Y = 36;
const BELOW_LAST = 92;
const BELOW_LAST_CTA = 160; // titik aktif di baris terakhir: ada tombol di bawah labelnya
const EDGE = 8; // titik pertama dan terakhir
const TURN = 15.5; // jarak titik belokan dari tepi
const BULGE = 155;

/* Garis kuning tergambar dengan kecepatan tetap; titik muncul saat garis lewat. */
const DRAW_MS = 900;
const CTA_AFTER_MS = 1050;
const CANVAS = 1000;
/** Panjang lengkung belokan (Bezier) dalam px, dihitung dari potongan-potongan pendek. */
const TURN_LENGTH = (() => {
  const at = (t: number) => [3 * BULGE * t * (1 - t), ROW_GAP * t * t * (3 - 2 * t)];
  let length = 0;
  for (let i = 1; i <= 32; i++) {
    const [x0, y0] = at((i - 1) / 32);
    const [x1, y1] = at(i / 32);
    length += Math.hypot(x1 - x0, y1 - y0);
  }
  return length;
})();

const statusText: Record<LessonStatus, string> = {
  done: "Selesai",
  current: "Sedang dipelajari",
  next: "Belum dipelajari",
  quiz: "Kuis",
};

type Point = { x: number; y: number; row: number };

/** Susun titik berkelok: maksimal 5 per baris, sisa pembagian masuk ke baris bawah (9 titik → 4 + 5). */
function layout(count: number): Point[] {
  const rows = Math.max(1, Math.ceil(count / PER_ROW));
  const base = Math.floor(count / rows);
  const extra = count % rows;
  return Array.from({ length: rows }, (_, row) => {
    const n = base + (row >= rows - extra ? 1 : 0);
    const toRight = row % 2 === 0;
    // Baris genap dimulai dari kiri; ujung kiri menjorok ke dalam kalau di sana ada belokan.
    const turnsLeft = toRight ? row > 0 : row < rows - 1;
    const left = turnsLeft ? TURN : EDGE;
    const right = 100 - TURN;
    return Array.from({ length: n }, (_, i) => {
      const t = n > 1 ? i / (n - 1) : 0;
      return { x: toRight ? left + (right - left) * t : right - (right - left) * t, y: FIRST_Y + row * ROW_GAP, row };
    });
  }).flat();
}

/** Jalur materi satu bab. Jumlah titik mengikuti data; di wadah sempit jalurnya jadi vertikal.
    `delay` = kapan garis mulai tergambar (ms). */
export default function LearningPath({ lessons, href, label, delay = 0 }: { lessons: Lesson[]; href: string; label: string; delay?: number }) {
  const points = layout(lessons.length);
  const last = points.at(-1);
  // Garis kuning sampai titik aktif, atau sampai materi selesai terakhir kalau tidak ada yang aktif.
  const current = lessons.findIndex((l) => l.status === "current");
  const reached = current >= 0 ? current : lessons.findLastIndex((l) => l.status === "done");
  if (!last) return null;

  const below = points[current]?.row === last.row ? BELOW_LAST_CTA : BELOW_LAST;

  // Waktu tiap potongan garis sebanding dengan panjangnya, supaya kecepatannya rata.
  const lengths = points.slice(1).map((to, i) => (to.row === points[i].row ? (Math.abs(to.x - points[i].x) / 100) * CANVAS : TURN_LENGTH));
  const total = lengths.slice(0, Math.max(reached, 0)).reduce((sum, l) => sum + l, 0) || 1;
  const reachedAt = points.map((_, i) => Math.round(delay + (lengths.slice(0, i).reduce((sum, l) => sum + l, 0) / total) * DRAW_MS));
  const timing = (i: number) => ({ "--at": `${reachedAt[i]}ms`, "--for": `${(reachedAt[i + 1] ?? reachedAt[i]) - reachedAt[i]}ms` });
  const segments = points.slice(1).map((to, i) => ({ from: points[i], to, done: i < reached }));

  return (
    <div className={styles.wrap}>
      <div className={styles.canvas} style={{ ["--h" as string]: `${last.y + below}px` }}>
        <svg className={styles.road} width="100%" height="100%" fill="none" aria-hidden="true">
          {/* Garis kuning digambar terakhir supaya selalu di atas titik-titik abu */}
          {segments
            .map((s, i) => ({ ...s, i }))
            .sort((a, b) => Number(a.done) - Number(b.done))
            .map(({ from, to, done, i }) => {
              const line = done ? { className: styles.done, pathLength: 1, style: timing(i) as CSSProperties } : { className: styles.ahead };
              if (from.row === to.row) return <line key={i} {...line} x1={`${from.x}%`} y1={from.y} x2={`${to.x}%`} y2={to.y} />;
              const c = from.x > 50 ? BULGE : -BULGE;
              return (
                <svg key={i} x={`${from.x}%`} y={from.y} overflow="visible">
                  <path {...line} d={`M0 0C${c} 0 ${c} ${ROW_GAP} 0 ${ROW_GAP}`} />
                </svg>
              );
            })}
        </svg>

        <ol className={styles.list} aria-label={label}>
          {lessons.map((l, i) => (
            <li
              key={i}
              className={styles.stop}
              data-status={l.status}
              data-turn={(points[i + 1] && points[i + 1].row !== points[i].row) || undefined}
              data-reached={i < reached || undefined}
              data-lit={i <= reached || undefined}
              aria-current={l.status === "current" ? "step" : undefined}
              style={{ "--x": `${points[i].x}%`, "--y": `${points[i].y}px`, "--cta": `${delay + CTA_AFTER_MS}ms`, ...(i <= reached && timing(i)) } as CSSProperties}
            >
              <span className={styles.node} aria-hidden="true">
                {l.status === "done" && <Icon code={"\uE5CA"} size={22} />}
                {l.status === "current" && <Icon code={"\uE037"} size={38} />}
                {l.status === "quiz" && <Icon code={"\uE153"} size={24} />}
                {l.status === "next" && i + 1}
              </span>
              <div className={styles.text}>
                <p className={styles.label}>
                  {l.title}
                  {l.note && <span className={styles.note}>{l.note}</span>}
                  <span className="sr-only">, {statusText[l.status]}</span>
                </p>
                {l.status === "current" && (
                  <Link href={href} className={`btn ${styles.cta}`}>
                    Lanjut belajar <Icon code={"\uE5C8"} size={18} className={styles.ctaIcon} />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
