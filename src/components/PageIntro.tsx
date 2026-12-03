import type { ReactNode } from "react";

import styles from "./PageIntro.module.css";

/** Encabezado de las páginas interiores: título, bajada y un elemento opcional a la derecha. */
export function PageIntro({ titulo, bajada, extra }: { titulo: string; bajada: ReactNode; extra?: ReactNode }) {
  return (
    <section className={styles.intro}>
      <div className={styles.texto}>
        <h1 className={styles.titulo}>{titulo}</h1>
        <p className={styles.bajada}>{bajada}</p>
      </div>
      {extra}
    </section>
  );
}

export function EnlaceExterno({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={styles.externo}>
      {children}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 3h6v6" />
        <path d="M10 14 21 3" />
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      </svg>
      <span className="visually-hidden"> (se abre en otra pestaña)</span>
    </a>
  );
}
