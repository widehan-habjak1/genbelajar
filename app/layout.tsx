import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Onboarding from "@/components/profile/Onboarding";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Judul dan angka besar
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

// cover + env(safe-area-inset-*) supaya navigasi bawah di ponsel tidak tertutup home indicator.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffc21b" };

export const metadata: Metadata = {
  title: {
    default: "GenBelajar — Tempat belajarnya Genju",
    template: "%s · GenBelajar",
  },
  description: "Ruang belajar siswa: materi, tugas, catatan, dan GenjuAI dalam satu tempat.",
  applicationName: "GenBelajar",
  openGraph: { type: "website", locale: "id_ID", siteName: "GenBelajar" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`}>
      <head>
        {/* Ikon di desain Figma memakai Material Icons Round */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/icon?family=Material+Icons+Round&display=block" />
      </head>
      <body>
        <div className="app">
          <Sidebar />
          <main className="main">{children}</main>
        </div>
        <Onboarding />
      </body>
    </html>
  );
}
