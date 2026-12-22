/**
 * Parser jadwal berbentuk tabel (mis. Excel jadwal PKBM/eLecta):
 *   BULAN/MINGGU | HARI | TANGGAL | THN | JAM | KELAS | MAPEL | TUTOR | ROOM
 * Header boleh dua baris (sel gabungan), sel kosong di bawahnya mewarisi nilai di atas,
 * dan tahun yang salah ketik diabaikan (pakai tahun mayoritas + urutan bulan).
 * Bila tabel tidak dikenali → null, dan GenjuAI yang membaca file-nya.
 */

export const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

export type ParsedEntry = {
  date: string | null; // YYYY-MM-DD
  day: string; // Senin…Sabtu
  start: string; // HH:MM
  end: string;
  subject: string; // apa adanya dari file
  teacher: string | null;
  room: string | null;
  kelas: string | null;
};

export type ParsedTable = { title: string | null; entries: ParsedEntry[]; kelasCodes: string[] };

const MONTHS: Record<string, number> = {
  JAN: 1, JANUARI: 1, FEB: 2, FEBRUARI: 2, MAR: 3, MARET: 3, APR: 4, APRIL: 4, MEI: 5, JUN: 6, JUNI: 6, JUL: 7, JULI: 7,
  AGU: 8, AGT: 8, AGS: 8, AGUSTUS: 8, SEP: 9, SEPT: 9, SEPTEMBER: 9, OKT: 10, OKTOBER: 10, NOV: 11, NOVEMBER: 11, DES: 12, DESEMBER: 12,
};

const COLS: Record<string, string[]> = {
  day: ["HARI"],
  date: ["TANGGAL", "TGL"],
  year: ["THN", "TAHUN"],
  time: ["JAM", "WAKTU", "PUKUL"],
  kelas: ["KELAS", "ROMBEL", "ROMBONGANBELAJAR"],
  subject: ["MAPEL", "MATAPELAJARAN", "PELAJARAN"],
  teacher: ["TUTOR", "GURU", "PENGAJAR", "PENGAMPU"],
  room: ["ROOM", "RUANG", "RUANGAN", "TEMPAT", "MEDIA"],
};

const norm = (v: unknown) => String(v ?? "").toUpperCase().replace(/[^A-Z]/g, "");
const text = (v: unknown) => (v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v).replace(/\s+/g, " ").trim());
const pad = (n: number) => String(n).padStart(2, "0");

function findHeader(rows: unknown[][]) {
  for (let i = 0; i < Math.min(rows.length, 40); i++) {
    const width = Math.max(rows[i]?.length ?? 0, rows[i + 1]?.length ?? 0);
    // Header dua baris: nilai baris bawah menimpa baris atas (mis. "W A K T U" → "HARI", "JAM").
    for (const twoRows of [true, false]) {
      const names = Array.from({ length: width }, (_, c) => (twoRows ? norm(rows[i + 1]?.[c]) : "") || norm(rows[i]?.[c]));
      const col: Partial<Record<keyof typeof COLS, number>> = {};
      for (const [key, aliases] of Object.entries(COLS) as [keyof typeof COLS, string[]][]) {
        for (const alias of aliases) {
          const idx = names.indexOf(alias);
          if (idx >= 0 && col[key] === undefined) col[key] = idx;
        }
      }
      if (col.day !== undefined && col.subject !== undefined && col.time !== undefined) return { col, start: i + (twoRows ? 2 : 1) };
    }
  }
  return null;
}

function parseTime(raw: string) {
  const m = raw.match(/(\d{1,2})[.:](\d{2})\s*(?:-|–|s\.?d\.?|sampai)\s*(\d{1,2})[.:](\d{2})/i);
  if (!m) return null;
  return { start: `${pad(+m[1])}:${m[2]}`, end: `${pad(+m[3])}:${m[4]}` };
}

function parseDayMonth(raw: unknown): { d: number; m: number; y?: number } | null {
  if (raw instanceof Date) return { d: raw.getUTCDate(), m: raw.getUTCMonth() + 1, y: raw.getUTCFullYear() };
  const s = text(raw).toUpperCase();
  const m = s.match(/(\d{1,2})\s*[- /]?\s*([A-Z]+)\.?(?:\s*(\d{4}))?/);
  if (m && MONTHS[m[2]]) return { d: +m[1], m: MONTHS[m[2]], y: m[3] ? +m[3] : undefined };
  const n = s.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (n) return { d: +n[1], m: +n[2], y: n[3].length === 2 ? 2000 + +n[3] : +n[3] };
  return null;
}

function normDay(raw: string) {
  const k = norm(raw);
  return DAY_NAMES.find((d) => norm(d) === k) ?? null;
}

