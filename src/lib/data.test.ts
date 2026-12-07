import { describe, expect, it } from "vitest";

import { nombreNivel, ROL_ORDEN, ROLES } from "./catalogo";
import {
  conteoCompletitud,
  getAreaDetalle,
  getAreasLista,
  getFichaDetalle,
  getFichaRefs,
  getMapa,
  getTecnicaDetalle,
  getTecnicasLista,
  getTotales,
  HALLAZGOS,
  referenciaCorta,
  sinNivel,
} from "./data";
import { FICHAS_FUENTE, PRACTICAS_FUENTE, ROLES_FUENTE, TECNICAS_FUENTE } from "./fuente";

describe("totales", () => {
  it("coinciden con el conjunto de datos", () => {
    expect(getTotales()).toEqual({ practicas: 379, fichas: 140, tecnicas: 100, tecnicasConFichas: 42, areas: 15 });
  });
});

describe("fichas", () => {
  it("toda ficha se resuelve, con sus prácticas numeradas desde 1", () => {
    for (const ref of getFichaRefs()) {
      const d = getFichaDetalle(ref);
      expect(d, JSON.stringify(ref)).not.toBeNull();
      expect(d!.practicas.length).toBeGreaterThan(0);
      expect(d!.practicas.map((p) => p.n)).toEqual(d!.practicas.map((_, i) => i + 1));
      expect(d!.nFuentes).toBeGreaterThan(0);
    }
  });

  it("devuelve null para una ficha inexistente", () => {
    expect(getFichaDetalle({ tecnica: "T999", area: "construction", subarea: "practical-considerations" })).toBeNull();
  });

  it("cada práctica pertenece a una sola ficha", () => {
    const total = getFichaRefs().reduce((x, ref) => x + getFichaDetalle(ref)!.practicas.length, 0);
    expect(total).toBe(getTotales().practicas);
  });
});

describe("subáreas con el mismo id en dos áreas", () => {
  it("las fichas de practical-considerations son de Construcción, no de Economía", () => {
    const d = getFichaDetalle({ tecnica: "T001", area: "construction", subarea: "practical-considerations" });
    expect(d!.area.nombre).toBe(getAreaDetalle("construction")!.nombre);
    expect(getFichaDetalle({ tecnica: "T001", area: "economics", subarea: "practical-considerations" })).toBeNull();
  });

  it("Economía no hereda las fichas de Construcción", () => {
    const economia = getAreaDetalle("economics")!;
    const sub = economia.subs.find((s) => s.id === "practical-considerations");
    expect(sub).toBeDefined();
    expect(sub!.fichas).toEqual([]);
    const construccion = getAreaDetalle("construction")!.subs.find((s) => s.id === "practical-considerations")!;
    expect(construccion.fichas.length).toBe(18);
  });
});

describe("mapa", () => {
  it("los cruces suman todas las prácticas y su completitud cuadra", () => {
    const { cruces, areas } = getMapa();
    expect(cruces).toHaveLength(140);
    expect(areas).toHaveLength(15);
    expect(cruces.reduce((x, c) => x + c.n, 0)).toBe(379);
    for (const c of cruces) expect(c.comp[0] + c.comp[1] + c.comp[2]).toBe(c.n);
  });
});

describe("técnicas y áreas", () => {
  it("las prácticas por técnica y por área suman el total", () => {
    expect(getTecnicasLista().reduce((x, t) => x + t.nPracticas, 0)).toBe(379);
    expect(getAreasLista().reduce((x, a) => x + a.nPracticas, 0)).toBe(379);
  });

  it("las fichas de una técnica vienen ordenadas por número de prácticas", () => {
    const { fichas } = getTecnicaDetalle("T044")!;
    expect(fichas.length).toBeGreaterThan(1);
    expect(fichas.map((f) => f.n)).toEqual([...fichas.map((f) => f.n)].sort((a, b) => b - a));
  });

  it("devuelve null para ids inexistentes", () => {
    expect(getTecnicaDetalle("T999")).toBeNull();
    expect(getAreaDetalle("nope")).toBeNull();
  });
});

describe("conteoCompletitud", () => {
  it("cuenta completas, parciales y mínimas", () => {
    const base = { nombre: "", desc: "", hallazgos: [], contra: false, advertencias: [], ref: "", pasos: [] };
    expect(
      conteoCompletitud([
        { ...base, comp: "completa" },
        { ...base, comp: "minima" },
        { ...base, comp: "minima" },
      ]),
    ).toEqual([1, 0, 2]);
  });
});

describe("archivos originales", () => {
  it("las fichas y las prácticas se apuntan entre sí", () => {
    const porId = new Map(PRACTICAS_FUENTE.map((p) => [p.id, p]));
    for (const f of FICHAS_FUENTE) {
      for (const id of f.practicas) {
        const p = porId.get(id);
        expect(p, `${f.id} → ${id}`).toBeDefined();
        expect(p!.ficha).toBe(f.id);
        expect([p!.tecnica, p!.area, p!.subarea]).toEqual([f.tecnica, f.area, f.subarea]);
      }
    }
    const enFichas = new Set(FICHAS_FUENTE.flatMap((f) => f.practicas));
    for (const p of PRACTICAS_FUENTE) expect(enFichas.has(p.id), p.id).toBe(p.ficha !== null);
  });

  it("todos los tipos de hallazgo tienen etiqueta", () => {
    for (const p of PRACTICAS_FUENTE) for (const h of p.evidencia.tipo_hallazgo) expect(HALLAZGOS[h], h).toBeDefined();
  });

  it("los roles y niveles de la herramienta coinciden con los de los archivos", () => {
    expect(ROLES_FUENTE.map((r) => [r.id, r.nombre]).sort()).toEqual(ROL_ORDEN.map((id) => [id, ROLES[id].nombre]).sort());
    for (const t of TECNICAS_FUENTE) expect(t.nivel_taxonomico.nombre).toBe(nombreNivel(t.nivel_taxonomico.codigo));
  });

  it("los nombres en inglés de SWEBOK no traen caracteres de control", () => {
    for (const a of getAreasLista()) {
      const d = getAreaDetalle(a.id)!;
      expect(d.en).not.toMatch(/[\u0000-\u001f]/);
      for (const s of d.subs) expect(s.en).not.toMatch(/[\u0000-\u001f]/);
    }
  });
});

describe("conversión", () => {
  it("referenciaCorta: estudio primario por autores y año; revisión por el estudio citado", () => {
    expect(referenciaCorta({ tipo_fuente: "primario", referencia: 'Lau & Guo (2023) — "From Ban It" — ICER', estudio_primario: "Este estudio", paper_id: "p08-1" })).toBe("Lau & Guo (2023)");
    expect(referenciaCorta({ tipo_fuente: "revision", referencia: null, estudio_primario: "[96]", paper_id: "P10" })).toBe("[96] (citado en P10)");
  });

  it("sinNivel quita el nivel del final del objetivo de aprendizaje", () => {
    expect(sinNivel("Que el estudiante reflexione. Nivel: Recordar.")).toBe("Que el estudiante reflexione.");
    expect(sinNivel("Sin nivel al final.")).toBe("Sin nivel al final.");
  });
});
