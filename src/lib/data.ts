import "server-only";

import { COMPLETITUD_ORDEN, ORIGEN_ORDEN } from "./catalogo";
import {
  FICHAS_FUENTE,
  PRACTICAS_FUENTE,
  SWEBOK,
  TECNICAS_FUENTE,
  type PracticaFuente,
  type TecnicaFuente,
} from "./fuente";
import type { Area, Completitud, ConteoCompletitud, Ficha, FichaRef, Nivel, Origen, Practica, PracticaSinFicha, Subarea, Tecnica } from "./types";

/*
 * Capa de datos. Los archivos originales de src/data (leídos en fuente.ts)
 * son la única fuente; aquí se convierten a lo que muestra la herramienta y
 * se deriva todo lo demás (conteos del mapa, fichas por tema o por técnica).
 *
 * Se muestran las prácticas que cuentan en la matriz (calidad.cuenta_en_matriz):
 * las de las fichas y, aparte, las que no tienen ficha (sin técnica del
 * catálogo, sin subárea o con un cruce que aún no tiene ficha), si ya tienen
 * nombre, descripción y pasos. Las prácticas de la literatura y las de las
 * entrevistas se tratan igual; Practica.origen las distingue.
 *
 * Las subáreas se identifican por área + subárea: SWEBOK repite algunos
 * identificadores entre áreas (p. ej. "practical-considerations" está en
 * Construcción y en Economía).
 */

/* ---------- Conversión desde los archivos originales ---------- */

/** Etiqueta que se muestra para cada tipo de hallazgo de evidencia.tipo_hallazgo. */
export const HALLAZGOS: Record<string, string> = {
  percepcion: "Percepción",
  "efecto-reportado": "Efecto medido",
  "sin-evaluacion": "Sin evaluación",
  "desempeno-herramienta": "Prueba de la herramienta",
};

/** Quita caracteres de control que traen algunos textos de la planilla (p. ej. "\b" al final de los nombres de SWEBOK). */
function limpiar(texto: string): string {
  return texto.replace(/[\u0000-\u001f\u007f]/g, "").trim();
}

/**
 * Referencia corta de la fuente. Un estudio primario se cita por autores y año
 * (lo que va antes de " — " en la referencia completa); una práctica tomada de
 * una revisión, por el estudio que esa revisión cita y la revisión.
 */
export function referenciaCorta(o: PracticaFuente["origen"]): string {
  // Entrevistas: solo los códigos de sesión y participante, sin la nota final (", ND" o ", NC").
  if (o.tipo_fuente === "entrevista") return (o.referencia ?? "Entrevista").replace(/,\s*N[A-Z]$/, "");
  if (o.tipo_fuente === "primario" && o.referencia) return o.referencia.split(" — ")[0];
  return `${o.estudio_primario} (citado en ${o.paper_id})`;
}

/** El objetivo de aprendizaje de las fichas termina en "Nivel: X.", que la ficha ya muestra aparte. */
export function sinNivel(aprendizaje: string): string {
  return aprendizaje.replace(/\s*Nivel: [^.]+\.\s*$/, "");
}

function aTecnica(t: TecnicaFuente): Tecnica {
  return {
    id: t.id,
    nombre: t.nombre,
    nv: t.nivel_taxonomico.codigo,
    fasc: t.fuente.fasciculo,
    pag: t.fuente.paginas,
    def: t.definicion.texto,
    fort: t.fortalece?.texto ?? null,
    car: t.caracteristicas.items,
    est: t.estructura.items.map((e) => [e.nombre, e.texto]),
    uti: t.utilidad.items,
    pasos: t.pasos.items.map((p) => [p.nombre, p.texto]),
    rec: t.recomendaciones.items,
  };
}

function aPractica(p: PracticaFuente): Practica {
  if (!p.nombre || !p.descripcion) throw new Error(`La práctica ${p.id} se muestra pero no tiene nombre o descripción`);
  return {
    nombre: p.nombre,
    desc: p.descripcion,
    hallazgos: p.evidencia.tipo_hallazgo.map((h) => HALLAZGOS[h] ?? h),
    contra: p.contraejemplo,
    advertencias: p.advertencias,
    ref: referenciaCorta(p.origen),
    comp: p.calidad.nivel_descripcion,
    origen: p.origen.tipo_fuente,
    pasos: p.raci.map((s) => ({
      accion: s.actividad,
      estudiante: s.estudiante ?? "",
      docente: s.docente ?? "",
      herramienta: s.herramienta ?? "",
      ia: s.ia.map(({ letra, rol }) => ({ letra, rol })),
    })),
  };
}

