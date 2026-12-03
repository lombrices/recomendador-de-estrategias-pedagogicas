"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "./Logo";
import styles from "./SiteHeader.module.css";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/mapa", label: "Mapa de prácticas" },
  { href: "/tecnicas", label: "Técnicas didácticas" },
  { href: "/areas", label: "Áreas de SWEBOK" },
] as const;

function esActual(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" aria-label="Didáctica con IA, inicio" className={styles.brand}>
          <Logo />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Didáctica con IA</span>
            <span className={styles.brandTag}>Prácticas para enseñar Ingeniería de Software</span>
          </span>
        </Link>
        <nav aria-label="Principal" className={styles.nav}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={esActual(pathname, item.href) ? "page" : undefined}
              className={styles.link}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
