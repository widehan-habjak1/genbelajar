"use client";

/** Batas teks yang dikirim ke GenjuAI. */
const MAX_CHARS = 60_000;

const pad = (n: number) => String(n).padStart(2, "0");

/** Sel Excel → teks. Jam (Date tahun 1899/1900 atau pecahan hari) jadi HH:MM. */
function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    if (v.getUTCFullYear() <= 1900) return `${pad(v.getUTCHours())}:${pad(v.getUTCMinutes())}`;
    return v.toISOString().slice(0, 10);
  }
  if (typeof v === "number" && v > 0 && v < 1) {
    const mins = Math.round(v * 24 * 60);
    return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
  }
  return String(v).replace(/\s+/g, " ").trim();
}

function rowsToText(rows: unknown[][]) {
  return rows
    .map((r) => {
      const cells = r.map(cellText);
      while (cells.length && !cells[cells.length - 1]) cells.pop();
      return cells.join(" | ");
    })
    .filter((line) => line.replace(/[|\s]/g, ""))
    .join("\n");
}

export type Sheet = { name: string; rows: unknown[][] };

/** Baca file jadwal (.xlsx / .csv) di browser → baris mentah per sheet. */
export async function readSheets(file: File): Promise<Sheet[]> {
  let sheets: Sheet[];
  if (/\.csv$/i.test(file.name) || file.type === "text/csv") {
    const raw = await file.text();
    const sep = raw.split("\n")[0]?.includes(";") ? ";" : ",";
    sheets = [{ name: file.name, rows: raw.split(/\r?\n/).map((l) => l.split(sep)) }];
  } else {
    const { default: readXlsxFile } = await import("read-excel-file/browser");
    const all = await readXlsxFile(file);
    sheets = all.map((s) => ({ name: s.sheet, rows: s.data }));
  }
  return sheets;
}

/** Sheet → teks per sheet untuk GenjuAI (dipakai bila format tabel tidak dikenali). */
export function sheetsToText(sheets: Sheet[]) {
  const text = sheets
    .map((s) => ({ name: s.name, body: rowsToText(s.rows) }))
    .filter((s) => s.body)
    .map((s) => `### Sheet: ${s.name}\n${s.body}`)
    .join("\n\n");

  return { text: text.slice(0, MAX_CHARS), truncated: text.length > MAX_CHARS };
}
