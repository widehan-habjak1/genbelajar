import type { Metadata } from "next";
import { PageHeader } from "@/components/Topbar";
import SettingsView from "./SettingsView";

export const metadata: Metadata = { title: "Pengaturan" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan" subtitle="Atur preferensi, notifikasi, dan tampilan GenBelajar." />
      <SettingsView />
    </>
  );
}
