import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import CoursesView from "./CoursesView";

export const metadata: Metadata = { title: "Mata Pelajaran" };

export default function CoursesPage() {
  return (
    <PageShell title="Mata Pelajaran" subtitle="Pilih pelajaran dan lanjutkan progres belajarmu.">
      <CoursesView />
    </PageShell>
  );
}
