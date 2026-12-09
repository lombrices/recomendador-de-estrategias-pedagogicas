import styles from "./Cargando.module.css";

/** Marcador mientras llega el contenido que depende de la URL (dentro de un <Suspense>). */
export function Cargando() {
  return (
    <p role="status" className={styles.cargando}>
      Cargando…
    </p>
  );
}
