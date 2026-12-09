import { describe, expect, it } from "vitest";

import { MOTIVOS_SIN_CLASIFICAR, nombreNivel, ROL_ORDEN, ROLES } from "./catalogo";
import {
  conteoCompletitud,
  getAreaDetalle,
  getAreasLista,
  getFichaDetalle,
  getFichaRefs,
  getMapa,
  getPracticaSinFicha,
  getPracticaSinFichaIds,
  getTecnicaDetalle,
  getTecnicasLista,
  getTotales,
  HALLAZGOS,
  referenciaCorta,
  sinNivel,
} from "./data";
import { FICHAS_FUENTE, PRACTICAS_ENTREVISTAS, PRACTICAS_FUENTE, PRACTICAS_LITERATURA, ROLES_FUENTE, TECNICAS_FUENTE } from "./fuente";

describe("totales", () => {
  it("coinciden con el conjunto de datos", () => {
    // 473 de la literatura (379 en guías y 94 fuera) más 14 de entrevistas (7 en guías y 7 fuera).
    expect(getTotales()).toEqual({
      practicas: 487,
      practicasSinFicha: 101,
      practicasEntrevistas: 14,
      fichas: 140,
      tecnicas: 100,
      tecnicasConFichas: 42,
      areas: 15,
    });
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

  it("cada práctica de ficha pertenece a una sola ficha", () => {
    const ids = getFichaRefs().flatMap((ref) => getFichaDetalle(ref)!.practicas.map((p) => p.id));
    expect(ids).toHaveLength(386);
    expect(new Set(ids).size).toBe(386);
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
    expect(cruces.reduce((x, c) => x + c.n, 0)).toBe(386);
    const suma = (c: [number, number, number]) => c[0] + c[1] + c[2];
    expect(cruces.reduce((x, c) => x + suma(c.porOrigen.entrevista), 0)).toBe(7);
    for (const c of cruces) {
      expect(suma(c.comp)).toBe(c.n);
      // Los conteos por origen suman los de la guía, completitud por completitud.
      for (const i of [0, 1, 2]) expect(c.porOrigen.revision[i] + c.porOrigen.primario[i] + c.porOrigen.entrevista[i]).toBe(c.comp[i]);
      // Sin las entrevistas, toda guía conserva prácticas de la literatura.
      expect(c.n - suma(c.porOrigen.entrevista)).toBeGreaterThan(0);
    }
  });
});

describe("técnicas y áreas", () => {
  it("las prácticas por técnica y por área suman el total", () => {
    // Las técnicas solo cuentan las prácticas de sus fichas; las áreas, todas.
    expect(getTecnicasLista().reduce((x, t) => x + t.nPracticas, 0)).toBe(386);
    expect(getAreasLista().reduce((x, a) => x + a.nPracticas, 0)).toBe(487);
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

describe("prácticas sin ficha", () => {
  const fuente = new Map(PRACTICAS_FUENTE.map((p) => [p.id, p]));
  const enFichas = new Set(getFichaRefs().flatMap((ref) => getFichaDetalle(ref)!.practicas.map((p) => p.id)));
  const sinFicha = getPracticaSinFichaIds();
  const visibles = new Set([...enFichas, ...sinFicha]);

  it("aparecen las 94 de la literatura y las 7 de entrevistas que cuentan en la matriz, no tienen ficha y ya tienen nombre y pasos", () => {
    const sinFichaListas = (p: (typeof PRACTICAS_FUENTE)[number]) => p.calidad.cuenta_en_matriz && !p.ficha && !!p.nombre && p.raci.length > 0;
    expect(PRACTICAS_LITERATURA.filter(sinFichaListas)).toHaveLength(94);
    expect(PRACTICAS_ENTREVISTAS.filter(sinFichaListas)).toHaveLength(7);
    const esperadas = PRACTICAS_FUENTE.filter(sinFichaListas).map((p) => p.id);
    expect([...sinFicha].sort()).toEqual(esperadas.sort());
    for (const id of sinFicha) expect(enFichas.has(id), id).toBe(false);
  });

  it("no aparece ninguna de las 60 excluidas de la matriz", () => {
    const excluidas = PRACTICAS_FUENTE.filter((p) => !p.calidad.cuenta_en_matriz).map((p) => p.id);
    expect(excluidas).toHaveLength(60);
    for (const id of excluidas) {
      expect(visibles.has(id), id).toBe(false);
      expect(getPracticaSinFicha(id), id).toBeNull();
    }
  });

  it("no aparecen las 8 que aún no tienen nombre ni pasos", () => {
    const pendientes = ["RV-009", "RV-011", "RV-022", "RV-040", "RV-044", "RV-282", "SB-024", "RV-189"];
    for (const id of pendientes) {
      expect(fuente.get(id)!.calidad.cuenta_en_matriz, id).toBe(true);
      expect(visibles.has(id), id).toBe(false);
    }
  });

  it("toman el nivel de su técnica o de nivel_asignado, y área y subárea de swebok.json", () => {
    for (const id of sinFicha) {
      const d = getPracticaSinFicha(id)!;
      const f = fuente.get(id)!;
      expect(d.practica.nivel, id).toBe(d.tecnica ? d.tecnica.nv : f.nivel_asignado);
      expect(d.area.id).toBe(f.area);
      expect(d.subarea?.id ?? null).toBe(f.subarea);
      expect(d.practica.pasos.length).toBeGreaterThan(0);
    }
    expect(sinFicha.filter((id) => getPracticaSinFicha(id)!.subarea === null)).toHaveLength(8);
  });

  it("todo motivo de sin_clasificar tiene texto", () => {
    for (const id of sinFicha) {
      const p = getPracticaSinFicha(id)!.practica;
      if (p.tecnica === null) expect(p.motivoTecnica, id).not.toBeNull();
      if (p.motivoTecnica) expect(MOTIVOS_SIN_CLASIFICAR[p.motivoTecnica], p.motivoTecnica).toBeDefined();
      if (p.motivoSubarea) expect(MOTIVOS_SIN_CLASIFICAR[p.motivoSubarea], p.motivoSubarea).toBeDefined();
    }
  });

  it("el mapa y las áreas las cuentan todas, una vez", () => {
    const { sinFicha: delMapa } = getMapa();
    expect(delMapa.map((p) => p.id).sort()).toEqual([...sinFicha].sort());
    const enAreas = getAreasLista().flatMap((a) => {
      const d = getAreaDetalle(a.id)!;
      return [...d.subs.flatMap((s) => s.sinFicha), ...d.sinSubarea].map((p) => p.id);
    });
    expect(enAreas.sort()).toEqual([...sinFicha].sort());
  });

  it("devuelve null para una práctica de ficha o inexistente", () => {
    expect(getPracticaSinFicha([...enFichas][0])).toBeNull();
    expect(getPracticaSinFicha("XX-000")).toBeNull();
  });
});

describe("conteoCompletitud", () => {
  it("cuenta completas, parciales y mínimas", () => {
    const base = { nombre: "", desc: "", hallazgos: [], contra: false, advertencias: [], ref: "", pasos: [], origen: "revision" as const };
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
    // Las fichas solo listan prácticas de la literatura; las de entrevistas se unen por su campo ficha.
    const enFichas = new Set(FICHAS_FUENTE.flatMap((f) => f.practicas));
    for (const p of PRACTICAS_LITERATURA) expect(enFichas.has(p.id), p.id).toBe(p.ficha !== null);
    const fichaPorId = new Map(FICHAS_FUENTE.map((f) => [f.id, f]));
    for (const p of PRACTICAS_ENTREVISTAS) {
      expect(enFichas.has(p.id), p.id).toBe(false);
      if (!p.ficha) continue;
      const f = fichaPorId.get(p.ficha);
      expect(f, p.id).toBeDefined();
      expect([p.tecnica, p.area, p.subarea]).toEqual([f!.tecnica, f!.area, f!.subarea]);
    }
  });

  it("nivel_asignado es null si y solo si la práctica tiene técnica", () => {
    for (const p of PRACTICAS_FUENTE.filter((x) => x.calidad.cuenta_en_matriz && (x.ficha || x.nombre))) {
      expect(p.nivel_asignado === null, p.id).toBe(p.tecnica !== null);
    }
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
    expect(referenciaCorta({ tipo_fuente: "entrevista", referencia: "Entrevista S08 (P13), ND", estudio_primario: null, paper_id: null })).toBe("Entrevista S08 (P13)");
    expect(referenciaCorta({ tipo_fuente: "entrevista", referencia: "Entrevistas S10 (P17) y S11 (P18), NC", estudio_primario: null, paper_id: null })).toBe(
      "Entrevistas S10 (P17) y S11 (P18)",
    );
  });

  it("sinNivel quita el nivel del final del objetivo de aprendizaje", () => {
    expect(sinNivel("Que el estudiante reflexione. Nivel: Recordar.")).toBe("Que el estudiante reflexione.");
    expect(sinNivel("Sin nivel al final.")).toBe("Sin nivel al final.");
  });
});

describe("prácticas de entrevistas", () => {
  const ids = PRACTICAS_ENTREVISTAS.map((p) => p.id);
  const enFichas = getFichaRefs().flatMap((ref) => getFichaDetalle(ref)!.practicas);
  const sinFicha = getPracticaSinFichaIds().map((id) => getPracticaSinFicha(id)!.practica);

  it("se muestran las 14, una vez cada una, y solo ellas llevan la marca de entrevista", () => {
    expect(ids).toHaveLength(14);
    const visibles = [...enFichas, ...sinFicha];
    for (const id of ids) expect(visibles.filter((p) => p.id === id), id).toHaveLength(1);
    expect(visibles.filter((p) => p.origen === "entrevista").map((p) => p.id).sort()).toEqual([...ids].sort());
    expect(enFichas.filter((p) => p.origen === "entrevista")).toHaveLength(7);
    // La práctica fusionada no aparece aparte.
    expect(visibles.some((p) => p.id === "EN-S11-P18-03")).toBe(false);
  });

  it("las prácticas de la literatura de cada guía siguen igual, y las de entrevistas van al final", () => {
    const excluidas = new Set(PRACTICAS_LITERATURA.filter((p) => !p.calidad.cuenta_en_matriz).map((p) => p.id));
    for (const f of FICHAS_FUENTE) {
      const d = getFichaDetalle(f);
      const literatura = f.practicas.filter((id) => !excluidas.has(id));
      if (!d) {
        expect(literatura, f.id).toHaveLength(0);
        continue;
      }
      const mostradas = d.practicas.map((p) => p.id);
      expect(mostradas.slice(0, literatura.length), f.id).toEqual(literatura);
      for (const p of d.practicas.slice(literatura.length)) expect(p.origen, p.id).toBe("entrevista");
    }
  });
});

describe("origen de las prácticas", () => {
  const visibles = [
    ...getFichaRefs().flatMap((ref) => getFichaDetalle(ref)!.practicas),
    ...getPracticaSinFichaIds().map((id) => getPracticaSinFicha(id)!.practica),
  ];
  const porId = new Map(PRACTICAS_FUENTE.map((p) => [p.id, p]));

  it("cada práctica visible tiene el origen de su archivo: 259 de revisiones, 214 de estudios primarios y 14 de entrevistas", () => {
    for (const p of visibles) expect(p.origen, p.id).toBe(porId.get(p.id)!.origen.tipo_fuente);
    const cuenta = (o: string) => visibles.filter((p) => p.origen === o).length;
    expect([cuenta("revision"), cuenta("primario"), cuenta("entrevista")]).toEqual([259, 214, 14]);
  });

  it("la hoja de la planilla coincide con el tipo de fuente", () => {
    const hoja = { revision: "Revisiones", primario: "Snowballing", entrevista: "Entrevistas" } as const;
    for (const p of PRACTICAS_FUENTE) expect((p.origen as { hoja?: string }).hoja, p.id).toBe(hoja[p.origen.tipo_fuente]);
  });
});
