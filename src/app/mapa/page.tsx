import type { Metadata } from "next";

import { PageIntro } from "@/components/PageIntro";
import { getMapa, getTotales } from "@/lib/data";

import { MapaPracticas } from "./MapaPracticas";
import styles from "./mapa.module.css";

export const metadata: Metadata = { title: "Mapa de prácticas" };

export default function MapaPage() {
  const { areas, cruces, sinFicha } = getMapa();
  const totales = getTotales();
  const cifras = [
    { label: "Fichas", valor: totales.fichas },
    { label: "Prácticas", valor: totales.practicas },
    { label: "Técnicas", valor: totales.tecnicasConFichas },
  ];

  return (
    <main className={styles.main}>
      <PageIntro
        titulo="¿Cómo están usando otros docentes la IA generativa para enseñar lo que tú enseñas?"
        bajada="Elige el área que enseñas y el nivel de aprendizaje que buscas. Verás qué técnicas didácticas se han combinado con IA en ese tema y podrás abrir su ficha."
        extra={
          <dl className={styles.cifras}>
            {cifras.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.valor}</dd>
              </div>
            ))}
          </dl>
        }
      />
      <MapaPracticas areas={areas} cruces={cruces} sinFicha={sinFicha} />
    </main>
  );
}
