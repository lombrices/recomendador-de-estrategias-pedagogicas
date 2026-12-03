import type { Metadata } from "next";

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

export default async function TecnicaPage({ params }: PageProps<"/tecnicas/[id]">) {
  const { id } = await params;
  return <TecnicaArticulo id={id} />;
}
