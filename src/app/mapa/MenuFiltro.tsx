"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { Ayuda } from "@/components/Ayuda";

import styles from "./mapa.module.css";

export interface OpcionFiltro<T> {
  valor: T;
  /** Nombre corto, para el resumen del botón. */
  nombre: string;
  /** Lo que se muestra en la lista; por defecto, el nombre. */
  contenido?: ReactNode;
}

/**
 * Filtro del mapa en forma de botón con menú: el botón resume lo elegido
 * ("Área: Todas", "Área: Construcción", "Área: 2 elegidas") y el menú lista
 * las opciones como casillas, de las que se puede marcar más de una.
 * Se cierra con Escape, con "Listo" o con un clic fuera.
 */
export function MenuFiltro<T extends string | number>({
  etiqueta,
  pregunta,
  ayuda,
  femenino,
  opciones,
  elegidos,
  alAlternar,
  alLimpiar,
}: {
  /** Nombre del filtro en el botón: "Área", "Nivel", "Origen". */
  etiqueta: string;
  /** Pregunta que encabeza el menú. */
  pregunta: string;
  ayuda?: { texto: string; etiqueta: string };
  /** Concordancia de "Todas/Todos" y "elegidas/elegidos". */
  femenino: boolean;
  opciones: OpcionFiltro<T>[];
  elegidos: T[];
  alAlternar: (valor: T) => void;
  alLimpiar: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!abierto) return;
    function cerrarFuera(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setAbierto(false);
    }
    function cerrarEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    }
    document.addEventListener("pointerdown", cerrarFuera);
    document.addEventListener("keydown", cerrarEscape);
    return () => {
      document.removeEventListener("pointerdown", cerrarFuera);
      document.removeEventListener("keydown", cerrarEscape);
    };
  }, [abierto]);

  const todas = femenino ? "Todas" : "Todos";
  const elegidas = opciones.filter((o) => elegidos.includes(o.valor));
  const resumen =
    elegidas.length === 0 ? todas : elegidas.length === 1 ? elegidas[0].nombre : `${elegidas.length} ${femenino ? "elegidas" : "elegidos"}`;

  return (
    <div ref={ref} className={styles.menu}>
      <button
        ref={boton}
        type="button"
        className={styles.menuBoton}
        data-activo={elegidas.length > 0}
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((a) => !a)}
      >
        <span className={styles.menuEtiqueta}>{etiqueta}:</span>
        <span className={styles.menuResumen}>{resumen}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.menuChev} data-abierto={abierto}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {abierto && (
        <div id={id} className={styles.menuPanel}>
          <fieldset className={styles.menuGrupo}>
            <legend className={styles.menuPregunta}>
              {pregunta}
              {ayuda && <Ayuda texto={ayuda.texto} etiqueta={ayuda.etiqueta} />}
            </legend>
            <p className={styles.menuNota}>Puedes elegir {femenino ? "más de una" : "más de uno"}.</p>
            <ul className={styles.menuOpciones}>
              {opciones.map((o) => (
                <li key={o.valor}>
                  <label className={styles.menuOpcion}>
                    <input type="checkbox" checked={elegidos.includes(o.valor)} onChange={() => alAlternar(o.valor)} />
                    {o.contenido ?? o.nombre}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          <div className={styles.menuPie}>
            <button type="button" className={styles.menuLimpiar} disabled={elegidas.length === 0} onClick={alLimpiar}>
              Ver {todas.toLowerCase()}
            </button>
            <button
              type="button"
              className={styles.menuListo}
              onClick={() => {
                setAbierto(false);
                boton.current?.focus();
              }}
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
