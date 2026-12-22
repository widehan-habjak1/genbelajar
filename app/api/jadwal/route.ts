import { openai } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { z } from "zod";

// GenjuAI membaca isi Excel jadwal rombel (format eLecta / sekolah apa pun) → jadwal mingguan terstruktur.
const MODEL = process.env.OPENAI_SUMMARY_MODEL ?? process.env.OPENAI_MODEL ?? "gpt-6.3-astra";
const MAX_CHARS = 60_000;

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const schema = z.object({
  rombelOptions: z.array(z.string()).max(40).describe("semua nama rombel/kelas yang ada di file, mis. 'C121 REG-2026'; kosong bila file hanya untuk satu rombel"),
  rombel: z.string().nullable().describe("rombel yang jadwalnya diambil, atau null bila file tidak menyebut rombel"),
  entries: z
    .array(
      z.object({
        day: z.enum(DAYS),
        start: z.string().describe("jam mulai HH:MM 24 jam"),
        end: z.string().describe("jam selesai HH:MM 24 jam"),
        subject: z.string().describe("nama mata pelajaran lengkap, singkatan diperjelas (mis. MTK → Matematika, PAI → Pendidikan Agama)"),
        teacher: z.string().nullable(),
        room: z.string().nullable(),
      }),
    )
    .max(80),
  warning: z
    .string()
    .nullable()
    .describe("hanya bila ada data yang benar-benar meragukan/tidak terbaca (mis. sel bentrok); null untuk hal wajar seperti guru/ruang kosong atau hari yang lebih pendek"),
});

const rules = `Kamu adalah GenjuAI di aplikasi GenBelajar. Ubah isi file Excel jadwal pelajaran sekolah (sering dari eLecta) menjadi jadwal mingguan.
- File bisa berbentuk daftar (Hari | Jam | Mapel | Guru | Ruang) atau tabel grid (baris jam pelajaran × kolom hari/rombel). Sel gabungan bisa muncul sebagai sel kosong: isi dari sel di atasnya/kirinya.
- Bila ada beberapa rombel, isi rombelOptions dengan semuanya, lalu ambil jadwal untuk rombel yang diminta; jika tidak diminta, pilih yang paling cocok dengan kelas & program siswa.
- Gabungkan jam pelajaran berurutan dengan mapel yang sama menjadi satu entri. Abaikan istirahat, upacara, dan baris kosong.
- Untuk nama mapel, PAKAI nama dari "Daftar mapel siswa" bila maknanya sama (mis. PPKn → nama Pancasila di daftar, PAI → nama Agama di daftar). Nama baru hanya untuk mapel yang memang tidak ada di daftar.
- Jangan mengarang: hanya pakai data yang ada di file. Bila file bukan jadwal pelajaran, kembalikan entries kosong dan jelaskan di warning.`;

// Mode "names": tabel sudah dibaca kode; GenjuAI cukup merapikan nama mapel (PAdBP → Pendidikan Agama …).
const namesSchema = z.object({
  names: z.array(z.object({ raw: z.string(), name: z.string().describe("nama mapel lengkap, rapi (Title Case)") })),
});

async function tidyNames(raw: string[], subjects: string[], signal: AbortSignal) {
  const { output } = await generateText({
    model: openai(MODEL),
    instructions: `Kamu adalah GenjuAI. Rapikan nama mata pelajaran dari file jadwal sekolah/PKBM.
- Perjelas singkatan (PAdBP → Pendidikan Agama dan Budi Pekerti, B. INDO → Bahasa Indonesia, MTK → Matematika, TK. LANJUT → Tingkat Lanjut).
- PAKAI nama dari "Daftar mapel siswa" bila maknanya sama. Jangan menggabungkan dua mapel berbeda.
- Kembalikan satu item untuk setiap nama asli, raw persis sama dengan input.`,
    prompt: `Daftar mapel siswa: ${subjects.join(", ") || "-"}\n\nNama asli:\n${raw.map((r) => `- ${r}`).join("\n")}`,
    output: Output.object({ schema: namesSchema }),
    maxOutputTokens: 1500,
    abortSignal: signal,
  });
  const map: Record<string, string> = {};
  for (const { raw: r, name } of output.names) if (raw.includes(r) && name.trim()) map[r] = name.trim().slice(0, 60);
  return map;
}

type Body = { mode?: unknown; names?: unknown; fileName?: unknown; text?: unknown; rombel?: unknown; kelas?: unknown; program?: unknown; subjects?: unknown };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) return Response.json({ error: "OPENAI_API_KEY belum diatur." }, { status: 500 });

  const body = (await req.json().catch(() => ({}))) as Body;
  const subjectList = Array.isArray(body.subjects) ? body.subjects.slice(0, 30).map((x) => str(x, 50).trim()).filter(Boolean) : [];

  if (body.mode === "names") {
    const raw = Array.isArray(body.names) ? [...new Set(body.names.slice(0, 60).map((x) => str(x, 60).trim()).filter(Boolean))] : [];
    if (!raw.length) return Response.json({ map: {} });
    try {
      return Response.json({ map: await tidyNames(raw, subjectList, req.signal) });
    } catch (err) {
      console.error("[jadwal:names]", err);
      return Response.json({ error: "GenjuAI gagal merapikan nama mapel." }, { status: 502 });
    }
  }

  const text = str(body.text, MAX_CHARS).trim();
  if (!text) return Response.json({ error: "File jadwal kosong atau tidak terbaca." }, { status: 400 });
  const rombel = str(body.rombel, 40).trim();
  const subjects = subjectList;

  try {
    const { output } = await generateText({
      model: openai(MODEL),
      instructions: rules,
      prompt: `Siswa: kelas ${str(body.kelas, 6) || "?"}, program ${str(body.program, 60) || "?"}.
Daftar mapel siswa: ${subjects.join(", ") || "-"}
${rombel ? `Ambil jadwal untuk rombel: ${rombel}.` : "Rombel siswa belum dipilih."}
File: ${str(body.fileName, 120)}

${text}`,
      output: Output.object({ schema }),
      maxOutputTokens: 4000,
      abortSignal: req.signal,
    });

    const entries = output.entries
      .filter((e) => TIME.test(e.start) && TIME.test(e.end) && e.subject.trim())
      .map((e) => ({ ...e, subject: e.subject.trim(), teacher: e.teacher?.trim() || null, room: e.room?.trim() || null }))
      .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start));

    return Response.json({ rombel: output.rombel, rombelOptions: output.rombelOptions, entries, warning: output.warning });
  } catch (err) {
    console.error("[jadwal]", err);
    return Response.json({ error: "GenjuAI gagal membaca jadwal. Coba lagi sebentar lagi." }, { status: 502 });
  }
}
