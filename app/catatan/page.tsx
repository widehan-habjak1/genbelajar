import type { Metadata } from "next";
import { Suspense } from "react";
import PageShell from "@/components/PageShell";
import NotesView from "./NotesView";

export const metadata: Metadata = { title: "Catatan Materi" };

export default function NotesPage() {
  return (
    <PageShell title="Catatan Materi" subtitle="Simpan, susun, dan kembangkan catatan pelajaranmu.">
      <Suspense>
        <NotesView />
      </Suspense>
    </PageShell>
  );
}
