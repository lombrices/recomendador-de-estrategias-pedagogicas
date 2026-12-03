import "server-only";

import areasJson from "@/data/areas.json";
import fichasJson from "@/data/fichas.json";
import practicasJson from "@/data/practicas.json";
import tecnicasJson from "@/data/tecnicas.json";

import { COMPLETITUD_ORDEN } from "./catalogo";
import type { Area, ConteoCompletitud, Ficha, FichaRef, Nivel, Practica, Subarea, Tecnica } from "./types";

/*
 * Capa de datos. Los JSON de src/data son la única fuente; todo lo demás
 * (conteos del mapa, fichas por tema o por técnica) se deriva aquí.
 *
 * Las subáreas se identifican por área + subárea: SWEBOK repite algunos
 * identificadores entre áreas (p. ej. "practical-considerations" está en
 * Construcción y en Economía).
 */

const AREAS = areasJson as Area[];
const TECNICAS = tecnicasJson as unknown as Tecnica[];
const FICHAS = fichasJson as Ficha[];
const PRACTICAS = practicasJson as unknown as Record<string, Practica>;

const AREA_POR_ID = new Map(AREAS.map((a) => [a.id, a]));
const TECNICA_POR_ID = new Map(TECNICAS.map((t) => [t.id, t]));

function claveSub(area: string, subarea: string): string {
  return `${area}/${subarea}`;
}

const SUB_POR_CLAVE = new Map<string, Subarea>(
  AREAS.flatMap((a) => a.subs.map((s) => [claveSub(a.id, s.id), s] as const)),
);

/** Orden de SWEBOK de cada subárea, para listar temas en el orden de la guía. */
const ORDEN_SUB = new Map(
  AREAS.flatMap((a) => a.subs.map((s) => claveSub(a.id, s.id))).map((k, i) => [k, i]),
);

function claveFicha(f: FichaRef): string {
  return `${f.area}/${f.subarea}/${f.tecnica}`;
}

const FICHA_POR_CLAVE = new Map(FICHAS.map((f) => [claveFicha(f), f]));

function practicasDe(f: Ficha): Practica[] {
  return f.practicas.map((id) => {
    const p = PRACTICAS[id];
    if (!p) throw new Error(`Práctica ${id} no existe (ficha ${claveFicha(f)})`);
    return p;
  });
}

export function conteoCompletitud(practicas: Practica[]): ConteoCompletitud {
  const c: ConteoCompletitud = [0, 0, 0];
  practicas.forEach((p) => {
    c[COMPLETITUD_ORDEN.indexOf(p.comp)] += 1;
  });
  return c;
}

function tecnica(id: string): Tecnica {
  const t = TECNICA_POR_ID.get(id);
  if (!t) throw new Error(`Técnica ${id} no existe`);
  return t;
}

function subarea(area: string, sub: string): Subarea {
  const s = SUB_POR_CLAVE.get(claveSub(area, sub));
  if (!s) throw new Error(`Subárea ${area}/${sub} no existe`);
  return s;
}

/** Más prácticas primero; a igualdad, el orden de SWEBOK y luego el id de la técnica. */
function porRelevancia(a: Ficha, b: Ficha): number {
  return (
    b.practicas.length - a.practicas.length ||
    ORDEN_SUB.get(claveSub(a.area, a.subarea))! - ORDEN_SUB.get(claveSub(b.area, b.subarea))! ||
    a.tecnica.localeCompare(b.tecnica)
  );
}

/* ---------- Resumen general ---------- */

export function getTotales() {
  return {
    practicas: Object.keys(PRACTICAS).length,
    fichas: FICHAS.length,
    tecnicas: TECNICAS.length,
    tecnicasConFichas: new Set(FICHAS.map((f) => f.tecnica)).size,
    areas: AREAS.length,
  };
}

/* ---------- Mapa de prácticas ---------- */

export interface CruceMapa extends FichaRef {
  tecnicaNombre: string;
  subNombre: string;
  areaNombre: string;
  nivel: Nivel;
  n: number;
  comp: ConteoCompletitud;
}

export interface AreaMapa {
  id: string;
  cap: number;
  nombre: string;
  subs: { id: string; cod: string; nombre: string }[];
}

export function getMapa(): { areas: AreaMapa[]; cruces: CruceMapa[] } {
  return {
    areas: AREAS.map((a) => ({
      id: a.id,
      cap: a.cap,
      nombre: a.nombre,
      subs: a.subs.map((s) => ({ id: s.id, cod: s.cod, nombre: s.nombre })),
    })),
    cruces: FICHAS.map((f) => {
      const t = tecnica(f.tecnica);
      return {
        tecnica: f.tecnica,
        area: f.area,
        subarea: f.subarea,
        tecnicaNombre: t.nombre,
        subNombre: subarea(f.area, f.subarea).nombre,
        areaNombre: AREA_POR_ID.get(f.area)!.nombre,
        nivel: t.nv,
        n: f.practicas.length,
        comp: conteoCompletitud(practicasDe(f)),
      };
    }),
  };
}