const AREAS: Area[] = SWEBOK.areas.map((a) => ({
  id: a.id,
  cap: a.capitulo,
  nombre: a.nombre_es,
  en: limpiar(a.nombre),
  desc: a.descripcion,
  subs: a.subareas.map((s) => ({
    id: s.id,
    cod: s.codigo,
    nombre: s.nombre_es,
    en: limpiar(s.nombre),
    desc: s.descripcion,
    temas: s.temas.map((t) => t.nombre_es),
  })),
}));

const TECNICAS: Tecnica[] = TECNICAS_FUENTE.map(aTecnica);

/** Las prácticas excluidas de la matriz no se muestran en ninguna parte. */
const EN_MATRIZ = PRACTICAS_FUENTE.filter((p) => p.calidad.cuenta_en_matriz);
const EXCLUIDAS = new Set(PRACTICAS_FUENTE.filter((p) => !p.calidad.cuenta_en_matriz).map((p) => p.id));

/** Prácticas de las fichas. */
const PRACTICAS: Record<string, Practica> = Object.fromEntries(EN_MATRIZ.filter((p) => p.ficha).map((p) => [p.id, aPractica(p)]));

/**
 * Las fichas listan sus prácticas de la literatura. Las de entrevistas indican
 * su ficha en el campo ficha y se agregan al final, después de las de la literatura.
 */
const ENTREVISTAS_POR_FICHA = new Map<string, string[]>();
for (const p of EN_MATRIZ) {
  if (p.origen.tipo_fuente !== "entrevista" || !p.ficha) continue;
  if (!FICHAS_FUENTE.some((f) => f.id === p.ficha)) throw new Error(`La práctica ${p.id} apunta a la ficha ${p.ficha}, que no existe`);
  ENTREVISTAS_POR_FICHA.set(p.ficha, [...(ENTREVISTAS_POR_FICHA.get(p.ficha) ?? []), p.id]);
}

const FICHAS: Ficha[] = FICHAS_FUENTE.map((f) => ({
  tecnica: f.tecnica,
  area: f.area,
  subarea: f.subarea,
  apr: sinNivel(f.aprendizaje),
  uti: f.utilidad,
  comp: f.competencias,
  // Una práctica que se excluya de la matriz sale también de su ficha.
  practicas: [...f.practicas.filter((id) => !EXCLUIDAS.has(id)), ...(ENTREVISTAS_POR_FICHA.get(f.id) ?? [])],
})).filter((f) => f.practicas.length > 0);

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

/** Se muestra una práctica sin ficha cuando ya tiene nombre, descripción y pasos; las demás están pendientes. */
function estaCompleta(p: PracticaFuente): boolean {
  return !!p.nombre && !!p.descripcion && p.raci.length > 0;
}

function aPracticaSinFicha(p: PracticaFuente): PracticaSinFicha {
  if (!p.area || !AREA_POR_ID.has(p.area)) throw new Error(`La práctica ${p.id} no tiene un área válida`);
  if (p.subarea) subarea(p.area, p.subarea); // falla si la subárea no es de esa área
  const nivel = p.tecnica ? TECNICA_POR_ID.get(p.tecnica)?.nv : p.nivel_asignado;
  if (!nivel) throw new Error(`La práctica ${p.id} no tiene nivel (ni técnica ni nivel_asignado)`);
  return {
    ...aPractica(p),
    id: p.id,
    area: p.area,
    subarea: p.subarea,
    tecnica: p.tecnica,
    nivel,
    motivoTecnica: p.calidad.sin_clasificar?.tecnica ?? null,
    motivoSubarea: p.calidad.sin_clasificar?.subarea ?? null,
  };
}

/** Prácticas que cuentan en la matriz pero no tienen técnica del catálogo o subárea, en el orden del catálogo. */
const SIN_FICHA: PracticaSinFicha[] = EN_MATRIZ.filter((p) => !p.ficha && estaCompleta(p)).map(aPracticaSinFicha);
const SIN_FICHA_POR_ID = new Map(SIN_FICHA.map((p) => [p.id, p]));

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
    practicas: Object.keys(PRACTICAS).length + SIN_FICHA.length,
    practicasSinFicha: SIN_FICHA.length,
    practicasEntrevistas: EN_MATRIZ.filter((p) => p.origen.tipo_fuente === "entrevista").length,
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
  /** Completitud de sus prácticas por origen, para filtrar por origen (la suma de cada conteo es el número de prácticas). */
  porOrigen: Record<Origen, ConteoCompletitud>;
}

export interface AreaMapa {
  id: string;
  cap: number;
  nombre: string;
  subs: { id: string; cod: string; nombre: string }[];
}

/** Lo que el mapa necesita de una práctica sin ficha. */
export interface PracticaMapa {
  id: string;
  nombre: string;
  area: string;
  areaNombre: string;
  subarea: string | null;
  subNombre: string | null;
  tecnicaNombre: string | null;
  nivel: Nivel;
  comp: Completitud;
  sinTecnica: boolean;
  origen: Origen;
}

