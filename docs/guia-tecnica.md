# Guía técnica del Atlas de países

Este documento reúne el propósito, las decisiones de implementación y la operación actual del
proyecto. El README contiene los pasos rápidos para instalar y desplegar; esta guía amplía el
detalle técnico.

## Propósito y alcance

Atlas de países es un mini proyecto de evaluación construido con Angular 22 y TypeScript estricto.
Permite explorar un directorio de países, consultar detalles, ver hasta tres países similares y
guardar favoritos en el navegador.

El alcance incluye búsqueda por nombre, capital o región; filtros regionales; paginación; vista de
detalle; similitudes explicables; localización de nombres y datos de interfaz al español; y
favoritos locales. Se asume conexión a internet para cargar el directorio. No incluye backend,
cuentas, sincronización, Firestore, mapas ni copia local de los datos.

## Tecnologías y cómo se usan

| Tecnología | Uso en el proyecto |
|---|---|
| Angular 22 | SPA con componentes standalone, rutas lazy y servicios de dominio. |
| TypeScript estricto | Tipos inmutables para países, estados de carga y resultados de similitud; la respuesta externa se recibe como `unknown`. |
| Angular Router | Rutas del directorio, detalle, Favoritos y página no encontrada; conserva parámetros de búsqueda y página al navegar. |
| Angular HttpClient | Solicita el listado de países a `countries.dev`. |
| RxJS | Comparte la solicitud del directorio mediante `shareReplay`, evitando repetirla durante la sesión. |
| Signals | Estado local del directorio y de los favoritos, además de valores derivados con `computed`. |
| localStorage | Persiste únicamente los códigos ISO alpha-3 de los países favoritos. |
| Firebase Hosting | Publica los archivos de producción y reescribe rutas de la SPA a `index.html`. |

## Arquitectura

La aplicación separa la adquisición y normalización de datos, la lógica de similitud, la persistencia
de favoritos y las vistas:

```text
countries.dev
    │ HTTP (campos seleccionados)
    ▼
CountryDataService ── valida y normaliza ──► Country en memoria
    │                                         │
    └── estado idle/loading/ready/error       ├── CountryListPage
                                              │   búsqueda, filtro y páginas
                                              ├── CountrySimilarityService
                                              │   motivos y puntuación
                                              ▼
                                    páginas y componentes Angular

FavoritesService ◄──► localStorage (códigos ISO alpha-3)
```

### Estructura principal

```text
src/app/
├── core/
│   ├── data/          # Modelo, consulta HTTP, normalización y localización
│   ├── favorites/     # Favoritos locales
│   └── similarity/   # Cálculo y motivos de similitud
├── features/countries/
│   ├── components/    # Tarjetas, similitudes y controles de paginación
│   ├── pages/         # Directorio, detalle, Favoritos y no encontrado
│   └── countries.routes.ts
├── app.routes.ts
└── app.config.ts
```

Los servicios se enfocan en una sola responsabilidad y usan `inject()`. Las páginas y componentes
son standalone. El enrutador carga las rutas de países con `loadChildren` y las páginas con
`loadComponent`.

### Rutas y estado de navegación

| Ruta | Vista |
|---|---|
| `/` | Redirección al directorio. |
| `/countries` | Directorio, búsqueda, filtro y paginación. |
| `/countries/:cca3` | Detalle del país identificado por código ISO alpha-3. |
| `/favorites` | Favoritos guardados en este navegador. |
| Cualquier otra ruta | Página no encontrada. |

El servicio de datos representa su ciclo como `idle`, `loading`, `ready` o `error`. Las páginas
reaccionan al estado y ofrecen carga, mensaje de error con reintento o contenido. La búsqueda,
región y página se preservan en los parámetros de navegación para volver al mismo contexto desde el
detalle.

### Interfaz y experiencia

La interfaz está localizada al español y usa una jerarquía visual compacta para explorar un
directorio extenso: filas con bandera y datos breves, controles de región y paginación. La acción de
favorito en las filas usa un marcador discreto que cambia a un tono naranja al guardarse; el detalle
presenta los datos como fichas y las sugerencias muestran la puntuación junto con sus razones.
Favoritos mantiene la misma navegación y paginación que el directorio. Los estados de carga, error,
reintento y lista vacía ofrecen contexto y una acción siguiente. Los estilos incluyen ajustes para
pantallas pequeñas.

## Fuente y modelo de datos

