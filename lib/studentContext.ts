import { classSchedule, courses, exams, noteFolders, statusLabel, student, tasks } from "@/lib/data";

export type NoteDigest = { folderId: string; title: string; headings: string[] };

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(d);

/** Semester dihitung dari bulan: Juli–Desember ganjil (1), Januari–Juni genap (2). */
function semesterOf(d: Date) {
  const month = Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone: "Asia/Jakarta" }).format(d));
  return month >= 7 ? "1 (ganjil)" : "2 (genap)";
}

/** Profil + data belajar siswa yang diberikan ke model sebagai konteks. */
export function studentContext(now: Date, notes: NoteDigest[] = []) {
  const courseName = Object.fromEntries(courses.map((c) => [c.id, c.name]));
  const staticNotes = noteFolders.filter((f) => f.id in courseName).map((f) => `${courseName[f.id]}: ${f.note.title}`);
  const savedNotes = notes.map((n) => `${courseName[n.folderId] ?? "Lainnya"}: ${n.title} (${n.headings.join("; ")})`);

  return `## Profil siswa
- Nama: ${student.name}
- Kelas: ${student.kelas} SMK, program keahlian ${student.program}
- Tahun ajaran: ${student.tahunAjaran}, perkiraan semester ${semesterOf(now)}
- Hari ini: ${fmtDate(now)}

## Mata pelajaran (bab & topik yang sedang dipelajari, progres)
${courses.map((c) => `- ${c.name}: ${c.chapter} · ${c.topic} (${c.progress}%)`).join("\n")}

## Tugas
${tasks.map((t) => `- ${t.title} (${t.subject}) · tenggat ${t.due} · ${statusLabel[t.status]}`).join("\n")}

## Ujian terdekat
${exams.map((e) => `- ${e.label}: ${e.subject} (${e.detail})`).join("\n")}

## Jadwal kelas
${classSchedule.map((k) => `- ${k.time} ${k.subject} · ${k.room}`).join("\n")}

## Catatan materi siswa
${[...staticNotes, ...savedNotes].map((n) => `- ${n}`).join("\n")}`;
}
