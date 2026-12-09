import { EnlaceExterno, PageIntro } from "@/components/PageIntro";
import { getTecnicasLista } from "@/lib/data";

import { TecnicasExplorador } from "./TecnicasExplorador";
import styles from "./tecnicas.module.css";

export default function TecnicasLayout({ children }: LayoutProps<"/tecnicas">) {
  return (
    <main className={styles.main}>
      <PageIntro
        titulo="100 técnicas didácticas"
        bajada="La colección de la Universidad Abierta y a Distancia de México (UnADM) describe cien técnicas para enseñar y aprender, ordenadas en seis niveles. Aquí encontrarás un resumen de cada una, usado con autorización."
        extra={<EnlaceExterno href="https://100tecnicasdidacticas.unadmexico.mx/index.html">Ver la colección en la UnADM</EnlaceExterno>}
      />
      <TecnicasExplorador tecnicas={getTecnicasLista()}>{children}</TecnicasExplorador>
    </main>
  );
}