El reto nombra REST Countries. La implementación consume [`countries.dev`](https://countries.dev/),
que expone en este proyecto un endpoint de listado sin clave de navegador. La diferencia respecto a
la API REST Countries alojada se declara en el README y en la interfaz.

La solicitud pide los campos que necesita la experiencia: nombres y traducciones, códigos ISO,
emoji de bandera, región y subregión, capital, población, área e idiomas. El servicio transforma la
respuesta de tipo `unknown` en un modelo `Country` interno:

- Valida el formato de los códigos alpha-2 y alpha-3 y descarta registros inválidos.
- Prefiere la traducción española; usa localización por código ISO o el nombre original como
  respaldo.
- Genera términos de búsqueda para nombre, capital y regiones, ignorando mayúsculas y diacríticos.
- Trata campos ausentes, vacíos, no finitos o no positivos como no disponibles; no inventa valores.
- Ordena el directorio por nombre en español y después por código para mantener un orden estable.

El listado se conserva en memoria durante la sesión. No se descarga ni se incluye un snapshot JSON
del proveedor en el repositorio.

### Atribución

El proveedor identifica los datos geográficos como procedentes de
[GeoNames](https://www.geonames.org/) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
La aplicación atribuye a GeoNames y a `countries.dev` en el pie de página. Los términos y la
disponibilidad del servicio externo pueden cambiar.

## Similitud entre países

`CountrySimilarityService` excluye el país seleccionado y calcula hasta tres candidatos. Compara
cuatro rasgos con un peso inicial igual de 25%:

1. **Región:** 1 si coincide y 0 si difiere.
2. **Cantidad de idiomas:** `1 - diferencia absoluta / cantidad máxima de idiomas del conjunto`.
3. **Población:** transforma con `log1p`, normaliza con min-max sobre los valores disponibles y
   compara la distancia normalizada.
4. **Área:** aplica el mismo método logarítmico y de normalización que población.

Los rasgos sin datos en cualquiera de los dos países se omiten y el peso restante se normaliza. Un
candidato sin rasgos comparables no se incluye. La puntuación se redondea a 0–100, los motivos se
ordenan por contribución y cada motivo explica el dato que influyó. Los empates se resuelven por
nombre en español y código alpha-3.

La ponderación es una decisión explícita del producto; las explicaciones permiten entenderla y
revisarla. No representa una valoración cultural de los países.

## Favoritos y persistencia

`FavoritesService` guarda en `localStorage` el arreglo de códigos ISO alpha-3 bajo la clave
`country-explorer:favorites:v1`. Al restaurarlo, ignora JSON inválido, valida el formato de código y
elimina duplicados; después reconcilia los códigos con el directorio cargado. Si el navegador
bloquea el almacenamiento, la sesión sigue funcionando en memoria. No hay perfil ni dato personal
remoto.

## Rendimiento y accesibilidad

- La aplicación solicita el listado una vez por sesión y comparte el observable cargado.
- Búsqueda, filtro y comparación son en memoria; directorio y Favoritos muestran 24 registros por
  página.
- No hay virtual scroll, caché persistente ni búsqueda del lado del servidor. La medición de 20
  búsquedas de producción sigue pendiente.
- La interfaz incluye navegación por teclado, etiquetas accesibles, estados con `role`/`aria-live` y
  controles de paginación anunciados. La auditoría automatizada con axe y la revisión formal de
  contraste y foco siguen pendientes; no se afirma certificación WCAG.

## Seguridad y servicios Firebase

No se incorpora clave de API en el cliente. El contenido externo se trata como `unknown` hasta su
validación y normalización. Los favoritos se validan y se guardan localmente.

Firebase se utiliza solo para Hosting. No hay Firestore ni Realtime Database, por lo que no existen
colecciones, índices o reglas de base de datos que entregar. El Hosting sirve
`dist/country-explorer-angular/browser` y reescribe las rutas de la SPA a `/index.html`, según
[`firebase.json`](../firebase.json). El alias `default` está registrado en
[`.firebaserc`](../.firebaserc).

## Decisiones principales

- **Proveedor sin clave en cliente:** se eligió `countries.dev` para permitir la consulta desde el
  navegador sin poner un secreto en el bundle; se documentó la diferencia con REST Countries.
- **Favoritos locales:** se eligió `localStorage` para cubrir persistencia sin cuenta ni backend.
- **Similitud explicable:** se usaron cuatro rasgos igualmente ponderados y motivos visibles para
  que la sugerencia sea comprensible.
- **Paginación de 24:** reduce el número de filas renderizadas y mantiene simple la navegación para
  un directorio pequeño.
- **Rutas y parámetros:** la carga diferida separa las vistas; preservar página y filtro facilita
  el regreso desde el detalle.

## Ejecución y publicación

Requisitos documentados: Node.js 22.22.3 o compatible con Angular 22 y npm 12 o compatible.

```bash
npm ci
npm start
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```

La aplicación está publicada en [https://atlas-de-paises-enacment.web.app/](https://atlas-de-paises-enacment.web.app/)
en el proyecto Firebase `atlas-de-paises-enacment`.

## Verificación y pendientes

Durante esta publicación, `npm run build` terminó correctamente y las solicitudes HTTP a la portada
y a `/countries/JPN` respondieron `200`. Firebase CLI confirmó la liberación de la versión. El CLI
advirtió que no pudo consultar si la API de Hosting estaba habilitada por falta del rol de consulta,
pero el despliegue terminó correctamente.

Pendiente para completar la revisión:

- Ejecutar y registrar el recorrido manual de [quickstart.md](../specs/001-country-browser/quickstart.md).
- Medir las 20 búsquedas en producción.
- Completar una auditoría con axe y revisar foco/contraste en la versión publicada.

## Uso de IA

- **Dónde y por qué:** se usó apoyo de IA para analizar el reto, redactar los artefactos de Spec Kit,
  explorar decisiones de arquitectura y fuente, apoyar la implementación y revisar la interfaz.
- **Sugerencias aceptadas:** separar datos, similitud y favoritos; usar favoritos locales; explicar
  las sugerencias para que se entienda qué rasgos contribuyen.
- **Sugerencias reescritas:** se documentó `countries.dev` como fuente distinta de REST Countries;
  la fórmula se precisó con cuatro rasgos iguales, datos faltantes y desempate estable. Textos y
  controles visuales se ajustaron con la revisión manual del usuario.
- **Enfoque de prompts y riesgos:** los prompts indicaron alcance y restricciones (Angular 22,
  español, TypeScript estricto y accesibilidad), y se refinaron a partir del comportamiento observado.
  Se revisaron riesgos de datos externos, favoritos locales, rendimiento y sesgo; no se conservaron
  logs completos.
- **Lecciones y mejoras:** verificar contrato, atribución y restricciones de la fuente antes de
  implementar. Siguen pendientes la medición de rendimiento y la auditoría automatizada con axe.
  El [README](../README.md) contiene la declaración breve para la entrega.
