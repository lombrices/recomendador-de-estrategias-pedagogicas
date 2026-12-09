"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { BarraCompletitud, LeyendaCompletitud } from "@/components/BarraCompletitud";
import { Ayuda } from "@/components/Ayuda";
import { EtiquetaOrigen, PillCompletitud } from "@/components/Practica";
import { AYUDAS, NIVELES, ORIGEN_ORDEN, ORIGENES, plural, rutaFicha, rutaPractica } from "@/lib/catalogo";
import type { AreaMapa, CruceMapa, PracticaMapa } from "@/lib/data";
import type { ConteoCompletitud, Nivel, Origen } from "@/lib/types";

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

function total(c: ConteoCompletitud): number {
  return c[0] + c[1] + c[2];
}

/** Cada guía con solo sus prácticas de los orígenes elegidos (vacío: todas); sin las que se quedan sin prácticas. */
function crucesDeOrigenes(cruces: CruceMapa[], origenes: Origen[]): CruceMapa[] {
  if (origenes.length === 0) return cruces;
  return cruces
    .map((c) => {
      const comp = origenes.reduce<ConteoCompletitud>(
        (x, o) => [x[0] + c.porOrigen[o][0], x[1] + c.porOrigen[o][1], x[2] + c.porOrigen[o][2]],
        [0, 0, 0],
      );
      return { ...c, comp, n: total(comp) };
    })
    .filter((c) => c.n > 0);
}

function mismaFila(a: Fila, b: Fila): boolean {
  return a.area === b.area && a.tipo === b.tipo && (a.tipo !== "sub" || (b.tipo === "sub" && a.sub === b.sub));
}


