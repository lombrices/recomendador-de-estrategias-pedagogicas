import Link from "next/link";

import { PuntoCompletitud } from "@/components/BarraCompletitud";
import { COMPLETITUD, COMPLETITUD_ORDEN, rutaFicha } from "@/lib/catalogo";
import { getTotales } from "@/lib/data";

import styles from "./page.module.css";

/** Guía que se muestra como ejemplo desde la portada. */
const FICHA_EJEMPLO = { tecnica: "T044", area: "construction", subarea: "software-construction-fundamentals" };

const ICONOS = {
  mapa: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  fichas: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </>
  ),
  tecnicas: (
    <>
      <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
    </>
  ),
  areas: (
    <>
      <path d="m12 2 9 5-9 5-9-5z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </>
  ),
};

export default function Inicio() {
  const totales = getTotales();

  const contenido = [
    { href: "/mapa", icono: ICONOS.mapa, titulo: "Mapa de prácticas", texto: "Cruza el área que enseñas con el nivel de aprendizaje que buscas y muestra qué técnicas se han usado con IA." },
    { href: rutaFicha(FICHA_EJEMPLO), icono: ICONOS.fichas, titulo: "Guías", texto: "Una por cada técnica aplicada a un tema: qué se aprende, por qué sirve y las prácticas paso a paso, con quién hace qué." },
    { href: "/tecnicas", icono: ICONOS.tecnicas, titulo: "Técnicas didácticas", texto: `Las ${totales.tecnicas} técnicas de la colección de la UnADM, explicadas en detalle y ordenadas por nivel.` },
    { href: "/areas", icono: ICONOS.areas, titulo: "Áreas de SWEBOK", texto: "Los temas de la ingeniería de software según la guía SWEBOK v4, con lo que incluye cada uno." },
  ];

  const cifras = [
    { valor: totales.practicas, label: "prácticas con IA" },
    { valor: totales.fichas, label: "guías por técnica y tema" },
    { valor: totales.tecnicas, label: "técnicas didácticas" },
    { valor: totales.areas, label: "áreas de SWEBOK" },
  ];

  return (
    <>
      <main>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroTexto}>
              <p className={styles.eyebrow}>Para docentes de Ingeniería de Software</p>
              <h1 className={styles.heroTitulo}>Ideas para enseñar con IA generativa, tomadas de experiencias reales en el aula</h1>
              <p className={styles.heroBajada}>
                Esta herramienta reúne prácticas pedagógicas con IA generativa que otros docentes ya aplicaron y publicaron. Las ordena según el
                tema que enseñas y la técnica didáctica que usan, y explica qué hace la IA en cada paso.
              </p>
              <div className={styles.acciones}>
                <Link href="/mapa" className={styles.cta}>
                  Explorar el mapa de prácticas<span aria-hidden="true">→</span>
                </Link>
                <a href="#como" className={styles.secundario}>
                  Cómo usarla
                </a>
              </div>
            </div>
            <dl className={styles.cifras}>
              {cifras.map((c) => (
                <div key={c.label} className={styles.cifra}>
                  <dt>{c.label}</dt>
                  <dd>{c.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className={styles.cuerpo}>
          <section aria-labelledby="contiene-h" className={styles.seccionColumna}>
            <h2 id="contiene-h" className={styles.h2}>
              Qué contiene
            </h2>
            <ul className={styles.contenido}>
              {contenido.map((c) => (
                <li key={c.titulo}>
                  <Link href={c.href} className={styles.contenidoLink}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1F5E57" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
                      {c.icono}
                    </svg>
                    <span className={styles.contenidoTexto}>
                      <strong>{c.titulo}</strong>
                      <span>{c.texto}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section id="como" aria-labelledby="como-h" className={styles.seccionFila}>
            <div className={styles.lateral}>
              <h2 id="como-h" className={styles.h2}>
                Cómo usarla
              </h2>
              <p className={styles.gris}>En tres pasos llegas desde el tema de tu curso a una práctica que puedes adaptar.</p>
            </div>
            <ol className={styles.pasos}>
              <li>
                <span className={styles.pasoNum}>Paso 1</span>
                <strong>Ubica el tema que enseñas</strong>
                <span className={styles.gris}>En el mapa, abre el área (por ejemplo, Construcción o Pruebas) y elige el nivel de aprendizaje que buscas.</span>
              </li>
              <li>
                <span className={styles.pasoNum}>Paso 2</span>
                <strong>Compara las técnicas</strong>
                <span className={styles.gris}>Revisa qué técnicas didácticas aparecen, cuántas prácticas las respaldan y qué tan completa es su descripción.</span>
              </li>
              <li>
                <span className={styles.pasoNum}>Paso 3</span>
                <strong>Lee la guía y adáptala</strong>
                <span className={styles.gris}>Cada práctica indica qué hace el estudiante, el docente y la IA en cada paso, y en qué fijarse antes de aplicarla.</span>
              </li>
            </ol>
          </section>

          <section aria-labelledby="leer-h" className={`${styles.seccionFila} ${styles.recuadro}`}>
            <div className={styles.lateral}>
              <h2 id="leer-h" className={styles.h2Chico}>
                Antes de leer una guía
              </h2>
              <p className={styles.gris}>Las prácticas vienen de publicaciones, no son recetas probadas en tu curso. Estas marcas te ayudan a juzgarlas.</p>
            </div>
            <dl className={styles.marcas}>
              <div>
                <dt>Completitud</dt>
                <dd className={styles.gris}>Qué tan detallada está la práctica en la fuente.</dd>
                <dd className={styles.leyenda}>
                  {COMPLETITUD_ORDEN.map((k) => (
                    <span key={k}>
                      <PuntoCompletitud color={COMPLETITUD[k].dot} tam={9} />
                      {COMPLETITUD[k].nombre}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Rol de la IA</dt>
                <dd className={styles.gris}>
                  Qué hace la IA en cada paso: explicar, guiar, generar material, evaluar, producir la solución, entre otros. Cada rol tiene su
                  ícono.
                </dd>
              </div>
              <div>
                <dt>Uso a evitar</dt>
                <dd className={styles.gris}>Prácticas que la fuente reporta como perjudiciales para el aprendizaje. Se incluyen para que sepas reconocerlas.</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="origen-h" className={styles.seccionFila}>
            <div className={styles.lateral}>
              <h2 id="origen-h" className={styles.h2}>
                De dónde viene la información
              </h2>
            </div>
            <ul className={styles.origen}>
              <li>
                <strong>Prácticas</strong>
                <span>Una revisión de 33 revisiones sistemáticas sobre IA generativa en la enseñanza de la ingeniería de software, más los estudios primarios que citan.</span>
              </li>
              <li>
                <strong>Prácticas de entrevistas</strong>
                <span>
                  {totales.practicasEntrevistas} prácticas que relataron académicos de ingeniería de software de universidades chilenas en entrevistas del
                  proyecto. Llevan la etiqueta «Entrevista a docente» y se identifican solo con códigos, para resguardar el anonimato.
                </span>
              </li>
              <li>
                <strong>Técnicas didácticas</strong>
                <span>
                  <em>100 Técnicas Didácticas de Enseñanza y Aprendizaje</em> (UnADM, 2023). Resúmenes usados con autorización.
                </span>
              </li>
              <li>
                <strong>Temas</strong>
                <span>Guía SWEBOK v4.0a de la IEEE Computer Society (2025), traducida y resumida.</span>
              </li>
              <li>
                <strong>Rol de la IA</strong>
                <span>Taxonomía propia del proyecto, construida a partir de las prácticas revisadas.</span>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>
            Proyecto FONDECYT 11260438, <em>Formación Universitaria en Ingeniería de Software en la Era de la IA Generativa</em>. Universidad Austral de
            Chile.
          </span>
          <span>Investigadora responsable: Valeria Henríquez · Desarrollo: Claudia Vergara</span>
        </div>
      </footer>
    </>
  );
}
