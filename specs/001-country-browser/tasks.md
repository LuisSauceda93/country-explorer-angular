# Tareas: Navegador de países y similares

**Entrada**: Documentos de diseño de `specs/001-country-browser/`
**Prerrequisitos**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`

**Pruebas**: No se incluyen tareas de pruebas automatizadas porque no se solicitaron. El recorrido
manual de aceptación está documentado en `quickstart.md`.

**Organización**: Las tareas se agrupan por historia de usuario. Cada tarea indica la ruta de
implementación.

## Fase 1: Preparación (infraestructura compartida)

**Propósito**: Verificar la fuente en vivo, preparar su atribución y configurar el alojamiento.

- [ ] T001 Verificar la respuesta de `GET https://countries.dev/countries?fields=name,translations,alpha2Code,alpha3Code,flag,region,subregion,capital,population,area,languages`, ajustar `specs/001-country-browser/contracts/country-data.schema.json` a la forma real y registrar en `README.md` la licencia y atribución publicadas por el proveedor.
- [x] T002 Agregar en `src/app/app.html` un enlace visible de atribución a `countries.dev` y su documentación; no descargar ni redistribuir imágenes de banderas.
- [x] T003 [P] Configurar Firebase Hosting en `firebase.json` para publicar `dist/country-explorer-angular/browser` y redirigir las rutas de la aplicación a `/index.html`.

---

## Fase 2: Fundamentos (prerrequisitos bloqueantes)

**Propósito**: Preparar los datos de países tipados, el estado de carga y la estructura de rutas
antes de los recorridos de usuario.

- [x] T004 Definir los tipos normalizados de `Country`, registro de origen y estado de carga del directorio en `src/app/core/data/country.model.ts`, siguiendo `specs/001-country-browser/data-model.md`.
- [x] T005 Configurar `HttpClient` en `src/app/app.config.ts` para realizar solicitudes HTTPS a `countries.dev`.
- [x] T006 Implementar el servicio de datos de países en `src/app/core/data/country-data.service.ts` para solicitar una vez `https://countries.dev/countries?fields=name,translations,alpha2Code,alpha3Code,flag,region,subregion,capital,population,area,languages`, validar y normalizar la respuesta, derivar nombres para mostrar en español y exponer estados tipados de carga/error/listo. Manejar errores HTTP, incluidos `429`, con opción para reintentar.
- [x] T007 [P] Agregar la estructura compartida de la aplicación y las rutas de países con carga diferida en `src/app/app.ts`, `src/app/app.html` y `src/app/app.routes.ts`; incluir `/countries`, `/countries/:cca3`, `/favorites`, una redirección desde la raíz y una ruta de página no encontrada.
- [x] T008 [P] Agregar tipografía global, estilos `focus-visible`, tokens de color con contraste adecuado y valores iniciales de diseño adaptable en `src/styles.scss`.

**Punto de control**: El recurso de datos, el modelo normalizado y la estructura de rutas están
listos para las historias de usuario.

---

## Fase 3: Historia de usuario 1 - Buscar y explorar países (prioridad: P1)

**Objetivo**: Encontrar países por nombre y abrir una vista de detalle clara.

**Verificación independiente**: Cargar el directorio, buscar por un nombre en español o inglés,
abrir un resultado y confirmar que aparezca el detalle disponible del país.

### Implementación

- [x] T009 [P] [US1] Crear una tarjeta accesible de país con nombre, región, emoji de bandera recibido y enlace al detalle en `src/app/features/countries/components/country-card.component.ts`, `src/app/features/countries/components/country-card.component.html` y `src/app/features/countries/components/country-card.component.scss`.
- [x] T010 [US1] Crear la página del directorio con búsqueda etiquetada, resultados y estados de carga/error/reintento/sin resultados en `src/app/features/countries/pages/country-list-page.component.ts`, `src/app/features/countries/pages/country-list-page.component.html` y `src/app/features/countries/pages/country-list-page.component.scss`.
- [ ] T011 [US1] Agregar a `src/app/core/data/country-data.service.ts` una búsqueda en memoria por nombre, capital o región que ignore acentos y mayúsculas; recortar espacios externos y mantener resultados alfabéticamente estables. Registrar en `specs/001-country-browser/quickstart.md` la medición de 20 búsquedas en una compilación de producción, el navegador/dispositivo y que al menos 19 actualicen resultados en menos de 300 ms.
- [x] T012 [US1] Crear la página de detalle para el parámetro de ruta `cca3`, mostrando capital, región, subregión, población, área e idiomas disponibles, con un estado de país no encontrado y un regreso a la lista de origen que conserve la búsqueda y el contexto de navegación, en `src/app/features/countries/pages/country-detail-page.component.ts`, `src/app/features/countries/pages/country-detail-page.component.html` y `src/app/features/countries/pages/country-detail-page.component.scss`.

