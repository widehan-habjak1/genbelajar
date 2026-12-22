import { initialsOf, THEMES, type Profile } from "@/lib/profile";
import styles from "./profile.module.css";

/** Avatar stiker: emoji pilihan siswa, atau inisial di atas gradien tema. */
export default function Avatar({ profile, size = 56, className = "" }: { profile: Pick<Profile, "avatar" | "name" | "theme">; size?: number; className?: string }) {
  const t = THEMES[profile.theme];
  return (
    <span
      className={`${styles.avatar} ${className}`}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: profile.avatar ? size * 0.52 : size * 0.36,
        background: "#fff",
        color: t.ink,
        boxShadow: `0 0 0 3px ${t.via}, 0 8px 20px rgb(14 41 79 / 0.18)`,
      }}
    >
      {profile.avatar || initialsOf(profile.name)}
    </span>
  );
}
