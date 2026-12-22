"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { integrationItems, navItems } from "@/lib/data";
import { useStoredState } from "@/lib/useStoredState";
import { useProfile } from "@/lib/profile";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useProfile();
  const [collapsed, setCollapsed] = useStoredState("sidebar-collapsed", false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className={styles.wrap} data-collapsed={collapsed}>
      <aside className={styles.sidebar} aria-label="Navigasi utama">
        <Link href="/" className={styles.brand} title="Ke Beranda">
          <span className={styles.logo}>
            <Image src="/figma/logo.png" alt="" width={77} height={77} priority />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>GenBelajar</span>
            <span className={styles.brandTag}>Tempat belajarnya Genju.</span>
          </span>
        </Link>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.item}
              aria-current={isActive(item.href) ? "page" : undefined}
              title={collapsed ? item.label : undefined}
            >
              <span className={styles.iconBox}>
                <Icon code={item.icon} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </Link>
          ))}
          {integrationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.item} ${styles.integration}`}
              aria-current={isActive(item.href) ? "page" : undefined}
              title={collapsed ? item.label : undefined}
            >
              <span className={styles.iconBox}>
                <Icon code={item.icon} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <Link
          href="/akun"
          className={styles.avatar}
          aria-label="Akun Siswa"
          aria-current={isActive("/akun") ? "page" : undefined}
        >
          {profile.avatar ? <span className={styles.avatarEmoji}>{profile.avatar}</span> : <Icon code={"\uE853"} size={26} />}
        </Link>
      </aside>

      <button
        type="button"
        className={styles.collapse}
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
        aria-expanded={!collapsed}
      >
        <span className={styles.collapseInner}>
          <Icon code={"\uE5CB"} size={22} />
        </span>
      </button>
    </div>
  );
}
