"use client";

import { useState } from "react";
import { AVATARS, FOCUS, GOALS, KELAS, PROGRAMS, STYLES, subjectOptions, THEMES, type FocusTime, type Kelas, type LearningStyle, type ThemeId } from "@/lib/profile";
import styles from "./profile.module.css";

/** Grup pilihan tunggal dengan navigasi panah (pola radiogroup). */
function radioKeys(count: number, index: number, pick: (i: number) => void) {
  return (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (Math.max(index, 0) + step + count) % count;
    pick(next);
    const group = e.currentTarget as HTMLElement;
    requestAnimationFrame(() => (group.querySelectorAll<HTMLElement>('[role="radio"]')[next] as HTMLElement | undefined)?.focus());
  };
}

export function KelasPicker({ value, onChange }: { value: Kelas; onChange: (k: Kelas) => void }) {
  const i = KELAS.indexOf(value);
  return (
    <div className={styles.chips} role="radiogroup" aria-label="Kelas" onKeyDown={radioKeys(KELAS.length, i, (n) => onChange(KELAS[n]))}>
      {KELAS.map((k) => (
        <button key={k} type="button" role="radio" aria-checked={k === value} tabIndex={k === value ? 0 : -1} className={`${styles.chip} ${styles.big}`} onClick={() => onChange(k)}>
          {k}
        </button>
      ))}
    </div>
  );
}

export function ProgramPicker({ value, onChange }: { value: string; onChange: (p: string) => void }) {
  const custom = !PROGRAMS.includes(value);
  const [other, setOther] = useState(custom);
  return (
    <>
      <div className={styles.chips} role="group" aria-label="Program keahlian / jurusan">
        {PROGRAMS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={!other && p === value}
            className={styles.chip}
            onClick={() => {
              setOther(false);
              onChange(p);
            }}
          >
            {p}
          </button>
        ))}
        <button type="button" aria-pressed={other} className={styles.chip} onClick={() => setOther(true)}>
          Lainnya…
        </button>
      </div>
      {other && (
        <input
          className={styles.input}
          style={{ marginTop: 10 }}
          aria-label="Nama program keahlian / jurusan"
          placeholder="Tulis jurusanmu, mis. Teknik Otomotif"
          value={custom ? value : ""}
          maxLength={60}
          autoFocus
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </>
  );
}

export function SubjectPicker({ value, onChange, kelas }: { value: string[]; onChange: (s: string[]) => void; kelas?: Kelas | null }) {
  const [draft, setDraft] = useState("");
  const options = [...new Set([...subjectOptions(kelas), ...value])];
  const toggle = (s: string) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  const add = () => {
    const name = draft.replace(/\s+/g, " ").trim().slice(0, 40);
    if (name && !value.includes(name)) onChange([...value, name]);
    setDraft("");
  };
  return (
    <>
      <div className={styles.chips} role="group" aria-label="Mata pelajaran">
        {options.map((s) => (
          <button key={s} type="button" aria-pressed={value.includes(s)} className={styles.chip} onClick={() => toggle(s)}>
            {value.includes(s) ? "✓ " : "+ "}
            {s}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          className={styles.input}
          aria-label="Tambah mapel lain"
          placeholder="Mapel lain? Ketik lalu Enter"
          value={draft}
          maxLength={40}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              add();
            }
          }}
        />
        <button type="button" className={styles.btnGhost} onClick={add} disabled={!draft.trim()}>
          Tambah
        </button>
      </div>
      <p className={styles.counter} aria-live="polite">
        {value.length} mapel dipilih
      </p>
    </>
  );
}

export function StylePicker({ value, onChange }: { value: LearningStyle; onChange: (s: LearningStyle) => void }) {
  const ids = Object.keys(STYLES) as LearningStyle[];
  return (
    <div className={styles.opts} role="radiogroup" aria-label="Gaya belajar" onKeyDown={radioKeys(ids.length, ids.indexOf(value), (n) => onChange(ids[n]))}>
      {ids.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} className={styles.opt} onClick={() => onChange(id)}>
          <span className={styles.optEmoji} aria-hidden="true">
            {STYLES[id].emoji}
          </span>
          <span className={styles.optTitle}>{STYLES[id].label}</span>
          <span className={styles.optDesc}>{STYLES[id].desc}</span>
        </button>
      ))}
    </div>
  );
}

export function FocusPicker({ value, onChange }: { value: FocusTime; onChange: (f: FocusTime) => void }) {
  const ids = Object.keys(FOCUS) as FocusTime[];
  return (
    <div className={styles.chips} role="radiogroup" aria-label="Waktu paling fokus" onKeyDown={radioKeys(ids.length, ids.indexOf(value), (n) => onChange(ids[n]))}>
      {ids.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} className={styles.chip} onClick={() => onChange(id)}>
          <span aria-hidden="true">{FOCUS[id].emoji}</span> {FOCUS[id].label}
        </button>
      ))}
    </div>
  );
}

export function GoalPicker({ value, onChange }: { value: string; onChange: (g: string) => void }) {
  return (
    <div className={styles.chips} role="radiogroup" aria-label="Target belajar" onKeyDown={radioKeys(GOALS.length, GOALS.indexOf(value), (n) => onChange(GOALS[n]))}>
      {GOALS.map((g) => (
        <button key={g} type="button" role="radio" aria-checked={g === value} tabIndex={g === value || (!GOALS.includes(value) && g === GOALS[0]) ? 0 : -1} className={styles.chip} onClick={() => onChange(g)}>
          {g}
        </button>
      ))}
    </div>
  );
}

export function AvatarPicker({ value, initials, onChange }: { value: string; initials: string; onChange: (a: string) => void }) {
  const all = ["", ...AVATARS];
  return (
    <div className={styles.emojis} role="radiogroup" aria-label="Avatar" onKeyDown={radioKeys(all.length, all.indexOf(value), (n) => onChange(all[n]))}>
      {all.map((a) => (
        <button key={a || "initials"} type="button" role="radio" aria-checked={a === value} tabIndex={a === value ? 0 : -1} aria-label={a ? `Avatar ${a}` : "Pakai inisial"} className={styles.emoji} onClick={() => onChange(a)}>
          {a || <span className={styles.emojiText}>{initials}</span>}
        </button>
      ))}
    </div>
  );
}

export function ThemePicker({ value, onChange }: { value: ThemeId; onChange: (t: ThemeId) => void }) {
  const ids = Object.keys(THEMES) as ThemeId[];
  return (
    <div className={styles.swatches} role="radiogroup" aria-label="Tema warna" onKeyDown={radioKeys(ids.length, ids.indexOf(value), (n) => onChange(ids[n]))}>
      {ids.map((id) => {
        const t = THEMES[id];
        return (
          <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} className={styles.swatch} onClick={() => onChange(id)}>
            <span className={styles.swatchDot} style={{ background: `linear-gradient(135deg, ${t.from}, ${t.via}, ${t.to})` }} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
