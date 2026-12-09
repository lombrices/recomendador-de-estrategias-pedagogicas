"use client";

import { useState, type ReactNode } from "react";

import { PuntoCompletitud } from "@/components/BarraCompletitud";
import { Ayuda } from "@/components/Ayuda";
import { ComoLeerPractica, EtiquetaEntrevista, PillCompletitud, PracticaContenido } from "@/components/Practica";
import { RoleBadge, RoleIcon } from "@/components/RoleIcon";
import { AYUDAS, COMPLETITUD, COMPLETITUD_ORDEN, ROL_ORDEN, ROLES, rolesDePractica as rolesDe } from "@/lib/catalogo";
import type { PracticaFicha } from "@/lib/data";
import type { Completitud, RolIA } from "@/lib/types";

import styles from "./ficha.module.css";

type Pestana = "resumen" | "tecnica" | "practicas";

interface Resumen {
  apr: string;
  uti: string;
  comp: string;
  subDesc: string;
  subCod: string;
}

export function FichaPestanas({ practicas, resumen, panelTecnica }: { practicas: PracticaFicha[]; resumen: Resumen; panelTecnica: ReactNode }) {
  const [pestana, setPestana] = useState<Pestana>("resumen");
  const [rol, setRol] = useState<RolIA | null>(null);
  const [comp, setComp] = useState<Completitud | null>(null);
  const [abiertas, setAbiertas] = useState<Record<number, boolean>>({ 1: true });

  const conteoRoles = new Map<RolIA, number>();
  practicas.forEach((p) => rolesDe(p).forEach((r) => conteoRoles.set(r, (conteoRoles.get(r) ?? 0) + 1)));
  const maxRol = Math.max(1, ...conteoRoles.values());
  const roles = ROL_ORDEN.filter((r) => conteoRoles.has(r));

  const visibles = practicas.filter((p) => (!rol || rolesDe(p).includes(rol)) && (!comp || p.comp === comp));

  const pestanas: { id: Pestana; label: string }[] = [
    { id: "resumen", label: "Resumen" },
    { id: "tecnica", label: "La técnica" },
    { id: "practicas", label: `Prácticas (${practicas.length})` },
  ];

  return (
    <>
      <div role="tablist" aria-label="Secciones de la guía" className={styles.tabs}>
        {pestanas.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={pestana === t.id}
            aria-controls={`panel-${t.id}`}
            className={styles.tab}
            onClick={() => setPestana(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`panel-${pestana}`} role="tabpanel" aria-labelledby={`tab-${pestana}`}>
        {pestana === "resumen" && (
          <div className={styles.columnas}>
            <div className={styles.principal}>
              <section>
                <h2 className={styles.h2}>Qué aprende el estudiante</h2>
                <p className={styles.texto}>{resumen.apr}</p>
              </section>
              <section>
                <h2 className={styles.h2}>Por qué sirve en esta área</h2>
                <p className={styles.texto}>{resumen.uti}</p>
              </section>
              <section className={styles.competencias}>
                <h2 className={styles.h2}>Competencias que la IA no debería reemplazar</h2>
                <p className={styles.texto}>{resumen.comp}</p>
              </section>
            </div>
            <aside className={styles.lateral}>
              <section className={styles.caja}>
                <h2 className={styles.h2Caja}>
                  Qué hace la IA en estas prácticas
                  <Ayuda texto={AYUDAS.rolesIA} etiqueta="Qué hace la IA" alinear="derecha" />
                </h2>
                <p className={styles.cajaNota}>Elige un rol para ver sus prácticas.</p>
                <ul className={styles.roles}>
                  {roles.map((r) => (
                    <li key={r}>
                      <button
                        type="button"
                        className={styles.rolFila}
                        onClick={() => {
                          setRol(r);
                          setPestana("practicas");
                        }}
                      >
                        <RoleBadge rol={r} box={28} size={18} />
                        <span className={styles.rolNombre}>{ROLES[r].nombre}</span>
                        <span aria-hidden="true" className={styles.rolBarra}>
                          <span style={{ width: `${(conteoRoles.get(r)! * 100) / maxRol}%`, background: ROLES[r].fg }} />
                        </span>
                        <span className={styles.rolN}>
                          {conteoRoles.get(r)}
                          <span className="visually-hidden"> prácticas</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <p className={styles.sobre}>
                <strong>Sobre la subárea.</strong> {resumen.subDesc} SWEBOK v4, {resumen.subCod}.
              </p>
            </aside>
          </div>
        )}

        {pestana === "tecnica" && panelTecnica}

        {pestana === "practicas" && (
          <div className={styles.practicas}>
            <div className={styles.filtros}>
              <div className={styles.filtro}>
                <span id="lbl-rol" className={styles.filtroLabel}>
                  Qué hace la IA
                </span>
                <div role="group" aria-labelledby="lbl-rol" className={styles.chipsRol}>
                  <button type="button" aria-pressed={!rol} onClick={() => setRol(null)} className={`${styles.chip} ${styles.chipTodas}`}>
                    Todas
                  </button>
                  {roles.map((r) => {
                    const on = rol === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setRol(on ? null : r)}
                        className={styles.chip}
                        style={on ? { borderColor: ROLES[r].fg, background: ROLES[r].bg, color: ROLES[r].fg } : undefined}
                      >
                        <RoleIcon rol={r} size={15} decorativo />
                        {ROLES[r].nombre}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className={styles.filtro}>
                <span id="lbl-comp" className={styles.filtroLabel}>
                  Completitud
                </span>
                <div role="group" aria-labelledby="lbl-comp" className={styles.segmentado}>
                  {[null, ...COMPLETITUD_ORDEN].map((k) => (
                    <button key={k ?? "todas"} type="button" aria-pressed={comp === k} onClick={() => setComp(k)}>
                      {k && <PuntoCompletitud color={COMPLETITUD[k].dot} />}
                      {k ? COMPLETITUD[k].nombre : "Todas"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.barraInfo}>
              <span className={styles.gris}>
                {visibles.length} de {practicas.length} prácticas
              </span>
              <ComoLeerPractica />
            </div>

            <div className={styles.listaPracticas}>
              {visibles.map((p) => {
                const abierta = !!abiertas[p.n];
                const panelId = `practica-${p.n}`;
                return (
                  <div key={p.id} className={styles.practica} data-abierta={abierta}>
                    <button
                      type="button"
                      className={styles.practicaBtn}
                      aria-expanded={abierta}
                      aria-controls={panelId}
                      onClick={() => setAbiertas((a) => ({ ...a, [p.n]: !a[p.n] }))}
                    >
                      <span className={styles.practicaNum}>PR-{p.n}</span>
                      <span className={styles.practicaTitulo}>
                        <span className={styles.practicaNombre}>{p.nombre}</span>
                        <span className={styles.practicaRoles}>
                          {rolesDe(p).map((r) => (
                            <RoleBadge key={r} rol={r} box={24} size={14} title={ROLES[r].nombre} />
                          ))}
                        </span>
                        {p.entrevista && <EtiquetaEntrevista />}
                        {p.contra && <span className={styles.evitar}>Uso a evitar</span>}
                      </span>
                      <span className={styles.compCelda}>
                        <PillCompletitud comp={p.comp} />
                      </span>
                      <span aria-hidden="true" className={styles.chev}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </span>
                    </button>

                    {abierta && (
                      <div id={panelId} className={styles.practicaPanel}>
                        <PracticaContenido p={p} />
                      </div>
                    )}
                  </div>
                );
              })}
              {visibles.length === 0 && <p className={styles.vacio}>Ninguna práctica coincide con estos filtros.</p>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
