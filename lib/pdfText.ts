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

const READ_CHUNK = 1024 * 1024;
const WHOLE_FILE = 32 * 1024 * 1024; // sampai ukuran ini file dibaca utuh; di atasnya sepotong-sepotong

export type PdfProgress = { page: number; total: number; photo?: boolean };

/** Muat pdf.js lebih awal supaya PDF langsung diproses begitu dikirim. */
export async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  return pdfjs;
}

async function photograph(pdf: PDFDocumentProxy, number: number, side: number, canvas: HTMLCanvasElement) {
  const page = await pdf.getPage(number);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: side / Math.max(base.width, base.height) });
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  // "print" tidak menunggu requestAnimationFrame, jadi tetap jalan saat siswa pindah tab.
  await page.render({ canvas, viewport, intent: "print" }).promise;
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.6));
  page.cleanup();
  return blob;
}

async function renderPages(pdf: PDFDocumentProxy, pages: number[], onProgress?: (p: PdfProgress) => void, signal?: AbortSignal) {
  const side = imageSide(pages.length);
  const queue = pages.slice(0, MAX_IMAGES);
  const canvas = document.createElement("canvas");
  const images: PageImage[] = [];
  let bytes = 0;
  try {
    for (const [i, number] of queue.entries()) {
      signal?.throwIfAborted();
      const blob = await photograph(pdf, number, side, canvas);
      onProgress?.({ page: i + 1, total: queue.length, photo: true });
      if (!blob) continue;
      if (bytes + blob.size > MAX_IMAGE_BYTES) break;
      bytes += blob.size;
      images.push({ page: number, blob });
    }
    return images;
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function pageText(pdf: PDFDocumentProxy, number: number) {
  const page = await pdf.getPage(number);
  const content = await page.getTextContent();
  const line = content.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("");
  page.cleanup();
  return line.replace(/[ \t]+/g, " ").trim();
}

/** Susun file bertahap ke satu buffer, supaya file ratusan MB tidak tersalin dua kali di memori. */
async function readWhole(file: File) {
  const data = new Uint8Array(file.size);
  for (let at = 0; at < file.size; at += WHOLE_FILE) {
    data.set(new Uint8Array(await file.slice(at, at + WHOLE_FILE).arrayBuffer()), at);
  }
  return data;
}

/**
 * Buka PDF besar dengan hanya membaca bagian yang dibutuhkan. Hasilnya null kalau
 * pdf.js meminta potongan raksasa (struktur PDF rusak), jadi file harus dibaca utuh.
 */
async function withRange<T>(pdfjs: Awaited<ReturnType<typeof loadPdfjs>>, file: File, read: (pdf: PDFDocumentProxy) => Promise<T>) {
  let stop: (reason: "whole" | Error) => void = () => {};
  const stopped = new Promise<"whole">((resolve, reject) => {
    stop = (reason) => (reason === "whole" ? resolve(reason) : reject(reason));
  });
  class FileRange extends pdfjs.PDFDataRangeTransport {
    requestDataRange(begin: number, end: number) {
      if (end - begin > WHOLE_FILE) return stop("whole");
      file
        .slice(begin, end)
        .arrayBuffer()
        .then((buf) => this.onDataRange(begin, new Uint8Array(buf)))
        .catch(stop);
    }
  }
  const task = pdfjs.getDocument({
    range: new FileRange(file.size, null),
    rangeChunkSize: READ_CHUNK,
    disableAutoFetch: true,
    disableStream: true,
  });
  try {
    const result = await Promise.race([task.promise.then(read), stopped]);
    return result === "whole" ? null : (result as T);
  } finally {
    await task.destroy();
  }
}

/**
 * Baca PDF langsung di browser, jadi PDF besar tidak perlu diunggah
 * (body request Vercel dibatasi 4,5 MB). File dibaca sepotong-sepotong, jadi
 * ukurannya tidak dibatasi. Halaman yang teksnya sedikit difoto, karena isi
 * slide sering berupa gambar.
 */
export async function extractPdf(file: File, onProgress?: (p: PdfProgress) => void, signal?: AbortSignal, maxChars = MAX_PDF_TEXT) {
  const pdfjs = await loadPdfjs();

  const read = async (pdf: PDFDocumentProxy) => {
    const totalPages = pdf.numPages;
    let text = "";
    let pages = 0;
    const sparse: number[] = [];
    while (pages < totalPages && text.length < maxChars) {
      signal?.throwIfAborted();
      const body = await pageText(pdf, ++pages);
      text += `\n--- Halaman ${pages} ---\n${body}`;
      if (body.length < FEW_CHARS) sparse.push(pages);
      onProgress?.({ page: pages, total: totalPages });
    }
    const images = await renderPages(pdf, sparse, onProgress, signal);
    return { text: text.trim().slice(0, maxChars), pages, totalPages, images, unseen: sparse.length - images.length };
  };

  if (file.size > WHOLE_FILE) {
    const result = await withRange(pdfjs, file, read);
    if (result) return result;
  }
  const task = pdfjs.getDocument({ data: await readWhole(file) });
  try {
    return await read(await task.promise);
  } finally {
    await task.destroy();
  }
}
