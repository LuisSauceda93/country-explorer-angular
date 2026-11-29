# Especificación de funcionalidad: Navegador de países y similares

**Rama de funcionalidad**: `master`  
**Creada**: 2026-11-28  
**Estado**: Lista para planificación  
**Entrada**: Descripción de la persona usuaria: "Navegador de países (REST Countries) + similares"

## Escenarios de usuario y verificación

### Historia de usuario 1 - Buscar y explorar países (Prioridad: P1)

Como visitante, quiero encontrar un país y consultar sus datos principales para explorar el
directorio sin conocer de antemano su código.

**Por qué tiene esta prioridad**: Es el acceso principal al producto y el punto de entrada al detalle y las
recomendaciones que pide el reto.

**Verificación independiente**: Abrir el navegador, buscar un país por nombre, abrirlo y comprobar que se
presentan su nombre, bandera y datos geográficos principales.

**Escenarios de aceptación**:

1. **Dado** que el directorio está disponible, **Cuando** la persona abre el navegador, **Entonces** ve
   una lista de países con nombre, bandera y región.
2. **Dado** que la lista está cargada, **Cuando** escribe todo o parte del nombre de un país,
   **Entonces** la lista muestra coincidencias sin distinguir mayúsculas, acentos ni espacios al
   inicio o al final.
3. **Dado** que hay coincidencias, **Cuando** selecciona un país, **Entonces** ve su detalle con
   capital, región, subregión, población, área e idiomas disponibles.
4. **Dado** que la búsqueda no coincide con ningún país, **Cuando** termina de escribir,
   **Entonces** ve un mensaje de que no hay resultados y puede modificar la búsqueda.

### Historia de usuario 2 - Entender países similares (Prioridad: P1)

Como visitante que consulta un país, quiero ver tres países similares y las razones de cada
coincidencia para entender cómo se obtuvo la recomendación.

**Por qué tiene esta prioridad**: Las sugerencias de tres países y el cálculo de similitud forman parte del
requisito principal del reto. Mostrar las razones añade el único extra elegido para la primera
entrega.

**Verificación independiente**: Abrir el detalle de un país con suficientes datos y confirmar que aparecen
tres países distintos del seleccionado, ordenados por similitud y acompañados por rasgos
coincidentes.

**Escenarios de aceptación**:

1. **Dado** que una persona consulta un país y hay al menos tres candidatos comparables,
   **Cuando** se carga su detalle, **Entonces** aparecen exactamente tres sugerencias distintas del
   país consultado.
2. **Dado** que se muestran las sugerencias, **Cuando** la persona revisa una de ellas,
   **Entonces** puede identificar los rasgos que contribuyeron a su similitud.
3. **Dado** que algún rasgo no tiene dato para un país, **Cuando** se calcula la similitud,
   **Entonces** los demás rasgos disponibles siguen siendo comparables y la interfaz no muestra
   valores inventados.
4. **Dado** que no hay suficientes candidatos comparables, **Cuando** se consulta el país,
   **Entonces** la interfaz explica cuántas sugerencias pudieron encontrarse.

### Historia de usuario 3 - Revisar una entrega reproducible (Prioridad: P1)

Como evaluador, quiero abrir la aplicación publicada y seguir las instrucciones del repositorio
para revisar el resultado y entender las decisiones de implementación y el uso de IA.

**Por qué tiene esta prioridad**: Una app sin URL pública ni instrucciones claras no cumple con la entrega,
aunque sus flujos principales funcionen localmente.

**Verificación independiente**: Abrir la URL pública, seguir desde cero los pasos del README y localizar en
la documentación el alcance, la arquitectura, las decisiones, los riesgos de IA y las
limitaciones.

**Escenarios de aceptación**:

1. **Dada** la URL pública, **Cuando** el evaluador abre el directorio o una ruta de detalle,
   **Entonces** la aplicación carga sin una respuesta 404 de hosting.
2. **Dado** el repositorio, **Cuando** el evaluador sigue sus instrucciones,
   **Entonces** puede instalar, ejecutar y construir la aplicación sin credenciales versionadas.
3. **Dada** la sección "Uso de IA" del README, **Cuando** el evaluador la revisa,
   **Entonces** encuentra entre cinco y ocho viñetas sobre apoyo, sugerencias aceptadas o reescritas,
   riesgos y mitigaciones, enfoque de prompts y aprendizajes.

### Historia de usuario 4 - Guardar y volver a favoritos (Prioridad: P2)

Como visitante, quiero marcar países favoritos y volver a ellos después de recargar la página,
sin crear una cuenta.

**Por qué tiene esta prioridad**: El reto requiere elegir una forma de persistencia y permite localStorage o
Firestore. Los favoritos locales cumplen el requisito con el menor alcance.

**Verificación independiente**: Marcar un país, abrir la vista de favoritos, recargar el navegador y
confirmar que sigue guardado; después quitarlo y confirmar que desaparece.

**Escenarios de aceptación**:

1. **Dado** que la persona consulta un país, **Cuando** lo marca como favorito, **Entonces** el control
   muestra claramente que quedó guardado.
2. **Dado** que hay países favoritos, **Cuando** la persona abre Favoritos o recarga la página,
   **Entonces** puede volver a consultar los países guardados.
3. **Dado** que la persona quita un país de Favoritos, **Cuando** vuelve a la lista,
   **Entonces** ese país ya no aparece como guardado.
4. **Dado** que no hay favoritos, **Cuando** la persona abre Favoritos, **Entonces** ve un estado
   vacío con una forma de volver al navegador.

