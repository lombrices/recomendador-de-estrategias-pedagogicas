/** Nivel de aprendizaje de la clasificación UnADM: 1 (Recordar) a 6 (Construir). */
export type Nivel = 1 | 2 | 3 | 4 | 5 | 6;

export type Completitud = "completa" | "parcial" | "minima";

export type RolIA =
  | "explicador"
  | "guia"
  | "colaborador"
  | "generador_insumos"
  | "productor"
  | "objeto_critica"
  | "evaluador"
  | "simulador"
  | "no_reportado";

/** De dónde viene una práctica (origen.tipo_fuente de los archivos). */
export type Origen = "revision" | "primario" | "entrevista";

/** Letra de responsabilidad (matriz RACI) de un participante en un paso. */
export type LetraRaci = "A/R" | "A" | "R" | "C" | "I";

export interface Subarea {
  id: string;
  cod: string;
  nombre: string;
  en: string;
  desc: string;
  temas: string[];
}

export interface Area {
  id: string;
  cap: number;
  nombre: string;
  en: string;
  desc: string;
  subs: Subarea[];
}

/** Par [nombre, texto] usado en pasos y estructura de una técnica. */
export type ParTexto = [string, string];

export interface Tecnica {
  id: string;
  nombre: string;
  nv: Nivel;
  fasc: number;
  pag: number[];
  def: string;
  fort: string | null;
  car: string[];
  est: ParTexto[];
  uti: string[];
  pasos: ParTexto[];
  rec: string[];
}

export interface ParticipacionIA {
  letra: LetraRaci;
  rol: RolIA;
}

export interface PasoPractica {
  accion: string;
  estudiante: LetraRaci | "";
  docente: LetraRaci | "";
  herramienta: string;
  ia: ParticipacionIA[];
}

export interface Practica {
  nombre: string;
  desc: string;
  hallazgos: string[];
  contra: boolean;
  advertencias: string[];
  ref: string;
  comp: Completitud;
  pasos: PasoPractica[];
  origen: Origen;
}

/** Una técnica aplicada a una subárea de SWEBOK, con sus prácticas con IA. */
export interface Ficha {
  tecnica: string;
  area: string;
  subarea: string;
  apr: string;
  uti: string;
  comp: string;
  practicas: string[];
}

/** Conteo de prácticas por completitud: [completas, parciales, mínimas]. */
export type ConteoCompletitud = [number, number, number];

/** Referencia a una ficha, suficiente para enlazarla. */
export interface FichaRef {
  tecnica: string;
  area: string;
  subarea: string;
}

/**
 * Práctica que cuenta en la matriz pero no forma parte de una ficha, porque
 * no tiene técnica del catálogo o subárea. Se ubica por área y nivel.
 */
export interface PracticaSinFicha extends Practica {
  id: string;
  area: string;
  /** null si no tiene subárea. */
  subarea: string | null;
  /** Técnica, si la tiene (entonces el nivel es el de la técnica). */
  tecnica: string | null;
  nivel: Nivel;
  /** Por qué no tiene técnica o subárea, de calidad.sin_clasificar ("sin-equivalente", "no-determinable"). */
  motivoTecnica: string | null;
  motivoSubarea: string | null;
}
