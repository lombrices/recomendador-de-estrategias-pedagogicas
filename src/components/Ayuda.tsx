"use client";

import { useEffect, useId, useRef, useState } from "react";

import styles from "./Ayuda.module.css";

/**
 * Ícono "?" que explica un rótulo en una o dos líneas. Se abre al pasar el
 * mouse, al enfocarlo con el teclado o al tocarlo, y se cierra con Escape.
 */
export function Ayuda({ texto, etiqueta, alinear = "izquierda" }: { texto: string; etiqueta: string; alinear?: "izquierda" | "derecha" }) {
  const [abierta, setAbierta] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!abierta) return;
    function cerrarFuera(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setAbierta(false);
    }
    function cerrarEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setAbierta(false);
    }
    document.addEventListener("pointerdown", cerrarFuera);
    document.addEventListener("keydown", cerrarEscape);
    return () => {
      document.removeEventListener("pointerdown", cerrarFuera);
      document.removeEventListener("keydown", cerrarEscape);
    };
  }, [abierta]);

  return (
    <span ref={ref} className={styles.ayuda} onMouseEnter={() => setAbierta(true)} onMouseLeave={() => setAbierta(false)}>
      <button
        type="button"
        className={styles.boton}
        aria-label={`Qué significa: ${etiqueta}`}
        aria-expanded={abierta}
        aria-describedby={abierta ? id : undefined}
        onClick={() => setAbierta((a) => !a)}
        onFocus={() => setAbierta(true)}
        onBlur={() => setAbierta(false)}
      >
        ?
      </button>
      {abierta && (
        <span id={id} role="tooltip" className={styles.globo} data-alinear={alinear}>
          {texto}
        </span>
      )}
    </span>
  );
}
