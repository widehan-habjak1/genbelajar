import { openai } from "@ai-sdk/openai";
import { generateText, isStepCount, Output, type ModelMessage } from "ai";
import { z } from "zod";
import { courses, tasks } from "@/lib/data";
import { studentContext } from "@/lib/studentContext";

// AI perangkum di Beranda: ubah PDF / tugas / video YouTube / topik menjadi catatan materi.
const MODEL = process.env.OPENAI_SUMMARY_MODEL ?? process.env.OPENAI_MODEL ?? "gpt-6.3-astra";

const MAX_PDF_BYTES = 4 * 1024 * 1024; // batas body Vercel Functions 4,5 MB
const MAX_TEXT = 4000;
const MAX_PDF_CHARS = 100_000; // teks hasil ekstraksi pdf.js di browser

const courseIds = courses.map((c) => c.id) as [string, ...string[]];

const noteSchema = z.object({
  subject: z.enum(courseIds).describe("id mata pelajaran yang paling cocok"),
  title: z.string().describe("judul catatan, singkat (maks 6 kata)"),
  sections: z
    .array(
      z.object({
        heading: z.string().describe('subjudul bernomor, mis. "1. Pengertian"'),
        body: z.string().describe("isi ringkas 1–4 kalimat, bahasa siswa SMK"),
        formula: z.string().nullable().describe("rumus / skema singkat sebagai teks biasa, atau null"),
      }),
    )
    .min(2)
    .max(6),
  related: z.array(z.string()).max(4).describe("topik terkait untuk dipelajari berikutnya"),
});

const rules = `Kamu adalah perangkum materi di aplikasi GenBelajar. Ubah sumber yang diberikan menjadi catatan belajar yang rapi untuk siswa.
- Bahasa Indonesia yang jelas dan padat. Fokus pada konsep inti, definisi, rumus, dan contoh singkat.
- Rumus sebagai teks biasa (tanpa LaTeX). Jangan mengarang fakta yang tidak ada di sumber; bila sumber minim, tulis konsep umum topik tersebut sesuai kurikulum.
- Untuk tugas: buat catatan materi yang dibutuhkan untuk mengerjakannya, BUKAN jawaban tugasnya.
- Pilih "subject" sesuai daftar mata pelajaran siswa: ${courses.map((c) => `${c.id} = ${c.name}`).join(", ")}.`;

// Buang sitasi web search seperti "([youtube.com](https://…))" dan ubah [teks](url) jadi teks.
const clean = (t: string) =>
  t
    .replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, "")
    .replace(/\[([^\]]+)\]\((?:https?:)?[^)]*\)/g, "$1")
    .trim();

const fail = (error: string, status = 400) => Response.json({ error }, { status });

function youtubeId(raw: string) {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1, 12) || null;
    if (host === "youtube.com") return u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] ?? null;
  } catch {}
  return null;
}

async function youtubeInfo(id: string) {
  const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { title?: string; author_name?: string };
  return data.title ? { title: data.title, channel: data.author_name ?? "" } : null;
}

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) return fail("OPENAI_API_KEY belum diatur.", 500);

  const form = await req.formData();
  const mode = String(form.get("mode") ?? "teks");
  const text = String(form.get("text") ?? "").trim().slice(0, MAX_TEXT);
  const extra = text ? `\nPermintaan siswa: ${text}` : "";

  let content: Extract<ModelMessage, { role: "user" }>["content"];
  let source: string;
  let useWeb = false;

  const pdfText = String(form.get("pdfText") ?? "").trim().slice(0, MAX_PDF_CHARS);
  if (mode === "pdf" && pdfText) {
    const name = String(form.get("fileName") ?? "materi.pdf").slice(0, 120);
    const note = String(form.get("pdfNote") ?? "").slice(0, 60);
    content = `Rangkum materi dari teks PDF "${name}"${note ? ` (${note})` : ""} berikut menjadi catatan.${extra}\n\n<pdf>\n${pdfText}\n</pdf>`;
    source = `PDF: ${name}`;
  } else if (mode === "pdf") {
    const file = form.get("file");
    if (!(file instanceof File) || file.type !== "application/pdf") return fail("Pilih file PDF dulu.");
    if (file.size > MAX_PDF_BYTES) return fail("PDF terlalu besar (maks 4 MB).");
    content = [
      { type: "text", text: `Rangkum materi dari PDF terlampir menjadi catatan.${extra}` },
      { type: "file", data: new Uint8Array(await file.arrayBuffer()), mediaType: "application/pdf", filename: file.name },
    ];
    source = `PDF: ${file.name}`;
  } else if (mode === "tugas") {
    const task = tasks.find((t) => t.id === form.get("taskId"));
    if (!task) return fail("Pilih tugasnya dulu.");
    content = `Buat catatan materi untuk persiapan mengerjakan tugas "${task.title}" (${task.subject}, tenggat ${task.due}).${extra}`;
    source = `Tugas: ${task.title}`;
  } else if (mode === "youtube") {
    const id = youtubeId(String(form.get("url") ?? ""));
    if (!id) return fail("Link YouTube tidak valid.");
    const info = await youtubeInfo(id);
    if (!info) return fail("Video tidak ditemukan atau tidak bisa diakses.");
    content = `Rangkum materi dari video YouTube "${info.title}" (channel ${info.channel}, https://www.youtube.com/watch?v=${id}). Cari informasi tentang isi video ini di web, lalu buat catatan dari materinya.${extra}`;
    source = `YouTube: ${info.title}`;
    useWeb = true;
  } else {
    if (!text) return fail("Tulis topik yang mau dirangkum.");
    content = `Buat catatan rangkuman materi untuk permintaan berikut, sesuaikan dengan bab yang sedang dipelajari siswa: ${text}`;
    source = `Topik: ${text.slice(0, 60)}`;
  }

  try {
    const { output } = await generateText({
      model: openai(MODEL),
      instructions: `${rules}\n\n# Konteks siswa\n${studentContext(new Date())}`,
      messages: [{ role: "user", content }],
      output: Output.object({ schema: noteSchema }),
      ...(useWeb ? { tools: { web_search: openai.tools.webSearch({}) }, stopWhen: isStepCount(3) } : {}),
      maxOutputTokens: 1800,
      abortSignal: req.signal,
    });

    return Response.json({
      note: {
        folderId: output.subject,
        title: clean(output.title),
        source,
        sections: output.sections.map((s) => ({ heading: clean(s.heading), body: clean(s.body), ...(s.formula ? { formula: clean(s.formula) } : {}) })),
        related: output.related.map(clean),
      },
    });
  } catch (err) {
    console.error("[rangkum]", err);
    return fail("Gagal merangkum materi. Coba lagi sebentar lagi.", 502);
  }
}
