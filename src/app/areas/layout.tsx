import { EnlaceExterno, PageIntro } from "@/components/PageIntro";
import { getAreasLista } from "@/lib/data";

import { AreasNav } from "./AreasNav";
import styles from "./areas.module.css";

export default function AreasLayout({ children }: LayoutProps<"/areas">) {
  return (
    <main className={styles.main}>
      <PageIntro
        titulo="Áreas de la ingeniería de software"
        bajada="Para ordenar los temas usamos la guía SWEBOK v4 de la IEEE Computer Society, que divide la disciplina en 15 áreas de conocimiento. Cada área se divide en temas más específicos (subáreas)."
        extra={<EnlaceExterno href="https://computer.org/swebok">Ver la guía SWEBOK</EnlaceExterno>}
      />
      <div className={styles.cuerpo}>
        <AreasNav areas={getAreasLista()} />
        {children}
      </div>
    </main>
  );
}
