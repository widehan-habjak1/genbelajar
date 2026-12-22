"use client";

import { useState } from "react";
import { initialsOf, STYLES, THEMES, useProfile, type Profile } from "@/lib/profile";
import Avatar from "./Avatar";
import { AvatarPicker, FocusPicker, GoalPicker, KelasPicker, ProgramPicker, StylePicker, SubjectPicker, ThemePicker } from "./Fields";
import Modal from "./Modal";
import styles from "./profile.module.css";

const MAX_INTERESTS = 8;

/** Panel samping "Edit profil": tampilan, tentang kamu, dan preferensi belajar, dengan pratinjau langsung. */
export default function EditProfile({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Edit profil" variant="side">
      <EditForm onClose={onClose} />
    </Modal>
  );
}

function EditForm({ onClose }: { onClose: () => void }) {
  const { profile, update } = useProfile();
  const [d, setD] = useState<Profile>(profile);
  const [tag, setTag] = useState("");
  const set = (patch: Partial<Profile>) => setD((x) => ({ ...x, ...patch }));
  const t = THEMES[d.theme];
  const valid = d.name.trim() && d.nickname.trim() && d.program.trim() && d.subjects.length > 0;

  const addTag = () => {
    const v = tag.replace(/^#/, "").replace(/\s+/g, " ").trim().slice(0, 20);
    if (v && !d.interests.includes(v) && d.interests.length < MAX_INTERESTS) set({ interests: [...d.interests, v] });
    setTag("");
  };

  return (
    <form
      className={styles.sheet}
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        update({ ...d, name: d.name.trim(), nickname: d.nickname.trim(), bio: d.bio.trim(), status: d.status.trim(), setupDone: true, skipped: false });
        onClose();
      }}
    >
      <div className={styles.sheetHead}>
        <h2 className={styles.h} style={{ marginTop: 0 }}>
          Edit profil
        </h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Tutup">
          ×
        </button>
      </div>

      <div className={styles.preview} style={{ background: `linear-gradient(120deg, ${t.from}, ${t.via} 55%, ${t.to})` }} aria-label="Pratinjau profil">
        <Avatar profile={d} size={60} />
        <div style={{ minWidth: 0 }}>
          <p className={styles.previewName} style={{ color: t.ink }}>
            {d.nickname || d.name}
          </p>
          <p className={styles.previewSub} style={{ color: t.ink }}>
            {d.status || `Kelas ${d.kelas} · ${STYLES[d.style].emoji} ${STYLES[d.style].label}`}
          </p>
        </div>
      </div>

      <section className={styles.section} aria-labelledby="ep-look">
        <h3 id="ep-look" className={styles.sectionTitle}>
          🎨 Tampilan
        </h3>
        <p className={styles.fieldLabel}>Avatar</p>
        <AvatarPicker value={d.avatar} initials={initialsOf(d.name)} onChange={(avatar) => set({ avatar })} />
        <p className={styles.fieldLabel}>Tema warna</p>
        <ThemePicker value={d.theme} onChange={(theme) => set({ theme })} />
      </section>

      <section className={styles.section} aria-labelledby="ep-about">
        <h3 id="ep-about" className={styles.sectionTitle}>
          🙋 Tentang kamu
        </h3>
        <label className={styles.fieldLabel} htmlFor="ep-name">
          Nama lengkap
        </label>
        <input id="ep-name" className={styles.input} value={d.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} />
        <label className={styles.fieldLabel} htmlFor="ep-nick">
          Nama panggilan
        </label>
        <input id="ep-nick" className={styles.input} value={d.nickname} maxLength={30} onChange={(e) => set({ nickname: e.target.value })} />
        <label className={styles.fieldLabel} htmlFor="ep-status">
          Status
        </label>
        <input id="ep-status" className={styles.input} value={d.status} maxLength={40} placeholder="mis. lagi ngejar deadline esai 😵‍💫" onChange={(e) => set({ status: e.target.value })} />
        <p className={styles.counter}>{d.status.length}/40</p>
        <label className={styles.fieldLabel} htmlFor="ep-bio">
          Bio
        </label>
        <textarea id="ep-bio" className={styles.input} style={{ height: 84, padding: 12, resize: "none" }} value={d.bio} maxLength={120} placeholder="Ceritain dikit tentang kamu ✌️" onChange={(e) => set({ bio: e.target.value })} />
        <p className={styles.counter}>{d.bio.length}/120</p>
        <label className={styles.fieldLabel} htmlFor="ep-tag">
          Minat ({d.interests.length}/{MAX_INTERESTS})
        </label>
        {d.interests.length > 0 && (
          <div className={styles.chips} style={{ marginBottom: 8 }}>
            {d.interests.map((x) => (
              <button key={x} type="button" className={styles.chip} aria-label={`Hapus minat ${x}`} onClick={() => set({ interests: d.interests.filter((y) => y !== x) })}>
                #{x} <span className={styles.chipX} aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
        <input
          id="ep-tag"
          className={styles.input}
          value={tag}
          maxLength={21}
          placeholder="mis. coding, anime, futsal — Enter untuk tambah"
          disabled={d.interests.length >= MAX_INTERESTS}
          onChange={(e) => setTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
        />
      </section>

      <section className={styles.section} aria-labelledby="ep-learn">
        <h3 id="ep-learn" className={styles.sectionTitle}>
          📖 Belajar
        </h3>
        <p className={styles.fieldLabel}>Kelas</p>
        <KelasPicker value={d.kelas} onChange={(kelas) => set({ kelas })} />
        <p className={styles.fieldLabel}>Program belajar</p>
        <ProgramPicker value={d.program} onChange={(program) => set({ program })} />
        <p className={styles.fieldLabel}>Gaya belajar</p>
        <StylePicker value={d.style} onChange={(style) => set({ style })} />
        <p className={styles.fieldLabel}>Waktu paling fokus</p>
        <FocusPicker value={d.focus} onChange={(focus) => set({ focus })} />
        <p className={styles.fieldLabel}>Target</p>
        <GoalPicker value={d.goal} onChange={(goal) => set({ goal })} />
        <p className={styles.fieldLabel}>Mata pelajaran</p>
        <SubjectPicker value={d.subjects} kelas={d.kelas} onChange={(subjects) => set({ subjects })} />
      </section>

      <div className={styles.sticky}>
        <button type="button" className={styles.btnGhost} onClick={onClose}>
          Batal
        </button>
        <button type="submit" className={styles.btnPrimary} disabled={!valid}>
          Simpan profil
        </button>
      </div>
    </form>
  );
}
