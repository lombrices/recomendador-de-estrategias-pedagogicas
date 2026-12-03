"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { BarraCompletitud, LeyendaCompletitud } from "@/components/BarraCompletitud";
import { NIVELES, normalizar, plural, rutaFicha } from "@/lib/catalogo";
import type { AreaMapa, CruceMapa } from "@/lib/data";
import type { Nivel } from "@/lib/types";

import styles from "./mapa.module.css";

/** Escala de color del mapa, de vacío a más prácticas. */
const ESCALA = ["#F1F3F1", "#D6E8E3", "#A9D0C6", "#5FA393", "#1F5E57"];
const ESCALA_TEXTO = ["#7A868C", "#1B2A31", "#1B2A31", "#FFFFFF", "#FFFFFF"];

function pasoEscala(v: number): number {
  return v === 0 ? 0 : v <= 2 ? 1 : v <= 9 ? 2 : v <= 39 ? 3 : 4;
}

const NIVELES_NUM = NIVELES.map((_, i) => (i + 1) as Nivel);

interface Seleccion {
  area: string;
  subarea: string | null;
  nivel: Nivel;
}

const SELECCION_INICIAL: Seleccion = { area: "construction", subarea: null, nivel: 3 };

export function MapaPracticas({ areas, cruces }: { areas: AreaMapa[]; cruces: CruceMapa[] }) {
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({ [SELECCION_INICIAL.area]: true });
  const [sel, setSel] = useState<Seleccion>(SELECCION_INICIAL);
  const [q, setQ] = useState("");

  const areaPorId = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);

  function suma(filtro: (c: CruceMapa) => boolean, nivel: Nivel): number {
    return cruces.reduce((x, c) => (filtro(c) && c.nivel === nivel ? x + c.n : x), 0);
  }

  function celdas(filtro: (c: CruceMapa) => boolean, area: string, subarea: string | null) {
    return NIVELES_NUM.map((nivel) => {
      const v = suma(filtro, nivel);
      const k = pasoEscala(v);
      const activa = !q && sel.nivel === nivel && sel.area === area && sel.subarea === subarea;
      return (
        <td key={nivel} className={styles.celdaTd}>
          {v === 0 ? (
            <span className={styles.celda} style={{ background: ESCALA[0] }} />
          ) : (
            <button
              type="button"
              className={`${styles.celda} ${styles.celdaBtn}`}
              aria-pressed={activa}
              aria-label={`${v} prácticas, nivel ${NIVELES[nivel - 1]}`}
              onClick={() => {
                setSel({ area, subarea, nivel });
                setQ("");
              }}
              style={{ background: ESCALA[k], color: ESCALA_TEXTO[k] }}
            >
              {v}
            </button>
          )}
        </td>
      );
    });
  }

  const conPracticas = useMemo(() => new Set(cruces.map((c) => `${c.area}/${c.subarea}`)), [cruces]);

  let lista: CruceMapa[];
  let panel: { eyebrow: string; titulo: string; sub: string };
  if (q) {
    const nq = normalizar(q);
    lista = cruces.filter((c) => normalizar(`${c.tecnicaNombre} ${c.subNombre} ${c.areaNombre}`).includes(nq));
    panel = {
      eyebrow: "Resultados",
      titulo: `${lista.length} ${plural(lista.length, "ficha", "fichas")} para «${q}»`,
      sub: "Ordenadas por número de prácticas.",
    };
  } else {
    lista = cruces.filter((c) => c.nivel === sel.nivel && (sel.subarea ? c.area === sel.area && c.subarea === sel.subarea : c.area === sel.area));
    const n = lista.reduce((x, c) => x + c.n, 0);
    const area = areaPorId.get(sel.area)!;
    panel = {
      eyebrow: `Nivel ${sel.nivel} · ${NIVELES[sel.nivel - 1]}`,
      titulo: sel.subarea ? area.subs.find((s) => s.id === sel.subarea)!.nombre : area.nombre,
      sub: `${lista.length} ${plural(lista.length, "técnica", "técnicas")} con ${n} prácticas en total.`,
    };
  }
  lista = [...lista].sort((x, y) => y.n - x.n);

  return (
    <div className={styles.cuerpo}>
      <section aria-labelledby="mapa-h" className={`${styles.tarjeta} ${styles.mapa}`}>
        <div className={styles.mapaCabecera}>
          <div>
            <h2 id="mapa-h" className={styles.h2}>
              Mapa de prácticas
            </h2>
            <p className={styles.nota}>Número de prácticas por área y nivel. Abre un área para ver sus temas.</p>
          </div>
          <div className={styles.escala}>
            <span>Menos</span>
            <span aria-hidden="true" className={styles.escalaMuestras}>
              {ESCALA.map((c) => (
                <span key={c} style={{ background: c }} />
              ))}
            </span>
            <span>Más</span>
          </div>
        </div>

        <div className={styles.scroll}>
          <table className={styles.tabla}>
            <caption className="visually-hidden">Prácticas por área y nivel</caption>
            <colgroup>
              <col className={styles.colArea} />
              {NIVELES_NUM.map((n) => (
                <col key={n} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className={styles.thArea}>
                  Área de SWEBOK
                </th>
                {NIVELES_NUM.map((n) => (
                  <th key={n} scope="col" className={styles.thNivel}>
                    <span className={styles.thNum}>{n}</span>
                    <span className={styles.thNombre}>{NIVELES[n - 1]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {areas.map((a) => {
                const tiene = cruces.some((c) => c.area === a.id);
                const abierta = !!abiertas[a.id];
                const subs = a.subs.filter((s) => conPracticas.has(`${a.id}/${s.id}`));
                const resto = a.subs.length - subs.length;
                return [
                  <tr key={a.id} className={styles.filaArea}>
                    <th scope="row">
                      <button
                        type="button"
                        className={styles.areaBtn}
                        aria-expanded={tiene ? abierta : undefined}
                        disabled={!tiene}
                        onClick={() => setAbiertas((o) => ({ ...o, [a.id]: !abierta }))}
                      >
                        <span aria-hidden="true" className={styles.chev} data-abierta={abierta} style={tiene ? undefined : { visibility: "hidden" }}>
                          ›
                        </span>
                        <span className={styles.cap}>{a.cap}</span>
                        <span className={styles.areaNombre}>{a.nombre}</span>
                      </button>
                    </th>
                    {celdas((c) => c.area === a.id, a.id, null)}
                  </tr>,
                  ...(abierta && tiene
                    ? [
                        ...subs.map((s) => (
                          <tr key={`${a.id}/${s.id}`}>
                            <th scope="row" className={styles.sub}>
                              <span className={styles.subCod}>{s.cod}</span>
                              {s.nombre}
                            </th>
                            {celdas((c) => c.area === a.id && c.subarea === s.id, a.id, s.id)}
                          </tr>
                        )),
                        ...(resto > 0
                          ? [
                              <tr key={`${a.id}/resto`}>
                                <td colSpan={7} className={styles.resto}>
                                  {resto} {plural(resto, "tema sin prácticas", "temas sin prácticas")}
                                </td>
                              </tr>,
                            ]
                          : []),
                      ]
                    : []),
                ];
              })}
            </tbody>
          </table>
        </div>
        <p className={styles.pie}>
          Los niveles vienen de la clasificación de la UnADM, de lo más simple (Recordar) a lo más complejo (Construir). Las áreas sin prácticas
          aparecen vacías: también es información.
        </p>
      </section>

      <aside aria-live="polite" className={`${styles.tarjeta} ${styles.panel}`}>
        <div className={styles.buscar}>
          <label htmlFor="q">Buscar una técnica o un tema</label>
          <input id="q" type="search" value={q} placeholder="Ej.: pruebas, debate, requisitos" onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className={styles.panelCabecera}>
          <p className={styles.eyebrow}>{panel.eyebrow}</p>
          <h3 className={styles.panelTitulo}>{panel.titulo}</h3>
          <p className={styles.panelSub}>{panel.sub}</p>
        </div>
        <ul className={styles.items}>
          {lista.map((c) => {
            const href = rutaFicha(c);
            return (
              <li key={`${c.area}/${c.subarea}/${c.tecnica}`} className={styles.item}>
                <div className={styles.itemFila}>
                  <Link href={href} className={styles.itemTec}>
                    {c.tecnicaNombre}
                  </Link>
                  <span className={styles.itemN}>
                    {c.n} {plural(c.n, "práctica", "prácticas")}
                  </span>
                </div>
                <span className={styles.itemSub}>
                  {c.subNombre} · <span>{NIVELES[c.nivel - 1]}</span>
                </span>
                <div className={styles.itemBarra}>
                  <BarraCompletitud conteo={c.comp} className={styles.barra} />
                  <Link href={href} className={styles.verFicha} aria-label={`Ver ficha: ${c.tecnicaNombre} en ${c.subNombre}`}>
                    Ver ficha
                  </Link>
                </div>
              </li>
            );
          })}
          {lista.length === 0 && <li className={styles.vacio}>No hay fichas que coincidan.</li>}
        </ul>
        <div className={styles.leyenda}>
          <span>Completitud de las prácticas:</span>
          <LeyendaCompletitud />
        </div>
      </aside>
    </div>
  );
}
