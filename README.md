# Didáctica con IA

Herramienta para docentes de Ingeniería de Software: reúne prácticas pedagógicas con IA generativa
publicadas por otros docentes y las ordena por tema (áreas de SWEBOK v4) y técnica didáctica
(colección de 100 técnicas de la UnADM).

Proyecto FONDECYT 11260438, Universidad Austral de Chile.

## Stack

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- CSS Modules, con los colores y tipografías del diseño como variables en `src/app/globals.css`
- Vitest para las pruebas de la capa de datos

## Comandos

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:3000
npm test           # pruebas
npm run typecheck  # tipos (genera los tipos de rutas antes)
npm run lint
npm run build      # build de producción; prerenderiza todas las páginas
```

## Páginas

| Ruta | Contenido |
| --- | --- |
| `/` | Portada: qué es la herramienta y cómo usarla |
| `/mapa` | Mapa de prácticas por área de SWEBOK y nivel de aprendizaje, con buscador |
| `/tecnicas`, `/tecnicas/[id]` | Las 100 técnicas didácticas, filtrables por nivel |
| `/areas`, `/areas/[id]` | Las 15 áreas de SWEBOK y sus temas |
| `/fichas/[area]/[subarea]/[tecnica]` | Ficha de una técnica aplicada a un tema: resumen, la técnica y las prácticas paso a paso |

Todas las rutas se generan estáticamente con `generateStaticParams`.

## Datos

`src/data/*.json` es la única fuente de datos:

- `areas.json`: áreas y subáreas de SWEBOK
- `tecnicas.json`: las 100 técnicas didácticas
- `fichas.json`: cada cruce técnica × subárea, con la lista de prácticas
- `practicas.json`: las prácticas con IA, con quién hace qué en cada paso

`src/lib/data.ts` (solo servidor) deriva todo lo demás: conteos del mapa, fichas por tema y por técnica,
totales. Los componentes de cliente reciben solo lo que muestran.

Las subáreas se identifican por **área + subárea**, porque SWEBOK repite identificadores entre áreas
(por ejemplo, `practical-considerations` existe en Construcción y en Economía).

## Estructura

```
src/
  app/            rutas (cada una con su .module.css)
  components/     piezas compartidas: encabezado, ícono de rol, barra de completitud, pasos
  data/           datos en JSON
  lib/
    catalogo.ts   niveles, roles de la IA, completitud, rutas (usable en cliente)
    data.ts       acceso a datos (solo servidor)
    types.ts      tipos del dominio
```
