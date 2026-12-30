import { openai } from "@ai-sdk/openai";
import { isStepCount, Output, streamText, type ModelMessage } from "ai";
import { z } from "zod";
import { courses, tasks } from "@/lib/data";
import { isQuotaError, JUI_OFF } from "@/lib/juiError";
import { cleanProfile, studentContext } from "@/lib/studentContext";

// Jui · Rangkum di Beranda (pasangan Jui · Tanya di /genjuai): ubah PDF / tugas / video YouTube / topik menjadi catatan materi.
// Respons berupa NDJSON supaya Beranda bisa menampilkan prosesnya secara langsung:
//   {t:"stage",stage:"search"|"write"} · {t:"partial",title,headings} · {t:"done",note} · {t:"error",error}
const MODEL = process.env.OPENAI_SUMMARY_MODEL ?? process.env.OPENAI_MODEL ?? "gpt-6.3-astra";

const MAX_PDF_BYTES = 4 * 1024 * 1024; // batas body Vercel Functions 4,5 MB
const MAX_TEXT = 4000;
const MAX_SECTIONS = 14; // cukup untuk satu bab buku; kalau terlalu kecil, bagian akhir dokumen hilang
const MAX_PDF_CHARS = 100_000; // teks hasil ekstraksi pdf.js di browser
const MAX_PDF_IMAGES = 40; // foto halaman yang isinya gambar (lib/pdfText.ts)

// Nama lain yang sering dipakai untuk mapel yang sudah ada.
const ALIASES: Record<string, string> = {
  ppkn: "ppkn", pkn: "ppkn", pancasila: "ppkn", kewarganegaraan: "ppkn",
  agama: "agama", pai: "agama", "pendidikan agama islam": "agama",
  "bahasa inggris": "bing", inggris: "bing", english: "bing",
  "bahasa indonesia": "bindo", indonesia: "bindo",
  informatika: "info", tik: "info", "ilmu komputer": "info", pemrograman: "info",
  matematika: "mtk", mtk: "mtk",
  sejarah: "mapel-sejarah",
};

/** Petakan nama mapel dari AI ke folder: mapel siswa bila cocok, selain itu folder baru "mapel-<slug>". */
function folderFor(subject: string) {
  const name = subject.replace(/\s+/g, " ").trim().slice(0, 40) || "Lainnya";
  const key = name.toLowerCase();
  const course = courses.find((c) => c.name.toLowerCase() === key) ?? courses.find((c) => c.id === ALIASES[key]);
  if (course) return { folderId: course.id, folderName: course.name };
  const slug = key.normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "lainnya";
  return { folderId: `mapel-${slug}`, folderName: name.replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase()) };
}

const noteSchema = z.object({
  subject: z
    .string()
    .describe("nama mata pelajaran materi ini, mis. Matematika, Fisika, Kimia, Biologi, Sejarah, Ekonomi; pakai nama persis dari daftar mapel siswa bila cocok"),
  title: z.string().describe("judul catatan, singkat (maks 6 kata), tanpa nama mapel"),
  sections: z
    .array(
      z.object({
        heading: z.string().describe('subjudul bernomor, mis. "1. Pengertian"'),
        body: z.string().describe("isi ringkas 1–4 kalimat, bahasa siswa SMA/Paket C"),
        formula: z
          .object({
            latex: z
              .string()
              .describe("rumus dalam LaTeX tanpa $; pisahkan baris dengan \\\\; kata-kata dalam \\text{}"),
            plain: z.string().describe("rumus yang sama sebagai teks biasa (Unicode, mis. v = λ × f), baris dipisah \\n"),
          })
          .nullable()
          .describe("rumus / skema inti bagian ini, atau null bila tidak ada"),
      }),
    )
    .min(2)
    .max(MAX_SECTIONS),
  related: z.array(z.string()).max(5).describe("5 nama topik terkait untuk dipelajari berikutnya, masing-masing maks 6 kata"),
});

const rules = `Kamu adalah Jui (mode Rangkum), perangkum materi di aplikasi GenBelajar. Ubah sumber yang diberikan menjadi catatan belajar yang rapi untuk siswa.
- Bahasa Indonesia yang jelas dan padat. Fokus pada konsep inti, definisi, rumus, dan contoh singkat.
- Tulis setiap rumus dua kali: LaTeX (formula.latex) dan teks biasa (formula.plain). Keterangan variabel boleh ikut sebagai baris tambahan. Jangan mengarang fakta yang tidak ada di sumber; bila sumber minim, tulis konsep umum topik tersebut sesuai kurikulum.
- Untuk PDF: rangkum SELURUH dokumen dari halaman pertama sampai terakhir. Sebelum menulis, daftar dulu semua subbab dan tujuan pembelajarannya, lalu bagi rata ke paling banyak ${MAX_SECTIONS} bagian; gabungkan subbab yang berdekatan bila perlu. Dokumen pendek cukup beberapa bagian. Topik yang ada di dokumen harus dirangkum, jangan cuma disebut di "related".
- Untuk PDF berisi kumpulan soal: rangkum konsep dan rumus yang dibutuhkan semua soal, bukan jawabannya.
- Lewati doa pembuka, identitas tutor, tata tertib, dan penutup.
- Untuk tugas: buat catatan materi yang dibutuhkan untuk mengerjakannya, BUKAN jawaban tugasnya.
- "subject" = nama mata pelajaran materinya. Pakai nama dari daftar mapel siswa bila cocok (${courses.map((c) => c.name).join(", ")}); bila tidak cocok (mis. Kimia, Biologi, Geografi), tulis nama mapel yang tepat, jangan dipaksakan ke mapel lain.`;

