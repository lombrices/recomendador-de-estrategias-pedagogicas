import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Ayuda } from "@/components/Ayuda";
import { BarraCompletitud, PuntoCompletitud } from "@/components/BarraCompletitud";
import { Cargando } from "@/components/Cargando";
import { Observacion } from "@/components/Observacion";
import { PasosTecnica } from "@/components/PasosTecnica";
import { AYUDAS, COMPLETITUD, COMPLETITUD_ORDEN, NIVELES, nombreNivel, ORIGEN_ORDEN, ORIGENES, rutaFicha, rutaTecnica } from "@/lib/catalogo";
import { conteoCompletitud, getFichaDetalle, getFichaRefs } from "@/lib/data";

import { FichaPestanas } from "./FichaPestanas";
import styles from "./ficha.module.css";

export function generateStaticParams() {
  return getFichaRefs();
}

export async function generateMetadata({ params }: PageProps<"/fichas/[area]/[subarea]/[tecnica]">): Promise<Metadata> {
  const d = getFichaDetalle(await params);
  return { title: d ? `${d.tecnica.nombre} en ${d.subarea.nombre}` : "Guía" };
}

// Lo que depende de la URL va dentro de <Suspense>, para que la navegación sea instantánea.
export default function FichaPage({ params }: PageProps<"/fichas/[area]/[subarea]/[tecnica]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Ficha params={params} />
    </Suspense>
  );
}

async function Ficha({ params }: Pick<PageProps<"/fichas/[area]/[subarea]/[tecnica]">, "params">) {
  const d = getFichaDetalle(await params);
  if (!d) notFound();
  const { tecnica: t, subarea: sub, practicas } = d;
  const conteo = conteoCompletitud(practicas);
  /** Lo que se envía al formulario de observaciones. */
  const guia = { pagina: `Guía: ${t.nombre} en ${sub.nombre} (${t.id})`, ruta: rutaFicha(d.ficha) };
  const porOrigen = ORIGEN_ORDEN.map((o) => [o, practicas.filter((p) => p.origen === o).length] as const).filter(([, n]) => n > 0);

  const panelTecnica = (
    <div className={styles.columnas}>
      <div className={styles.principal}>
        <section>
          <h2 className={styles.h2}>En qué consiste</h2>
          <p className={styles.texto}>{t.def}</p>
          {t.fort && <p className={`${styles.texto} ${styles.fort}`}>{t.fort}</p>}
        </section>
        {t.pasos.length > 0 && (
          <section>
            <h2 className={`${styles.h2} ${styles.h2Pasos}`}>Cómo se aplica</h2>
            <PasosTecnica pasos={t.pasos} variante="contorno" />
          </section>
        )}
        {t.rec.length > 0 && (
          <details className={styles.tomarEnCuenta}>
            <summary>
              Para tomar en cuenta
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A6870" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <ul>
              {t.rec.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </details>
        )}
        <p className={styles.fuente}>
          Fuente: UnADM (2023). <em>100 Técnicas Didácticas de Enseñanza y Aprendizaje</em>, fascículo {t.fasc}, pp. {t.pag.join("–")}. Resumen
          usado con autorización. <Link href={rutaTecnica(t.id)}>Ver la técnica completa</Link>
        </p>
      </div>
      <aside className={styles.lateral}>
        {t.car.length > 0 && (
          <section className={styles.caja}>
            <h2 className={styles.h2Caja}>Características</h2>
            <ul className={styles.cajaLista}>
              {t.car.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </section>
        )}
        {t.est.length > 0 && (
          <section className={styles.caja}>
            <h2 className={styles.h2Caja}>Estructura</h2>
            <dl className={styles.estructura}>
              {t.est.map(([nombre, texto]) => (
                <div key={nombre}>
                  <dt>{nombre}</dt>
                  <dd>{texto}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </aside>
    </div>
  );

  return (
    <>
      <nav aria-label="Ruta" className={styles.ruta}>
        <Link href="/mapa">Mapa de prácticas</Link>
        <span aria-hidden="true" className={styles.sep}>
          /
        </span>
        <span>{d.area.nombre}</span>
        <span aria-hidden="true" className={styles.sep}>
          /
        </span>
        <span aria-current="page">{sub.nombre}</span>
      </nav>

      <main className={styles.main}>
        <div className={styles.titulares}>
          <p className={styles.gris}>
            Guía · Técnica didáctica {t.id} · {d.area.nombre}
          </p>
          <h1 className={styles.h1}>{t.nombre}</h1>
          <p className={styles.en}>en {sub.nombre}</p>
          <Observacion pagina={guia.pagina} ruta={guia.ruta} />
        </div>

        <dl className={styles.resumen}>
          <div className={styles.resumenNivel}>
            <dt>
              Nivel de aprendizaje
              <Ayuda texto={AYUDAS.nivel} etiqueta="Nivel de aprendizaje" />
            </dt>
            <dd className={styles.nivelValor}>
              {nombreNivel(t.nv)} <span>· {t.nv} de 6</span>
            </dd>
            <dd role="img" aria-label={`Nivel ${t.nv} de 6`} className={styles.nivelBarras}>
              {NIVELES.map((n, i) => (
                <span key={n} title={n} data-activo={i < t.nv} />
              ))}
            </dd>
          </div>
          <div className={styles.resumenPracticas}>
            <dt>Prácticas con IA</dt>
            <dd className={styles.cifra}>{practicas.length}</dd>
            <dd className={styles.gris}>de {d.nFuentes} fuentes</dd>
            <dd className={styles.gris}>
              {porOrigen.map(([o, n]) => `${n} ${n === 1 ? ORIGENES[o].nombre.toLowerCase() : ORIGENES[o].plural.toLowerCase()}`).join(" · ")}
              <Ayuda texto={AYUDAS.origen} etiqueta="De dónde viene la práctica" />
            </dd>
          </div>
          <div className={styles.resumenComp}>
            <dt>
              Nivel de completitud de las prácticas
              <Ayuda texto={AYUDAS.completitud} etiqueta="Nivel de completitud" alinear="derecha" />
            </dt>
            <dd className={styles.compBarra}>
              <BarraCompletitud conteo={conteo} alto={10} />
            </dd>
            <dd className={styles.compLeyenda}>
              {COMPLETITUD_ORDEN.map((k, i) => (
                <span key={k}>
                  <PuntoCompletitud color={COMPLETITUD[k].dot} />
                  {COMPLETITUD[k].nombre} <strong>{conteo[i]}</strong>
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <FichaPestanas
          practicas={practicas}
          resumen={{ apr: d.ficha.apr, uti: d.ficha.uti, comp: d.ficha.comp, subDesc: sub.desc, subCod: sub.cod }}
          panelTecnica={panelTecnica}
          guia={guia}
        />
      </main>
    </>
  );
}
