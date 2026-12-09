import { describe, expect, it } from "vitest";

import { enlaceObservacion, nombreNivel, normalizar, origenesDeTexto, plural, rutaArea, rutaFicha, rutaTecnica } from "./catalogo";

describe("catálogo", () => {
  it("arma las rutas", () => {
    expect(rutaFicha({ tecnica: "T044", area: "construction", subarea: "software-construction-fundamentals" })).toBe(
      "/fichas/construction/software-construction-fundamentals/T044",
    );
    expect(rutaTecnica("T001")).toBe("/tecnicas/T001");
    expect(rutaArea("testing")).toBe("/areas/testing");
  });

  it("normaliza tildes y mayúsculas para buscar", () => {
    expect(normalizar("Diseño ÁGIL")).toBe("diseno agil");
  });

  it("nombra niveles y pluraliza", () => {
    expect(nombreNivel(1)).toBe("Recordar");
    expect(nombreNivel(6)).toBe("Construir");
    expect(plural(1, "ficha", "fichas")).toBe("ficha");
    expect(plural(2, "ficha", "fichas")).toBe("fichas");
  });

  it("lee los orígenes de la URL en orden e ignora valores desconocidos", () => {
    expect(origenesDeTexto("entrevista,revision")).toEqual(["revision", "entrevista"]);
    expect(origenesDeTexto("x,primario")).toEqual(["primario"]);
    expect(origenesDeTexto(null)).toEqual([]);
  });

  it("arma el enlace prellenado del formulario de observaciones", () => {
    const url = new URL(enlaceObservacion("Guía: Taller en Pruebas (T056)", "https://ejemplo.cl/fichas/a/b/T056"));
    expect(url.origin + url.pathname).toBe("https://docs.google.com/forms/d/e/1FAIpQLSecbjThH-rKKgo8Pq0RKYcCfNVIq7sAKUYfeLjPM3bWiPvxCA/viewform");
    expect(url.searchParams.get("usp")).toBe("pp_url");
    expect(url.searchParams.get("entry.1567973116")).toBe("Guía: Taller en Pruebas (T056)");
    expect(url.searchParams.get("entry.637385836")).toBe("https://ejemplo.cl/fichas/a/b/T056");
    expect(url.searchParams.get("entry.337816610")).toBe("Una guía o práctica");
  });

  it("marca el comentario general sobre el sitio", () => {
    const url = new URL(enlaceObservacion("Comentario general sobre el sitio", "https://ejemplo.cl/", "sitio"));
    expect(url.searchParams.get("entry.337816610")).toBe("El sitio en general");
  });
});
