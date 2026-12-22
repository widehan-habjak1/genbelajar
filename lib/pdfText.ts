"use client";

/** Batas teks yang dikirim ke server (±25 rb token). */
export const MAX_PDF_TEXT = 100_000;

/**
 * Ambil teks PDF langsung di browser, jadi PDF besar tidak perlu diunggah
 * (body request Vercel dibatasi 4,5 MB). Hasil kosong berarti PDF hasil scan.
 */
export async function extractPdfText(file: File, onPage?: (page: number, total: number) => void, maxChars = MAX_PDF_TEXT) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await task.promise;
  const totalPages = pdf.numPages;
  let text = "";
  let pages = 0;
  let chars = 0; // teks asli, tanpa penanda halaman
  try {
    for (let i = 1; i <= totalPages && text.length < maxChars; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const line = content.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("");
      text += `\n--- Halaman ${i} ---\n${line.replace(/[ \t]+/g, " ").trim()}`;
      chars += line.trim().length;
      pages = i;
      onPage?.(i, totalPages);
    }
  } finally {
    await task.destroy();
  }
  return { text: text.trim().slice(0, maxChars), chars, pages, totalPages };
}
