import { Observacion } from "@/components/Observacion";

import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.pie}>
      <p>
        ¿Tienes comentarios sobre el sitio? <Observacion discreto tipo="sitio" texto="Escríbenos" pagina="Comentario general sobre el sitio" ruta="/" />
      </p>
    </footer>
  );
}
