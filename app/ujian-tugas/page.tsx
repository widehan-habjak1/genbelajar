import type { Metadata } from "next";
import PlannerView from "./PlannerView";

export const metadata: Metadata = { title: "Ujian & Tugas" };

export default function PlannerPage() {
  return <PlannerView />;
}
