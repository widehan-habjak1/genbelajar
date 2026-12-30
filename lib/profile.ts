"use client";

import { useCallback, useMemo } from "react";
import { courses, student } from "@/lib/data";
import { useStoredState } from "@/lib/useStoredState";

/* ------------------------------------------------------------------ */
/* Pilihan yang dipakai di setup awal & Edit profil                     */
/* ------------------------------------------------------------------ */

export const KELAS = ["X", "XI", "XII"] as const;
export type Kelas = (typeof KELAS)[number];

export const PROGRAMS = ["Paket C · Reguler", "Paket C · Home Schooling Terpadu (HST)"];

/** Mapel bawaan aplikasi + mapel umum lain yang bisa dipilih. */
/** Mapel umum Paket C (semua kelas). */
export const SUBJECT_OPTIONS = [
  ...courses.map((c) => c.name),
  "Sejarah",
  "Ekonomi",
  "Sosiologi",
  "Geografi",
  "Fisika",
  "Kimia",
  "Biologi",
  "Seni Budaya",
  "PJOK",
];

/** Mapel khusus per kelas (PKBM Generasi Juara). */
const SUBJECTS_BY_KELAS: Partial<Record<Kelas, string[]>> = {
  XII: ["Proyek Prototipe", "Pengantar Riset", "Percakapan Bahasa Arab", "Tahsin", "Public Speaking", "Matematika Tingkat Lanjut", "Bahasa Inggris Tingkat Lanjut"],
};

export const subjectOptions = (kelas: Kelas | null | undefined) => [...(kelas ? SUBJECTS_BY_KELAS[kelas] ?? [] : []), ...SUBJECT_OPTIONS];

export const STYLES = {
  visual: { emoji: "👀", label: "Visual", desc: "Paham lewat diagram, warna, dan video.", tip: "GenjuAI akan banyak pakai skema, tabel ringkas, dan analogi gambar." },
  auditori: { emoji: "🎧", label: "Auditori", desc: "Nyantol kalau dengar penjelasan & diskusi.", tip: "GenjuAI akan menjelaskan seperti ngobrol, dengan jembatan keledai." },
  bacatulis: { emoji: "📝", label: "Baca-tulis", desc: "Suka rangkuman, catatan, dan poin-poin.", tip: "GenjuAI akan memberi poin rapi dan definisi yang jelas." },
  praktik: { emoji: "🛠️", label: "Praktik", desc: "Belajar paling masuk dengan langsung mencoba.", tip: "GenjuAI akan langsung kasih contoh soal dan latihan bertahap." },
} as const;
export type LearningStyle = keyof typeof STYLES;

export const FOCUS = {
  pagi: { emoji: "🌅", label: "Pagi" },
  siang: { emoji: "☀️", label: "Siang" },
  malam: { emoji: "🌙", label: "Malam" },
  begadang: { emoji: "🦉", label: "Tengah malam" },
} as const;
export type FocusTime = keyof typeof FOCUS;

export const GOALS = ["Naikin nilai rapor", "Lulus UKK", "Masuk PTN", "Siap kerja", "Juara lomba", "Santai tapi paham"];

/** Tema warna profil (banner + aksen). */
export const THEMES = {
  genju: { label: "Genju", from: "#ffe27a", via: "#ffc21b", to: "#ffa940", ink: "#0e294f" },
  sunset: { label: "Sunset", from: "#ffd29d", via: "#ff9bb3", to: "#c3b5ff", ink: "#3b1d4a" },
  ocean: { label: "Ocean", from: "#b5ecff", via: "#8fc2ff", to: "#a9b4ff", ink: "#0e294f" },
  matcha: { label: "Matcha", from: "#e3fba9", via: "#9fe3b8", to: "#7fd1c3", ink: "#123b2f" },
  grape: { label: "Grape", from: "#fbd0ff", via: "#d4b0ff", to: "#a99bff", ink: "#2b1460" },
} as const;
export type ThemeId = keyof typeof THEMES;

export const AVATARS = ["😎", "🦊", "🐼", "🐸", "🦄", "🐱", "🐻", "🚀", "🎧", "📚", "🎮", "🌸", "⚡", "🍓", "🧋", "🪐"];

/* ------------------------------------------------------------------ */
/* Profil                                                               */
/* ------------------------------------------------------------------ */

export type Profile = {
  setupDone: boolean;
  skipped: boolean; // setup dilewati → preferensi belum diisi siswa
  name: string;
  nickname: string;
  kelas: Kelas;
  program: string;
  subjects: string[];
  style: LearningStyle;
  focus: FocusTime;
  goal: string;
  // Kustomisasi gen-z
  avatar: string; // emoji, atau "" untuk inisial
  theme: ThemeId;
  bio: string;
  status: string;
  interests: string[];
};

export const DEFAULT_PROFILE: Profile = {
  setupDone: false,
  skipped: false,
  name: student.name,
  nickname: student.firstName,
  kelas: student.kelas as Kelas,
  program: student.program,
  subjects: courses.map((c) => c.name),
  style: "visual",
  focus: "malam",
  goal: GOALS[0],
  avatar: "",
  theme: "genju",
  bio: "",
  status: "",
  interests: [],
};

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

