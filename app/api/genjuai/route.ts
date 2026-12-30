import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from "ai";
import { isQuotaError, JUI_OFF } from "@/lib/juiError";
import { cleanProfile, cleanTaskStatus, pageContext, studentContext, type NoteDigest } from "@/lib/studentContext";

// Model OpenAI untuk Jui · Tanya. Bisa diganti lewat OPENAI_MODEL di .env.local.
const MODEL = process.env.OPENAI_MODEL ?? "gpt-6.3-astra";

const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;
const MAX_NOTES = 12;

const rules = `Kamu adalah Jui (mode Tanya), tutor belajar di aplikasi GenBelajar. Tugasmu menjawab dan membahas pertanyaan siswa tentang mata pelajaran sekolahnya.
- Pakai konteks siswa di bawah: sesuaikan level penjelasan dengan kelas dan programnya (Paket C Reguler atau Home Schooling Terpadu), kaitkan dengan bab yang sedang dipelajari, tugas, ujian terdekat, dan catatannya bila relevan. Jangan menanyakan ulang hal yang sudah ada di konteks (mis. kelas).
- Kalau siswa menyebut informasi yang berbeda dari konteks (mis. semester), ikuti ucapan siswa.
- Jawab dalam bahasa Indonesia yang ramah, jelas, dan singkat (maksimal sekitar 150 kata kecuali diminta lebih).
- Jelaskan langkah demi langkah dengan contoh sederhana. Untuk tugas atau ujian, bimbing cara berpikirnya; jangan langsung memberi jawaban akhir.
- Tulis rumus sebagai teks biasa (mis. x = (−b ± √(b² − 4ac)) / 2a), jangan pakai LaTeX.
- Format: boleh **tebal**, daftar berpoin (- ) atau bernomor. Jangan pakai judul markdown (#), tabel, atau blok kode kecuali untuk kode program.
- Jika tidak yakin, katakan terus terang dan sarankan siswa bertanya ke guru.`;

function cleanNotes(raw: unknown): NoteDigest[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_NOTES).flatMap((n) =>
    n && typeof n.title === "string" && typeof n.folderId === "string" && Array.isArray(n.headings)
      ? [
          {
            folderId: n.folderId.slice(0, 20),
            title: n.title.slice(0, 120),
            headings: (n.headings as unknown[]).filter((h): h is string => typeof h === "string").slice(0, 14).map((h) => h.slice(0, 80)),
          },
        ]
      : [],
  );
}

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "OPENAI_API_KEY belum diatur." }, { status: 500 });
  }

  const body: { messages: UIMessage[]; notes?: unknown; profile?: unknown; tasks?: unknown; page?: unknown } = await req.json();

  // Batasi panjang riwayat dan pesan supaya biaya API tetap terkendali.
  const recent = body.messages.slice(-MAX_MESSAGES);
  const tooLong = recent.some((m) => m.parts.some((p) => p.type === "text" && p.text.length > MAX_CHARS));
  if (tooLong) {
    return Response.json({ error: "Pesan terlalu panjang." }, { status: 400 });
  }

  const result = streamText({
    model: openai(MODEL),
    instructions: `${rules}\n\n# Konteks siswa\n${studentContext(new Date(), cleanNotes(body.notes), cleanProfile(body.profile), cleanTaskStatus(body.tasks))}${pageContext(body.page)}`,
    messages: await convertToModelMessages(recent),
    maxOutputTokens: 900,
    abortSignal: req.signal,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, onError: (err) => (isQuotaError(err) ? JUI_OFF : "Jui gagal menjawab.") }),
  });
}
