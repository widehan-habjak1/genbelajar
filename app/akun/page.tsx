import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/Topbar";
import ProfileView from "./ProfileView";

export const metadata: Metadata = { title: "Akun Siswa" };

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Akun Siswa" subtitle="Profilmu, gayamu. Atur sesukamu ✨" />
      <Suspense>
        <ProfileView />
      </Suspense>
    </>
  );
}
