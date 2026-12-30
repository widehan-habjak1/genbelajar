import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import SettingsView from "./SettingsView";

export const metadata: Metadata = { title: "Pengaturan" };

export default function SettingsPage() {
  return (
    <PageShell title="Pengaturan" subtitle="Atur preferensi, notifikasi, dan tampilan GenBelajar.">
      <SettingsView />
    </PageShell>
  );
}
