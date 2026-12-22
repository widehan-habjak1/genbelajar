"use client";

import { useState, useSyncExternalStore } from "react";
import { initialsOf, STYLES, THEMES, useProfile, type Profile } from "@/lib/profile";
import Avatar from "./Avatar";
import { AvatarPicker, FocusPicker, GoalPicker, KelasPicker, ProgramPicker, StylePicker, SubjectPicker, ThemePicker } from "./Fields";
import Modal from "./Modal";
import ScheduleImport from "./ScheduleImport";
import styles from "./profile.module.css";

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

type Draft = Omit<Profile, "setupDone" | "skipped">;
const TOTAL = 6;

/** Setup awal saat siswa pertama kali membuka GenBelajar. Hasilnya dipakai di seluruh app & oleh GenjuAI. */
export default function Onboarding() {
  const hydrated = useHydrated();
  const { profile, update } = useProfile();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [importOpen, setImportOpen] = useState(false);

  const open = hydrated && (!profile.setupDone || step === TOTAL);
  const d: Draft = draft ?? profile;
  const set = (patch: Partial<Draft>) => setDraft({ ...d, ...patch });

  const valid = [d.name.trim() && d.nickname.trim(), d.program.trim(), d.subjects.length > 0, true, true, true][step] ?? true;
  const go = (n: number) => {
    setDir(n > step ? "next" : "back");
    setStep(n);
  };
  const next = () => {
    if (!valid) return;
    if (step === TOTAL - 1) {
      update({ ...d, name: d.name.trim(), nickname: d.nickname.trim(), setupDone: true, skipped: false });
      go(TOTAL);
    } else go(step + 1);
  };
  const skip = () => update({ setupDone: true, skipped: true });
  const finish = (upload: boolean) => {
    setStep(0);
    setDraft(null);
    if (upload) setImportOpen(true);
  };

  const t = THEMES[d.theme];
  const screens = [
    <>
      <p className={styles.kicker}>Kenalan dulu</p>
      <h2 className={styles.h}>Hai! Siapa namamu? 👋</h2>
      <p className={styles.sub}>Biar GenBelajar dan GenjuAI bisa nyapa kamu dengan benar.</p>
      <label className={styles.fieldLabel} htmlFor="ob-name">
        Nama lengkap
      </label>
      <input id="ob-name" className={styles.input} value={d.name} maxLength={60} autoFocus onChange={(e) => set({ name: e.target.value })} />
      <label className={styles.fieldLabel} htmlFor="ob-nick">
        Nama panggilan
      </label>
      <input id="ob-nick" className={styles.input} value={d.nickname} maxLength={30} onChange={(e) => set({ nickname: e.target.value })} />
    </>,
    <>
      <p className={styles.kicker}>Sekolah</p>
      <h2 className={styles.h}>Kamu kelas berapa? 🏫</h2>
      <p className={styles.sub}>Level penjelasan GenjuAI akan menyesuaikan kelas dan jurusanmu.</p>
      <p className={styles.fieldLabel}>Kelas</p>
      <KelasPicker value={d.kelas} onChange={(kelas) => set({ kelas })} />
      <p className={styles.fieldLabel}>Program belajar</p>
      <ProgramPicker value={d.program} onChange={(program) => set({ program })} />
    </>,
    <>
      <p className={styles.kicker}>Mapel</p>
      <h2 className={styles.h}>Semester ini belajar apa aja? 📚</h2>
      <p className={styles.sub}>Pilih semua mapel yang kamu ikuti. Bisa diubah kapan saja.</p>
      <div style={{ marginTop: 16 }}>
        <SubjectPicker value={d.subjects} kelas={d.kelas} onChange={(subjects) => set({ subjects })} />
      </div>
    </>,
    <>
      <p className={styles.kicker}>Gaya belajar</p>
      <h2 className={styles.h}>Kamu paling nyambung kalau… 🧠</h2>
      <p className={styles.sub}>GenjuAI akan menjelaskan dengan cara yang cocok buatmu.</p>
      <div style={{ marginTop: 16 }}>
        <StylePicker value={d.style} onChange={(style) => set({ style })} />
      </div>
    </>,
    <>
      <p className={styles.kicker}>Ritme</p>
      <h2 className={styles.h}>Kapan kamu paling fokus? ⏰</h2>
      <p className={styles.fieldLabel}>Waktu belajar favorit</p>
      <FocusPicker value={d.focus} onChange={(focus) => set({ focus })} />
      <p className={styles.fieldLabel}>Target utamamu tahun ini</p>
      <GoalPicker value={d.goal} onChange={(goal) => set({ goal })} />
    </>,
    <>
      <p className={styles.kicker}>Vibe check</p>
      <h2 className={styles.h}>Pilih vibe profilmu ✨</h2>
      <div className={styles.preview} style={{ background: `linear-gradient(120deg, ${t.from}, ${t.via} 55%, ${t.to})` }}>
        <Avatar profile={d} size={56} />
        <div>
          <p className={styles.previewName} style={{ color: t.ink }}>
            {d.nickname || d.name}
          </p>
          <p className={styles.previewSub} style={{ color: t.ink }}>
            Kelas {d.kelas} · {STYLES[d.style].emoji} {STYLES[d.style].label}
          </p>
        </div>
      </div>
      <p className={styles.fieldLabel}>Avatar</p>
      <AvatarPicker value={d.avatar} initials={initialsOf(d.name)} onChange={(avatar) => set({ avatar })} />
      <p className={styles.fieldLabel}>Tema warna</p>
      <ThemePicker value={d.theme} onChange={(theme) => set({ theme })} />
    </>,
  ];

  return (
    <>
      <Modal open={open} onClose={() => {}} label="Setup awal GenBelajar" dismissible={false}>
        <div className={styles.ob}>
          {step < TOTAL ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
            >
              <div className={styles.obTop}>
                <div className={styles.progress} role="progressbar" aria-label="Progres setup" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1}>
                  <div className={styles.progressBar} style={{ transform: `scaleX(${(step + 1) / TOTAL})` }} />
                </div>
                <span className={styles.stepCount}>
                  {step + 1}/{TOTAL}
                </span>
              </div>
              <div className={styles.stage} data-dir={dir} key={step}>
                <div>{screens[step]}</div>
              </div>
              <div className={styles.row}>
                {step === 0 ? (
                  <button type="button" className={styles.link} onClick={skip}>
                    Lewati dulu
                  </button>
                ) : (
                  <button type="button" className={styles.btnGhost} onClick={() => go(step - 1)}>
                    ← Kembali
                  </button>
                )}
                <button type="submit" className={styles.btnPrimary} disabled={!valid}>
                  {step === TOTAL - 1 ? "Selesai 🎉" : "Lanjut →"}
                </button>
              </div>
            </form>
          ) : (
            <div className={styles.done}>
              <span className={styles.confetti} aria-hidden="true">
                🎉
              </span>
              <h2 className={styles.h}>Setup beres, {profile.nickname}!</h2>
              <p className={styles.sub}>GenBelajar dan GenjuAI sekarang kenal kamu: kelas {profile.kelas}, {profile.subjects.length} mapel, gaya belajar {STYLES[profile.style].label.toLowerCase()}.</p>
              <div className={styles.nextStep}>
                <span className={styles.nextIcon} aria-hidden="true">
                  🗓️
                </span>
                <div>
                  <p className={styles.nextTitle}>1 langkah lagi: upload jadwal rombel</p>
                  <p className={styles.nextDesc}>File Excel jadwal dari eLecta, supaya agenda harianmu terisi otomatis.</p>
                </div>
              </div>
              <div className={styles.row}>
                <button type="button" className={styles.link} onClick={() => finish(false)}>
                  Nanti aja
                </button>
                <button type="button" className={styles.btnPrimary} onClick={() => finish(true)} autoFocus>
                  Upload jadwal sekarang
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
      <ScheduleImport open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  );
}