export function MapaPracticas({
  areas,
  cruces: todosCruces,
  sinFicha: todasSinFicha,
}: {
  areas: AreaMapa[];
  cruces: CruceMapa[];
  sinFicha: PracticaMapa[];
}) {
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({ construction: true });
  /** Lo que muestra el panel: una fila y un nivel. Sin ambos, el panel indica cómo empezar. */
  const [selFila, setSelFila] = useState<Fila | null>(null);
  const [selNivel, setSelNivel] = useState<Nivel | null>(null);
  const [incluir, setIncluir] = useState(true);
  /** Filtro de origen; vacío equivale a "todas". Se aplica práctica por práctica. */
  const [filtroOrigenes, setFiltroOrigenes] = useState<Origen[]>([]);
  /** Filtros de arriba del mapa; vacíos equivalen a "todas" o "todos". */
  const [filtroAreas, setFiltroAreas] = useState<string[]>([]);
  const [filtroNiveles, setFiltroNiveles] = useState<Nivel[]>([]);

  const areaPorId = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);
  /**
   * Guías y prácticas sin guía según el filtro de origen: cada guía cuenta solo
   * sus prácticas de los orígenes elegidos, y desaparece si no le queda ninguna.
   */
  const cruces = useMemo(() => crucesDeOrigenes(todosCruces, filtroOrigenes), [todosCruces, filtroOrigenes]);
  const sinFicha = useMemo(
    () => (filtroOrigenes.length === 0 ? todasSinFicha : todasSinFicha.filter((p) => filtroOrigenes.includes(p.origen))),
    [todasSinFicha, filtroOrigenes],
  );
  const origenesPresentes = ORIGEN_ORDEN.filter(
    (o) => todosCruces.some((c) => total(c.porOrigen[o]) > 0) || todasSinFicha.some((p) => p.origen === o),
  );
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
      const activa = selNivel === nivel && selFila !== null && mismaFila(selFila, f);
      return (
        <td key={nivel} className={styles.celdaTd} data-atenuada={atenuado(nivel)}>
          {v === 0 ? (
            <span className={styles.celda} style={{ background: ESCALA[0] }} />
          ) : (
            <button
              type="button"
              className={`${styles.celda} ${styles.celdaBtn}`}
              aria-pressed={activa}
              aria-label={`${v} ${plural(v, "práctica", "prácticas")}${sinTecnica ? `, ${sinTecnica} sin técnica del catálogo` : ""}, nivel ${NIVELES[nivel - 1]}`}
              onClick={() => {
                setSelFila(f);
                setSelNivel(nivel);
                // Si hay niveles filtrados, el nivel de la celda elegida se suma al resaltado.
                if (atenuado(nivel)) setFiltroNiveles((x) => [...x, nivel]);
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

  /** Un clic activa el origen; otro lo quita. Si la subárea elegida se queda sin prácticas, el panel vuelve al área. */
  function alternarOrigen(o: Origen) {
    const nuevos = filtroOrigenes.includes(o) ? filtroOrigenes.filter((x) => x !== o) : [...filtroOrigenes, o];
    setFiltroOrigenes(nuevos);
    if (selFila && selFila.tipo !== "area") {
      const quedan =
        crucesDeOrigenes(todosCruces, nuevos).some((c) => cruceEnFila(c, selFila)) ||
        todasSinFicha.some((p) => (nuevos.length === 0 || nuevos.includes(p.origen)) && practicaEnFila(p, selFila));
      if (!quedan) setSelFila({ area: selFila.area, tipo: "area" });
    }
  }

  function cambiarIncluir(valor: boolean) {
    setIncluir(valor);
    // La fila "Sin subárea" solo existe con las prácticas sin ficha.
    if (!valor && selFila?.tipo === "sinSub") setSelFila({ area: selFila.area, tipo: "area" });
  }

  /** Un clic activa el área; otro clic la quita. El panel pasa a la última área activada. */
  function alternarArea(id: string) {
    if (filtroAreas.includes(id)) {
      const resto = filtroAreas.filter((x) => x !== id);
      setFiltroAreas(resto);
      if (selFila?.area === id) setSelFila(resto.length > 0 ? { area: resto[resto.length - 1], tipo: "area" } : null);
    } else {
      setFiltroAreas([...filtroAreas, id]);
      setAbiertas((o) => ({ ...o, [id]: true }));
      setSelFila({ area: id, tipo: "area" });
    }
  }

  /** Igual que las áreas: el panel pasa al último nivel activado. */
  function alternarNivel(nivel: Nivel) {
    if (filtroNiveles.includes(nivel)) {
      const resto = filtroNiveles.filter((x) => x !== nivel);
      setFiltroNiveles(resto);
      if (selNivel === nivel) setSelNivel(resto.length > 0 ? resto[resto.length - 1] : null);
    } else {
      setFiltroNiveles([...filtroNiveles, nivel]);
      setSelNivel(nivel);
    }
  }

  function atenuado(nivel: Nivel): boolean {
    return filtroNiveles.length > 0 && !filtroNiveles.includes(nivel);
  }

  const areasConPracticas = areas.filter((a) => cruces.some((c) => c.area === a.id) || sueltas.some((p) => p.area === a.id));
  const areasVisibles = filtroAreas.length > 0 ? areas.filter((a) => filtroAreas.includes(a.id)) : areas;

  let lista = selFila && selNivel ? cruces.filter((c) => c.nivel === selNivel && cruceEnFila(c, selFila)) : [];
  const listaSueltas = selFila && selNivel ? sueltas.filter((p) => p.nivel === selNivel && practicaEnFila(p, selFila)) : [];
  const n = lista.reduce((x, c) => x + c.n, 0);
  const areaSel = selFila ? areaPorId.get(selFila.area)! : null;
  const tituloFila =
    selFila && areaSel
      ? selFila.tipo === "sub"
        ? areaSel.subs.find((s) => s.id === selFila.sub)!.nombre
        : selFila.tipo === "sinSub"
          ? `${areaSel.nombre}: sin subárea`
          : areaSel.nombre
      : null;
  const panel =
    tituloFila && selNivel
      ? {
          eyebrow: `Nivel ${selNivel} · ${NIVELES[selNivel - 1]}`,
          titulo: tituloFila,
          sub:
            [
              (lista.length > 0 || listaSueltas.length === 0) &&
                `${lista.length} ${plural(lista.length, "técnica", "técnicas")} con ${n} ${plural(n, "práctica", "prácticas")}`,
              listaSueltas.length > 0 && `${listaSueltas.length} ${plural(listaSueltas.length, "práctica más", "prácticas más")} fuera de una guía`,
            ]
              .filter(Boolean)
              .join(", y ") + ".",
        }
      : tituloFila
        ? { eyebrow: "Falta el nivel", titulo: tituloFila, sub: "Ahora elige un nivel en «¿Qué quieres que logren tus estudiantes?» para ver sus guías y prácticas." }
        : selNivel
          ? { eyebrow: `Nivel ${selNivel} · ${NIVELES[selNivel - 1]}`, titulo: "Falta el área", sub: "Ahora elige un área en «¿Qué área enseñas?» para ver sus guías y prácticas." }
          : {
              eyebrow: "Cómo empezar",
              titulo: "Elige qué quieres ver",
              sub: "Elige un área y un nivel en los filtros de arriba, o haz clic en cualquier casillero de color del mapa. Aquí verás sus guías y prácticas.",
            };
  lista = [...lista].sort((x, y) => y.n - x.n);

  return (
    <>
      <section aria-label="Filtros del mapa" className={`${styles.tarjeta} ${styles.filtros}`}>
        <div className={styles.filtro}>
          <span id="filtro-area" className={styles.filtroLabel}>
            ¿Qué área enseñas?
            <span className={styles.filtroNota}>Puedes elegir más de una</span>
          </span>
          <div role="group" aria-labelledby="filtro-area" className={styles.chips}>
            <button type="button" className={styles.chip} aria-pressed={filtroAreas.length === 0} onClick={() => {
              // Igual que desmarcar la última área: el panel vuelve a pedir un área.
              if (filtroAreas.length > 0) setSelFila(null);
              setFiltroAreas([]);
            }}>
              Todas
            </button>
            {areasConPracticas.map((a) => (
              <button key={a.id} type="button" className={styles.chip} aria-pressed={filtroAreas.includes(a.id)} onClick={() => alternarArea(a.id)}>
                {a.nombre}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.filtro}>
          <span className={styles.filtroLabel}>
            <span id="filtro-nivel">¿Qué quieres que logren tus estudiantes?</span>
            <Ayuda texto={AYUDAS.nivel} etiqueta="Nivel de aprendizaje" />
            <span className={styles.filtroNota}>Puedes elegir más de uno</span>
          </span>
          <div role="group" aria-labelledby="filtro-nivel" className={styles.chips}>
            <button type="button" className={styles.chip} aria-pressed={filtroNiveles.length === 0} onClick={() => {
              if (filtroNiveles.length > 0) setSelNivel(null);
              setFiltroNiveles([]);
            }}>
              Todos los niveles
            </button>
            {NIVELES_NUM.map((nv) => (
              <button key={nv} type="button" className={styles.chip} aria-pressed={filtroNiveles.includes(nv)} onClick={() => alternarNivel(nv)}>
                <span className={styles.chipNum}>{nv}</span>
                {NIVELES[nv - 1]}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.filtro}>
          <span className={styles.filtroLabel}>
            <span id="filtro-origen">¿De dónde viene la práctica?</span>
            <Ayuda texto={AYUDAS.origen} etiqueta="De dónde viene la práctica" />
            <span className={styles.filtroNota}>Puedes elegir más de uno</span>
          </span>
          <div role="group" aria-labelledby="filtro-origen" className={styles.chips}>
            <button type="button" className={styles.chip} aria-pressed={filtroOrigenes.length === 0} onClick={() => setFiltroOrigenes([])}>
              Todas
            </button>
            {origenesPresentes.map((o) => (
              <button key={o} type="button" className={styles.chip} aria-pressed={filtroOrigenes.includes(o)} onClick={() => alternarOrigen(o)}>
                {ORIGENES[o].plural}
              </button>
            ))}
          </div>
        </div>
        {(filtroAreas.length > 0 || filtroNiveles.length > 0 || filtroOrigenes.length > 0) && (
          <button
            type="button"
            className={styles.quitar}
            onClick={() => {
              setFiltroAreas([]);
              setFiltroNiveles([]);
              setFiltroOrigenes([]);
              setSelFila(null);
              setSelNivel(null);
            }}
          >
            Quitar filtros
          </button>
        )}
      </section>

      <div className={styles.cuerpo}>
        <section aria-labelledby="mapa-h" className={`${styles.tarjeta} ${styles.mapa}`}>
          <div className={styles.mapaCabecera}>
            <div>
              <h2 id="mapa-h" className={styles.h2}>
                Mapa de prácticas
              </h2>
              <p className={styles.nota}>Cada número es la cantidad de prácticas publicadas. Haz clic en uno para verlas, o abre un área para ver sus subáreas.</p>
              <label className={styles.interruptor}>
                <input type="checkbox" checked={incluir} onChange={(e) => cambiarIncluir(e.target.checked)} />
                Incluir las {sinFicha.length} prácticas que no están en una guía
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
                  <Ayuda texto={AYUDAS.marca} etiqueta="Marca en la esquina" alinear="derecha" />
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
                    <th key={n} scope="col" className={styles.thNivel} data-atenuada={atenuado(n)}>
                      <span className={styles.thNum}>{n}</span>
                      <span className={styles.thNombre}>{NIVELES[n - 1]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {areasVisibles.map((a) => {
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
                                    {resto} {plural(resto, "subárea sin prácticas", "subáreas sin prácticas")}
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
          <div className={styles.panelCabecera}>
            <p className={styles.eyebrow}>{panel.eyebrow}</p>
            <h3 className={styles.panelTitulo}>{panel.titulo}</h3>
            <p className={styles.panelSub}>{panel.sub}</p>
          </div>
          {selFila && selNivel && (lista.length > 0 || listaSueltas.length === 0) && (
            <ul className={styles.items}>
              {lista.map((c) => {
                // La guía se abre con el mismo filtro de origen, en la pestaña de prácticas.
                const href = filtroOrigenes.length > 0 ? `${rutaFicha(c)}?origen=${filtroOrigenes.join(",")}` : rutaFicha(c);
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
                      <Link href={href} className={styles.verFicha} aria-label={`Ver guía: ${c.tecnicaNombre} en ${c.subNombre}`}>
                        Ver guía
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
                Otras prácticas en esta área ({listaSueltas.length})
              </h4>
              <p className={styles.sueltasNota}>
                No forman parte de una guía: les falta la técnica del catálogo o la subárea, o su técnica y su subárea todavía no tienen guía.
              </p>
              <ul className={styles.items}>
                {listaSueltas.map((p) => (
                  <li key={p.id} className={styles.item}>
                    <Link href={rutaPractica(p.id)} className={styles.itemTec}>
                      {p.nombre}
                    </Link>
                    <span className={styles.itemSub}>
                      {p.subNombre && `${p.subNombre} · `}
                      <span>{NIVELES[p.nivel - 1]}</span>
                    </span>
                    <div className={styles.itemBarra}>
                      <span className={styles.etiquetas}>
                        <EtiquetaOrigen origen={p.origen} />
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
            <span>
              Nivel de completitud
              <Ayuda texto={AYUDAS.completitud} etiqueta="Nivel de completitud" />:
            </span>
            <LeyendaCompletitud />
          </div>
        </aside>
      </div>
    </>
  );
}
