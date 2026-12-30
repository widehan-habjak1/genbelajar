import Icon from "@/components/Icon";
import { studyStats } from "@/lib/data";
import styles from "./HeroStats.module.css";

const STROKE = 8.64;
const RADIUS = 36 - STROKE / 2;
const BAR_MAX = 51.8;
const BAR_MIN = 4;

const formatMinutes = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h > 0 && `${h}j`, (m > 0 || h === 0) && `${m}m`].filter(Boolean).join(" ");
};

/** Hari belajar berturut-turut, dihitung mundur dari hari terakhir. */
const streakOf = (days: { minutes: number }[]) => {
  const lastRest = days.findLastIndex((d) => d.minutes === 0);
  return days.length - 1 - lastRest;
};

/** Infografis di pita Dashboard: cincin materi, batang 7 hari, dan streak. */
export default function HeroStats() {
  const { lessonsDone, lessonsTotal, week } = studyStats;
  const done = lessonsTotal > 0 ? Math.min(1, lessonsDone / lessonsTotal) : 0;
  const total = week.reduce((sum, d) => sum + d.minutes, 0);
  const max = Math.max(...week.map((d) => d.minutes));
  const streak = streakOf(week);

  return (
    <ul className={styles.stats} aria-label="Ringkasan belajar">
      <li className={styles.item}>
        <span className={styles.ring} aria-hidden="true">
          <svg viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth={STROKE}>
            <circle cx="36" cy="36" r={RADIUS} opacity="0.18" />
            {/* pathLength 1 → dasharray langsung memakai nilai 0–1 */}
            {done > 0 && <circle cx="36" cy="36" r={RADIUS} pathLength={1} strokeDasharray={`${done} 1`} transform="rotate(-90 36 36)" className={styles.ringValue} style={{ ["--len" as string]: done }} />}
          </svg>
          <Icon code={"\uEA19"} size={26} className={styles.ringIcon} />
        </span>
        <div className={styles.text}>
          <p className={styles.value}>
            {lessonsDone}/{lessonsTotal}
          </p>
          <p className={styles.label}>Materi selesai</p>
        </div>
      </li>

      <li className={`${styles.item} ${styles.time}`}>
        <span className={styles.bars} aria-hidden="true">
          {week.map((d, i) => (
            <span key={i} className={styles.day}>
              <span
                className={styles.bar}
                data-top={(max > 0 && d.minutes === max) || undefined}
                style={{ ["--n" as string]: i, height: max > 0 ? Math.max(BAR_MIN, (d.minutes / max) * BAR_MAX) : BAR_MIN }}
              />
              {d.day.charAt(0)}
            </span>
          ))}
        </span>
        <div className={styles.text}>
          <p className={styles.value}>{formatMinutes(total)}</p>
          <p className={styles.label}>7 hari terakhir</p>
        </div>
      </li>

      <li className={styles.item}>
        <span className={styles.fire} aria-hidden="true">
          <Icon code={"\uEF55"} size={38} />
        </span>
        <div>
          <p className={styles.streak}>{streak} hari streak</p>
          <span className={styles.dots} aria-hidden="true">
            {week.map((_, i) => (
              <span key={i} className={styles.dot} data-on={i >= week.length - streak || undefined} style={{ ["--n" as string]: i - (week.length - streak) }} />
            ))}
          </span>
        </div>
      </li>
    </ul>
  );
}
