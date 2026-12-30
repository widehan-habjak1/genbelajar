"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";

/** Batas teks yang dikirim ke server (±25 rb token). */
export const MAX_PDF_TEXT = 100_000;

/** Halaman dengan teks sesedikit ini biasanya slide yang isinya gambar, jadi ikut dikirim sebagai foto. */
const FEW_CHARS = 250;
const MAX_IMAGES = 40;
const MAX_IMAGE_BYTES = 3.4 * 1024 * 1024; // sisakan ruang untuk teks; batas body Vercel 4,5 MB

export type PageImage = { page: number; blob: Blob };

/** Makin banyak halaman yang difoto, makin kecil ukurannya supaya semuanya muat. */
const imageSide = (count: number) => (count <= 14 ? 1600 : count <= 26 ? 1300 : 1000);

async function renderPages(pdf: PDFDocumentProxy, pages: number[]) {
  const side = imageSide(pages.length);
  const images: PageImage[] = [];
  let bytes = 0;
  const canvas = document.createElement("canvas");
  for (const number of pages.slice(0, MAX_IMAGES)) {
    const page = await pdf.getPage(number);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: side / Math.max(base.width, base.height) });
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    // "print" tidak menunggu requestAnimationFrame, jadi tetap jalan saat siswa pindah tab.
    await page.render({ canvas, viewport, intent: "print" }).promise;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.6));
    page.cleanup();
    if (!blob) continue;
    if (bytes + blob.size > MAX_IMAGE_BYTES) break;
    bytes += blob.size;
    images.push({ page: number, blob });
  }
  canvas.width = canvas.height = 0;
  return images;
}

/**
 * Baca PDF langsung di browser, jadi PDF besar tidak perlu diunggah
 * (body request Vercel dibatasi 4,5 MB). Halaman yang teksnya sedikit
 * difoto, karena isi slide sering berupa gambar.
 */
export async function extractPdf(file: File, onPage?: (page: number, total: number) => void, maxChars = MAX_PDF_TEXT) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await task.promise;
  const totalPages = pdf.numPages;
  let text = "";
  let pages = 0;
  const sparse: number[] = [];
  try {
    for (let i = 1; i <= totalPages && text.length < maxChars; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const line = content.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("");
      const body = line.replace(/[ \t]+/g, " ").trim();
      text += `\n--- Halaman ${i} ---\n${body}`;
      if (body.length < FEW_CHARS) sparse.push(i);
      pages = i;
      onPage?.(i, totalPages);
    }
    const images = await renderPages(pdf, sparse);
    return { text: text.trim().slice(0, maxChars), pages, totalPages, images, unseen: sparse.length - images.length };
  } finally {
    await task.destroy();
  }
}
