import type { Completitud, FichaRef, LetraRaci, Nivel, Origen, Practica, RolIA } from "./types";

export const NIVELES = ["Recordar", "Explicar", "Aplicar", "Analizar", "Sintetizar", "Construir"] as const;

export function nombreNivel(nv: Nivel): string {
  return NIVELES[nv - 1];
}

export const COMPLETITUD_ORDEN: readonly Completitud[] = ["completa", "parcial", "minima"];

export const COMPLETITUD: Record<Completitud, { nombre: string; dot: string; bg: string; fg: string; desc: string }> = {
  completa: { nombre: "Completa", dot: "#2E8B57", bg: "#E4F3E9", fg: "#1D5C38", desc: "la fuente describe la práctica con detalle." },
  parcial: { nombre: "Parcial", dot: "#D4A20B", bg: "#FBF1CF", fg: "#664A00", desc: "faltan detalles para aplicarla tal cual." },
  minima: { nombre: "Mínima", dot: "#C8432D", bg: "#FBE4DF", fg: "#8A2A1B", desc: "la fuente solo la menciona." },
};

export const ROL_ORDEN: readonly RolIA[] = [
  "explicador",
  "guia",
  "colaborador",
  "generador_insumos",
  "productor",
  "objeto_critica",
  "evaluador",
  "simulador",
  "no_reportado",
];

export const ROLES: Record<RolIA, { nombre: string; fg: string; bg: string }> = {
  explicador: { nombre: "Explicador", fg: "#2F4BA8", bg: "#E8ECF8" },
  guia: { nombre: "Guía", fg: "#0B5C7A", bg: "#E2F0F5" },
  colaborador: { nombre: "Colaborador", fg: "#0F6B55", bg: "#E2F2EC" },
  generador_insumos: { nombre: "Generador de insumos", fg: "#6E5100", bg: "#F8F0D6" },
  productor: { nombre: "Productor", fg: "#83440A", bg: "#F8EADB" },
  objeto_critica: { nombre: "Objeto de crítica", fg: "#922F12", bg: "#F8E5E0" },
  evaluador: { nombre: "Evaluador", fg: "#5B35A0", bg: "#EFE9F8" },
  simulador: { nombre: "Simulador", fg: "#922058", bg: "#F8E6EF" },
  no_reportado: { nombre: "No reportado", fg: "#4B5563", bg: "#EEF0F1" },
};

export const LETRAS_RACI: readonly { letra: Exclude<LetraRaci, "A/R">; desc: string }[] = [
  { letra: "A", desc: "Responde por el resultado (siempre una persona)" },
  { letra: "R", desc: "Lo realiza" },
  { letra: "C", desc: "Se le consulta" },
  { letra: "I", desc: "Se le informa" },
];

/** Línea bajo la tabla de cada práctica: qué significa cada letra, en palabras simples. */
export const LETRAS_RACI_CORTO: readonly [LetraRaci, string][] = [
  ["A", "responde por el resultado"],
  ["R", "lo hace"],
  ["A/R", "responde y lo hace"],
  ["C", "opina"],
  ["I", "se entera"],
];

/** Textos del ícono de ayuda "?", que aparece una vez por pantalla junto a cada rótulo. */
export const AYUDAS = {
  nivel:
    "Lo que se espera que logre el estudiante, de lo más simple (Recordar) a lo más complejo (Construir), según la clasificación de la UnADM.",
  completitud:
    "Qué tan detallada está la práctica en la fuente. Completa: se puede aplicar tal cual. Parcial: faltan detalles. Mínima: la fuente solo la menciona.",
  rolesIA: "El papel que cumple la IA en la práctica, por ejemplo explicar, evaluar o producir contenido. Cada ícono es un rol.",
  marca: "La celda incluye prácticas que no corresponden a ninguna técnica del catálogo. Aparecen al final del panel.",
  origen:
    "Revisión sistemática: la práctica la describe una revisión de la literatura, citando el estudio original. Estudio primario: la práctica viene del estudio que la aplicó, encontrado siguiendo las referencias de las revisiones. Entrevista a docente: la relató un académico de ingeniería de software de una universidad chilena en las entrevistas del proyecto; se identifica solo con códigos, para resguardar el anonimato.",
} as const;

/**
 * Formulario de Google para las observaciones de los docentes. El sitio solo
 * arma el enlace prellenado: la página comentada y su dirección.
 */
const FORMULARIO = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLSecbjThH-rKKgo8Pq0RKYcCfNVIq7sAKUYfeLjPM3bWiPvxCA/viewform",
  tipo: "entry.337816610",
  pagina: "entry.1567973116",
  enlace: "entry.637385836",
};

/**
 * Respuestas de "¿Qué quieres comentar?". Deben coincidir letra por letra con
 * las opciones del formulario, que llevan a secciones distintas.
 */
export const TIPO_OBSERVACION = {
  guia: "Una guía o práctica",
  sitio: "El sitio en general",
} as const;

export type TipoObservacion = keyof typeof TIPO_OBSERVACION;

/** Enlace al formulario de observaciones con el tipo, la página y su dirección ya completados. */
export function enlaceObservacion(pagina: string, direccion: string, tipo: TipoObservacion = "guia"): string {
  const q = new URLSearchParams({
    usp: "pp_url",
    [FORMULARIO.tipo]: TIPO_OBSERVACION[tipo],
    [FORMULARIO.pagina]: pagina,
    [FORMULARIO.enlace]: direccion,
  });
  return `${FORMULARIO.url}?${q}`;
}

/** Nombres de cada origen de las prácticas, en el orden en que se muestran. */
export const ORIGENES: Record<Origen, { nombre: string; plural: string }> = {
  revision: { nombre: "Revisión sistemática", plural: "Revisiones sistemáticas" },
  primario: { nombre: "Estudio primario", plural: "Estudios primarios" },
  entrevista: { nombre: "Entrevista a docente", plural: "Entrevistas a docentes" },
};

export const ORIGEN_ORDEN: readonly Origen[] = ["revision", "primario", "entrevista"];

/** Lee una lista de orígenes de la URL (p. ej. "revision,primario"); ignora valores desconocidos. */
export function origenesDeTexto(texto: string | null): Origen[] {
  if (!texto) return [];
  const pedidos = texto.split(",");
  return ORIGEN_ORDEN.filter((o) => pedidos.includes(o));
}

/** Por qué una práctica no tiene técnica o subárea (valores de calidad.sin_clasificar). */
export const MOTIVOS_SIN_CLASIFICAR: Record<string, string> = {
  "sin-equivalente": "ninguna técnica del catálogo corresponde a lo que describe la fuente",
  "no-determinable": "la fuente no da información suficiente para determinarla",
};

/** Roles de la IA en una práctica, sin repetir y en el orden en que aparecen. */
export function rolesDePractica(p: Pick<Practica, "pasos">): RolIA[] {
  const roles: RolIA[] = [];
  for (const paso of p.pasos) {
    for (const x of paso.ia) {
      if (!roles.includes(x.rol)) roles.push(x.rol);
    }
  }
  return roles;
}

export function rutaFicha(f: FichaRef): string {
  return `/fichas/${f.area}/${f.subarea}/${f.tecnica}`;
}

export function rutaTecnica(id: string): string {
  return `/tecnicas/${id}`;
}

export function rutaPractica(id: string): string {
  return `/practicas/${id}`;
}

export function rutaArea(id: string): string {
  return `/areas/${id}`;
}

/** Normaliza texto para búsquedas: sin tildes y en minúsculas. */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}
