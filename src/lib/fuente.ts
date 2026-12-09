import "server-only";

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Completitud, LetraRaci, Nivel, RolIA } from "./types";

/*
 * Lectura de los archivos originales del proyecto, tal como se exportan de la
 * planilla de la tesis. No se modifican: para actualizar los datos basta con
 * reemplazar los archivos de src/data.
 *
 * Los tipos describen solo los campos que la herramienta usa; los archivos
 * traen más información (evidencia, calidad, validación, etc.).
 */

const DIR = path.join(process.cwd(), "src", "data");

function leer<T>(archivo: string): T {
  return JSON.parse(readFileSync(path.join(DIR, archivo), "utf8")) as T;
}

/* ---------- swebok.json ---------- */

export interface TemaFuente {
  codigo: string;
  nombre: string;
  nombre_es: string;
}

export interface SubareaFuente {
  id: string;
  codigo: string;
  nombre: string;
  nombre_es: string;
  descripcion: string;
  temas: TemaFuente[];
}

export interface AreaFuente {
  id: string;
  capitulo: number;
  nombre: string;
  nombre_es: string;
  descripcion: string;
  subareas: SubareaFuente[];
}

/* ---------- tecnicas.json ---------- */

interface Texto {
  texto: string;
}

interface Items<T> {
  items: T[];
}

export interface ElementoFuente {
  n: number;
  nombre: string;
  texto: string;
}

export interface TecnicaFuente {
  id: string;
  nombre: string;
  nivel_taxonomico: { codigo: Nivel; nombre: string };
  fuente: { fasciculo: number; paginas: number[] };
  definicion: Texto;
  fortalece: Texto | null;
  caracteristicas: Items<string>;
  estructura: Items<ElementoFuente>;
  utilidad: Items<string>;
  pasos: Items<ElementoFuente>;
  recomendaciones: Items<string>;
}

/* ---------- practicas.json ---------- */

export interface IntervencionIAFuente {
  letra: LetraRaci;
  rol: RolIA;
  momento: string;
  actor: string;
}

export interface PasoFuente {
  paso: string;
  actividad: string;
  estudiante: LetraRaci | null;
  docente: LetraRaci | null;
  ia: IntervencionIAFuente[];
  herramienta: string | null;
}

export interface PracticaFuente {
  id: string;
  origen: {
    /** null en las prácticas de entrevistas. */
    paper_id: string | null;
    /**
     * Referencia completa del estudio primario; null en prácticas que vienen de una revisión.
     * En las de entrevistas, los códigos de la entrevista (p. ej. "Entrevista S08 (P13), ND").
     */
    referencia: string | null;
    estudio_primario: string | null;
    tipo_fuente: "primario" | "revision" | "entrevista";
  };
  tecnica: string | null;
  area: string | null;
  subarea: string | null;
  /** Id de la ficha a la que pertenece, o null si no tiene técnica y subárea. */
  ficha: string | null;
  /** Nivel (1 a 6) de las prácticas sin técnica; null si tiene técnica, porque el nivel es el de la técnica. */
  nivel_asignado: Nivel | null;
  nombre: string | null;
  descripcion: string | null;
  raci: PasoFuente[];
  advertencias: string[];
  contraejemplo: boolean;
  evidencia: { tipo_hallazgo: string[] };
  calidad: {
    nivel_descripcion: Completitud;
    /** false: la práctica quedó excluida de la matriz y no se muestra. */
    cuenta_en_matriz: boolean;
    /** Por qué no tiene técnica o subárea ("sin-equivalente", "no-determinable"); null si no aplica. */
    sin_clasificar: { tecnica: string | null; subarea: string | null } | null;
  };
}

/* ---------- roles-ia.json ---------- */

export interface RolFuente {
  id: RolIA;
  nombre: string;
  categoria: string;
}

/* ---------- fichas/*.json ---------- */

export interface FichaFuente {
  id: string;
  tecnica: string;
  area: string;
  subarea: string;
  practicas: string[];
  aprendizaje: string;
  utilidad: string;
  competencias: string;
}

export const SWEBOK = leer<{ areas: AreaFuente[] }>("swebok.json");
export const TECNICAS_FUENTE = leer<{ tecnicas: TecnicaFuente[] }>("tecnicas.json").tecnicas;
/** Prácticas de la literatura (practicas.json). */
export const PRACTICAS_LITERATURA = leer<{ practicas: PracticaFuente[] }>("practicas.json").practicas;
/** Prácticas de las entrevistas a académicos (practicas_entrevistas.json), con el mismo formato. */
export const PRACTICAS_ENTREVISTAS = leer<{ practicas: PracticaFuente[] }>("practicas_entrevistas.json").practicas;
/** Todas las prácticas, primero las de la literatura. */
export const PRACTICAS_FUENTE = [...PRACTICAS_LITERATURA, ...PRACTICAS_ENTREVISTAS];
export const ROLES_FUENTE = leer<{ roles: RolFuente[] }>("roles-ia.json").roles;
export const FICHAS_FUENTE = readdirSync(path.join(DIR, "fichas"))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => leer<FichaFuente>(path.join("fichas", f)));
