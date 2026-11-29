# Atlas de países

Aplicación web para explorar países, consultar sus datos principales, comparar países similares y
guardar favoritos en el navegador. Es un ejercicio técnico de 3–4 horas para el proceso de
selección de Enacment, construido con Angular 22 y TypeScript estricto.

## Funcionalidades

- Directorio con búsqueda por nombre, capital o región, filtros regionales y resultados en filas
  compactas.
- Detalle de país con bandera, capital, región, subregión, población, área e idiomas disponibles.
- Hasta tres sugerencias similares, ordenadas de forma determinista y acompañadas por razones.
- Favoritos locales que sobreviven una recarga del mismo navegador, sin cuenta de usuario.
- Interfaz en español, navegación por teclado y estados de carga, error, reintento y contenido vacío.

## Requisitos

- Node.js 22.22.3 o compatible con Angular 22.
- npm 12 (versión del lockfile) o compatible.
- Conexión a internet para consultar el directorio de países.

## Instalación y ejecución local

```bash
npm ci
npm start
```

Abre `http://localhost:4200/`.

## Compilación

```bash
npm run build
```

La compilación de producción queda en `dist/country-explorer-angular/browser/`.

## Fuente de datos y atribución

El reto menciona REST Countries. Esta aplicación consulta directamente la API compatible
[`countries.dev`](https://countries.dev/), que publica un endpoint de lista sin clave de API y
documenta solicitudes desde navegador. El listado solicitado es
`https://countries.dev/countries?fields=name,translations,alpha2Code,alpha3Code,flag,region,subregion,capital,population,area,languages`.
Los datos se mantienen en memoria durante la sesión; el repositorio no incluye una copia del
conjunto ni descarga imágenes de banderas.

El sitio de countries.dev identifica los datos geográficos como procedentes de
[GeoNames](https://www.geonames.org/) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
La aplicación muestra esta atribución en el pie de página y enlaza a ambas fuentes. La API y los
datos provistos por terceros pueden cambiar o no estar disponibles; los campos faltantes se
presentan como no disponibles. La aplicación no afirma estar integrada con la API REST Countries
alojada.

## Arquitectura

La aplicación es una SPA de Angular con componentes standalone, rutas con carga diferida y estado
local mediante signals. Las responsabilidades principales son:

- `core/data`: solicitud, validación, normalización y búsqueda en memoria de países.
- `core/similarity`: puntuación determinista y explicaciones de similitud.
- `core/favorites`: códigos ISO alpha-3 en `localStorage` con clave versionada.
- `features/countries`: directorio, detalle, favoritos y componentes de presentación.

La similitud usa cuatro rasgos con peso inicial igual (25%): región, cantidad de idiomas,
población y área. Región puntúa 1 cuando coincide y 0 cuando difiere. Idiomas se comparan con
`1 - diferencia absoluta / cantidad máxima del conjunto`. Población y área se transforman con
`log1p`, se normalizan con min-max y se comparan con `1 - diferencia normalizada`. Los datos
ausentes o cero se omiten y los pesos disponibles se renormalizan. Los empates se resuelven por
nombre común en español y código alpha-3.

Firebase se utiliza solo para Hosting: no se utiliza Firestore ni Realtime Database, por lo que no
se necesitan reglas de base de datos.

## Publicación en Firebase Hosting

La configuración de [`firebase.json`](firebase.json) publica
`dist/country-explorer-angular/browser` y reescribe las rutas de la SPA a `index.html`.

```bash
npx firebase-tools login
npx firebase-tools use --add
npm run build
npx firebase-tools deploy --only hosting
```

Selecciona el proyecto Firebase de evaluación con `firebase use --add`. **URL pública:** pendiente
de seleccionar el proyecto y desplegar.

## Verificación manual

Sigue el recorrido de aceptación descrito en
[`specs/001-country-browser/quickstart.md`](specs/001-country-browser/quickstart.md), que incluye
búsqueda, detalle, similitudes, favoritos, navegación por teclado y rutas directas de Hosting. La
medición de rendimiento de 20 búsquedas en una compilación de producción queda pendiente de
realizar y registrar en esa guía.

## Limitaciones conocidas

- El directorio depende de la disponibilidad y el formato de respuesta de countries.dev.
- Los favoritos son locales a un navegador y desaparecen si se borran sus datos.
- Si faltan datos, la comparación usa solo los rasgos disponibles; un país sin rasgos comparables
  no aparece como sugerencia.
- No se incluyen cuentas, sincronización, filtros avanzados, mapas, gráficas ni una API propia.
- La aplicación aún requiere desplegarse en el proyecto Firebase seleccionado para la evaluación.

## Uso de IA

- Se usó asistencia de IA para organizar los requisitos del reto y redactar los artefactos de
  Spec Kit en español.
- Se aceptó la separación entre lectura de datos, similitud y favoritos locales para mantener
  acotado el alcance de la prueba.
- Se adaptó la sugerencia inicial de usar REST Countries: se eligió countries.dev por su acceso
  sin clave desde el navegador, y se documenta esa diferencia respecto al reto.
- Se aceptó incluir explicaciones visibles de similitud para hacer comprensible la clasificación.
- Se reescribieron los requisitos de similitud para definir cuatro rasgos, manejo de datos faltantes
  y desempate determinista.
- Se revisaron las sugerencias de código frente a las convenciones locales de Angular 22, signals,
  accesibilidad y TypeScript estricto.
- Riesgo: la respuesta o la disponibilidad de la API pueden cambiar; se mitiga validando y
  normalizando los datos y mostrando un estado de error con reintento.
- Aprendizaje: comprobar licencias, contratos y rutas de despliegue antes de implementar evita
  introducir una clave o una copia de datos que el reto no permita.