**Punto de control**: La persona visitante puede encontrar y consultar cualquier país o volver al
directorio.

---

## Fase 4: Historia de usuario 2 - Entender países similares (prioridad: P1)

**Objetivo**: Mostrar tres recomendaciones deterministas y explicar la posición de cada una.

**Verificación independiente**: Abrir un país con datos de origen completos y confirmar que
aparezcan otros tres países ordenados por puntuación estable, con los rasgos coincidentes visibles.

### Implementación

- [x] T013 [US2] Implementar el cálculo puro de similitud en `src/app/core/similarity/country-similarity.service.ts` con cuatro rasgos de 25%: región (1 si coincide, 0 si difiere), cantidad de idiomas (`1 - diferencia absoluta / cantidad máxima del conjunto`), población y área (aplicar `log1p`, min-max global y similitud `1 - diferencia absoluta normalizada`). Si un rango numérico es constante, sus valores disponibles puntúan 1; omitir valores ausentes, cero o no finitos y renormalizar los pesos disponibles. Excluir al país consultado y a los candidatos sin ningún rasgo compartido disponible.
- [x] T014 [US2] Agregar en `src/app/core/similarity/country-similarity.service.ts` un desempate estable por nombre común en español y `alpha3Code`; devolver hasta tres candidatos y ordenar las razones por contribución ponderada descendente.
- [x] T015 [P] [US2] Crear una tarjeta/lista de países similares que muestre la puntuación y explicaciones sencillas en español, sin ocultar casos de datos faltantes, en `src/app/features/countries/components/similar-countries.component.ts`, `src/app/features/countries/components/similar-countries.component.html` y `src/app/features/countries/components/similar-countries.component.scss`.
- [x] T016 [US2] Integrar la lista de países similares en `src/app/features/countries/pages/country-detail-page.component.html` y `src/app/features/countries/pages/country-detail-page.component.ts`; mostrar un mensaje útil si hay menos de tres candidatos disponibles.

**Punto de control**: El detalle del país cumple el requisito principal de la evaluación de
mostrar tres países similares.

---

## Fase 5: Historia de usuario 3 - Revisar una entrega reproducible (prioridad: P1)

**Objetivo**: Publicar la aplicación y permitir revisar sus decisiones y configuración.

**Verificación independiente**: Abrir la URL pública, seguir el README desde una copia limpia del
repositorio y localizar la explicación requerida sobre el uso de IA.

### Implementación

- [x] T017 [US3] Actualizar `README.md` con el alcance y los supuestos, la arquitectura, el uso de `countries.dev`, la atribución y desviación respecto a REST Countries, las limitaciones y la explicación de que no aplican reglas de bases de datos Firebase.
- [x] T018 [US3] Documentar en `README.md` los pasos de instalación limpia, ejecución local, compilación de producción y Firebase Hosting, sin requerir credenciales confirmadas en el repositorio.

**Punto de control**: El repositorio explica el alcance evaluado, la elección de datos y la
configuración reproducible.

---

## Fase 6: Historia de usuario 4 - Guardar y volver a favoritos (prioridad: P2)

**Objetivo**: Guardar favoritos en el navegador actual y volver a consultarlos sin una cuenta.

**Verificación independiente**: Guardar un país, recargar, abrir Favoritos, quitarlo y confirmar
que aparezca el estado vacío.

### Implementación

- [x] T019 [US4] Implementar un servicio de favoritos en `src/app/core/favorites/favorites.service.ts` que guarde códigos ISO alpha-3 únicos bajo una clave versionada del almacenamiento local, valide los códigos cargados con el conjunto de datos y tolere almacenamiento malformado o no disponible.
- [x] T020 [US4] Agregar un control accesible para marcar favoritos con etiquetas de guardado/no guardado en `src/app/features/countries/pages/country-detail-page.component.ts` y `src/app/features/countries/pages/country-detail-page.component.html`.
- [x] T021 [US4] Crear la página de favoritos en `src/app/features/countries/pages/favorites-page.component.ts`, `src/app/features/countries/pages/favorites-page.component.html` y `src/app/features/countries/pages/favorites-page.component.scss`; incluir la opción para quitar favoritos y un estado vacío con enlace al directorio.
- [x] T022 [US4] Agregar enlaces de navegación en español para el directorio y Favoritos en `src/app/app.html`, con anuncio de la ruta actual y estilos de foco visibles.

**Punto de control**: Los favoritos sobreviven a una recarga en el mismo navegador y se pueden
administrar desde el detalle o la lista.

---

## Fase 7: Ajustes finales y aspectos transversales

**Propósito**: Cumplir los requisitos de entrega, accesibilidad, procedencia y documentación.

