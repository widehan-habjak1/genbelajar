import type { Metadata } from "next";
import { PageHeader } from "@/components/Topbar";
import CoursesView from "./CoursesView";

export const metadata: Metadata = { title: "Mata Pelajaran" };

export default function CoursesPage() {
  return (
    <>
      <PageHeader title="Mata Pelajaran" subtitle="Pilih pelajaran dan lanjutkan progres belajarmu." />
      <CoursesView />
    </>
  );
}
