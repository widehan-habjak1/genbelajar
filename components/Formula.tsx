"use client";

import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useStoredState } from "@/lib/useStoredState";
import styles from "./Formula.module.css";

type Props = { plain: string; latex?: string; alt?: boolean };

// Baris ganda (\\) di luar environment dibungkus "gathered" supaya rata tengah per baris.
const ENVIRONMENT = /\\begin\{(\w+\*?)\}[\s\S]*?\\end\{\1\}/g;
const wrap = (tex: string) => (tex.replace(ENVIRONMENT, "").includes("\\\\") ? `\\begin{gathered}${tex}\\end{gathered}` : tex);

/** Kotak rumus di Catatan Materi: tampilan LaTeX (KaTeX) dengan tombol ke versi teks biasa. */
export default function Formula({ plain, latex, alt }: Props) {
  // Pilihan tampilan berlaku untuk semua rumus dan diingat antar kunjungan.
  const [view, setView] = useStoredState<"latex" | "plain">("formula-view", "latex");
  const html = useMemo(() => {
    if (!latex) return null;
    try {
      return katex.renderToString(wrap(latex), { displayMode: true, throwOnError: true, output: "htmlAndMathml" });
    } catch {
      return null; // LaTeX tidak valid → pakai teks biasa saja
    }
  }, [latex]);

  const showLatex = !!html && view === "latex";

  return (
    <div className={styles.box} data-alt={alt || undefined}>
      {html && (
        <div className={styles.switch} role="group" aria-label="Tampilan rumus">
          <button type="button" aria-pressed={view === "latex"} onClick={() => setView("latex")}>
            LaTeX
          </button>
          <button type="button" aria-pressed={view === "plain"} onClick={() => setView("plain")}>
            Teks biasa
          </button>
        </div>
      )}
      {showLatex ? (
        <div key="latex" className={styles.tex} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div key="plain" className={styles.plain} data-long={plain.length > 40 || undefined}>
          {plain}
        </div>
      )}
    </div>
  );
}
