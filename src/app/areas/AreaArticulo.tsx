import { notFound } from "next/navigation";

import { getAreaDetalle } from "@/lib/data";

import { TemasArea } from "./TemasArea";
import styles from "./areas.module.css";

export function AreaArticulo({ id }: { id: string }) {
  const a = getAreaDetalle(id);
  if (!a) notFound();

  const inicial = (a.subs.find((s) => s.nPracticas > 0) ?? a.subs[0])?.id ?? null;

  return (
    <article className={`${styles.tarjeta} ${styles.articulo}`}>
      <header className={styles.cabecera}>
        <p className={styles.meta}>
          Capítulo {a.cap} · <span lang="en">{a.en}</span>
        </p>
        <h2 className={styles.titulo}>{a.nombre}</h2>
        <p className={styles.desc}>{a.desc}</p>
        <dl className={styles.cifras}>
          <div>
            <dt>Temas</dt>
            <dd>{a.subs.length}</dd>
          </div>
          <div>
            <dt>Fichas</dt>
            <dd>{a.nFichas}</dd>
          </div>
          <div>
            <dt>Prácticas con IA</dt>
            <dd>{a.nPracticas}</dd>
          </div>
        </dl>
      </header>

      <section className={styles.temas}>
        <h3 className={styles.h3}>Temas del área</h3>
        {/* key: al cambiar de área se reinicia el tema abierto */}
        <TemasArea key={a.id} subs={a.subs} sinSubarea={a.sinSubarea} inicial={inicial} />
      </section>

      <p className={styles.fuente}>
        Washizaki, H. (ed.) (2025). <em>Guide to the Software Engineering Body of Knowledge (SWEBOK Guide), versión 4.0a</em>. IEEE Computer
        Society. Traducción resumida; no reproduce el texto original.
      </p>
    </article>
  );
}
