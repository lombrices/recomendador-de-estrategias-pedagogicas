"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { BarraCompletitud, LeyendaCompletitud } from "@/components/BarraCompletitud";
import { PillCompletitud } from "@/components/Practica";
import { NIVELES, normalizar, plural, rutaFicha, rutaPractica } from "@/lib/catalogo";
import type { AreaMapa, CruceMapa, PracticaMapa } from "@/lib/data";
import type { Nivel } from "@/lib/types";

import styles from "./mapa.module.css";

/** Escala de color del mapa, de vacío a más prácticas. */
const ESCALA = ["#F1F3F1", "#D6E8E3", "#A9D0C6", "#5FA393", "#1F5E57"];
const ESCALA_TEXTO = ["#7A868C", "#1B2A31", "#1B2A31", "#FFFFFF", "#FFFFFF"];

function pasoEscala(v: number): number {
  return v === 0 ? 0 : v <= 2 ? 1 : v <= 9 ? 2 : v <= 39 ? 3 : 4;
}

const NIVELES_NUM = NIVELES.map((_, i) => (i + 1) as Nivel);

/** Fila del mapa: un área entera, una de sus subáreas o sus prácticas sin subárea. */
type Fila = { area: string; tipo: "area" } | { area: string; tipo: "sub"; sub: string } | { area: string; tipo: "sinSub" };

function cruceEnFila(c: CruceMapa, f: Fila): boolean {
  return c.area === f.area && (f.tipo === "area" || (f.tipo === "sub" && c.subarea === f.sub));
}

function practicaEnFila(p: PracticaMapa, f: Fila): boolean {
  return p.area === f.area && (f.tipo === "area" || (f.tipo === "sub" ? p.subarea === f.sub : p.subarea === null));
}

function mismaFila(a: Fila, b: Fila): boolean {
  return a.area === b.area && a.tipo === b.tipo && (a.tipo !== "sub" || (b.tipo === "sub" && a.sub === b.sub));
}

interface Seleccion {
  fila: Fila;
  nivel: Nivel;
}

const SELECCION_INICIAL: Seleccion = { fila: { area: "construction", tipo: "area" }, nivel: 3 };

