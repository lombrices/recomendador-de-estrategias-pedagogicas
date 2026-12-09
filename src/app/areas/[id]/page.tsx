import type { Metadata } from "next";
import { Suspense } from "react";

import { Cargando } from "@/components/Cargando";
import { getAreaDetalle, getAreaIds } from "@/lib/data";

import { AreaArticulo } from "../AreaArticulo";

export function generateStaticParams() {
  return getAreaIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/areas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const area = getAreaDetalle(id);
  return { title: area ? `${area.nombre} · Áreas de SWEBOK` : "Áreas de SWEBOK" };
}

// Lo que depende de la URL va dentro de <Suspense>, para que la navegación sea instantánea.
export default function AreaPage({ params }: PageProps<"/areas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Area params={params} />
    </Suspense>
  );
}

async function Area({ params }: Pick<PageProps<"/areas/[id]">, "params">) {
  const { id } = await params;
  return <AreaArticulo id={id} />;
}
