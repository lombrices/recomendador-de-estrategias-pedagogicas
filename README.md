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
| `/mapa` | Mapa de prácticas por área de SWEBOK y nivel de aprendizaje, con filtros por área y por nivel |
| `/tecnicas`, `/tecnicas/[id]` | Las 100 técnicas didácticas, filtrables por nivel |
| `/areas`, `/areas/[id]` | Las 15 áreas de SWEBOK y sus temas |
| `/fichas/[area]/[subarea]/[tecnica]` | Guía de una técnica aplicada a una subárea: resumen, la técnica y las prácticas paso a paso |
| `/practicas/[id]` | Práctica que no forma parte de una guía (sin técnica del catálogo o sin subárea) |

En la interfaz, lo que en los datos y el código se llama **ficha** se muestra como **guía**; las
direcciones (`/fichas/...`) se mantienen. Los textos del ícono de ayuda "?" están en
`AYUDAS` (`src/lib/catalogo.ts`).

Todas las rutas se generan estáticamente con `generateStaticParams`.

## Datos

`src/data` contiene los **archivos originales del proyecto, sin modificar**, tal como se exportan de la
planilla de la tesis. Para actualizar los datos, basta con reemplazarlos:

- `practicas.json`: catálogo de prácticas de la literatura (541, versión 1.2), con origen, clasificación, RACI, evidencia y calidad
- `practicas_entrevistas.json`: prácticas de las entrevistas a académicos (14, versión 1.2), con el mismo formato
- `fichas/*.json`: una ficha por cruce técnica × subárea (140), con sus prácticas en orden
- `tecnicas.json`: las 100 técnicas didácticas de la UnADM
- `swebok.json`: áreas, subáreas y temas de SWEBOK v4
- `roles-ia.json`: taxonomía del rol de la IA

`src/lib/fuente.ts` lee esos archivos y `src/lib/data.ts` (solo servidor) los convierte a lo que muestra
la herramienta y deriva todo lo demás: conteos del mapa, fichas por tema y por técnica, totales. Los
componentes de cliente reciben solo lo que muestran.

La herramienta muestra solo las prácticas que cuentan en la matriz (`calidad.cuenta_en_matriz`); las
excluidas (60) no aparecen en ninguna parte. De las que cuentan:

- **Prácticas de fichas (379 de la literatura y 7 de entrevistas):** tienen técnica y subárea, y se
  muestran en su ficha. Las fichas listan solo las de la literatura; las de entrevistas se unen por su
  campo `ficha` y van al final.
- **Prácticas sin ficha (94 de la literatura y 7 de entrevistas):** no tienen técnica del catálogo o
  subárea (`calidad.sin_clasificar`), o su cruce todavía no tiene ficha. Se
  ubican por área y por nivel (`nivel_asignado`, o el de la técnica si la tienen): en el mapa (con un
  interruptor y una fila "Sin subárea" en cada área), en la página del área y en `/practicas/[id]`.
  Se muestran cuando ya tienen nombre, descripción y pasos; las que aún no los tienen quedan fuera.

Las pruebas (`npm test`) verifican esas cifras, que fichas y prácticas se apunten entre sí, que todo
tipo de hallazgo y motivo de `sin_clasificar` tenga texto y que los roles y niveles coincidan con los
archivos. Las planillas Excel de origen no están en el repositorio: el sitio solo lee los JSON.

Cada práctica lleva una etiqueta con su origen (`origen.tipo_fuente`): «Revisión sistemática»,
«Estudio primario» (snowballing) o «Entrevista a docente». La fuente de las entrevistas se muestra solo
con sus códigos. El mapa y la pestaña Prácticas de cada guía filtran por origen, práctica por práctica;
el mapa abre la guía con el mismo filtro (`?origen=revision,primario`).

Las subáreas se identifican por **área + subárea**, porque SWEBOK repite identificadores entre áreas
(por ejemplo, `practical-considerations` existe en Construcción y en Economía).

## Estructura

```
src/
  app/            rutas (cada una con su .module.css)
  components/     piezas compartidas: encabezado, ícono de rol, barra de completitud, pasos, práctica con RACI
  data/           archivos originales en JSON
  lib/
    catalogo.ts   niveles, roles de la IA, completitud, rutas (usable en cliente)
    fuente.ts     lectura de los archivos originales (solo servidor)
    data.ts       conversión y consultas de datos (solo servidor)
    types.ts      tipos del dominio
```
