"use client";

import { useProfile } from "@/lib/profile";

/** Kelas siswa dari profil, mis. "kelas XII" atau "Paket C kelas XII". */
export default function StudentClass({ program = false }: { program?: boolean }) {
  const { profile } = useProfile();
  return (
    <>
      {program && `${profile.program.split(" · ")[0]} `}kelas {profile.kelas}
    </>
  );
}
