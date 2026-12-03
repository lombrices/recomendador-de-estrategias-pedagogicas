"use client";

import Link from "next/link";
import { useState } from "react";

import { rutaFicha } from "@/lib/catalogo";
import type { SubareaDetalle } from "@/lib/data";

import styles from "./areas.module.css";

/** Acordeón de subáreas: uno abierto a la vez. */
export function TemasArea({ subs, inicial }: { subs: SubareaDetalle[]; inicial: string | null }) {
  const [abierta, setAbierta] = useState(inicial);

  return (
    <div className={styles.acordeon}>
      {subs.map((s) => {
        const open = abierta === s.id;
        const panelId = `tema-${s.id}`;
        return (
          <div key={s.id} className={styles.tema}>
            <button
              type="button"
              className={styles.temaBtn}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setAbierta(open ? null : s.id)}
            >
              <span aria-hidden="true" className={styles.chev} data-abierta={open}>
                ›
              </span>
              <span className={styles.temaCod}>{s.cod}</span>
              <span className={styles.temaNombre}>{s.nombre}</span>
              <span className={styles.badge} data-vacio={s.nPracticas === 0}>
                {s.nPracticas ? `${s.nPracticas} prácticas` : "Sin prácticas"}
              </span>
            </button>
            {open && (
              <div id={panelId} className={styles.temaPanel}>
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
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
