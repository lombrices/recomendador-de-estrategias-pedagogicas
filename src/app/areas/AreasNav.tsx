"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { rutaArea } from "@/lib/catalogo";
import type { AreaLista } from "@/lib/data";

import { AREA_POR_DEFECTO } from "./constantes";
import styles from "./areas.module.css";

export function AreasNav({ areas }: { areas: AreaLista[] }) {
  const params = useParams<{ id?: string }>();
  const actual = params.id ?? AREA_POR_DEFECTO;
  const max = Math.max(1, ...areas.map((a) => a.nPracticas));

  return (
    <nav aria-label="Áreas" className={`${styles.tarjeta} ${styles.nav}`}>
      <ol className={styles.navLista}>
        {areas.map((a) => (
          <li key={a.id}>
            <Link href={rutaArea(a.id)} scroll={false} aria-current={a.id === actual ? "page" : undefined} className={styles.navItem}>
              <span className={styles.navCap}>{a.cap}</span>
              <span className={styles.navTexto}>
                <span className={styles.navNombre}>{a.nombre}</span>
                <span aria-hidden="true" className={styles.navBarra}>
                  <span style={{ width: `${(a.nPracticas * 100) / max}%` }} />
                </span>
              </span>
              <span className={styles.navN} data-vacio={a.nPracticas === 0}>
                {a.nPracticas}
                <span className="visually-hidden"> prácticas con IA</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={styles.navPie}>El número indica cuántas prácticas con IA hay en cada área.</p>
    </nav>
  );
}
