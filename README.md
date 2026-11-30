# Atlas de países

Aplicación web para explorar países, consultar sus datos principales, comparar países similares y
guardar favoritos en el navegador. Es un ejercicio técnico de 3–4 horas para el proceso de
selección de Enacment, construido con Angular 22 y TypeScript estricto.

## Entrega

- **Reto y alcance:** navegador de países con búsqueda, filtros, detalle, hasta tres sugerencias
  similares y favoritos locales. Se asume conexión a internet; no hay cuentas ni sincronización.
- **Repositorio:** [LuisSauceda93/country-explorer-angular](https://github.com/LuisSauceda93/country-explorer-angular).
- **URL pública:** [atlas-de-paises-enacment.web.app](https://atlas-de-paises-enacment.web.app/),
  desplegada en Firebase Hosting. El proyecto asociado localmente está en [`.firebaserc`](.firebaserc);
  ver los pasos de [publicación](#publicación-en-firebase-hosting).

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

La aplicación es una SPA de Angular 22. Las rutas cargan componentes de forma diferida con Angular
Router; las vistas y servicios usan componentes standalone y signals para estado local. El flujo de
datos es: API externa → validación y normalización → modelo de país en memoria → búsqueda,
comparación y vistas. Las responsabilidades principales son:

- `core/data`: solicitud, validación, normalización y búsqueda en memoria de países.
- `core/similarity`: puntuación determinista y explicaciones de similitud.
- `core/favorites`: códigos ISO alpha-3 en `localStorage` con clave versionada.
- `features/countries`: directorio, detalle, favoritos y componentes de presentación.

Las dependencias principales son Angular (Router y HttpClient), RxJS para compartir el resultado de
la solicitud y TypeScript estricto. No hay backend propio.

La descripción ampliada de capas, flujo de datos, fórmula de similitud, decisiones y estado de
publicación está en la [guía técnica en Markdown](docs/guia-tecnica.md) y su [versión PDF](output/pdf/guia-tecnica.pdf).

### Modelo de datos y persistencia

El modelo de país contiene códigos ISO, nombres, región, subregión, capitales, población, área e
idiomas. El servicio convierte la respuesta externa de tipo `unknown` a este modelo y representa
datos opcionales ausentes como `null`. Los favoritos son un arreglo de códigos ISO alpha-3 únicos en
`localStorage` bajo `country-explorer:favorites:v1`; no se guardan perfiles ni datos personales.
No hay colecciones, índices ni reglas de base de datos porque la aplicación no usa Firestore ni
Realtime Database. Por ello, no corresponde entregar `firestore.rules` ni `database.rules.json`.

### Estado y navegación

El estado del directorio se modela como `idle`, `loading`, `ready` o `error`; favoritos se mantienen
en signals y se restauran desde el almacenamiento local. Las rutas de directorio/detalle, Favoritos
y página no encontrada usan carga diferida. La búsqueda, filtro regional y página se conservan en la
URL al navegar al detalle y regresar.

### Decisiones técnicas

- Se usa `countries.dev` sin clave en cliente y se declara la diferencia frente a REST Countries,
  que es la fuente nombrada por el reto.
- Se solicita un conjunto de campos en una llamada compartida y se conserva en memoria durante la
  sesión para evitar repetir la consulta al cambiar de vista.
- Se guardan solo códigos de país en `localStorage`, suficiente para favoritos sin cuentas ni
  infraestructura de base de datos.
- La similitud usa cuatro rasgos con peso igual, omite datos ausentes y presenta razones visibles
  para que la clasificación se pueda entender y revisar.

### Escalabilidad y mantenimiento

La separación entre datos, comparación, favoritos y presentación permite cambiar el proveedor o la
persistencia sin mezclar esas decisiones con las páginas. Si el conjunto creciera o la fuente
ofreciera paginación, se podría mover la búsqueda y paginación al servidor y añadir caché con
caducidad. Si se requiriera sincronizar favoritos entre dispositivos, habría que incorporar
autenticación y persistencia remota con reglas antes de guardar datos de usuarios.

### Seguridad y validaciones

No hay secretos en el cliente: la fuente seleccionada no requiere clave. La respuesta HTTP se recibe
como `unknown`; se validan los códigos ISO, se descartan registros inválidos y se ignoran valores
no finitos o no positivos para población y área. Búsqueda y filtros solo seleccionan datos locales;
los favoritos se validan al leer el JSON y se limitan a códigos con formato alpha-3. Las excepciones
de `localStorage` no impiden usar el directorio. Firebase aloja archivos estáticos y reescribe rutas;
no hay reglas de base de datos que configurar.

### Rendimiento

La lista se solicita una vez y RxJS comparte la respuesta entre suscriptores durante la sesión. La
búsqueda y la comparación operan en memoria; el directorio y Favoritos muestran 24 resultados por
página para limitar los elementos renderizados. La petición agrupa los campos necesarios. No se usa
virtual scroll ni caché persistente; la medición de 20 búsquedas en producción sigue pendiente.

### Accesibilidad

La interfaz contempla navegación por teclado, controles con etiquetas accesibles y anuncios de
cambios de paginación mediante `aria-live`. El recorrido manual está descrito en la guía de
verificación; aún queda completar una auditoría automatizada con axe y revisar contraste y foco en
la versión desplegada. No se declara una certificación WCAG.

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

El alias `default` de [`.firebaserc`](.firebaserc) apunta a `atlas-de-paises-enacment`.
La [URL pública](https://atlas-de-paises-enacment.web.app/) ya está desplegada. Para volver a
publicar, ejecuta `npx firebase-tools login`, selecciona el proyecto si cambias de entorno,
`npm run build` y `npx firebase-tools deploy --only hosting`.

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

- La IA apoyó el análisis del reto, la redacción de los artefactos de Spec Kit, decisiones de
  arquitectura, implementación y revisión de la interfaz; sirvió para convertir requisitos en
  tareas concretas y detectar casos límite.
- Se aceptó separar la consulta y normalización de datos, la comparación y los favoritos para
  mantener responsabilidades claras; los favoritos guardan solo códigos en el navegador.
- Se revisó la fuente de datos: se eligió `countries.dev` por permitir consultas desde el navegador
  sin exponer una clave y se documentó que el reto menciona REST Countries; no se presenta como la
  API alojada oficial.
- Se reescribieron las propuestas de similitud para usar cuatro rasgos con el mismo peso, explicar
  las coincidencias, tratar datos faltantes y resolver empates de forma determinista. También se
  ajustaron textos y controles visuales a partir de la revisión manual de la interfaz.
- Los prompts describieron el objetivo y las restricciones relevantes —Angular 22, TypeScript
  estricto, accesibilidad, español y alcance de la prueba— y se refinaron según el comportamiento
  observado; este resumen no reproduce conversaciones completas.
- Riesgos de seguridad y rendimiento: la app no incorpora claves ni envía favoritos a un servidor;
  pagina los resultados y consulta el directorio una vez por carga. La medición de 20 búsquedas en
  producción sigue pendiente, así que no se afirma un rendimiento medido.
- Riesgos de disponibilidad, calidad y sesgo: la API puede cambiar y la ponderación representa una
  decisión de producto, no una valoración cultural. Se validan y normalizan datos, se informa de
  errores con opción de reintento y se muestran las razones de similitud para que el criterio sea
  visible; sus pesos pueden revisarse.
- La principal lección fue verificar contratos, atribución y restricciones antes de elegir una
  fuente. Como siguientes mejoras quedan registrar la medición de rendimiento, completar una
  revisión de accesibilidad y validar la experiencia desplegada en distintos tamaños de pantalla.