// Buang sitasi web search seperti "([youtube.com](https://…))" dan ubah [teks](url) jadi teks.
const clean = (t: string) =>
  t
    .replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, "")
    .replace(/\[([^\]]+)\]\((?:https?:)?[^)]*\)/g, "$1")
    .trim();

/** Model kadang menempelkan teks rusak di item terakhir daftar, jadi minta 5, buang yang tidak wajar, pakai 3 pertama. */
const cleanRelated = (items: string[]) =>
  items.slice(0, 4).map(clean).filter((t) => t.length > 0 && t.length <= 70 && !/[*_{}<>\[\]|\\]|\.json/i.test(t) && t.split("(").length === t.split(")").length).slice(0, 3);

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
  const profile = (() => {
    try {
      return cleanProfile(JSON.parse(String(form.get("profile") ?? "null")));
    } catch {
      return null;
    }
  })();

  let content: Extract<ModelMessage, { role: "user" }>["content"];
  let source: string;
  let useWeb = false;

  const pdfText = String(form.get("pdfText") ?? "").trim().slice(0, MAX_PDF_CHARS);
  if (mode === "pdf" && pdfText) {
    const name = String(form.get("fileName") ?? "materi.pdf").slice(0, 120);
    const note = String(form.get("pdfNote") ?? "").slice(0, 60);
    const images = form
      .getAll("pdfImage")
      .filter((f): f is File => f instanceof File && f.type === "image/jpeg")
      .slice(0, MAX_PDF_IMAGES);
    if (images.reduce((sum, f) => sum + f.size, 0) > MAX_PDF_BYTES) return fail("Gambar di PDF ini terlalu besar. Coba unggah per bab.");
    const seen = images.length
      ? "\nHalaman yang teksnya sedikit dilampirkan sebagai gambar. Baca juga tulisan, tabel, rumus, dan diagram di gambarnya, lalu rangkum bersama teksnya."
      : "";
    content = [
      {
        type: "text",
        text: `Rangkum materi dari teks PDF "${name}"${note ? ` (${note})` : ""} berikut menjadi catatan.${seen}${extra}\n\n<pdf>\n${pdfText}\n</pdf>`,
      },
    ];
    for (const image of images) {
      content.push(
        { type: "text", text: `Gambar halaman ${parseInt(image.name, 10) || "?"}:` },
        { type: "file", data: new Uint8Array(await image.arrayBuffer()), mediaType: "image/jpeg" },
      );
    }
    source = `PDF: ${name}${note ? ` (${note})` : ""}`;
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

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: object) => controller.enqueue(enc.encode(JSON.stringify(event) + "\n"));
      let searched = false;
      let quota = false;
      try {
        const result = streamText({
          model: openai(MODEL),
          instructions: `${rules}\n\n# Konteks siswa\n${studentContext(new Date(), [], profile)}`,
          messages: [{ role: "user", content }],
          output: Output.object({ schema: noteSchema }),
          ...(useWeb ? { tools: { web_search: openai.tools.webSearch({}) }, stopWhen: isStepCount(3) } : {}),
          maxOutputTokens: 9000,
          abortSignal: req.signal,
          onChunk: ({ chunk }) => {
            if (!searched && chunk.type === "tool-call") {
              searched = true;
              send({ t: "stage", stage: "search" });
            }
          },
          onError: ({ error }) => {
            quota ||= isQuotaError(error);
            console.error("[rangkum]", error);
          },
        });

        let last = "";
        let writing = false;
        for await (const partial of result.partialOutputStream) {
          const headings = (partial.sections ?? []).map((s) => clean(s?.heading ?? "")).filter(Boolean);
          const snapshot = { t: "partial", title: clean(partial.title ?? ""), headings };
          const key = JSON.stringify(snapshot);
          if (key === last) continue;
          if (!writing) {
            writing = true;
            send({ t: "stage", stage: "write" });
          }
          last = key;
          send(snapshot);
        }

        const output = await result.output;
        send({
          t: "done",
          note: {
            ...folderFor(output.subject),
            title: clean(output.title),
            source,
            sections: output.sections.map((s) => ({
              heading: clean(s.heading),
              body: clean(s.body),
              ...(s.formula ? { formula: clean(s.formula.plain), formulaLatex: s.formula.latex.trim() } : {}),
            })),
            related: cleanRelated(output.related),
          },
        });
      } catch (err) {
        console.error("[rangkum]", err);
        send({ t: "error", error: quota || isQuotaError(err) ? JUI_OFF : "Gagal merangkum materi. Coba lagi sebentar lagi." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
