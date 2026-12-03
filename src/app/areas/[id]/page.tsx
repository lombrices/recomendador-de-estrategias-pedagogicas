import type { Metadata } from "next";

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

export default async function AreaPage({ params }: PageProps<"/areas/[id]">) {
  const { id } = await params;
  return <AreaArticulo id={id} />;
}
