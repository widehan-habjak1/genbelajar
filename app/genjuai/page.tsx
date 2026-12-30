import type { Metadata } from "next";
import { Suspense } from "react";
import PageShell from "@/components/PageShell";
import JuiChat from "./JuiChat";

export const metadata: Metadata = { title: "Jui" };

export default function JuiPage() {
  return (
    <PageShell title="Jui" subtitle="Asisten belajarmu. Jui tahu materi, tugas, dan jadwalmu di GenBelajar." jui={false}>
      <Suspense>
        <JuiChat />
      </Suspense>
    </PageShell>
  );
}
