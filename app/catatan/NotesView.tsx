"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import { courses, noteFolders, type NoteSection } from "@/lib/data";
import { useSavedNotes, type SavedNote } from "@/lib/notes";
import styles from "./page.module.css";
import Formula from "@/components/Formula";

const toolbar = [
  { icon: "\uE238", label: "Tebal", cmd: "bold" },
  { icon: "\uE23F", label: "Miring", cmd: "italic" },
  { icon: "\uE241", label: "Daftar berpoin", cmd: "insertUnorderedList" },
  { icon: "\uE6B1", label: "Daftar centang", cmd: null },
  { icon: "\uE3F4", label: "Sisipkan gambar", cmd: null },
  { icon: "\uE157", label: "Sisipkan tautan", cmd: null },
];

const assistantTools = [
  { icon: "\uF071", label: "Ringkas catatan" },
  { icon: "\uF04C", label: "Buat latihan soal" },
  { icon: "\uE8CE", label: "Periksa tulisan" },
  { icon: "\uE598", label: "Simpan favorit" },
];

type ViewNote = { key: string; title: string; edited: string; sections: NoteSection[]; related: string[]; source?: string; saved?: SavedNote };

const staticNote = (folderId: string): ViewNote | null => {
  const f = noteFolders.find((n) => n.id === folderId);
  return f ? { key: `static-${f.id}`, ...f.note } : null;
};
const savedView = (n: SavedNote): ViewNote => ({ key: n.id, title: n.title, edited: n.edited, sections: n.sections, related: n.related, source: n.source, saved: n });

/** Folder otomatis untuk catatan AI yang mapelnya belum punya folder bawaan (mis. Fisika). */
function autoFolders(saved: SavedNote[]) {
  const out = new Map<string, { id: string; name: string; count: number }>();
  for (const n of saved) {
    if (noteFolders.some((f) => f.id === n.folderId) || out.has(n.folderId)) continue;
    const name = courses.find((c) => c.id === n.folderId)?.name ?? n.folderName ?? "Lainnya";
    out.set(n.folderId, { id: n.folderId, name, count: 0 });
  }
  return [...out.values()];
}

