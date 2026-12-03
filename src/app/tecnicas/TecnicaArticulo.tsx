import Link from "next/link";
import { notFound } from "next/navigation";

import { PasosTecnica } from "@/components/PasosTecnica";
import { nombreNivel, rutaFicha } from "@/lib/catalogo";
import { getTecnicaDetalle } from "@/lib/data";

import styles from "./tecnicas.module.css";

export function TecnicaArticulo({ id }: { id: string }) {
  const detalle = getTecnicaDetalle(id);
  if (!detalle) notFound();
  const { tecnica: t, fichas } = detalle;

  const bloques = (
    [
      ["Características", t.car],
      ["Utilidad", t.uti],
      ["Recomendaciones", t.rec],
      ["Estructura", t.est.map(([nombre, texto]) => `${nombre}: ${texto}`)],
    ] as const
  ).filter(([, items]) => items.length > 0);

  return (
    <article className={`${styles.tarjeta} ${styles.articulo}`}>
      <header className={styles.articuloCabecera}>
        <div className={styles.meta}>
          <span className={styles.tabular}>{t.id}</span>
          <span>
            Nivel {t.nv} · <strong>{nombreNivel(t.nv)}</strong>
          </span>
          <span>
            Fascículo {t.fasc}, pp. {t.pag.join("–")}
          </span>
        </div>
        <h2 className={styles.articuloTitulo}>{t.nombre}</h2>
        <p className={styles.def}>{t.def}</p>
        {t.fort && <p className={styles.fort}>{t.fort}</p>}
      </header>

      {t.pasos.length > 0 && (
        <section className={styles.seccion}>
          <h3 className={styles.h3}>Cómo se aplica</h3>
          <PasosTecnica pasos={t.pasos} />
        </section>
      )}

      <div className={styles.bloques}>
        {bloques.map(([titulo, items]) => (
          <details key={titulo} className={styles.bloque}>
            <summary>
              <span className={styles.chev} aria-hidden="true">
                ›
              </span>
              <span className={styles.bloqueTitulo}>{titulo}</span>
              <span className={styles.bloqueN}>{items.length}</span>
            </summary>
            <ul>
              {items.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>

      <section className={styles.conIA}>
        <h3 className={styles.h3Chico}>Con IA, en esta herramienta</h3>
        {fichas.length > 0 ? (
          <ul className={styles.fichas}>
            {fichas.map((f) => (
              <li key={`${f.area}/${f.subarea}`}>
                <Link href={rutaFicha(f)} className={styles.fichaLink}>
                  <span className={styles.subrayado}>{f.subNombre}</span>
                  <span className={styles.fichaN}>{f.n} prácticas</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.gris}>Todavía no encontramos prácticas con IA generativa que usen esta técnica en ingeniería de software.</p>
        )}
      </section>

      <p className={styles.fuente}>
        López Martínez, Rojas Delgado, Álvarez Anaya y Campos Hernández (2023). <em>100 Técnicas Didácticas de Enseñanza y Aprendizaje</em>,
        fascículo {t.fasc}. UnADM. Resumen usado con autorización.
      </p>
    </article>
  );
}
