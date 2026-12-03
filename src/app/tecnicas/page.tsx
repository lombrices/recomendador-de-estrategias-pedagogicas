import type { Metadata } from "next";

import { TECNICA_POR_DEFECTO } from "./constantes";
import { TecnicaArticulo } from "./TecnicaArticulo";

export const metadata: Metadata = { title: "Técnicas didácticas" };

export default function TecnicasPage() {
  return <TecnicaArticulo id={TECNICA_POR_DEFECTO} />;
}
