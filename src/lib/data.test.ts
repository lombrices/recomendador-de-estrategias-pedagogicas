import { describe, expect, it } from "vitest";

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
} from "./data";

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
