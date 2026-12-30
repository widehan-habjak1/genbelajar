import { Fragment, type ReactNode } from "react";
import styles from "./RichText.module.css";

// Format ringan: baris baru, judul (#), **tebal**, `kode`, dan daftar. Cukup untuk jawaban Jui tanpa library markdown.
function inline(line: string): ReactNode[] {
  return line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((chunk, i) => {
    if (chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4) return <strong key={i}>{chunk.slice(2, -2)}</strong>;
    if (chunk.startsWith("`") && chunk.endsWith("`") && chunk.length > 2) return <code key={i} className={styles.code}>{chunk.slice(1, -1)}</code>;
    return chunk;
  });
}

export default function RichText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l));
  return (
    <>
      {lines.map((line, i) => {
        const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
        return (
          <Fragment key={i}>
            {heading ? <strong className={styles.heading}>{inline(heading[1].replace(/\*\*/g, ""))}</strong> : inline(line.replace(/^\s*[-*]\s+/, "• "))}
            {i < lines.length - 1 && <br />}
          </Fragment>
        );
      })}
    </>
  );
}
