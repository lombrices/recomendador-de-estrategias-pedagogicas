import type { Metadata } from "next";
import { Suspense } from "react";

import { Cargando } from "@/components/Cargando";
import { getTecnicaDetalle, getTecnicaIds } from "@/lib/data";

import { TecnicaArticulo } from "../TecnicaArticulo";

export function generateStaticParams() {
  return getTecnicaIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/tecnicas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const detalle = getTecnicaDetalle(id);
  return { title: detalle ? `${detalle.tecnica.nombre} · Técnicas didácticas` : "Técnicas didácticas" };
}

// Lo que depende de la URL va dentro de <Suspense>, para que la navegación sea instantánea.
export default function TecnicaPage({ params }: PageProps<"/tecnicas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Tecnica params={params} />
    </Suspense>
  );
}

async function Tecnica({ params }: Pick<PageProps<"/tecnicas/[id]">, "params">) {
  const { id } = await params;
  return <TecnicaArticulo id={id} />;
}
