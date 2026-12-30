import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import PlannerView from "./PlannerView";

export const metadata: Metadata = { title: "Ujian & Tugas" };

export default function PlannerPage() {
  return (
    <PageShell title="Ujian & Tugas" subtitle="Pantau jadwal ujian, deadline, dan status pengumpulan.">
      <PlannerView />
    </PageShell>
  );
}