export function MapaPracticas({ areas, cruces, sinFicha }: { areas: AreaMapa[]; cruces: CruceMapa[]; sinFicha: PracticaMapa[] }) {
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({ [SELECCION_INICIAL.fila.area]: true });
  const [sel, setSel] = useState<Seleccion>(SELECCION_INICIAL);
  const [q, setQ] = useState("");
  const [incluir, setIncluir] = useState(true);

  const areaPorId = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);
  /** Prácticas sin ficha que cuentan en el mapa según el interruptor. */
  const sueltas = incluir ? sinFicha : [];

  /** Total de prácticas de la celda y cuántas de ellas no tienen técnica del catálogo. */
  function suma(f: Fila, nivel: Nivel): { total: number; sinTecnica: number } {
    const deFichas = cruces.reduce((x, c) => (cruceEnFila(c, f) && c.nivel === nivel ? x + c.n : x), 0);
    const delNivel = sueltas.filter((p) => practicaEnFila(p, f) && p.nivel === nivel);
    return { total: deFichas + delNivel.length, sinTecnica: delNivel.filter((p) => p.sinTecnica).length };
  }

  function celdas(f: Fila) {
    return NIVELES_NUM.map((nivel) => {
      const { total: v, sinTecnica } = suma(f, nivel);
      const k = pasoEscala(v);
      const activa = !q && sel.nivel === nivel && mismaFila(sel.fila, f);
      return (
        <td key={nivel} className={styles.celdaTd}>
          {v === 0 ? (
            <span className={styles.celda} style={{ background: ESCALA[0] }} />
          ) : (
            <button
              type="button"
              className={`${styles.celda} ${styles.celdaBtn}`}
              aria-pressed={activa}
              aria-label={`${v} ${plural(v, "práctica", "prácticas")}${sinTecnica ? `, ${sinTecnica} sin técnica del catálogo` : ""}, nivel ${NIVELES[nivel - 1]}`}
              onClick={() => {
                setSel({ fila: f, nivel });
                setQ("");
              }}
              style={{ background: ESCALA[k], color: ESCALA_TEXTO[k] }}
            >
              {v}
              {sinTecnica > 0 && <span aria-hidden="true" className={styles.marca} />}
            </button>
          )}
        </td>
      );
    });
  }

  const conPracticas = useMemo(() => new Set(cruces.map((c) => `${c.area}/${c.subarea}`)), [cruces]);

  const conSueltas = useMemo(() => new Set(sinFicha.map((p) => `${p.area}/${p.subarea ?? ""}`)), [sinFicha]);

  function cambiarIncluir(valor: boolean) {
    setIncluir(valor);
    // La fila "Sin subárea" solo existe con las prácticas sin ficha.
    if (!valor && sel.fila.tipo === "sinSub") setSel({ ...sel, fila: { area: sel.fila.area, tipo: "area" } });
  }

  let lista: CruceMapa[];
  let listaSueltas: PracticaMapa[];
  let panel: { eyebrow: string; titulo: string; sub: string };
  if (q) {
    const nq = normalizar(q);
    lista = cruces.filter((c) => normalizar(`${c.tecnicaNombre} ${c.subNombre} ${c.areaNombre}`).includes(nq));
    listaSueltas = sueltas.filter((p) => normalizar(`${p.nombre} ${p.subNombre ?? ""} ${p.areaNombre}`).includes(nq));
    panel = {
      eyebrow: "Resultados",
      titulo: `${lista.length} ${plural(lista.length, "ficha", "fichas")} para «${q}»`,
      sub: listaSueltas.length
        ? `Y ${listaSueltas.length} ${plural(listaSueltas.length, "práctica sin ficha", "prácticas sin ficha")}. Fichas ordenadas por número de prácticas.`
        : "Ordenadas por número de prácticas.",
    };
  } else {
    const f = sel.fila;
    lista = cruces.filter((c) => c.nivel === sel.nivel && cruceEnFila(c, f));
    listaSueltas = sueltas.filter((p) => p.nivel === sel.nivel && practicaEnFila(p, f));
    const n = lista.reduce((x, c) => x + c.n, 0);
    const area = areaPorId.get(f.area)!;
    panel = {
      eyebrow: `Nivel ${sel.nivel} · ${NIVELES[sel.nivel - 1]}`,
      titulo: f.tipo === "sub" ? area.subs.find((s) => s.id === f.sub)!.nombre : f.tipo === "sinSub" ? `${area.nombre}: sin subárea` : area.nombre,
      sub: [
        (lista.length > 0 || listaSueltas.length === 0) && `${lista.length} ${plural(lista.length, "técnica", "técnicas")} con ${n} ${plural(n, "práctica", "prácticas")}`,
        listaSueltas.length > 0 && `${listaSueltas.length} ${plural(listaSueltas.length, "práctica sin ficha", "prácticas sin ficha")}`,
      ]
        .filter(Boolean)
        .join(", y ") + ".",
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
            <label className={styles.interruptor}>
              <input type="checkbox" checked={incluir} onChange={(e) => cambiarIncluir(e.target.checked)} />
              Incluir las {sinFicha.length} prácticas que no están en una ficha
            </label>
          </div>
          <div className={styles.escala}>
            <span>Menos</span>
            <span aria-hidden="true" className={styles.escalaMuestras}>
              {ESCALA.map((c) => (
                <span key={c} style={{ background: c }} />
              ))}
            </span>
            <span>Más</span>
            {incluir && (
              <span className={styles.escalaMarca}>
                <span aria-hidden="true" className={styles.marcaMuestra} />
                Incluye prácticas sin técnica del catálogo
              </span>
            )}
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
                const tiene = cruces.some((c) => c.area === a.id) || sueltas.some((p) => p.area === a.id);
                const abierta = !!abiertas[a.id];
                const subs = a.subs.filter((s) => conPracticas.has(`${a.id}/${s.id}`) || (incluir && conSueltas.has(`${a.id}/${s.id}`)));
                const resto = a.subs.length - subs.length;
                const sinSub = incluir && conSueltas.has(`${a.id}/`);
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
                    {celdas({ area: a.id, tipo: "area" })}
                  </tr>,
                  ...(abierta && tiene
                    ? [
                        ...subs.map((s) => (
                          <tr key={`${a.id}/${s.id}`}>
                            <th scope="row" className={styles.sub}>
                              <span className={styles.subCod}>{s.cod}</span>
                              {s.nombre}
                            </th>
                            {celdas({ area: a.id, tipo: "sub", sub: s.id })}
                          </tr>
                        )),
                        ...(sinSub
                          ? [
                              <tr key={`${a.id}/sin-subarea`}>
                                <th scope="row" className={`${styles.sub} ${styles.sinSub}`}>
                                  Sin subárea
                                </th>
                                {celdas({ area: a.id, tipo: "sinSub" })}
                              </tr>,
                            ]
                          : []),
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
        {(lista.length > 0 || listaSueltas.length === 0) && (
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
            {lista.length === 0 && <li className={styles.vacio}>No hay prácticas que coincidan.</li>}
          </ul>
        )}
        {listaSueltas.length > 0 && (
          <section aria-labelledby="sueltas-h" className={styles.sueltas}>
            <h4 id="sueltas-h" className={styles.sueltasTitulo}>
              Prácticas sin ficha ({listaSueltas.length})
            </h4>
            <p className={styles.sueltasNota}>No tienen técnica del catálogo o subárea, así que no forman parte de una ficha.</p>
            <ul className={styles.items}>
              {listaSueltas.map((p) => (
                <li key={p.id} className={styles.item}>
                  <Link href={rutaPractica(p.id)} className={styles.itemTec}>
                    {p.nombre}
                  </Link>
                  <span className={styles.itemSub}>
                    {[q && p.areaNombre, p.subNombre].filter(Boolean).map((x) => `${x} · `)}
                    <span>{NIVELES[p.nivel - 1]}</span>
                  </span>
                  <div className={styles.itemBarra}>
                    <span className={styles.etiquetas}>
                      {p.sinTecnica ? <span className={styles.etiqueta}>Sin técnica del catálogo</span> : p.tecnicaNombre && <span className={styles.etiqueta}>{p.tecnicaNombre}</span>}
                      {!p.subarea && <span className={styles.etiqueta}>Sin subárea</span>}
                    </span>
                    <PillCompletitud comp={p.comp} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className={styles.leyenda}>
          <span>Completitud de las prácticas:</span>
          <LeyendaCompletitud />
        </div>
      </aside>
    </div>
  );
}
