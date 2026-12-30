import type { Metadata } from "next";
import { Suspense } from "react";
import PageShell from "@/components/PageShell";
import JuiChat from "./JuiChat";

export const metadata: Metadata = { title: "GenjuAI · Tanya" };

export default function JuiPage() {
  return (
    <PageShell title="GenjuAI" subtitle="Tanya jawab materi pelajaran, sesuai kelas dan tugasmu." jui={false}>
      <Suspense>
        <JuiChat />
      </Suspense>
    </PageShell>
  );
}
