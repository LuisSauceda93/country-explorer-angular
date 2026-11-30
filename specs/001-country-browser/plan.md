# Plan de implementación: Navegador de países y similares

**Rama**: `master` | **Fecha**: 2026-11-28 | **Especificación**: [spec.md](spec.md)

**Entrada**: Especificación de funcionalidad de `specs/001-country-browser/spec.md`

## Resumen

Entregar los recorridos de búsqueda y detalle de países, junto con tres sugerencias explicables y
favoritos guardados localmente. Usar Angular 22 y consultar `countries.dev` directamente desde el
navegador. La API documenta acceso sin clave, CORS abierto y un endpoint que devuelve el conjunto
de países. Cargarlo una vez por sesión permite buscar y calcular similitudes en memoria, sin
backend ni copia de datos en el repositorio. El README debe atribuir la fuente y declarar la
diferencia respecto a la API REST Countries nombrada en el reto. Publicar la SPA en Firebase
Hosting.

## Contexto técnico

**Lenguaje/Versión**: TypeScript 6.0, Angular 22.3, Node.js 22.22.3 (espacio de trabajo existente)
**Dependencias principales**: Angular common, core, forms, platform-browser, router y RxJS ya
presentes; no se planean bibliotecas nuevas en tiempo de ejecución
**Almacenamiento**: Respuesta de `countries.dev` en memoria durante la sesión; códigos ISO alpha-3
de favoritos en el almacenamiento local del navegador
**Verificación**: Recorrido manual de aceptación en `quickstart.md`; no se solicitaron tareas de
pruebas automatizadas
**Plataforma objetivo**: Navegadores actuales de escritorio y móvil; Firebase Hosting
**Tipo de proyecto**: Aplicación web de una sola página
**Metas de rendimiento**: Una solicitud al endpoint de lista por sesión; tras cargar el conjunto,
al menos 19 de 20 búsquedas representativas actualizan resultados visibles en menos de 300 ms
**Restricciones**: Límite de evaluación de 3–4 horas; sin claves ni backend; depender de la
disponibilidad de `countries.dev`; cumplir WCAG AA y el requisito axe del repositorio; atribuir los
datos y aclarar la desviación de la fuente REST Countries
**Escala/alcance**: Cerca de 250 registros de países y territorios, una persona usuaria anónima,
tres rutas principales y cuatro rasgos de similitud

## Verificación de la constitución

### Antes de la fase 0

- **I. Alcance evaluado**: CUMPLE — incluye lista, búsqueda, detalle, tres sugerencias, explicación
  y favoritos; excluye gráficas, mapas, cuentas y sincronización con bases de datos.
- **II. Angular y seguridad de tipos**: CUMPLE — usa la aplicación Angular 22 standalone existente,
  TypeScript estricto, servicios/componentes enfocados, signals para estado de interfaz y rutas de
  funcionalidad con carga diferida.
- **III. Accesibilidad**: CUMPLE — conserva controles con nombre accesible, navegación por teclado,
  foco visible, contraste WCAG AA y estados claros de carga, contenido vacío y error.
- **IV. Datos y secretos**: CUMPLE — consulta una API pública sin clave, normaliza la respuesta,
  atribuye la fuente y no incluye copias de la respuesta ni credenciales.
- **V. Documentación e IA**: CUMPLE — actualiza el README con alcance, desviación de fuente,
  configuración, despliegue en Firebase, limitaciones y 5–8 viñetas honestas sobre el uso de IA.

### Después del diseño de la fase 1

- El diseño no introduce incumplimientos de la constitución.
- **Decisión que debe explicarse en el README**: el reto nombra REST Countries; el proyecto usará
  `countries.dev`, una API compatible que permite solicitudes directas desde el navegador sin
  clave ni proxy. Si la evaluación exige específicamente REST Countries, habría que revisar el
  alcance y definir un acceso que cumpla sus términos.
- **Atribución**: la página actual del proveedor identifica GeoNames bajo CC BY 4.0. La aplicación
  y el README mostrarán el crédito a GeoNames y enlazarán también a `countries.dev`.

## Decisiones de diseño

1. Consultar una vez `https://countries.dev/countries` con `HttpClient`, solicitando solo nombre,
   traducción, códigos, bandera, región, subregión, capital, población, área e idiomas. Validar y
   normalizar la respuesta en el servicio de datos; conservar el resultado en memoria durante la
   sesión y permitir que la caché HTTP del navegador respete las cabeceras del proveedor.
2. Mantener el extra elegido enfocado en explicar similitudes. Usar el emoji `flag` que entrega la
   API, sin descargar imágenes de banderas.
3. Usar cuatro rasgos con igual peso (25% cada uno): región, cantidad de idiomas, población y área.
   Región puntúa 1 si coincide y 0 si no; si falta un valor, se omite. La similitud de idiomas es
   `1 - abs(cantidadA - cantidadB) / cantidadMáximaDelConjunto`. Para población y área, aplicar
   `log1p`, normalizar min-max en el conjunto y calcular
   `1 - abs(valorNormalizadoA - valorNormalizadoB)`. Si un rango numérico es constante, sus valores
   disponibles puntúan 1. Omitir valores ausentes, cero o no finitos y renormalizar los pesos
   disponibles. Si no queda ningún rasgo compartido entre el país seleccionado y el candidato,
   excluir al candidato. La puntuación es
   `100 * suma(peso * similitud) / suma(pesos disponibles)`.
4. Resolver empates por nombre común en español y luego por `alpha3Code`. Excluir al país
   seleccionado. Explicar cada sugerencia con los rasgos coincidentes disponibles más relevantes.
5. Guardar solo códigos alpha-3 válidos y únicos en el almacenamiento local, con una clave
   versionada. Los datos no válidos o el almacenamiento no disponible no deben impedir explorar
   el directorio.
6. Presentar la interfaz y los metadatos en español. Preferir `translations.spa.common` o
   `translations.es.common`; usar el nombre localizado por código ISO como respaldo y conservar el
   nombre original solo para búsquedas. Traducir regiones, subregiones e idiomas al normalizar.
7. No incorporar paquetes nuevos para gráficas, iconos, gestión de estado, bases de datos ni
   clientes de API.
8. Incluir filtros rápidos por región que se combinen con la búsqueda; no agregar filtros
   avanzados ni cambiar la ruta al seleccionar una región.
9. Paginar el directorio y Favoritos con 24 países por página. Guardar la página y el filtro
   regional en parámetros de URL para que el regreso desde el detalle conserve el contexto.

## Estructura del proyecto

### Documentación de esta funcionalidad

```text
specs/001-country-browser/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── country-data.schema.json
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Código fuente (raíz del repositorio)

```text
src/app/
├── core/
│   ├── data/
│   │   ├── country.model.ts
│   │   ├── country-localization.ts
│   │   └── country-data.service.ts
│   ├── favorites/
│   │   └── favorites.service.ts
│   └── similarity/
│       └── country-similarity.service.ts
├── features/countries/
│   ├── components/
│   │   └── pagination-controls.component.ts
│   ├── pages/
│   └── countries.routes.ts
├── app.routes.ts
└── app.ts

src/styles.scss
firebase.json
README.md
```

**Decisión de estructura**: Ampliar la aplicación Angular única existente. Mantener en `core/` el
servicio de datos, favoritos y lógica de similitud; mantener las vistas de países bajo
`features/countries/`. Configurar Firebase Hosting para servir
`dist/country-explorer-angular/browser` y redirigir las rutas a `index.html`.

## Seguimiento de complejidad

No hay incumplimientos de la constitución ni capas arquitectónicas adicionales que justificar.