export function useProfile() {
  const [stored, setStored] = useStoredState<Partial<Profile> | null>("profile", null);
  // Gabung dengan bawaan supaya field baru tetap punya nilai.
  const profile = useMemo<Profile>(() => ({ ...DEFAULT_PROFILE, ...(stored ?? {}) }), [stored]);
  const update = useCallback((patch: Partial<Profile>) => setStored({ ...DEFAULT_PROFILE, ...readProfile(), ...patch }), [setStored]);
  return { profile, update, hasStored: stored !== null };
}

function readProfile(): Partial<Profile> {
  try {
    return JSON.parse(window.localStorage.getItem("genbelajar:profile") ?? "{}") as Partial<Profile>;
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------ */
/* Jadwal rombel (hasil impor Excel eLecta)                             */
/* ------------------------------------------------------------------ */

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
export type Day = (typeof DAYS)[number];

/** date (YYYY-MM-DD) diisi untuk jadwal bertanggal (mis. PKBM: mapel berganti tiap minggu); null = berulang tiap minggu. */
export type ScheduleEntry = { day: Day; date?: string | null; start: string; end: string; subject: string; teacher: string | null; room: string | null };
export type Schedule = { kind?: "weekly" | "dated"; rombel: string | null; title?: string | null; fileName: string; importedAt: string; entries: ScheduleEntry[] };

/** Tanggal hari ini (WIB) sebagai YYYY-MM-DD. */
export const todayIso = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
/** "2026-12-28" → "28 Des". */
export const shortDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]}`;

/** Sesi hari ini: cocokkan tanggal (jadwal bertanggal) atau nama hari (jadwal mingguan). */
export function sessionsOn(s: Schedule, iso: string, day: Day | null) {
  return s.kind === "dated" ? s.entries.filter((e) => e.date === iso) : s.entries.filter((e) => e.day === day);
}

/** Sesi berikutnya setelah hari ini (hanya jadwal bertanggal). */
export function nextSession(s: Schedule, iso: string) {
  return s.kind === "dated" ? s.entries.find((e) => (e.date ?? "") > iso) ?? null : null;
}

/** Beberapa sesi setelah hari ini, lengkap dengan tanggalnya (jadwal mingguan dihitung sampai 7 hari ke depan). */
export function upcomingSessions(s: Schedule, iso: string, limit: number): { date: string; entry: ScheduleEntry }[] {
  if (s.kind === "dated") return s.entries.filter((e) => (e.date ?? "") > iso).slice(0, limit).map((entry) => ({ date: entry.date!, entry }));
  return Array.from({ length: 7 }, (_, i) => addDays(iso, i + 1))
    .flatMap((date) => sessionsOn(s, date, dayOf(date)).map((entry) => ({ date, entry })))
    .slice(0, limit);
}

/** Tanggal YYYY-MM-DD digeser n hari (dihitung di UTC supaya tidak terpengaruh zona waktu). */
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
/** Nama hari dari tanggal YYYY-MM-DD. */
export const dayOf = (iso: string): Day => DAYS[(new Date(iso).getUTCDay() + 6) % 7];

/** Tanggal sesi terakhir bila jadwal bertanggal sudah selesai seluruhnya, selain itu null. */
export function scheduleEnded(s: Schedule, iso: string) {
  if (s.kind !== "dated" || !s.entries.length) return null;
  const last = s.entries[s.entries.length - 1].date ?? "";
  return last < iso ? last : null;
}

export function useSchedule() {
  return useStoredState<Schedule | null>("schedule", null);
}

/** Nama hari ini (WIB) dalam format DAYS. */
export function todayDay(now = new Date()): Day | null {
  const name = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "Asia/Jakarta" }).format(now);
  return (DAYS as readonly string[]).includes(name) ? (name as Day) : null;
}

/* ------------------------------------------------------------------ */
/* Ringkasan untuk konteks GenjuAI (dikirim ke server)                  */
/* ------------------------------------------------------------------ */

export type ProfileDigest = {
  name: string;
  nickname: string;
  kelas: string;
  program: string;
  subjects: string[];
  style: string;
  focus: string;
  goal: string;
  schedule: { rombel: string | null; entries: { day: string; date: string | null; start: string; end: string; subject: string; room: string | null }[] } | null;
};

/** Jadwal bertanggal: kirim 3 hari ke belakang s.d. 3 minggu ke depan saja (maks 40 sesi). */
function digestEntries(s: Schedule) {
  if (s.kind !== "dated") return s.entries;
  const from = todayIso(new Date(Date.now() - 3 * 864e5));
  const to = todayIso(new Date(Date.now() + 21 * 864e5));
  return s.entries.filter((e) => e.date && e.date >= from && e.date <= to).slice(0, 40);
}

export function profileDigest(p: Profile, s: Schedule | null): ProfileDigest | null {
  if (!p.setupDone || p.skipped) return null;
  return {
    name: p.name,
    nickname: p.nickname,
    kelas: p.kelas,
    program: p.program,
    subjects: p.subjects,
    style: `${STYLES[p.style].label} (${STYLES[p.style].desc})`,
    focus: FOCUS[p.focus].label,
    goal: p.goal,
    schedule: s ? { rombel: s.rombel, entries: digestEntries(s).map(({ day, date, start, end, subject, room }) => ({ day, date: date ?? null, start, end, subject, room })) } : null,
  };
}
