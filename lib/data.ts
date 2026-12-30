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
  semester: 1,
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
  { icon: "\uE85D", text: "Esai Refleksi Pancasila tutup malam ini" },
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

/** Hasil latihan soal terakhir (contoh), tampil di halaman Jui dan ikut dikirim sebagai konteks. */
export const practice = { total: 24, correct: 81 };

/** "Jui bisa bantu". `starter` mengisi kolom pesan, `href` membuka fitur yang sudah ada. */
export const juiSkills: { label: string; icon: string; starter?: string; href?: string }[] = [
  { label: "Jelaskan materi", icon: "\uE0F0", starter: "Jelaskan materi " },
  { label: "Rangkum dokumen", icon: "\uE415", href: "/#rangkum-pdf" },
  { label: "Buat latihan soal", icon: "\uF04C", starter: "Buat 5 latihan soal tentang " },
  { label: "Susun study plan", icon: "\uE616", starter: "Susun study plan minggu ini dari tugas dan jadwalku" },
  { label: "Analisis progres", icon: "\uF092", starter: "Analisis progres belajarku. Apa yang sudah bagus dan apa yang perlu diulang?" },
  { label: "Beri rekomendasi", icon: "\uE9D2", starter: "Beri rekomendasi apa yang sebaiknya kupelajari hari ini" },
  { label: "Rapikan catatan", icon: "\uE745", starter: "Rapikan catatanku ini: " },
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

export type LessonStatus = "done" | "current" | "next" | "quiz";
export type Lesson = { title: string; status: LessonStatus; note?: string; media?: string };

/** Jalur materi bab yang sedang berjalan. Jumlah materi dan persen di `courses` dihitung dari sini.
    Judul materi Matematika dari Figma. Mapel lain masih contoh, tinggal diganti dengan materi asli. */
export const chapterPaths: { courseId: string; lessons: Lesson[] }[] = [
  {
    courseId: "mtk",
    lessons: [
      { title: "Bentuk umum", status: "done", media: "Video 10 menit" },
      { title: "Memfaktorkan", status: "done", media: "Video 11 menit + latihan" },
      { title: "Kuadrat sempurna", status: "done", media: "PDF 5 halaman" },
      { title: "Rumus ABC", status: "done", media: "Video 12 menit + PDF" },
      { title: "Diskriminan", status: "done", media: "PDF 6 halaman" },
      { title: "Jumlah dan hasil kali akar", status: "done", media: "Video 9 menit" },
      { title: "Menyusun persamaan baru", status: "current", media: "Video 14 menit + latihan" },
      { title: "Soal cerita", status: "next", media: "PDF + 10 soal" },
      { title: "Kuis Bab 3", note: "Sabtu, 26 Des", status: "quiz" },
    ],
  },
  {
    courseId: "bindo",
    lessons: [
      { title: "Pengertian argumentasi", status: "done" },
      { title: "Fakta dan opini", status: "done" },
      { title: "Tesis", status: "done" },
      { title: "Jenis argumen", status: "done" },
      { title: "Data pendukung", status: "done" },
      { title: "Struktur teks argumentasi", status: "current" },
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
      { title: "Hak dan kewajiban warga negara", status: "current" },
      { title: "Hak asasi manusia", status: "next" },
      { title: "Hak dan tanggung jawab", status: "next" },
      { title: "Pelanggaran hak", status: "next" },
      { title: "Pengingkaran kewajiban", status: "next" },
      { title: "Peran warga negara", status: "next" },
      { title: "Studi kasus", status: "next" },
      { title: "Kuis Bab 2", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "agama",
    lessons: [
      { title: "Adab menuntut ilmu", status: "done" },
      { title: "Niat belajar", status: "done" },
      { title: "Adab kepada guru", status: "done" },
      { title: "Adab kepada teman", status: "done" },
      { title: "Menghormati perbedaan pendapat", status: "current" },
      { title: "Mengamalkan ilmu", status: "next" },
      { title: "Kisah penuntut ilmu", status: "next" },
      { title: "Refleksi diri", status: "next" },
      { title: "Kuis Bab 2", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "bing",
    lessons: [
      { title: "What is analytical exposition", status: "done" },
      { title: "Social function", status: "done" },
      { title: "Generic structure", status: "done" },
      { title: "Thesis statement", status: "done" },
      { title: "Supporting arguments", status: "done" },
      { title: "Reiteration", status: "done" },
      { title: "Simple present tense", status: "current" },
      { title: "Connectives", status: "next" },
      { title: "Reading practice", status: "next" },
      { title: "Writing practice", status: "next" },
      { title: "Quiz Unit 3", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "mapel-sejarah",
    lessons: [
      { title: "Kedatangan bangsa Eropa", status: "done" },
      { title: "Latar belakang kolonialisme", status: "done" },
      { title: "VOC di Nusantara", status: "current" },
      { title: "Masa Daendels dan Raffles", status: "next" },
      { title: "Sistem tanam paksa", status: "next" },
      { title: "Politik etis", status: "next" },
      { title: "Perlawanan daerah", status: "next" },
      { title: "Dampak kolonialisme", status: "next" },
      { title: "Kuis Bab 1", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "mapel-fisika",
    lessons: [
      { title: "Pengertian gaya", status: "done" },
      { title: "Hukum Newton pertama", status: "done" },
      { title: "Hukum Newton kedua", status: "done" },
      { title: "Hukum Newton ketiga", status: "done" },
      { title: "Gaya berat dan gaya normal", status: "current" },
      { title: "Gaya gesek", status: "next" },
      { title: "Diagram gaya bebas", status: "next" },
      { title: "Bidang miring", status: "next" },
      { title: "Sistem katrol", status: "next" },
      { title: "Soal penerapan", status: "next" },
      { title: "Kuis Bab 1", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "info",
    lessons: [
      { title: "Pengertian algoritma", status: "done" },
      { title: "Flowchart", status: "done" },
      { title: "Pseudocode", status: "done" },
      { title: "Variabel", status: "done" },
      { title: "Percabangan", status: "done" },
      { title: "Perulangan", status: "done" },
      { title: "Array", status: "done" },
      { title: "Fungsi", status: "done" },
      { title: "Pencarian data", status: "current" },
      { title: "Pengurutan data", status: "next" },
      { title: "Kuis Bab 2", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
  {
    courseId: "mapel-ekonomi",
    lessons: [
      { title: "Pengertian pendapatan nasional", status: "done" },
      { title: "PDB dan PNB", status: "done" },
      { title: "Metode produksi", status: "current" },
      { title: "Metode pengeluaran", status: "next" },
      { title: "Metode pendapatan", status: "next" },
      { title: "Pendapatan per kapita", status: "next" },
      { title: "Distribusi pendapatan", status: "next" },
      { title: "Inflasi", status: "next" },
      { title: "Pertumbuhan ekonomi", status: "next" },
      { title: "Studi kasus", status: "next" },
      { title: "Kuis Bab 1", note: "Belum dijadwalkan", status: "quiz" },
    ],
  },
];

type CourseInfo = {
  id: string; // dipakai juga sebagai id folder Catatan; "mapel-…" sama dengan folder yang dibuat perangkum
  slug: string; // alamat halaman detail
  name: string;
  chapter: string;
  topic: string;
  icon: string;
  tone: Tone;
  required: boolean;
};
export type Course = CourseInfo & { done: number; lessons: number; progress: number };

const courseList: CourseInfo[] = [
  { id: "agama", slug: "pendidikan-agama", name: "Pendidikan Agama", chapter: "Bab 2", topic: "Adab menuntut ilmu", icon: "\uEAB2", tone: "green", required: true },
  { id: "ppkn", slug: "pendidikan-pancasila", name: "Pendidikan Pancasila", chapter: "Bab 2", topic: "Hak dan kewajiban", icon: "\uE84F", tone: "green", required: true },
  { id: "bindo", slug: "bahasa-indonesia", name: "Bahasa Indonesia", chapter: "Bab 2", topic: "Teks argumentasi", icon: "\uE8E2", tone: "orange", required: true },
  { id: "mtk", slug: "matematika", name: "Matematika", chapter: "Bab 3", topic: "Persamaan Kuadrat", icon: "\uE24A", tone: "blue", required: true },
  { id: "bing", slug: "bahasa-inggris", name: "Bahasa Inggris", chapter: "Unit 3", topic: "Analytical exposition", icon: "\uE894", tone: "purple", required: true },
  { id: "mapel-sejarah", slug: "sejarah-indonesia", name: "Sejarah Indonesia", chapter: "Bab 1", topic: "Kolonialisme", icon: "\uEA3E", tone: "orange", required: true },
  { id: "mapel-fisika", slug: "fisika", name: "Fisika", chapter: "Bab 1", topic: "Hukum Newton", icon: "\uEA4B", tone: "purple", required: false },
  { id: "info", slug: "informatika", name: "Informatika", chapter: "Bab 2", topic: "Algoritma", icon: "\uE30A", tone: "blue", required: false },
  { id: "mapel-ekonomi", slug: "ekonomi", name: "Ekonomi", chapter: "Bab 1", topic: "Pendapatan nasional", icon: "\uE8E5", tone: "green", required: false },
];

export const courses: Course[] = courseList.map((c) => {
  // Kuis tidak dihitung sebagai materi.
  const lessons = chapterPaths.find((p) => p.courseId === c.id)?.lessons.filter((l) => l.status !== "quiz") ?? [];
  const done = lessons.filter((l) => l.status === "done").length;
  return { ...c, done, lessons: lessons.length, progress: lessons.length ? Math.round((done / lessons.length) * 100) : 0 };
});

/** Mapel di kartu Jalur belajar Dashboard. */
export const dashboardPaths = ["mtk", "bindo", "ppkn"];
/** Mapel yang terakhir dibuka, paling baru di atas. Yang tampil materi aktifnya. */
export const recentCourses = ["mtk", "bindo", "ppkn"];
/** Bookmark awal, ditulis "idMapel:judul materi". */
export const defaultBookmarks = ["mtk:Rumus ABC", "mapel-fisika:Hukum Newton kedua", "agama:Adab menuntut ilmu"];

/** Bab lain selain yang sedang berjalan. `opens` = bab yang belum dibuka. */
export type Chapter = { label: string; topic: string; lessons: Lesson[]; opens?: string };
export type CourseDetail = {
  description: string;
  tutor?: string;
  schedule?: string;
  chapterCount?: number;
  /** Mapel yang penjelasannya bisa dimulai dari rumus. */
  formula?: boolean;
  goals?: { text: string; done: boolean }[];
  before?: Chapter[];
  after?: Chapter[];
};

/** Isi halaman detail. Matematika dari Figma (judul materi Bab 1 dan 2 contoh);
    mapel lain baru punya deskripsi contoh, sisanya tampil setelah datanya diisi. */
export const courseDetails: Record<string, CourseDetail> = {
  mtk: {
    description: "Mempelajari persamaan, fungsi, dan cara memakainya untuk menyelesaikan masalah sehari-hari.",
    tutor: "Bu Rina",
    schedule: "Senin, 09:00",
    chapterCount: 6,
    formula: true,
    goals: [
      { text: "Mengubah persamaan ke bentuk umum", done: true },
      { text: "Mencari akar dengan tiga cara", done: true },
      { text: "Membaca arti nilai diskriminan", done: true },
      { text: "Menyusun persamaan dari akar yang diketahui", done: false },
      { text: "Memodelkan soal cerita", done: false },
    ],
    before: [
      {
        label: "Bab 1",
        topic: "Eksponen",
        lessons: [
          { title: "Pengertian eksponen", status: "done" },
          { title: "Sifat eksponen", status: "done" },
          { title: "Pangkat nol dan negatif", status: "done" },
          { title: "Pangkat pecahan", status: "done" },
          { title: "Bentuk akar", status: "done" },
          { title: "Persamaan eksponen", status: "done" },
          { title: "Penerapan eksponen", status: "done" },
        ],
      },
      {
        label: "Bab 2",
        topic: "Fungsi linear",
        lessons: [
          { title: "Pengertian fungsi", status: "done" },
          { title: "Notasi fungsi", status: "done" },
          { title: "Grafik garis lurus", status: "done" },
          { title: "Gradien", status: "done" },
          { title: "Menyusun persamaan garis", status: "done" },
          { title: "Penerapan fungsi linear", status: "done" },
        ],
      },
    ],
    after: [{ label: "Bab 4", topic: "Fungsi kuadrat", lessons: [], opens: "4 Januari" }],
  },
  bing: { description: "Membaca, menulis, dan berbicara dengan teks berbahasa Inggris.", tutor: "Bu Maya", schedule: "Selasa, 10:00" },
  "mapel-sejarah": { description: "Memahami perjalanan bangsa Indonesia dan pengaruhnya sampai sekarang.", tutor: "Bu Lina", schedule: "Rabu, 09:00" },
  agama: { description: "Mempelajari akhlak, ibadah, dan penerapannya sehari-hari." },
  ppkn: { description: "Mempelajari nilai Pancasila serta hak dan kewajiban sebagai warga negara.", tutor: "Pak Dedi" },
  bindo: { description: "Memahami dan menulis berbagai jenis teks dengan bahasa yang tepat.", tutor: "Bu Sari" },
  "mapel-fisika": { description: "Mempelajari gerak, gaya, dan energi di sekitar kita.", tutor: "Pak Arif", formula: true },
  info: { description: "Belajar berpikir runtut dan menyelesaikan masalah dengan komputer." },
  "mapel-ekonomi": { description: "Mempelajari cara masyarakat dan negara mengelola sumber daya." },
};

/** Tanggal "hari ini" untuk data contoh, sama dengan desain (Senin, 21 Des).
    Setelah tugas datang dari API, ganti pemakaiannya dengan todayIso(). */
export const SAMPLE_TODAY = "2026-12-21";

export type TaskStatus = "belum" | "dikerjakan" | "belum-mulai" | "gagal" | "terkumpul";

export const statusLabel: Record<TaskStatus, string> = {
  belum: "Belum dikumpulkan",
  dikerjakan: "Sedang dikerjakan",
  "belum-mulai": "Belum dimulai",
  gagal: "Gagal diunggah",
  terkumpul: "Terkumpul",
};

/** Masih harus dikerjakan. Yang gagal diunggah tampil di "Sudah dikumpulkan" dengan tombol unggah ulang. */
export const isOpen = (status: TaskStatus) => status !== "terkumpul" && status !== "gagal";

export type Task = {
  id: string;
  slug: string; // alamat halaman detail
  title: string;
  shortTitle: string;
  subject: string;
  date: string; // YYYY-MM-DD, untuk urutan, hitung mundur, dan tanda di kalender
  due: string; // teks yang tampil
  status: TaskStatus;
  icon: string;
  tone: Tone;
  /** Kiriman terakhir, untuk tugas yang sudah dikumpulkan atau gagal. */
  sent?: { text: string; at?: string; score?: number };
};

export const tasks: Task[] = [
  { id: "t1", slug: "esai-refleksi-pancasila", title: "Esai Refleksi Pancasila", shortTitle: "Esai Refleksi Pancasila", subject: "Pendidikan Pancasila", date: "2026-12-21", due: "Hari ini, 23:59", status: "belum", icon: "\uE745", tone: "orange" },
  { id: "t2", slug: "analisis-teks-argumentasi", title: "Analisis Teks Argumentasi", shortTitle: "Analisis Teks", subject: "Bahasa Indonesia", date: "2026-12-23", due: "Rabu, 23 Des, 23:59", status: "dikerjakan", icon: "\uE873", tone: "green" },
  { id: "t3", slug: "laporan-hukum-newton", title: "Laporan Hukum Newton", shortTitle: "Laporan Hukum Newton", subject: "Fisika", date: "2026-12-30", due: "Rabu, 30 Des, 23:59", status: "belum-mulai", icon: "\uEA4B", tone: "purple" },
  { id: "t4", slug: "latihan-rumus-abc", title: "Latihan Rumus ABC", shortTitle: "Latihan Rumus ABC", subject: "Matematika", date: "2026-12-19", due: "Sabtu, 19 Des, 23:59", status: "terkumpul", icon: "\uE9FC", tone: "blue", sent: { text: "latihan-abc.pdf", at: "19 Des, 19:42" } },
  { id: "t5", slug: "presentasi-kolonialisme", title: "Presentasi Kolonialisme", shortTitle: "Presentasi Kolonialisme", subject: "Sejarah Indonesia", date: "2026-12-17", due: "Kamis, 17 Des, 23:59", status: "terkumpul", icon: "\uE157", tone: "green", sent: { text: "Link Google Drive", at: "17 Des, 21:05", score: 88 } },
  { id: "t6", slug: "rangkuman-bab-1-ekonomi", title: "Rangkuman Bab 1 Ekonomi", shortTitle: "Rangkuman Bab 1", subject: "Ekonomi", date: "2026-12-24", due: "Kamis, 24 Des, 23:59", status: "gagal", icon: "\uE001", tone: "orange", sent: { text: "Gagal diunggah, file lebih dari 20 MB" } },
];

export type TaskDetail = {
  instructions: string;
  opened?: string;
  /** Batas jumlah kata untuk jawaban yang ditulis langsung. */
  words?: [number, number];
  /** Tanpa `href`, lampirannya mengarah ke halaman "Segera hadir". */
  attachments?: { name: string; size: string; icon: string; href?: string }[];
  jui?: string;
};

/** Isi halaman detail. Esai Pancasila dari Figma, instruksi tugas lain masih contoh. */
export const taskDetails: Record<string, TaskDetail> = {
  t1: {
    instructions:
      "Tulis esai 400 sampai 600 kata tentang satu pengalamanmu yang mencerminkan salah satu sila Pancasila. Jelaskan apa yang terjadi, sila mana yang berkaitan, dan apa yang kamu pelajari.",
    opened: "14 Des, 08:00",
    words: [400, 600],
    attachments: [
      { name: "Materi Bab 2.pdf", size: "1,8 MB", icon: "\uE415" },
      { name: "Contoh esai.docx", size: "240 KB", icon: "\uE873" },
    ],
    jui: "Instruksinya minta tiga hal: pengalaman, sila yang berkaitan, dan pelajaran yang kamu ambil. Mau mulai dari yang mana?",
  },
  t2: { instructions: "Pilih satu teks argumentasi, lalu tandai tesis, argumen, dan penegasan ulangnya. Jelaskan apakah argumennya didukung data." },
  t3: { instructions: "Buat laporan singkat dari satu percobaan sederhana tentang Hukum Newton. Tulis tujuan, langkah, hasil, dan kesimpulannya." },
  t4: { instructions: "Kerjakan sepuluh soal persamaan kuadrat dengan rumus ABC. Tulis langkahnya, bukan hanya jawabannya." },
  t5: { instructions: "Buat presentasi tentang satu dampak kolonialisme yang masih terasa sampai sekarang. Cantumkan sumbernya." },
  t6: { instructions: "Rangkum Bab 1 tentang pendapatan nasional dalam satu sampai dua halaman dengan kalimatmu sendiri." },
};

export const exams: { date: string; title: string; when: string; subject: string; detail: string; icon: string; tone: Tone }[] = [
  { date: "2026-12-26", title: "Kuis Matematika Bab 3", when: "Sabtu, 26 Des, 09:00", subject: "Matematika", detail: "20 soal, 60 menit, lewat eLecta", icon: "\uF04C", tone: "purple" },
  { date: "2027-01-04", title: "Ujian Bahasa Inggris", when: "Senin, 4 Jan, 10:00", subject: "Bahasa Inggris", detail: "40 soal", icon: "\uE894", tone: "purple" },
  { date: "2027-01-06", title: "Praktik Pendidikan Agama", when: "Rabu, 6 Jan, 13:00", subject: "Pendidikan Agama", detail: "Lewat Teams", icon: "\uEAB2", tone: "green" },
];

export const grades = [
  { score: 88, title: "Presentasi Kolonialisme", note: "Bu Lina: alurnya jelas. Tambahkan sumber di slide 4." },
  { score: 92, title: "Teks Eksposisi", note: "Bu Sari: argumennya kuat, ejaan sudah rapi." },
  { score: 76, title: "Kuis Bab 2 Matematika", note: "Bu Rina: ulangi bagian gradien garis tegak lurus." },
];

export const examHistory = [
  { title: "Kuis Bab 2: Fungsi linear", subject: "Matematika", date: "5 Des 2026", score: 76, status: "Pembahasan tersedia" },
  { title: "Penilaian tengah semester", subject: "Bahasa Indonesia", date: "12 Okt 2026", score: 85, status: "Pembahasan tersedia" },
  { title: "Penilaian tengah semester", subject: "Pendidikan Pancasila", date: "13 Okt 2026", score: 81, status: "Pembahasan tersedia" },
];

/** Contoh "Hari ini", dipakai sebelum siswa mengunggah jadwal rombel. `online` memunculkan tombol Gabung. */
export const agenda: { time: string; title: string; detail: string; tone: Tone; online?: boolean }[] = [
  { time: "09:00", title: "Kelas Matematika", detail: "Teams, Bu Rina", tone: "blue", online: true },
  { time: "13:00", title: "Tulis esai Pancasila", detail: "Kumpul sebelum 23:59", tone: "orange" },
  { time: "15:30", title: "Belajar mandiri", detail: "Teks argumentasi", tone: "green" },
];
export const nextClasses = [
  { date: "2026-12-22", day: "Sel", title: "Bahasa Inggris", detail: "10:00, Teams" },
  { date: "2026-12-23", day: "Rab", title: "Sejarah Indonesia", detail: "09:00, Teams" },
];

export const announcements = [
  { title: "Jadwal ujian akhir semester sudah keluar", when: "Hari ini, 07:30" },
  { title: "Kelas Jumat, 25 Des diliburkan", when: "Kemarin" },
  { title: "Batas unggah portofolio: 31 Desember", when: "18 Des" },
];

export const activities = [
  { icon: "\uE86C", title: "Selesai: Jumlah dan hasil kali akar", when: "Kemarin, 20:14" },
  { icon: "\uF04C", title: "Latihan Rumus ABC, benar 8 dari 10", when: "Kemarin, 19:40" },
  { icon: "\uE745", title: "Catatan baru: Diskriminan", when: "Sabtu, 16:02" },
];

/** Mapel di kartu Progres belajar; angkanya dari `courses`. */
export const progressCards: { courseId: string; tone: Tone }[] = [
  { courseId: "mtk", tone: "blue" },
  { courseId: "bindo", tone: "orange" },
  { courseId: "ppkn", tone: "green" },
  { courseId: "bing", tone: "purple" },
];

/** Fitur yang ada di desain tapi halamannya belum dibuat → /segera-hadir/[slug]. */
export const comingSoon = [
  { slug: "materi", title: "Materi", icon: "\uE865", text: "Nanti materi bisa dipelajari langsung di sini. Sekarang materi resminya ada di eLecta." },
  { slug: "pengumuman", title: "Pengumuman", icon: "\uE7F4", text: "Nanti semua pengumuman dari Genju terkumpul di sini." },
  { slug: "laporan-mingguan", title: "Laporan mingguan", icon: "\uE885", text: "Nanti kamu bisa melihat rangkuman progres belajar tiap minggu." },
  { slug: "riwayat", title: "Riwayat belajar", icon: "\uE889", text: "Nanti semua aktivitas belajarmu tercatat di sini." },
  { slug: "study-timer", title: "Study timer", icon: "\uE425", text: "Nanti kamu bisa mengatur waktu fokus dan istirahat dari sini." },
  { slug: "rapor", title: "Unduh rapor", icon: "\uE885", text: "Nanti rapormu bisa diunduh dari sini. Nilai terbarumu sudah ada di Ujian & Tugas." },
  { slug: "lampiran", title: "Lampiran tugas", icon: "\uE226", text: "Nanti lampiran dari tutor bisa diunduh di sini. Sekarang filenya ada di eLecta." },
  { slug: "kalender", title: "Kalender", icon: "\uE878", text: "Nanti kelas, tugas, dan ujianmu per bulan tampil di sini. Kalender bulan ini ada di Beranda." },
];

export const quickAccess: { label: string; icon: string; href: string; external?: boolean }[] = [
  { label: "Apotik Belajar", icon: "\uE3F3", href: "/apotik-belajar" },
  { label: "Flashcard", icon: "\uE41D", href: "/apotik-belajar" },
  { label: "eLecta LMS", icon: "\uE80C", href: externalLinks[0].href, external: externalLinks[0].external },
  { label: "Teams", icon: "\uF233", href: TEAMS_URL, external: true },
  { label: "Study timer", icon: "\uE425", href: "/segera-hadir/study-timer" },
  { label: "Nilai & rapor", icon: "\uE885", href: "/ujian-tugas#nilai" },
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