### Edge Cases

- El origen de datos no responde, devuelve un error o entrega una respuesta inválida: mostrar un
  mensaje claro y una opción para reintentar.
- La lista está cargando: mostrar un estado de carga y evitar que parezca vacía.
- El dato de capital, población, área, región o idiomas falta o es cero: mostrarlo como no
  disponible cuando corresponda y omitirlo del cálculo de similitud.
- Dos o más países obtienen el mismo resultado: usar un orden estable para que la lista no salte
  entre consultas.
- El almacenamiento local está vacío, contiene datos antiguos o no está disponible: iniciar con
  favoritos vacíos y mantener accesible el resto del navegador.
- Una ruta de detalle contiene un código desconocido: ofrecer un mensaje de país no encontrado y
  un enlace para volver a la lista.

## Requisitos

### Requisitos funcionales

- **FR-001**: El sistema DEBE mostrar un directorio de países con nombre, bandera y región.
- **FR-002**: El sistema DEBE permitir buscar países por nombre, ignorando mayúsculas,
  diacríticos y espacios sobrantes.
- **FR-003**: El sistema DEBE permitir abrir el detalle de un país desde el directorio y mostrar
  capital, región, subregión, población, área e idiomas cuando el origen disponga de esos datos.
- **FR-004**: El sistema DEBE mostrar hasta tres países similares al país consultado, sin incluir
  al propio país. Cuando haya suficientes candidatos comparables, DEBE mostrar tres.
- **FR-005**: La similitud DEBE considerar cuatro rasgos: región, población, área y cantidad de
  idiomas. Población y área DEBE compararse en escalas normalizadas para que una magnitud mayor
  no domine por sus unidades.
- **FR-006**: Cada sugerencia DEBE explicar con texto legible qué rasgos disponibles contribuyeron
  a su posición. La clasificación DEBE ser determinista y resolver empates con un orden estable.
- **FR-007**: El sistema DEBE permitir guardar, consultar y quitar países favoritos; la selección
  DEBE sobrevivir una recarga del mismo navegador y no requerir una cuenta.
- **FR-008**: El sistema DEBE incluir estados visibles de carga, error, reintento, búsqueda sin
  resultados, país no encontrado y favoritos vacíos.
- **FR-009**: La interfaz DEBE estar en español. Los nombres de países se mostrarán en español
  cuando el origen proporcione esa traducción y, si no, se usará el nombre común disponible.
- **FR-010**: La navegación DEBE permitir volver desde el detalle y los favoritos al directorio sin
  perder una búsqueda activa de forma inesperada.
- **FR-011**: Los controles y la información DEBE ser utilizables con teclado y tecnologías de
  asistencia, con nombres accesibles, foco visible y contraste WCAG AA.
- **FR-012**: El proyecto entregado DEBE incluir una URL pública en Firebase y un repositorio con
  instrucciones reproducibles, decisiones, limitaciones y uso de IA.

### Entidades principales

- **País**: País disponible en el origen de datos; tiene código estable, nombre común y traducido
  cuando exista, bandera, región, capital, población, área e idiomas disponibles.
- **Resultado de similitud**: Relación temporal entre un país consultado y un candidato; registra
  los rasgos comparables y las razones legibles que sustentan su posición.
- **Favorito**: Identificador estable de un país guardado localmente; no contiene datos personales.

## Criterios de éxito

### Resultados medibles

- **SC-001**: Desde el directorio, una persona puede buscar y abrir el detalle de un país en dos
  acciones principales: escribir una búsqueda y seleccionar un resultado.
- **SC-002**: Para cualquier país con al menos tres candidatos comparables, el detalle presenta
  tres sugerencias distintas y una explicación para cada una.
- **SC-003**: Después de cargar el directorio, la búsqueda local actualiza los resultados en menos
  de 300 ms con el conjunto completo de países disponible.
- **SC-004**: Un favorito permanece guardado después de recargar la página en el mismo navegador y
  puede quitarse desde el detalle o la vista de Favoritos.
- **SC-005**: Las tareas principales pueden completarse con teclado, y cada estado vacío, de carga
  o error ofrece un mensaje comprensible y una acción siguiente cuando aplique.
- **SC-006**: La URL pública abre el navegador y permite cargar directamente rutas de detalle y
  favoritos sin errores de navegación.
- **SC-007**: El README permite instalar, ejecutar y desplegar el proyecto siguiendo sus pasos,
  sin depender de credenciales versionadas.
- **SC-008**: La sección "Uso de IA" del README contiene entre cinco y ocho bullets que distinguen
  lo aceptado, lo reescrito, riesgos y mitigaciones, enfoque de prompts y aprendizajes.

## Supuestos

- El público de evaluación usa un navegador moderno y conexión a internet para abrir la app y
  obtener los datos de países.
- La interfaz del producto estará en español; los nombres de país usan una traducción disponible
  o el nombre común de respaldo.
- No hay autenticación, perfiles, sincronización entre dispositivos, filtros avanzados, gráfica,
  mapas ni contenido editorial en la primera versión.
- La persistencia de favoritos es local al navegador. Borrar sus datos del sitio también elimina
  los favoritos.
- El reto sugiere REST Countries, pero la decisión de evitar backend implica usar un conjunto de
  datos local con licencia que permita redistribuirlo. No se copiarán respuestas del servicio
  hospedado actual de REST Countries; el README documentará la fuente, licencia y esta diferencia.
- El límite de 3–4 horas corresponde al alcance de evaluación, no a una meta para omitir estados
  de error, accesibilidad, instrucciones o despliegue.
