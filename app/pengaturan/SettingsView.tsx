"use client";

import Link from "next/link";
import { Fragment } from "react";
import Icon from "@/components/Icon";
import { student } from "@/lib/data";
import { useStoredState } from "@/lib/useStoredState";
import Avatar from "@/components/profile/Avatar";
import { useProfile } from "@/lib/profile";
import styles from "./page.module.css";

function ToggleRow({ id, icon, title, desc, fallback }: { id: string; icon: string; title: string; desc: string; fallback: boolean }) {
  const [on, setOn] = useStoredState(`setting:${id}`, fallback);
  return (
    <div className={styles.row}>
      <Icon code={icon} size={25} className={styles.rowIcon} />
      <div className={styles.rowText}>
        <p className={styles.rowTitle} id={`${id}-label`}>
          {title}
        </p>
        <p className={styles.rowDesc}>{desc}</p>
      </div>
      <button type="button" role="switch" className="toggle" aria-checked={on} aria-labelledby={`${id}-label`} onClick={() => setOn(!on)} />
    </div>
  );
}

function SelectRow({ id, icon, title, options, fallback }: { id: string; icon: string; title: string; options: string[]; fallback: string }) {
  const [value, setValue] = useStoredState(`setting:${id}`, fallback);
  return (
    <div className={styles.row}>
      <Icon code={icon} size={25} className={styles.rowIcon} />
      <div className={styles.rowText}>
        <label className={styles.rowTitle} htmlFor={id}>
          {title}
        </label>
        <p className={styles.rowDesc}>{id === "language" && value === "Indonesia" ? "Bahasa Indonesia" : value}</p>
      </div>
      <select id={id} className={styles.select} value={value} onChange={(e) => setValue(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

const display = [
  { kind: "toggle", id: "dark", icon: "\uE51C", title: "Mode gelap", desc: "Sesuaikan tampilan aplikasi", fallback: true },
  { kind: "toggle", id: "contrast", icon: "\uEB37", title: "Kontras tinggi", desc: "Tingkatkan keterbacaan", fallback: false },
  { kind: "select", id: "language", icon: "\uE8E2", title: "Bahasa aplikasi", options: ["Indonesia", "English"], fallback: "Indonesia" },
  { kind: "select", id: "text-size", icon: "\uE262", title: "Ukuran teks", options: ["Kecil", "Normal", "Besar"], fallback: "Normal" },
] as const;

const notifications = [
  { id: "task-reminder", icon: "\uE7F7", title: "Pengingat tugas", desc: "Deadline dan pengumpulan", fallback: true },
  { id: "class-schedule", icon: "\uE878", title: "Jadwal kelas", desc: "Perubahan jadwal pelajaran", fallback: true },
  { id: "announcements", icon: "\uEF49", title: "Pengumuman sekolah", desc: "Info terbaru dari sekolah", fallback: true },
  { id: "email-digest", icon: "\uE0BE", title: "Email ringkasan", desc: "Ringkasan aktivitas mingguan", fallback: false },
];

export default function SettingsView() {
  const { profile } = useProfile();
  return (
    <>
      <section className={`card ${styles.profile} reveal`} style={{ ["--i" as string]: 1 }} aria-label="Profil">
        <Avatar profile={profile} size={92} />
        <div className={styles.who}>
          <h2 className={styles.name}>{profile.name}</h2>
          <p className={styles.email}>{student.email}</p>
          <Link href="/akun" className={`btn btn-soft ${styles.edit}`}>
            Edit profil
          </Link>
        </div>
        <p className={styles.status}>AKUN AKTIF</p>
      </section>

      <div className={styles.lower}>
        <section className={`card ${styles.panel} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="disp-title">
          <h2 id="disp-title" className="title-md">
            Preferensi tampilan
          </h2>
          <div className={styles.rows}>
            {display.map((d, i) => (
              <Fragment key={d.id}>
                {i > 0 && <hr className="divider" />}
                {d.kind === "toggle" ? <ToggleRow {...d} /> : <SelectRow {...d} options={[...d.options]} />}
              </Fragment>
            ))}
          </div>
        </section>

        <section className={`card ${styles.panel} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="notif-title">
          <h2 id="notif-title" className="title-md">
            Notifikasi
          </h2>
          <div className={`${styles.rows} ${styles.rowsTight}`}>
            {notifications.map((n, i) => (
              <Fragment key={n.id}>
                {i > 0 && <hr className="divider" />}
                <ToggleRow {...n} />
              </Fragment>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