/** Coba baca satu sheet sebagai tabel jadwal. */
export function parseScheduleSheet(rows: unknown[][]): ParsedTable | null {
  const h = findHeader(rows);
  if (!h) return null;
  const { col } = h;
  const at = (r: unknown[], key: keyof typeof COLS) => (col[key] === undefined ? "" : text(r[col[key]!]));

  // Tahun mayoritas dari kolom THN (mengabaikan salah ketik), atau dari judul (mis. "PERIODE ... 2026").
  const years = rows.slice(h.start).map((r) => +at(r, "year")).filter((y) => y > 2000 && y < 2100);
  const titleText = rows.slice(0, h.start).map((r) => r.map(text).join(" ")).join(" ");
  const counts = new Map<number, number>();
  years.forEach((y) => counts.set(y, (counts.get(y) ?? 0) + 1));
  let year = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? +(titleText.match(/20\d\d/)?.[0] ?? new Date().getFullYear());

  const entries: ParsedEntry[] = [];
  let lastMonth = 0;
  let carryDay = "";
  let carryDate: ParsedEntry["date"] = null;
  for (const r of rows.slice(h.start)) {
    const subject = at(r, "subject");
    const time = parseTime(at(r, "time"));
    const dayRaw = at(r, "day");
    const dm = col.date !== undefined ? parseDayMonth(r[col.date]) : null;
    if (dayRaw) carryDay = dayRaw;
    if (dm) {
      // Urutan bulan mundur jauh (Des → Jan) berarti pindah tahun.
      if (dm.y && dm.y === year) lastMonth = dm.m;
      else {
        if (lastMonth && dm.m < lastMonth - 6) year += 1;
        lastMonth = dm.m;
      }
      carryDate = `${year}-${pad(dm.m)}-${pad(dm.d)}`;
    } else if (dayRaw) carryDate = null;
    if (!subject || !time || /^(istirahat|ishoma|libur|upacara)$/i.test(subject)) continue;

    const day = carryDate ? DAY_NAMES[new Date(`${carryDate}T00:00:00Z`).getUTCDay()] : normDay(carryDay);
    if (!day || day === "Minggu") continue;
    entries.push({
      date: carryDate,
      day,
      ...time,
      subject,
      teacher: at(r, "teacher") || null,
      room: at(r, "room") || null,
      kelas: at(r, "kelas") || null,
    });
  }
  if (entries.length < 2) return null;

  const title = rows
    .slice(0, h.start)
    .map((r) => r.map(text).filter(Boolean).join(" "))
    .find((l) => /jadwal/i.test(l)) ?? null;
  return { title, entries, kelasCodes: [...new Set(entries.map((e) => e.kelas).filter((k): k is string => !!k))] };
}

/* ---------- Rombel / kelas ---------- */

/** "C121 REG&HST-2026" → ["C121 REG-2026", "C121 HST-2026"]. */
export function expandKelas(code: string): string[] {
  const m = code.match(/^(.*?)([A-Z0-9]+(?:\s*&\s*[A-Z0-9]+)+)(.*)$/i);
  if (!m) return [code];
  return m[2].split(/\s*&\s*/).map((part) => `${m[1]}${part}${m[3]}`);
}

/** Kode yang berlaku untuk semua siswa (mis. "PAKET C", "SEMUA"). */
const isGeneral = (code: string, options: string[]) => !options.includes(code) && !expandKelas(code).some((c) => options.includes(c));

/** Pilihan rombel: kode spesifik (sudah dipecah), tanpa kode umum seperti "PAKET C". */
export function kelasOptions(codes: string[]) {
  const specific = codes.filter((c) => /\d/.test(c));
  return [...new Set(specific.flatMap(expandKelas))].sort();
}

/** Ambil sesi untuk rombel terpilih: kode yang cocok + sesi gabungan + sesi umum. */
export function filterForKelas(entries: ParsedEntry[], selected: string | null, options: string[]) {
  if (!selected) return entries;
  return entries.filter((e) => !e.kelas || expandKelas(e.kelas).includes(selected) || isGeneral(e.kelas, options));
}

/** Tebak rombel dari program siswa (mis. "Paket C · HST" → kode yang memuat HST). */
export function guessKelas(options: string[], program: string): string | null {
  if (options.length <= 1) return options[0] ?? null;
  const words = program.toUpperCase().split(/[^A-Z0-9]+/).filter((w) => w.length >= 3);
  // Cocok bila kata program diawali token kode (REGULER ↔ REG) atau sebaliknya.
  const hit = (o: string) => o.toUpperCase().split(/[^A-Z0-9]+/).some((t) => t.length >= 3 && words.some((w) => w.startsWith(t) || t.startsWith(w)));
  return options.find(hit) ?? options.find((o) => /REG/i.test(o)) ?? options[0];
}
