import { PuntoCompletitud } from "@/components/BarraCompletitud";
import { RoleIcon } from "@/components/RoleIcon";
import { COMPLETITUD, COMPLETITUD_ORDEN, LETRAS_RACI, LETRAS_RACI_CORTO, ORIGENES, ROLES } from "@/lib/catalogo";
import type { Completitud, LetraRaci, Origen, Practica } from "@/lib/types";

import styles from "./Practica.module.css";

/*
 * Piezas de una práctica que comparten las fichas y la página de una práctica
 * sin ficha. Sin estado: sirven en componentes de servidor y de cliente.
 */

export function Letra({ letra }: { letra: LetraRaci | "" }) {
  if (!letra) return <span className={styles.sinLetra}>—</span>;
  return (
    <span className={styles.letra} data-letra={letra}>
      {letra}
    </span>
  );
}

export function PillCompletitud({ comp }: { comp: Completitud }) {
  const c = COMPLETITUD[comp];
  return (
    <span className={styles.compPill} style={{ background: c.bg, color: c.fg }}>
      <PuntoCompletitud color={c.dot} tam={7} />
      {c.nombre}
    </span>
  );
}

/** De dónde viene la práctica: revisión sistemática, estudio primario o entrevista a docente. */
export function EtiquetaOrigen({ origen, grande = false }: { origen: Origen; grande?: boolean }) {
  return (
    <span className={styles.origen} data-origen={origen} data-grande={grande}>
      {ORIGENES[origen].nombre}
    </span>
  );
}

/** Descripción, advertencias, tabla de quién hace qué y fuente. */
export function PracticaContenido({ p }: { p: Practica }) {
  return (
    <>
      <p className={styles.desc}>{p.desc}</p>
      {p.advertencias.length > 0 && (
        <p className={styles.atencion}>
          <strong>Atención:</strong> {p.advertencias.join(" ")}
        </p>
      )}
      <div className={styles.tablaScroll}>
        <table className={styles.tabla}>
          <caption>Quién hace qué en cada paso</caption>
          <thead>
            <tr>
              <th scope="col">Paso</th>
              <th scope="col" className={styles.colLetra}>
                Estudiante
              </th>
              <th scope="col" className={styles.colLetra}>
                Docente
              </th>
              <th scope="col" className={styles.colIA}>
                IA
              </th>
            </tr>
          </thead>
          <tbody>
            {p.pasos.map((s, i) => (
              <tr key={i}>
                <td>
                  <span className={styles.pasoNum}>{i + 1}.</span>
                  {s.accion}
                  {s.herramienta && <span className={styles.herramienta}>Herramienta: {s.herramienta}</span>}
                </td>
                <td className={styles.colLetra}>
                  <Letra letra={s.estudiante} />
                </td>
                <td className={styles.colLetra}>
                  <Letra letra={s.docente} />
                </td>
                <td className={styles.colIA}>
                  {s.ia.length === 0 ? (
                    <span className={styles.sinLetra}>—</span>
                  ) : (
                    <div className={styles.iaLista}>
                      {s.ia.map((x) => (
                        <span key={`${x.letra}-${x.rol}`} className={styles.iaItem}>
                          <Letra letra={x.letra} />
                          <span className={styles.iaRol} style={{ color: ROLES[x.rol].fg }}>
                            <RoleIcon rol={x.rol} size={15} decorativo />
                            {ROLES[x.rol].nombre}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.letras}>
        {LETRAS_RACI_CORTO.map(([letra, texto], i) => (
          <span key={letra}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <strong>{letra}</strong>: {texto}
          </span>
        ))}
      </p>
      <p className={styles.fuente}>
        Fuente: {p.ref} · Resultados: {p.hallazgos.length ? p.hallazgos.join(", ").toLowerCase() : "no reportados"}
      </p>
    </>
  );
}

/** Desplegable que explica las letras de la tabla y la completitud. */
export function ComoLeerPractica() {
  return (
    <details className={styles.comoLeer}>
      <summary>Cómo leer una práctica</summary>
      <div className={styles.comoLeerCaja}>
        <div className={styles.comoLeerQuien}>
          <p className={styles.negrita}>Quién hace qué</p>
          <div className={styles.raci}>
            {LETRAS_RACI.map((l) => [<Letra key={l.letra} letra={l.letra} />, <span key={`${l.letra}-d`}>{l.desc}</span>])}
          </div>
        </div>
        <div className={styles.comoLeerComp}>
          <p className={styles.negrita}>Completitud</p>
          {COMPLETITUD_ORDEN.map((k) => (
            <p key={k} className={styles.texto}>
              <PuntoCompletitud color={COMPLETITUD[k].dot} /> {COMPLETITUD[k].nombre}: {COMPLETITUD[k].desc}
            </p>
          ))}
        </div>
      </div>
    </details>
  );
}
