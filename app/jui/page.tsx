import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/Topbar";
import JuiChat from "./JuiChat";

export const metadata: Metadata = { title: "Jui AI" };

export default function JuiPage() {
  return (
    <>
      <PageHeader title="Jui AI" subtitle="Asisten belajar pribadi untuk membantu memahami materi." />
      <Suspense>
        <JuiChat />
      </Suspense>
    </>
  );
}
