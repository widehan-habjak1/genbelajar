import { classSchedule, courses, exams, noteFolders, practice, statusLabel, student, tasks, type TaskStatus } from "@/lib/data";

export type NoteDigest = { folderId: string; title: string; headings: string[] };

/** Profil dari setup awal siswa (lihat lib/profile.ts → profileDigest), sudah divalidasi. */
export type StudentProfile = {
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

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "");

/** Validasi profil kiriman browser: hanya string pendek, jumlah item dibatasi. */
export function cleanProfile(raw: unknown): StudentProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 60);
  if (!name) return null;
  const sched = r.schedule && typeof r.schedule === "object" ? (r.schedule as Record<string, unknown>) : null;
  const entries = Array.isArray(sched?.entries) ? (sched.entries as Record<string, unknown>[]) : [];
  return {
    name,
    nickname: str(r.nickname, 30),
    kelas: str(r.kelas, 6),
    program: str(r.program, 60),
    subjects: Array.isArray(r.subjects) ? r.subjects.slice(0, 20).map((x) => str(x, 40)).filter(Boolean) : [],
    style: str(r.style, 80),
    focus: str(r.focus, 20),
    goal: str(r.goal, 40),
    schedule: sched
      ? {
          rombel: str(sched.rombel, 40) || null,
          entries: entries.slice(0, 80).map((e) => ({
            day: str(e.day, 10),
            date: /^\d{4}-\d{2}-\d{2}$/.test(str(e.date, 10)) ? str(e.date, 10) : null,
            start: str(e.start, 5),
            end: str(e.end, 5),
            subject: str(e.subject, 50),
            room: str(e.room, 30) || null,
          })),
        }
      : null,
  };
}

/** Status tugas terbaru dari browser siswa; hanya status yang dikenal yang dipakai. */
export function cleanTaskStatus(raw: unknown): Record<string, TaskStatus> {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    tasks.flatMap(({ id }) => {
      const status = (raw as Record<string, unknown>)[id];
      return typeof status === "string" && Object.hasOwn(statusLabel, status) ? [[id, status as TaskStatus]] : [];
    }),
  );
}

/** Halaman yang sedang dibuka siswa, dikirim panel Jui saat mode "Halaman ini". */
export function pageContext(raw: unknown) {
  const page = str(raw, 60);
  return page ? `\n\n## Halaman yang sedang dibuka\n${page}. Kalau pertanyaannya menyebut "ini" atau "halaman ini", maksudnya isi halaman tersebut.` : "";
}

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(d);

/** Semester dihitung dari bulan: Juli–Desember ganjil (1), Januari–Juni genap (2). */
function semesterOf(d: Date) {
  const month = Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone: "Asia/Jakarta" }).format(d));
  return month >= 7 ? "1 (ganjil)" : "2 (genap)";
}

/** Profil + data belajar siswa yang diberikan ke model sebagai konteks. */
export function studentContext(now: Date, notes: NoteDigest[] = [], profile: StudentProfile | null = null, taskStatus: Record<string, TaskStatus> = {}) {
  const courseName = Object.fromEntries(courses.map((c) => [c.id, c.name]));
  const staticNotes = noteFolders.filter((f) => f.id in courseName).map((f) => `${courseName[f.id]}: ${f.note.title}`);
  const savedNotes = notes.map((n) => `${courseName[n.folderId] ?? "Lainnya"}: ${n.title} (${n.headings.join("; ")})`);

  const p = profile;
  const schedule = p?.schedule?.entries.length
    ? `## Jadwal pelajaran${p.schedule.entries.some((e) => e.date) ? " (bertanggal, sekitar hari ini)" : " mingguan"}${p.schedule.rombel ? ` · rombel ${p.schedule.rombel}` : ""}
${p.schedule.entries.map((e) => `- ${e.date ? `${e.day} ${e.date}` : e.day} ${e.start}–${e.end} ${e.subject}${e.room ? ` · ${e.room}` : ""}`).join("\n")}`
    : `## Jadwal kelas hari ini
${classSchedule.map((k) => `- ${k.time} ${k.subject} · ${k.room}`).join("\n")}`;

  return `## Profil siswa
- Nama: ${p?.name ?? student.name}${p?.nickname ? ` (panggil: ${p.nickname})` : ""}
- Kelas: ${p?.kelas ?? student.kelas}, program ${p?.program || student.program}
- Tahun ajaran: ${student.tahunAjaran}, perkiraan semester ${semesterOf(now)}
- Hari ini: ${fmtDate(now)}${
    p
      ? `
- Gaya belajar: ${p.style}. Sesuaikan cara menjelaskan dengan gaya ini.
- Paling fokus belajar: ${p.focus}
- Target belajar: ${p.goal}
- Mapel yang diikuti: ${p.subjects.join(", ")}`
      : ""
  }

## Mata pelajaran (bab & topik yang sedang dipelajari, progres)
${courses.map((c) => `- ${c.name}: ${c.chapter} · ${c.topic} (${c.progress}%)`).join("\n")}

## Latihan soal
- ${practice.total} soal terakhir, ${practice.correct}% benar

## Tugas
${tasks.map((t) => `- ${t.title} (${t.subject}) · tenggat ${t.due} · ${statusLabel[taskStatus[t.id] ?? t.status]}`).join("\n")}

## Ujian terdekat
${exams.map((e) => `- ${e.when}: ${e.title} (${e.detail})`).join("\n")}

${schedule}

## Catatan materi siswa
${[...staticNotes, ...savedNotes].map((n) => `- ${n}`).join("\n")}`;
}
