import type { Metadata } from "next";
import { PageHeader } from "@/components/Topbar";
import PlannerView from "./PlannerView";

export const metadata: Metadata = { title: "Ujian & Tugas" };

export default function PlannerPage() {
  return (
    <>
      <PageHeader title="Ujian & Tugas" subtitle="Pantau jadwal ujian, deadline, dan status pengumpulan." />
      <PlannerView />
    </>
  );
}
