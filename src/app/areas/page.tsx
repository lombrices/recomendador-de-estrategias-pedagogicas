import type { Metadata } from "next";

import { AreaArticulo } from "./AreaArticulo";
import { AREA_POR_DEFECTO } from "./constantes";

export const metadata: Metadata = { title: "Áreas de SWEBOK" };

export default function AreasPage() {
  return <AreaArticulo id={AREA_POR_DEFECTO} />;
}
