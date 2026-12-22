import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/Topbar";
import NotesView from "./NotesView";

export const metadata: Metadata = { title: "Catatan Materi" };

export default function NotesPage() {
  return (
    <>
      <PageHeader title="Catatan Materi" subtitle="Simpan, susun, dan kembangkan catatan pelajaranmu." />
      <Suspense>
        <NotesView />
      </Suspense>
    </>
  );
}