function nombreSub(area: string, sub: string | null): string | null {
  return sub ? subarea(area, sub).nombre : null;
}

export function getMapa(): { areas: AreaMapa[]; cruces: CruceMapa[]; sinFicha: PracticaMapa[] } {
  return {
    areas: AREAS.map((a) => ({
      id: a.id,
      cap: a.cap,
      nombre: a.nombre,
      subs: a.subs.map((s) => ({ id: s.id, cod: s.cod, nombre: s.nombre })),
    })),
    cruces: FICHAS.map((f) => {
      const t = tecnica(f.tecnica);
      const practicas = practicasDe(f);
      return {
        tecnica: f.tecnica,
        area: f.area,
        subarea: f.subarea,
        tecnicaNombre: t.nombre,
        subNombre: subarea(f.area, f.subarea).nombre,
        areaNombre: AREA_POR_ID.get(f.area)!.nombre,
        nivel: t.nv,
        n: f.practicas.length,
        comp: conteoCompletitud(practicas),
        porOrigen: Object.fromEntries(
          ORIGEN_ORDEN.map((o) => [o, conteoCompletitud(practicas.filter((p) => p.origen === o))]),
        ) as Record<Origen, ConteoCompletitud>,
      };
    }),
    sinFicha: SIN_FICHA.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      area: p.area,
      areaNombre: AREA_POR_ID.get(p.area)!.nombre,
      subarea: p.subarea,
      subNombre: nombreSub(p.area, p.subarea),
      tecnicaNombre: p.tecnica ? tecnica(p.tecnica).nombre : null,
      nivel: p.nivel,
      comp: p.comp,
      sinTecnica: p.motivoTecnica !== null,
      origen: p.origen,
    })),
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
    nPracticas:
      FICHAS.filter((f) => f.area === a.id).reduce((x, f) => x + f.practicas.length, 0) + SIN_FICHA.filter((p) => p.area === a.id).length,
  }));
}

export function getAreaIds(): string[] {
  return AREAS.map((a) => a.id);
}

/** Práctica sin ficha tal como se lista en un área o en el mapa. */
export interface PracticaSinFichaItem {
  id: string;
  nombre: string;
  nivel: Nivel;
  comp: Completitud;
  sinTecnica: boolean;
  tecnicaNombre: string | null;
  origen: Origen;
}

export interface SubareaDetalle extends Subarea {
  nPracticas: number;
  fichas: (FichaRef & { tecnicaNombre: string; n: number })[];
  sinFicha: PracticaSinFichaItem[];
}

export interface AreaDetalle extends Omit<Area, "subs"> {
  subs: SubareaDetalle[];
  /** Prácticas del área que no tienen subárea. */
  sinSubarea: PracticaSinFichaItem[];
  nFichas: number;
  nPracticas: number;
}

/** Por nivel y luego en el orden del catálogo. */
function itemsSinFicha(filtro: (p: PracticaSinFicha) => boolean): PracticaSinFichaItem[] {
  return SIN_FICHA.filter(filtro)
    .sort((a, b) => a.nivel - b.nivel)
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      nivel: p.nivel,
      comp: p.comp,
      sinTecnica: p.motivoTecnica !== null,
      tecnicaNombre: p.tecnica ? tecnica(p.tecnica).nombre : null,
      origen: p.origen,
    }));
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
    const sinFicha = itemsSinFicha((p) => p.area === a.id && p.subarea === s.id);
    return { ...s, fichas, sinFicha, nPracticas: fichas.reduce((x, f) => x + f.n, 0) + sinFicha.length };
  });
  const sinSubarea = itemsSinFicha((p) => p.area === a.id && p.subarea === null);
  return {
    ...a,
    subs,
    sinSubarea,
    nFichas: subs.reduce((x, s) => x + s.fichas.length, 0),
    nPracticas: subs.reduce((x, s) => x + s.nPracticas, 0) + sinSubarea.length,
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

/* ---------- Prácticas sin ficha ---------- */

export function getPracticaSinFichaIds(): string[] {
  return SIN_FICHA.map((p) => p.id);
}

export interface PracticaSinFichaDetalle {
  practica: PracticaSinFicha;
  area: { id: string; nombre: string };
  subarea: Subarea | null;
  tecnica: Tecnica | null;
}

export function getPracticaSinFicha(id: string): PracticaSinFichaDetalle | null {
  const p = SIN_FICHA_POR_ID.get(id);
  if (!p) return null;
  return {
    practica: p,
    area: { id: p.area, nombre: AREA_POR_ID.get(p.area)!.nombre },
    subarea: p.subarea ? subarea(p.area, p.subarea) : null,
    tecnica: p.tecnica ? tecnica(p.tecnica) : null,
  };
}
