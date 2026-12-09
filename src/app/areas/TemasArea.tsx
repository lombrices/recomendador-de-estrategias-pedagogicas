"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { EtiquetaEntrevista } from "@/components/Practica";
import { NIVELES, plural, rutaFicha, rutaPractica } from "@/lib/catalogo";
import type { PracticaSinFichaItem, SubareaDetalle } from "@/lib/data";

import styles from "./areas.module.css";

/** Clave del tema "Sin subárea" en el acordeón (no choca con ids de SWEBOK). */
const SIN_SUBAREA = "-sin-subarea";

function badge(n: number) {
  return (
    <span className={styles.badge} data-vacio={n === 0}>
      {n ? `${n} ${plural(n, "práctica", "prácticas")}` : "Sin prácticas"}
    </span>
  );
}

function ListaSinFicha({ items }: { items: PracticaSinFichaItem[] }) {
  return (
    <div>
      <p className={`${styles.rotulo} ${styles.rotuloMarca}`}>Otras prácticas en esta área</p>
      <ul className={styles.fichas}>
        {items.map((p) => (
          <li key={p.id}>
            <Link href={rutaPractica(p.id)} className={styles.fichaLink}>
              <span className={styles.conEtiqueta}>
                <span className={styles.subrayado}>{p.nombre}</span>
                {p.entrevista && <EtiquetaEntrevista />}
              </span>
              <span className={styles.fichaN}>{NIVELES[p.nivel - 1]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Acordeón de subáreas: uno abierto a la vez. Al final, las prácticas del área sin subárea. */
export function TemasArea({ subs, sinSubarea, inicial }: { subs: SubareaDetalle[]; sinSubarea: PracticaSinFichaItem[]; inicial: string | null }) {
  const [abierta, setAbierta] = useState(inicial);

  function tema(id: string, cod: string, nombre: string, n: number, panel: ReactNode) {
    const open = abierta === id;
    const panelId = `tema-${id}`;
    return (
      <div key={id} className={styles.tema}>
        <button type="button" className={styles.temaBtn} aria-expanded={open} aria-controls={panelId} onClick={() => setAbierta(open ? null : id)}>
          <span aria-hidden="true" className={styles.chev} data-abierta={open}>
            ›
          </span>
          <span className={styles.temaCod}>{cod}</span>
          <span className={styles.temaNombre}>{nombre}</span>
          {badge(n)}
        </button>
        {open && (
          <div id={panelId} className={styles.temaPanel}>
            {panel}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.acordeon}>
      {subs.map((s) =>
        tema(
          s.id,
          s.cod,
          s.nombre,
          s.nPracticas,
          <>
            <p className={styles.temaDesc}>{s.desc}</p>
            {s.temas.length > 0 && (
              <div>
                <p className={styles.rotulo}>Incluye</p>
                <ul className={styles.chips}>
                  {s.temas.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {s.fichas.length > 0 && (
              <div>
                <p className={`${styles.rotulo} ${styles.rotuloMarca}`}>Técnicas con IA en este tema</p>
                <ul className={styles.fichas}>
                  {s.fichas.map((f) => (
                    <li key={f.tecnica}>
                      <Link href={rutaFicha(f)} className={styles.fichaLink}>
                        <span className={styles.subrayado}>{f.tecnicaNombre}</span>
                        <span className={styles.fichaN}>{f.n} prácticas</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {s.sinFicha.length > 0 && <ListaSinFicha items={s.sinFicha} />}
          </>,
        ),
      )}
      {sinSubarea.length > 0 &&
        tema(
          SIN_SUBAREA,
          "—",
          "Sin subárea",
          sinSubarea.length,
          <>
            <p className={styles.temaDesc}>Prácticas de esta área en las que la fuente no permite determinar la subárea.</p>
            <ListaSinFicha items={sinSubarea} />
          </>,
        )}
    </div>
  );
}
