import type { ParTexto } from "@/lib/types";

import styles from "./PasosTecnica.module.css";

/** Pasos numerados de una técnica, unidos por una línea vertical. */
export function PasosTecnica({ pasos, variante = "relleno" }: { pasos: ParTexto[]; variante?: "relleno" | "contorno" }) {
  return (
    <ol className={styles.lista}>
      {pasos.map(([nombre, texto], i) => (
        <li key={i} className={styles.paso}>
          <span className={styles.riel}>
            <span className={`${styles.num} ${styles[variante]}`}>{i + 1}</span>
            {i < pasos.length - 1 && <span aria-hidden="true" className={styles.linea} />}
          </span>
          <span className={styles.cuerpo}>
            <strong className={styles.nombre}>{nombre}</strong>
            <span className={styles.texto}>{texto}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
