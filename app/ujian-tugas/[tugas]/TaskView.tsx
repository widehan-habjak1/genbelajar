"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import JuiAsk from "@/components/JuiAsk";
import SectionHeader from "@/components/SectionHeader";
import { taskDetails } from "@/lib/data";
import { useTasks } from "@/lib/tasks";
import SubmitCard from "./SubmitCard";
import styles from "./page.module.css";
import { useWork } from "./useWork";

const order = (i: number) => ({ ["--i" as string]: i });
const uploadedLabel = { file: "File diunggah", drive: "Link diisi", link: "Link diisi", text: "Jawaban ditulis" };

type Step = { label: string; detail: string; state: "done" | "running" | "todo" };

export default function TaskView({ taskId }: { taskId: string }) {
  const task = useTasks().find((t) => t.id === taskId)!;
  const detail = taskDetails[task.id];
  const work = useWork(task.id);

  const sent = task.status === "terkumpul";
  const score = sent ? task.sent?.score : undefined;
  const steps: Step[] = [
    { label: "Tugas dibuka", detail: detail.opened ?? "Sudah", state: "done" },
    {
      label: sent ? "Jawaban siap" : uploadedLabel[work.method],
      detail: sent || work.state === "ready" ? "Selesai" : work.state === "running" ? "Sedang berjalan" : "Belum",
      state: sent || work.state === "ready" ? "done" : work.state === "running" ? "running" : "todo",
    },
    { label: "Dikumpulkan", detail: (sent && task.sent?.at?.replace(/^h/, "H")) || "Belum", state: sent ? "done" : "todo" },
    { label: "Dinilai tutor", detail: score ? `Nilai ${score}` : "Belum", state: score ? "done" : "todo" },
  ];

  const about = `tugas "${task.title}" (${task.subject}). Instruksinya: ${detail.instructions}`;
  const asks = [
    { label: "Bantu buat kerangka", question: `Bantu buat kerangka untuk ${about}` },
    { label: "Jelaskan instruksinya", question: `Jelaskan dengan bahasa sederhana ${about}` },
    ...(detail.words
      ? [{ label: "Cek jumlah kata", question: `Bantu cek jumlah kata esaiku. Batasnya ${detail.words[0]} sampai ${detail.words[1]} kata. Minta aku menempelkan esainya dulu.` }]
      : []),
  ];

  return (
    <div className={styles.layout}>
      <div className={styles.column}>
        <section className={`card ${styles.card} reveal`} style={order(1)} aria-labelledby="instruction-title">
          <SectionHeader id="instruction-title" title="Instruksi" />
          <p className={styles.instructions}>{detail.instructions}</p>
          {detail.attachments && (
            <ul className={styles.attachments}>
              {detail.attachments.map((a) => {
                const inside = (
                  <>
                    <span className={styles.attachmentIcon}>
                      <Icon code={a.icon} size={20} />
                    </span>
                    <span className={styles.attachmentText}>
                      <strong>{a.name}</strong>
                      <span>{a.size}</span>
                    </span>
                    <Icon code={"\uF090"} size={22} className={styles.download} />
                  </>
                );
                return (
                  <li key={a.name}>
                    {a.href ? (
                      <a href={a.href} download className={styles.attachment}>
                        {inside}
                      </a>
                    ) : (
                      <Link href="/segera-hadir/lampiran" className={styles.attachment}>
                        {inside}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <SubmitCard task={task} work={work} words={detail.words} />
      </div>

      <div className={styles.column}>
        <section className={`card ${styles.card} reveal`} style={order(3)} aria-labelledby="status-title">
          <SectionHeader id="status-title" title="Status" />
          <ol className={styles.steps}>
            {steps.map((s) => (
              <li key={s.label} data-state={s.state}>
                <span className={styles.node}>{s.state !== "todo" && <Icon key={s.state} code={s.state === "done" ? "\uE5CA" : "\uEA5B"} size={16} />}</span>
                <span className={styles.stepText}>
                  <strong>{s.label}</strong>
                  <span>{s.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {!sent && <JuiAsk order={4} text={detail.jui ?? "Mau dibantu menyusun kerangkanya, atau dijelaskan dulu instruksinya?"} asks={asks} />}
      </div>
    </div>
  );
}
