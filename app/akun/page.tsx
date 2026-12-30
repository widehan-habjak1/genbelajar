import type { Metadata } from "next";
import { Suspense } from "react";
import PageShell from "@/components/PageShell";
import ProfileView from "./ProfileView";

export const metadata: Metadata = { title: "Akun Siswa" };

export default function AccountPage() {
  return (
    <PageShell title="Akun Siswa" subtitle="Profilmu, gayamu. Atur sesukamu.">
      <Suspense>
        <ProfileView />
      </Suspense>
    </PageShell>
  );
}
