import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Ayuda } from "@/components/Ayuda";
import { Cargando } from "@/components/Cargando";
import { Observacion } from "@/components/Observacion";
import { ComoLeerPractica, EtiquetaOrigen, PillCompletitud, PracticaContenido } from "@/components/Practica";
import { RoleBadge } from "@/components/RoleIcon";
import { AYUDAS, MOTIVOS_SIN_CLASIFICAR, NIVELES, nombreNivel, ROLES, rolesDePractica, rutaArea, rutaPractica, rutaTecnica } from "@/lib/catalogo";
import { getPracticaSinFicha, getPracticaSinFichaIds } from "@/lib/data";

import styles from "./practica.module.css";

export function generateStaticParams() {
  return getPracticaSinFichaIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/practicas/[id]">): Promise<Metadata> {
  const d = getPracticaSinFicha((await params).id);
  return { title: d ? d.practica.nombre : "Práctica" };
}

// Lo que depende de la URL va dentro de <Suspense>, para que la navegación sea instantánea.
export default function PracticaPage({ params }: PageProps<"/practicas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Practica params={params} />
    </Suspense>
  );
}

async function Practica({ params }: Pick<PageProps<"/practicas/[id]">, "params">) {
  const d = getPracticaSinFicha((await params).id);
  if (!d) notFound();
  const { practica: p, area, subarea, tecnica } = d;
  const roles = rolesDePractica(p);

  const motivos = [
    p.motivoTecnica && { titulo: "Sin técnica del catálogo", texto: MOTIVOS_SIN_CLASIFICAR[p.motivoTecnica] },
    !subarea && { titulo: "Sin subárea", texto: p.motivoSubarea ? MOTIVOS_SIN_CLASIFICAR[p.motivoSubarea] : null },
  ].filter((m) => !!m);

  return (
    <>
      <nav aria-label="Ruta" className={styles.ruta}>
        <Link href="/mapa">Mapa de prácticas</Link>
        <span aria-hidden="true" className={styles.sep}>
          /
        </span>
        <Link href={rutaArea(area.id)}>{area.nombre}</Link>
        <span aria-hidden="true" className={styles.sep}>
          /
        </span>
        <span aria-current="page">{subarea?.nombre ?? "Sin subárea"}</span>
      </nav>

      <main className={styles.main}>
        <div className={styles.titulares}>
          <p className={styles.gris}>
            Práctica {p.id} · {area.nombre}
          </p>
          <h1 className={styles.h1}>{p.nombre}</h1>
          <Observacion pagina={`Práctica ${p.id}: ${p.nombre}`} ruta={rutaPractica(p.id)} />
          <ul className={styles.etiquetas} aria-label="Clasificación">
            <li className={styles.etiquetaOrigen}>
              <EtiquetaOrigen origen={p.origen} grande />
              <Ayuda texto={AYUDAS.origen} etiqueta="De dónde viene la práctica" />
            </li>
            {motivos.map((m) => (
              <li key={m.titulo} className={styles.etiqueta}>
                {m.titulo}
              </li>
            ))}
            {p.contra && <li className={`${styles.etiqueta} ${styles.evitar}`}>Uso a evitar</li>}
          </ul>
        </div>

        <dl className={styles.resumen}>
          <div className={styles.resumenNivel}>
            <dt>
              Nivel de aprendizaje
              <Ayuda texto={AYUDAS.nivel} etiqueta="Nivel de aprendizaje" />
            </dt>
            <dd className={styles.valor}>
              {nombreNivel(p.nivel)} <span>· {p.nivel} de 6</span>
            </dd>
            <dd role="img" aria-label={`Nivel ${p.nivel} de 6`} className={styles.nivelBarras}>
              {NIVELES.map((n, i) => (
                <span key={n} title={n} data-activo={i < p.nivel} />
              ))}
            </dd>
          </div>
          <div className={styles.resumenTema}>
            <dt>Tema</dt>
            <dd className={styles.valor}>{subarea?.nombre ?? "Sin subárea"}</dd>
            <dd className={styles.gris}>{area.nombre}</dd>
          </div>
          <div className={styles.resumenIA}>
            <dt>
              Qué hace la IA
              <Ayuda texto={AYUDAS.rolesIA} etiqueta="Qué hace la IA" alinear="derecha" />
            </dt>
            <dd className={styles.roles}>
              {roles.map((r) => (
                <span key={r} className={styles.rol}>
                  <RoleBadge rol={r} box={24} size={14} />
                  {ROLES[r].nombre}
                </span>
              ))}
            </dd>
            <dd className={styles.comp}>
              Nivel de completitud
              <Ayuda texto={AYUDAS.completitud} etiqueta="Nivel de completitud" alinear="derecha" />
              <PillCompletitud comp={p.comp} />
            </dd>
          </div>
        </dl>

        <aside className={styles.aviso}>
          <p>
            <strong>Esta práctica no forma parte de una guía.</strong> Las guías reúnen las prácticas de una técnica didáctica del catálogo en un
            tema de SWEBOK
            {tecnica && subarea ? ", y la técnica y el tema de esta práctica todavía no tienen una guía." : ", y a esta le falta alguno de esos datos."}
            {!tecnica && " Por eso su nivel de aprendizaje se asignó directamente, sin pasar por una técnica."}
          </p>
          {(motivos.some((m) => m.texto) || tecnica) && (
            <ul>
              {tecnica && (
                <li>
                  Técnica: <Link href={rutaTecnica(tecnica.id)}>{tecnica.nombre}</Link>
                </li>
              )}
              {motivos
                .filter((m) => m.texto)
                .map((m) => (
                  <li key={m.titulo}>
                    {m.titulo}: {m.texto}.
                  </li>
                ))}
            </ul>
          )}
        </aside>

        <section aria-labelledby="practica-h" className={styles.practica}>
          <div className={styles.practicaCabecera}>
            <h2 id="practica-h" className={styles.h2}>
              Cómo se lleva a cabo
            </h2>
            <ComoLeerPractica />
          </div>
          <div className={styles.practicaCuerpo}>
            <PracticaContenido p={p} />
          </div>
        </section>

        <p className={styles.volver}>
          <Link href={rutaArea(area.id)}>Ver las demás prácticas de {area.nombre}</Link>
        </p>
      </main>
    </>
  );
}
