"use client";

import { enlaceObservacion, type TipoObservacion } from "@/lib/catalogo";

import styles from "./Observacion.module.css";

/**
 * Abre el formulario de observaciones en una pestaña nueva, con la página ya
 * indicada. Al hacer clic completa la dirección exacta de la página (sirve igual
 * en Vercel y en el servidor de la carrera); sin JavaScript, envía solo la ruta.
 */
export function Observacion({
  pagina,
  ruta,
  tipo = "guia",
  texto = "Dejar una observación",
  discreto = false,
}: {
  pagina: string;
  ruta: string;
  tipo?: TipoObservacion;
  texto?: string;
  discreto?: boolean;
}) {
  return (
    <a
      href={enlaceObservacion(pagina, ruta, tipo)}
      target="_blank"
      rel="noopener noreferrer"
      className={discreto ? styles.discreto : styles.boton}
      onClick={(e) => {
        e.currentTarget.href = enlaceObservacion(pagina, new URL(ruta, window.location.origin).href, tipo);
      }}
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      {texto}
      <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