export default function NotesView() {
  const router = useRouter();
  const params = useSearchParams();
  const { notes: saved, removeNote } = useSavedNotes();
  const [pick, setPick] = useState<{ folder: string; note: string | null } | null>(null);
  const [extra, setExtra] = useState<Record<string, NoteSection[]>>({});
  const [newFolders, setNewFolders] = useState<{ id: string; name: string }[]>([]);

  // Folder bawaan + folder mata pelajaran yang baru punya catatan dari AI + folder buatan pengguna.
  const folders = [
    ...noteFolders.map(({ id, name, count }) => ({ id, name, count })),
    ...autoFolders(saved),
    ...newFolders.map((f) => ({ ...f, count: 0 })),
  ].map((f) => ({ ...f, count: f.count + saved.filter((n) => n.folderId === f.id).length }));

  const notesIn = (folderId: string): ViewNote[] => {
    const base = staticNote(folderId);
    return [...saved.filter((n) => n.folderId === folderId).map(savedView), ...(base ? [base] : [])];
  };

  // Pilihan aktif: klik pengguna > ?note= dari Beranda > folder pertama.
  const requested = saved.find((n) => n.id === params.get("note"));
  const sel = pick ?? (requested ? { folder: requested.folderId, note: requested.id } : { folder: noteFolders[0].id, note: null });
  const folderList = notesIn(sel.folder);
  const note = folderList.find((n) => n.key === sel.note) ?? folderList[0] ?? staticNote(noteFolders[0].id)!;
  const folderName = folders.find((f) => f.id === sel.folder)?.name ?? "Catatan";
  const sections = [...note.sections, ...(extra[note.key] ?? [])];

  const addSection = () =>
    setExtra((prev) => ({
      ...prev,
      [note.key]: [...(prev[note.key] ?? []), { heading: `${sections.length + 1}. Bagian baru`, body: "Tulis catatanmu di sini…" }],
    }));

  const addFolder = () => {
    const n = folders.length + 1;
    setNewFolders((f) => [...f, { id: `new-${n}`, name: `Folder ${n}` }]);
  };

  const remove = (n: SavedNote) => {
    if (!window.confirm(`Hapus catatan "${n.title}"?`)) return;
    removeNote(n.id);
    setPick({ folder: n.folderId, note: null });
    if (params.get("note") === n.id) router.replace("/catatan");
  };

  return (
    <div className={styles.layout}>
      <nav className={`card ${styles.folders} reveal`} style={{ ["--i" as string]: 1 }} aria-labelledby="folders-title">
        <h2 id="folders-title" className="title-sm">
          Folder catatan
        </h2>
        <button type="button" className={`btn btn-soft ${styles.newFolder}`} onClick={addFolder}>
          <Icon code={"\uE2CC"} size={18} /> Folder baru
        </button>
        <ul className={styles.folderList}>
          {folders.map((f) => {
            const list = notesIn(f.id);
            const active = sel.folder === f.id;
            return (
              <li key={f.id} className={f.id.startsWith("new-") || f.id.startsWith("mapel-") ? "reveal" : undefined}>
                <button
                  type="button"
                  className={styles.folder}
                  aria-current={active ? "true" : undefined}
                  disabled={list.length === 0}
                  onClick={() => setPick({ folder: f.id, note: null })}
                >
                  <Icon code={"\uE2C7"} size={18} className={styles.folderIcon} />
                  <span className={styles.folderName}>{f.name}</span>
                  <span className={styles.folderCount}>{f.count}</span>
                </button>
                {active && list.length > 1 && (
                  <ul className={styles.noteList}>
                    {list.map((n) => (
                      <li key={n.key}>
                        <button type="button" className={styles.noteItem} aria-current={n.key === note.key ? "true" : undefined} onClick={() => setPick({ folder: f.id, note: n.key })}>
                          {n.saved && <Icon code={"\uE65F"} size={13} className={styles.aiMark} />}
                          <span>{n.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <article className={`card ${styles.editor} reveal`} style={{ ["--i" as string]: 2 }} key={note.key}>
        <p className={styles.crumb}>
          {folderName}
          <span aria-hidden="true">/</span>
          {note.title}
        </p>
        <h2 className={styles.noteTitle} contentEditable suppressContentEditableWarning spellCheck={false}>
          {note.title}
        </h2>
        <p className={styles.edited}>{note.edited}</p>
        {note.saved && (
          <div className={styles.aiSource}>
            <span>
              <Icon code={"\uE65F"} size={14} /> Dirangkum GenjuAI · {note.source}
            </span>
            <button type="button" className={styles.deleteNote} onClick={() => remove(note.saved!)}>
              <Icon code={"\uE872"} size={15} /> Hapus
            </button>
          </div>
        )}

        <div className={styles.toolbar} role="toolbar" aria-label="Format teks">
          {toolbar.map((t) => (
            <button
              key={t.label}
              type="button"
              className={styles.tool}
              aria-label={t.label}
              title={t.label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => t.cmd && document.execCommand(t.cmd)}
            >
              <Icon code={t.icon} size={19} />
            </button>
          ))}
        </div>
        <hr className="divider" />

        <div className={styles.body}>
          {sections.map((s, i) => (
            <section key={`${note.key}-${i}`} className={`${styles.section} reveal`} style={{ ["--i" as string]: i }}>
              <h3 contentEditable suppressContentEditableWarning className={styles.sectionHead}>
                {s.heading}
              </h3>
              <p contentEditable suppressContentEditableWarning className={styles.sectionBody}>
                {s.body}
              </p>
              {s.formula && <Formula plain={s.formula} latex={s.formulaLatex} alt={i % 2 === 1} />}
            </section>
          ))}
        </div>

        <button type="button" className={`btn btn-amber ${styles.add}`} onClick={addSection}>
          <Icon code={"\uE145"} size={18} /> Tambah bagian
        </button>
      </article>

      <aside className={`card ${styles.assistant} reveal`} style={{ ["--i" as string]: 3 }} aria-labelledby="assist-title">
        <h2 id="assist-title" className={styles.assistTitle}>
          GenjuAI Note Assistant
        </h2>
        <ul className={styles.assistTools}>
          {assistantTools.map((t) => (
            <li key={t.label}>
              <Link href={`/genjuai?q=${encodeURIComponent(`${t.label}: ${note.title}`)}`} className={styles.assistTool}>
                <Icon code={t.icon} size={20} />
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
        {note.related.length > 0 && (
          <div className={styles.related}>
            <h3 className={styles.relatedTitle}>Catatan terkait</h3>
            <ul>
              {note.related.map((r) => (
                <li key={r}>
                  <Icon code={"\uE873"} size={16} /> {r}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
