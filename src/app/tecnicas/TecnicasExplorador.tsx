"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";

import { NIVELES, normalizar, rutaTecnica } from "@/lib/catalogo";
import type { TecnicaLista } from "@/lib/data";

import { TECNICA_POR_DEFECTO } from "./constantes";
import styles from "./tecnicas.module.css";

const DESCRIPCION_NIVEL = [
  "Todos los niveles. Van de técnicas para recordar información a técnicas donde el estudiante construye algo nuevo.",
  "Recordar: técnicas para reconocer y recuperar información, conceptos y hechos.",
  "Explicar: técnicas para comprender un tema y expresarlo con palabras propias.",
  "Aplicar: técnicas para usar lo aprendido en situaciones y problemas concretos.",
  "Analizar: técnicas para descomponer un problema, comparar y encontrar relaciones.",
  "Sintetizar: técnicas para integrar ideas de distintas fuentes en una visión de conjunto.",
  "Construir: técnicas para crear productos, propuestas o soluciones propias.",
];

export function TecnicasExplorador({ tecnicas, children }: { tecnicas: TecnicaLista[]; children: ReactNode }) {
  const params = useParams<{ id?: string }>();
  const actual = params.id ?? TECNICA_POR_DEFECTO;

  const [nivel, setNivel] = useState(0);
  const [q, setQ] = useState("");
  const [soloConPracticas, setSoloConPracticas] = useState(false);

  const opciones = [{ v: 0, num: "·", nombre: "Todos", count: tecnicas.length }].concat(
    NIVELES.map((nombre, i) => ({ v: i + 1, num: String(i + 1), nombre, count: tecnicas.filter((t) => t.nv === i + 1).length })),
  );

  const nq = normalizar(q);
  const lista = tecnicas.filter(
    (t) => (!nivel || t.nv === nivel) && (!soloConPracticas || t.nPracticas > 0) && (!nq || normalizar(t.busqueda).includes(nq)),
  );

  return (
    <>
      <section aria-label="Niveles" className={styles.niveles}>
        <div role="group" aria-label="Filtrar por nivel" className={styles.nivelesGrid}>
          {opciones.map((o) => (
            <button key={o.v} type="button" aria-pressed={nivel === o.v} onClick={() => setNivel(o.v)} className={styles.nivelBtn}>
              <span className={styles.nivelNum}>{o.num}</span>
              <span className={styles.nivelTexto}>
                <span className={styles.nivelNombre}>{o.nombre}</span>
                <span className={styles.nivelCount}>{o.count} técnicas</span>
              </span>
            </button>
          ))}
        </div>
        <p className={styles.nivelDesc}>{DESCRIPCION_NIVEL[nivel]}</p>
      </section>

      <div className={styles.cuerpo}>
        <div className={`${styles.tarjeta} ${styles.listaTarjeta}`}>
          <div className={styles.filtros}>
            <label htmlFor="tq" className={styles.etiqueta}>
              Buscar
            </label>
            <input id="tq" type="search" placeholder="Nombre o palabra clave" value={q} onChange={(e) => setQ(e.target.value)} className={styles.input} />
            <label className={styles.check}>
              <input type="checkbox" checked={soloConPracticas} onChange={(e) => setSoloConPracticas(e.target.checked)} />
              Solo las que tienen prácticas con IA ({tecnicas.filter((t) => t.nPracticas > 0).length})
            </label>
          </div>
          <p className={styles.conteo}>{lista.length} técnicas</p>
          <ul className={styles.lista}>
            {lista.map((t) => (
              <li key={t.id}>
                <Link href={rutaTecnica(t.id)} scroll={false} aria-current={t.id === actual ? "page" : undefined} className={styles.item}>
                  <span className={styles.itemId}>{t.id}</span>
                  <span className={styles.itemNombre}>{t.nombre}</span>
                  {t.nPracticas > 0 && (
                    <span title="Prácticas con IA en esta herramienta" className={styles.itemBadge}>
                      {t.nPracticas}
                    </span>
                  )}
                </Link>
              </li>
            ))}
            {lista.length === 0 && <li className={styles.sinResultados}>Sin resultados.</li>}
          </ul>
        </div>
        {children}
      </div>
    </>
  );
}
