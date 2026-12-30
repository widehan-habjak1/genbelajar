// Data contoh GenBelajar — diambil dari isi desain Figma.
// Nanti bisa diganti dengan data dari API/database.

export type Tone = "blue" | "orange" | "green" | "purple";

export const student = {
  name: "Halim Awwah",
  firstName: "Halim",
  initials: "HA",
  email: "halim@student.school",
  role: "Siswa · Paket C",
  kelas: "XII",
  joined: "2026",
  nis: "2026-001",
  program: "Paket C · Reguler",
  waliKelas: "Bapak Santoso",
  tahunAjaran: "2026/2027",
};

/** Menu atas. `mobile` = label di navigasi bawah ponsel; tanpa itu, menunya masuk ke menu akun. */
export const navItems: { href: string; label: string; icon: string; mobile?: string }[] = [
  { href: "/", label: "Beranda", icon: "\uE88A", mobile: "Beranda" },
  { href: "/mata-pelajaran", label: "Mata Pelajaran", icon: "\uEA19", mobile: "Mapel" },
  { href: "/ujian-tugas", label: "Ujian & Tugas", icon: "\uE862", mobile: "Tugas" },
  { href: "/apotik-belajar", label: "Apotik Belajar", icon: "\uE54B" },
  { href: "/catatan", label: "Catatan", icon: "\uE745" },
  { href: "/genjuai", label: "Jui AI", icon: "\uE65F", mobile: "Jui AI" },
];

export const TEAMS_URL = "https://teams.microsoft.com";

/** eLecta masih ke halaman dalam aplikasi karena alamat portalnya belum ada.
    Setelah ada: isi href dengan alamatnya dan ubah external jadi true. */
export const externalLinks: { label: string; href: string; external: boolean }[] = [
  { label: "eLecta", href: "/electa", external: false },
  { label: "Teams", href: TEAMS_URL, external: true },
];

export const notifications = [
  { icon: "\uE855", text: "Kelas Matematika mulai 10 menit lagi" },
  { icon: "\uE85D", text: "Esai Refleksi Pancasila dikumpulkan besok" },
  { icon: "\uE7F4", text: "Pengumuman baru dari wali kelas" },
];

/** Pesan di bawah sapaan Dashboard. */
export const heroMessage = "Tinggal dua materi lagi sebelum kuis Matematika hari Sabtu.";

export const briefing =
  "Esai Pancasila tutup malam ini, jadi kerjakan setelah kelas jam 9. Sorenya cukup satu materi Matematika, lalu istirahat.";

/** Pil saran di kartu Jui. `starter` mengisi input, siswa tinggal melengkapi. */
export const juiSuggestions = [
  { label: "Buat latihan soal", icon: "\uF04C", starter: "Buat 5 latihan soal tentang " },
  { label: "Jelaskan materi", icon: "\uE0F0", starter: "Jelaskan materi " },
  { label: "Susun study plan", icon: "\uE616", starter: "Susun study plan minggu ini dari tugas dan jadwalku" },
];

/** Infografis Dashboard. Total waktu dan streak dihitung dari `week` (hari terakhir paling akhir). */
export const studyStats = {
  lessonsDone: 12,
  lessonsTotal: 18,
  week: [
    { day: "Senin", minutes: 45 },
    { day: "Selasa", minutes: 70 },
    { day: "Rabu", minutes: 0 },
    { day: "Kamis", minutes: 50 },
    { day: "Jumat", minutes: 25 },
    { day: "Sabtu", minutes: 45 },
    { day: "Minggu", minutes: 25 },
  ],
};

export type Course = {
  id: string;
  name: string;
  topic: string;
  chapter: string;
  lessons: number;
  progress: number;
  icon: string;
  tone: Tone;
  required: boolean;
  favorite: boolean;
};

export const courses: Course[] = [
  { id: "mtk", name: "Matematika", topic: "Persamaan Kuadrat", chapter: "Bab 3", lessons: 8, progress: 75, icon: "\uE24A", tone: "blue", required: true, favorite: true },
  { id: "bindo", name: "Bahasa Indonesia", topic: "Teks Argumentasi", chapter: "Bab 2", lessons: 11, progress: 45, icon: "\uE8E2", tone: "orange", required: true, favorite: false },
  { id: "ppkn", name: "Pendidikan Pancasila", topic: "Hak & Kewajiban", chapter: "Bab 2", lessons: 10, progress: 30, icon: "\uE84F", tone: "green", required: true, favorite: false },
  { id: "agama", name: "Pendidikan Agama", topic: "Akhlak & Ibadah", chapter: "Bab 4", lessons: 9, progress: 84, icon: "\uE666", tone: "purple", required: true, favorite: true },
  { id: "bing", name: "Bahasa Inggris", topic: "Reading & Writing", chapter: "Bab 3", lessons: 7, progress: 56, icon: "\uE894", tone: "blue", required: false, favorite: false },
  { id: "info", name: "Informatika", topic: "Algoritma Dasar", chapter: "Bab 1", lessons: 10, progress: 22, icon: "\uE86F", tone: "orange", required: false, favorite: true },
];

