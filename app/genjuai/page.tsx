import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/Topbar";
import JuiChat from "./JuiChat";

export const metadata: Metadata = { title: "GenjuAI · Tanya" };

export default function JuiPage() {
  return (
    <>
      <PageHeader title="GenjuAI" subtitle="Tanya jawab materi pelajaran, sesuai kelas dan tugasmu." />
      <Suspense>
        <JuiChat />
      </Suspense>
    </>
  );
}
