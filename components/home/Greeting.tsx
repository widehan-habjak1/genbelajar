"use client";

import { useProfile } from "@/lib/profile";
import { useClientValue } from "@/lib/useClientValue";

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

/** Sapaan sesuai jam dan nama panggilan dari profil. */
export default function Greeting({ name: fallbackName }: { name: string }) {
  const greeting = useClientValue(() => greetingFor(new Date().getHours()), "Selamat datang");
  const { profile, hasStored } = useProfile();
  const name = hasStored ? profile.nickname || fallbackName : fallbackName;
  return (
    <>
      {greeting}, {name}.
    </>
  );
}