- [x] T023 Agregar descripciones accesibles de banderas en `src/app/features/countries/components/country-card.component.html`; el emoji recibido se trata como decorativo cuando el nombre del país ya aporta esa información.
- [ ] T024 Afinar los diseños adaptables y revisar cada ruta/estado según teclado, foco, nombres accesibles, contraste WCAG AA y el requisito axe del repositorio en `src/styles.scss` y los estilos de `src/app/features/countries/`.
- [x] T025 Completar en `README.md` la sección "Uso de IA" con 5–8 viñetas sobre dónde ayudó la IA, sugerencias aceptadas o reescritas, riesgos y mitigaciones, enfoque de prompts y aprendizajes tras finalizar la implementación.
- [ ] T026 Desplegar la aplicación terminada en el proyecto Firebase seleccionado por la persona usuaria y registrar su URL pública en `README.md`; esta tarea requiere seleccionar el proyecto y completar la autenticación de Firebase.
- [x] T027 [US1] Agregar filtros accesibles por región que se combinen con la búsqueda del directorio en `src/app/features/countries/pages/country-list-page.component.ts` y `src/app/features/countries/pages/country-list-page.component.html`.
- [x] T028 [US1] Localizar nombres de países, regiones, subregiones, capitales conocidas e idiomas al español; paginar directorio y Favoritos en grupos de 24, con página y filtro regional conservados en la URL al volver del detalle, en `src/app/core/data/country-localization.ts`, `src/app/features/countries/components/pagination-controls.component.ts` y las páginas de lista, detalle y Favoritos.

## Dependencias y orden de ejecución

### Dependencias entre fases

- **Preparación (fase 1)**: No depende del código de la aplicación; la fuente de datos y la
  configuración de Firebase se pueden preparar de forma independiente.
- **Fundamentos (fase 2)**: Depende del contrato de datos y bloquea las historias de usuario.
- **Historia de usuario 1 (fase 3)**: Depende del servicio normalizado de países y la estructura
  de rutas con carga diferida.
- **Historia de usuario 2 (fase 4)**: Depende del modelo normalizado de países; su integración en
  el detalle también depende de T012.
- **Historia de usuario 3 (fase 5)**: La documentación puede redactarse junto con la implementación;
  el despliegue público se realiza cuando la aplicación esté completa.
- **Historia de usuario 4 (fase 6)**: Depende de la identidad y los datos de países, y de la
  estructura raíz de rutas.
- **Ajustes finales (fase 7)**: Dependen de que los recorridos estén completos; la URL de Firebase
  requiere seleccionar el proyecto y desplegar.

### Dependencias entre historias de usuario

- **US1 (P1)**: El directorio y el detalle pueden completarse como primer incremento visible.
- **US2 (P1)**: El servicio de puntuación puede implementarse después del modelo de datos; la
  interfaz de recomendaciones se integra cuando exista la página de detalle.
- **US3 (P1)**: La documentación puede prepararse después de definir el alcance y las decisiones
  de diseño.
- **US4 (P2)**: Los favoritos se pueden agregar después de que existan la identidad de países y
  las rutas; no dependen de la función de similitud.

### Oportunidades de trabajo en paralelo

- T003 y T008 afectan archivos distintos y pueden avanzar junto con la preparación de datos.
- T009 y T010 se pueden desarrollar en archivos de componentes separados una vez que exista el
  modelo.
- T013 y T015 se pueden desarrollar por separado después de definir el modelo; T016 los integra.
- T019 y T021 se pueden desarrollar en archivos separados después de definir el modelo; T020/T022
  los integran en las rutas existentes.

## Estrategia de implementación

### Primero el MVP

El MVP de evaluación incluye el directorio/detalle de países P1, tres sugerencias de países
similares con explicaciones y una entrega reproducible. Los favoritos tienen prioridad P2 en el
orden de implementación, pero el encargo los requiere y deben completarse antes del despliegue
final.

1. Verificar los campos de `countries.dev`, confirmar su atribución y preparar Hosting.
2. Crear el modelo normalizado, el cargador y la estructura de rutas con carga diferida.
3. Completar US1 y luego US2; usar los escenarios manuales de `quickstart.md` como guía de
   aceptación.
4. Preparar la documentación de US3 y completar los favoritos de US4.
5. Terminar los ajustes de teclado/accesibilidad, seleccionar el proyecto Firebase, desplegar en
   Hosting y registrar la URL pública.

### Protección del alcance

Si falta tiempo, conservar la búsqueda/detalle de países, tres recomendaciones de similitud,
explicaciones claras, favoritos locales, estados accesibles de carga/error y el README. No agregar
Firestore, inicio de sesión, gráficas, mapas ni uso directo de claves de API para compensar.

## Notas

- Cada tarea tiene una casilla, un ID secuencial, la etiqueta de historia de usuario cuando se
  requiere y una ruta de archivo.
- No hay tareas de pruebas automatizadas porque no se solicitaron.
- La atribución visible en la aplicación debe enlazar a la fuente de datos elegida; el README no
  debe afirmar que la aplicación llama a la API REST Countries alojada.