export type LessonStatus = "done" | "current" | "next" | "quiz";
export type Lesson = { title: string; status: LessonStatus; note?: string };

/** Jalur materi bab yang sedang berjalan. Judul bab diambil dari `courses`, persen dihitung dari materi selesai.
    Isi Matematika dari Figma; Bahasa Indonesia dan Pancasila contoh, belum ada di Figma. */
export const chapterPaths: { courseId: string; lessons: Lesson[] }[] = [
  {
    courseId: "mtk",
    lessons: [
      { title: "Bentuk umum", status: "done" },
      { title: "Memfaktorkan", status: "done" },
      { title: "Kuadrat sempurna", status: "done" },
      { title: "Rumus ABC", status: "done" },
      { title: "Diskriminan", status: "done" },
      { title: "Jumlah dan hasil kali akar", status: "done" },
      { title: "Menyusun persamaan baru", status: "current" },
      { title: "Soal cerita", status: "next" },
      { title: "Kuis Bab 3", note: "Sabtu, 26 Des", status: "quiz" },
    ],
  },
  {
    courseId: "bindo",
    lessons: [
      { title: "Pengertian argumentasi", status: "done" },
      { title: "Fakta dan opini", status: "done" },
      { title: "Struktur teks", status: "done" },
      { title: "Tesis", status: "done" },
      { title: "Jenis argumen", status: "done" },
      { title: "Data pendukung", status: "current" },
      { title: "Penegasan ulang", status: "next" },
      { title: "Konjungsi kausalitas", status: "next" },
      { title: "Kalimat efektif", status: "next" },
      { title: "Menyusun kerangka", status: "next" },
      { title: "Menulis teks", status: "next" },
      { title: "Kuis Bab 2", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "ppkn",
    lessons: [
      { title: "Pengertian hak", status: "done" },
      { title: "Pengertian kewajiban", status: "done" },
      { title: "Hak dalam UUD 1945", status: "done" },
      { title: "Kewajiban dalam UUD 1945", status: "current" },
      { title: "Hak asasi manusia", status: "next" },
      { title: "Hak dan tanggung jawab", status: "next" },
      { title: "Pelanggaran hak", status: "next" },
      { title: "Pengingkaran kewajiban", status: "next" },
      { title: "Peran warga negara", status: "next" },
      { title: "Studi kasus", status: "next" },
      { title: "Kuis Bab 2", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
];

export type TaskStatus = "belum" | "dikerjakan" | "belum-mulai" | "terkumpul";

export const statusLabel: Record<TaskStatus, string> = {
  belum: "Belum dikumpulkan",
  dikerjakan: "Sedang dikerjakan",
  "belum-mulai": "Belum dimulai",
  terkumpul: "Terkumpul",
};

export const tasks: { id: string; title: string; shortTitle: string; subject: string; due: string; status: TaskStatus }[] = [
  { id: "t1", title: "Esai Refleksi Pancasila", shortTitle: "Esai Refleksi Pancasila", subject: "Pendidikan Pancasila", due: "Besok · 23:59", status: "belum" },
  { id: "t2", title: "Analisis Teks Argumentasi", shortTitle: "Analisis Teks", subject: "Bahasa Indonesia", due: "19 Des · 23:59", status: "dikerjakan" },
  { id: "t3", title: "Latihan Persamaan Kuadrat", shortTitle: "Latihan Persamaan Kuadrat", subject: "Matematika", due: "20 Des · 20:00", status: "belum-mulai" },
  { id: "t4", title: "Rangkuman Bab 4", shortTitle: "Rangkuman Bab 4", subject: "Pendidikan Agama", due: "22 Des · 23:59", status: "terkumpul" },
];

export const exams = [
  { day: 17, label: "17 Des", subject: "Matematika", detail: "09:00 · Ruang 2" },
  { day: 19, label: "19 Des", subject: "Bahasa Indonesia", detail: "10:30 · Ruang 4" },
  { day: 21, label: "21 Des", subject: "Informatika", detail: "08:00 · Lab Komputer" },
];

export const agenda: { time: string; title: string; detail: string; tone: Tone }[] = [
  { time: "09:00", title: "Matematika", detail: "Persamaan Kuadrat", tone: "blue" },
  { time: "13:00", title: "Pengumpulan tugas", detail: "PPKn · Refleksi", tone: "green" },
  { time: "15:30", title: "Belajar mandiri", detail: "Bahasa Indonesia", tone: "orange" },
];

export const learningTools: { id: string; category: string; title: string; desc: string; count: string; icon: string; tone: Tone }[] = [
  { id: "quiz", category: "Latihan soal", title: "Latihan soal", desc: "Uji pemahaman per bab", count: "24 soal tersedia", icon: "\uF04C", tone: "blue" },
  { id: "cards", category: "Flashcards", title: "Flashcards", desc: "Hafalkan konsep penting", count: "6 set kartu", icon: "\uE41D", tone: "orange" },
  { id: "video", category: "Video", title: "Video pembelajaran", desc: "Belajar lewat visual", count: "12 video", icon: "\uE1C4", tone: "green" },
  { id: "sim", category: "Simulasi", title: "Simulasi interaktif", desc: "Coba dan eksplorasi", count: "4 simulasi", icon: "\uEA4B", tone: "purple" },
];

export const learningPath = [
  { n: "01", title: "Pelajari konsep", time: "10 menit" },
  { n: "02", title: "Kerjakan latihan", time: "15 menit" },
  { n: "03", title: "Review jawaban", time: "5 menit" },
];

/** formula = teks biasa; formulaLatex = versi LaTeX (opsional, ditampilkan dengan KaTeX). */
export type NoteSection = { heading: string; body: string; formula?: string; formulaLatex?: string };
export type NoteFolder = { id: string; name: string; count: number; note: { title: string; edited: string; sections: NoteSection[]; related: string[] } };

export const noteFolders: NoteFolder[] = [
  {
    id: "mtk", name: "Matematika", count: 8,
    note: {
      title: "Persamaan Kuadrat", edited: "Terakhir diedit hari ini · 10:42",
      sections: [
        { heading: "1. Bentuk umum", body: "Persamaan kuadrat memiliki bentuk ax² + bx + c = 0, dengan a ≠ 0.", formula: "ax² + bx + c = 0", formulaLatex: "ax^2 + bx + c = 0" },
        { heading: "2. Rumus akar-akar", body: "Gunakan rumus kuadrat untuk menentukan nilai x.", formula: "x = (−b ± √(b² − 4ac)) / 2a", formulaLatex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
      ],
      related: ["Fungsi kuadrat", "Grafik parabola", "Diskriminan"],
    },
  },
  {
    id: "bindo", name: "Bahasa Indonesia", count: 5,
    note: {
      title: "Teks Argumentasi", edited: "Terakhir diedit kemarin · 19:10",
      sections: [
        { heading: "1. Struktur teks", body: "Teks argumentasi terdiri dari tesis, argumen, dan penegasan ulang.", formula: "Tesis → Argumen → Penegasan" },
        { heading: "2. Ciri kebahasaan", body: "Memakai kata kerja mental, konjungsi kausalitas, dan data pendukung." },
      ],
      related: ["Teks eksposisi", "Kalimat efektif"],
    },
  },
  {
    id: "ppkn", name: "Pendidikan Pancasila", count: 4,
    note: {
      title: "Hak & Kewajiban", edited: "Terakhir diedit 14 Des · 08:20",
      sections: [
        { heading: "1. Pengertian hak", body: "Hak adalah segala sesuatu yang harus diterima oleh setiap warga negara." },
        { heading: "2. Pengertian kewajiban", body: "Kewajiban adalah sesuatu yang harus dilakukan dengan penuh tanggung jawab." },
      ],
      related: ["UUD 1945 Pasal 27–34", "Refleksi Pancasila"],
    },
  },
  {
    id: "info", name: "Informatika", count: 6,
    note: {
      title: "Algoritma Dasar", edited: "Terakhir diedit 12 Des · 15:45",
      sections: [
        { heading: "1. Definisi", body: "Algoritma adalah langkah-langkah logis dan sistematis untuk menyelesaikan masalah.", formula: "Input → Proses → Output" },
        { heading: "2. Percabangan", body: "Gunakan if/else untuk memilih langkah berdasarkan kondisi." },
      ],
      related: ["Flowchart", "Pseudocode", "Perulangan"],
    },
  },
  {
    id: "fav", name: "Favorit", count: 3,
    note: {
      title: "Diskriminan", edited: "Terakhir diedit 10 Des · 21:03",
      sections: [
        { heading: "1. Rumus", body: "Diskriminan menentukan jenis akar persamaan kuadrat.", formula: "D = b² − 4ac", formulaLatex: "D = b^2 - 4ac" },
      ],
      related: ["Persamaan Kuadrat"],
    },
  },
];

export const classSchedule: { time: string; subject: string; room: string; type: string; tone: Tone }[] = [
  { time: "08:00", subject: "Matematika", room: "Ruang 2", type: "Tatap muka", tone: "blue" },
  { time: "10:00", subject: "Bahasa Indonesia", room: "Ruang 4", type: "Tatap muka", tone: "orange" },
  { time: "13:00", subject: "Pendidikan Pancasila", room: "Microsoft Teams", type: "Online", tone: "green" },
  { time: "15:00", subject: "Informatika", room: "Lab Komputer", type: "Tatap muka", tone: "purple" },
];

export const modules: { name: string; topic: string; progress: number; tone: Tone }[] = [
  { name: "Matematika", topic: "Persamaan Kuadrat", progress: 75, tone: "blue" },
  { name: "Bahasa Indonesia", topic: "Teks Argumentasi", progress: 45, tone: "orange" },
  { name: "Pendidikan Pancasila", topic: "Hak & Kewajiban", progress: 30, tone: "green" },
  { name: "Informatika", topic: "Algoritma Dasar", progress: 22, tone: "purple" },
];
