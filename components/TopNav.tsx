"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Icon from "./Icon";
import { externalLinks, navItems, notifications, student } from "@/lib/data";
import { useProfile } from "@/lib/profile";
import styles from "./TopNav.module.css";

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/** Tombol bulat yang membuka panel kecil. Tutup lewat klik di luar, Esc, atau pindah halaman. */
function PopButton({
  label,
  className,
  trigger,
  children,
}: {
  label: string;
  className: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btnRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className={styles.popWrap}
      ref={boxRef}
      onBlur={(e) => {
        // Fokus keyboard keluar dari panel → tutup.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button ref={btnRef} type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {trigger}
      </button>
      {open && <div className={styles.popover}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

/** Menu utama dengan pil aktif yang meluncur dari menu sebelumnya (250 ms, hanya transform). */
function MainMenu({ pathname }: { pathname: string }) {
  const pillRef = useRef<HTMLSpanElement>(null);
  const lastRect = useRef<{ left: number; width: number } | null>(null);
  const active = navItems.find((n) => isActive(pathname, n.href))?.href;

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const link = pill?.parentElement;
    if (!pill || !link) {
      lastRect.current = null;
      return;
    }
    const now = { left: link.offsetLeft, width: link.offsetWidth };
    const from = lastRect.current;
    lastRect.current = now;
    if (!from || !from.width || !now.width || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const slide = pill.animate(
      [{ transform: `translateX(${from.left - now.left}px) scaleX(${from.width / now.width})` }, { transform: "none" }],
      { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => slide.cancel();
  }, [active]);

  return (
    <nav className={styles.menu} aria-label="Navigasi utama">
      {navItems.map((n) => (
        <Link key={n.href} href={n.href} className={styles.menuItem} aria-current={n.href === active ? "page" : undefined}>
          {n.href === active && <span key={n.href} ref={pillRef} className={styles.pill} aria-hidden="true" />}
          <span className={styles.menuLabel}>{n.label}</span>
        </Link>
      ))}
    </nav>
  );
}

function ExternalLink({ link, className, onClick }: { link: (typeof externalLinks)[number]; className: string; onClick?: () => void }) {
  const body = (
    <>
      {link.label}
      <Icon code={"\uF1E1"} size={15} />
    </>
  );
  return link.external ? (
    <a href={link.href} target="_blank" rel="noreferrer" className={className} onClick={onClick}>
      {body}
      <span className="sr-only"> (buka di tab baru)</span>
    </a>
  ) : (
    <Link href={link.href} className={className} onClick={onClick}>
      {body}
    </Link>
  );
}

export default function TopNav() {
  const pathname = usePathname();
  const { profile, hasStored } = useProfile();
  const onAccount = pathname.startsWith("/akun") || pathname.startsWith("/pengaturan");
  const name = (hasStored && (profile.nickname || profile.name)) || student.firstName;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" className={styles.brand} aria-label="GenBelajar, ke Beranda">
            <Image src="/figma/logo.png" alt="" width={44} height={44} priority />
            <span>GenBelajar</span>
          </Link>

          <MainMenu pathname={pathname} />

          <div className={styles.actions}>
            {externalLinks.map((l) => (
              <ExternalLink key={l.label} link={l} className={styles.extLink} />
            ))}

            <PopButton label="Cari" className={styles.round} trigger={<Icon code={"\uE8B6"} size={20} />}>
              {() => (
                <>
                  <p className={styles.popTitle}>Cari</p>
                  <p className={styles.popText}>Pencarian materi, tugas, dan catatan segera hadir.</p>
                </>
              )}
            </PopButton>

            <PopButton label="Notifikasi" className={styles.round} trigger={<Icon code={"\uE7F4"} size={20} />}>
              {() => (
                <>
                  <p className={styles.popTitle}>Notifikasi</p>
                  <ul className={styles.popList}>
                    {notifications.map((n) => (
                      <li key={n.text} className={styles.popRow}>
                        <Icon code={n.icon} size={20} />
                        {n.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </PopButton>

            <PopButton
              label="Menu akun"
              className={`${styles.round} ${styles.avatar} ${onAccount ? styles.avatarActive : ""}`}
              trigger={profile.avatar ? <span className={styles.emoji}>{profile.avatar}</span> : name.charAt(0).toUpperCase()}
            >
              {(close) => (
                <nav aria-label="Akun dan lainnya">
                  <p className={styles.popTitle}>{name}</p>
                  <Link href="/akun" className={styles.popRow} onClick={close} aria-current={pathname.startsWith("/akun") ? "page" : undefined}>
                    <Icon code={"\uE853"} size={20} /> Akun Siswa
                  </Link>
                  <Link href="/pengaturan" className={styles.popRow} onClick={close} aria-current={pathname.startsWith("/pengaturan") ? "page" : undefined}>
                    <Icon code={"\uE8B8"} size={20} /> Pengaturan
                  </Link>
                  {/* Menu yang tidak muat di layar kecil */}
                  {navItems
                    .filter((n) => !n.mobile)
                    .map((n) => (
                      <Link key={n.href} href={n.href} className={`${styles.popRow} ${styles.onlyMobile}`} onClick={close} aria-current={isActive(pathname, n.href) ? "page" : undefined}>
                        <Icon code={n.icon} size={20} /> {n.label}
                      </Link>
                    ))}
                  <div className={styles.onlyNarrow}>
                    {externalLinks.map((l) => (
                      <ExternalLink key={l.label} link={l} className={styles.popRow} onClick={close} />
                    ))}
                  </div>
                </nav>
              )}
            </PopButton>
          </div>
        </div>
      </header>

      <nav className={styles.bottom} aria-label="Navigasi bawah">
        {navItems
          .filter((n) => n.mobile)
          .map((n) => (
            <Link key={n.href} href={n.href} className={styles.bottomItem} aria-current={isActive(pathname, n.href) ? "page" : undefined}>
              <span className={styles.bottomIcon}>
                <Icon code={n.icon} size={22} />
              </span>
              {n.mobile}
            </Link>
          ))}
      </nav>
    </>
  );
}