/* ---------- Técnicas didácticas ---------- */

export interface TecnicaLista {
  id: string;
  nombre: string;
  nv: Nivel;
  /** Texto en el que busca el filtro de la lista. */
  busqueda: string;
  nPracticas: number;
}

export function getTecnicasLista(): TecnicaLista[] {
  return TECNICAS.map((t) => ({
    id: t.id,
    nombre: t.nombre,
    nv: t.nv,
    busqueda: `${t.id} ${t.nombre} ${t.def}`,
    nPracticas: FICHAS.filter((f) => f.tecnica === t.id).reduce((x, f) => x + f.practicas.length, 0),
  }));
}

export function getTecnicaIds(): string[] {
  return TECNICAS.map((t) => t.id);
}

export interface FichaDeTecnica extends FichaRef {
  subNombre: string;
  n: number;
}

export function getTecnicaDetalle(id: string): { tecnica: Tecnica; fichas: FichaDeTecnica[] } | null {
  const t = TECNICA_POR_ID.get(id);
  if (!t) return null;
  const fichas = FICHAS.filter((f) => f.tecnica === id)
    .sort(porRelevancia)
    .map((f) => ({
      tecnica: f.tecnica,
      area: f.area,
      subarea: f.subarea,
      subNombre: subarea(f.area, f.subarea).nombre,
      n: f.practicas.length,
    }));
  return { tecnica: t, fichas };
}

/* ---------- Áreas de SWEBOK ---------- */

function fichasDeSub(area: string, sub: string): Ficha[] {
  return FICHAS.filter((f) => f.area === area && f.subarea === sub).sort(porRelevancia);
}

export interface AreaLista {
  id: string;
  cap: number;
  nombre: string;
  nPracticas: number;
}

export function getAreasLista(): AreaLista[] {
  return AREAS.map((a) => ({
    id: a.id,
    cap: a.cap,
    nombre: a.nombre,
    nPracticas: FICHAS.filter((f) => f.area === a.id).reduce((x, f) => x + f.practicas.length, 0),
  }));
}

export function getAreaIds(): string[] {
  return AREAS.map((a) => a.id);
}

export interface SubareaDetalle extends Subarea {
  nPracticas: number;
  fichas: (FichaRef & { tecnicaNombre: string; n: number })[];
}

export interface AreaDetalle extends Omit<Area, "subs"> {
  subs: SubareaDetalle[];
  nFichas: number;
  nPracticas: number;
}

export function getAreaDetalle(id: string): AreaDetalle | null {
  const a = AREA_POR_ID.get(id);
  if (!a) return null;
  const subs = a.subs.map((s) => {
    const fichas = fichasDeSub(a.id, s.id).map((f) => ({
      tecnica: f.tecnica,
      area: f.area,
      subarea: f.subarea,
      tecnicaNombre: tecnica(f.tecnica).nombre,
      n: f.practicas.length,
    }));
    return { ...s, fichas, nPracticas: fichas.reduce((x, f) => x + f.n, 0) };
  });
  return {
    ...a,
    subs,
    nFichas: subs.reduce((x, s) => x + s.fichas.length, 0),
    nPracticas: subs.reduce((x, s) => x + s.nPracticas, 0),
  };
}

/* ---------- Fichas ---------- */

export function getFichaRefs(): FichaRef[] {
  return FICHAS.map(({ tecnica, area, subarea }) => ({ tecnica, area, subarea }));
}

export interface PracticaFicha extends Practica {
  id: string;
  /** Número de la práctica dentro de la ficha (PR-n). */
  n: number;
}

export interface FichaDetalle {
  ficha: Ficha;
  area: { id: string; nombre: string };
  subarea: Subarea;
  tecnica: Tecnica;
  practicas: PracticaFicha[];
  nFuentes: number;
}

export function getFichaDetalle(ref: FichaRef): FichaDetalle | null {
  const f = FICHA_POR_CLAVE.get(claveFicha(ref));
  if (!f) return null;
  const practicas = practicasDe(f).map((p, i) => ({ ...p, id: f.practicas[i], n: i + 1 }));
  return {
    ficha: f,
    area: { id: f.area, nombre: AREA_POR_ID.get(f.area)!.nombre },
    subarea: subarea(f.area, f.subarea),
    tecnica: tecnica(f.tecnica),
    practicas,
    nFuentes: new Set(practicas.map((p) => p.ref)).size,
  };
}
