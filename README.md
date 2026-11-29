<<<<<<< HEAD
# Country Explorer

Aplicación web para explorar países, consultar sus datos principales y descubrir países con
características similares. El proyecto se desarrolla como ejercicio técnico de 3–4 horas para el
proceso de selección de Enacment.

> **Estado de esta documentación:** borrador inicial. Las decisiones planeadas se contrastarán con
> la implementación; la URL pública, los resultados de verificación y las reflexiones finales sobre
> el uso de IA se actualizarán antes de la entrega.

## Reto y alcance

La aplicación permitirá:

- Buscar países por nombre en español o inglés.
- Consultar nombre, bandera, región, subregión, capital, población, área e idiomas disponibles.
- Ver hasta tres países similares y entender qué características contribuyeron a cada sugerencia.
- Guardar y quitar favoritos en el mismo navegador, sin crear una cuenta.
- Usar la interfaz en español y recorrer sus tareas principales con teclado.

La primera versión no contempla cuentas, sincronización entre dispositivos, filtros avanzados,
gráficas, mapas, Firestore ni una API propia. Los datos faltantes se mostrarán como no disponibles
y no se inventarán valores para completar el cálculo de similitud.

## Ejecución local

### Requisitos

- Node.js 22 LTS (la versión usada para preparar esta entrega es 22.22.3).
- npm 12 o compatible.

### Instalación y servidor de desarrollo

```bash
npm ci
npm start
```

Abrir `http://localhost:4200/`. El servidor de desarrollo recarga la aplicación al cambiar los
archivos fuente.

### Compilación de producción

```bash
npm run build
```

Angular genera los archivos de producción en `dist/country-explorer-angular/browser/`.

### Verificación automatizada

El espacio de trabajo incluye el comando `npm test`. Los casos automatizados específicos del
navegador de países y su resultado se documentarán cuando se definan durante la implementación.
La verificación funcional y de accesibilidad también debe incluir los recorridos manuales de
`specs/001-country-browser/quickstart.md`.

## Arquitectura prevista

La aplicación es una SPA construida con Angular 22, componentes standalone y TypeScript estricto.
La propuesta mantiene separadas la lectura y normalización de datos, la persistencia de favoritos,
el cálculo de similitud y las vistas. Esta estructura describe el diseño objetivo; se actualizará
si la implementación adopta una organización distinta.

```text
Interfaz Angular
├── Directorio y búsqueda de países
├── Detalle de país y países similares
└── Vista de favoritos
        │
        ├── Servicio de datos: carga y normaliza el conjunto local
        ├── Servicio de similitud: calcula puntuaciones y razones
        └── Servicio de favoritos: lee y escribe códigos en localStorage

public/data/countries.json ── datos estáticos de países
Firebase Hosting            ── publicación de la SPA
```

Las rutas previstas son `/countries`, `/countries/:cca3` y `/favorites`, con carga diferida de la
funcionalidad de países y una redirección desde la raíz. El diseño de detalle debe permitir volver
al directorio sin perder inesperadamente la búsqueda activa.

### Dependencias principales

- Angular 22: `@angular/common`, `@angular/core`, `@angular/forms`, `@angular/platform-browser` y
  `@angular/router`.
- RxJS 7.8 para las capacidades reactivas ya incluidas en el espacio de trabajo.
- TypeScript 6 y las herramientas de compilación y pruebas configuradas por Angular CLI.
- No se planean dependencias de ejecución adicionales para estado, gráficas, mapas, iconos o
  clientes de API.

## Datos y modelo

La aplicación no consulta directamente la API alojada de REST Countries. Para evitar exponer una
clave en el navegador, depender de una función de pago para el proxy o conservar una copia que
contravenga los términos del servicio, se planea usar un conjunto reducido derivado de
[`mledoze/countries`](https://github.com/mledoze/countries), bajo licencia ODbL-1.0.

La aplicación incluirá únicamente los campos necesarios: códigos ISO alpha-2 y alpha-3, nombre
común, traducción al español cuando exista, región, subregión, capital, población, área e idiomas.
Los emojis de banderas se derivarán del código ISO alpha-2; no se copiarán imágenes de banderas del
repositorio fuente.

El archivo planeado es `public/data/countries.json`. Debe registrar la revisión y fecha de origen,
la licencia y la atribución requerida. La base de datos derivada y sus avisos de licencia se
mantendrán separados de la licencia del código fuente de la aplicación. El formato se describe en
[`specs/001-country-browser/contracts/country-data.schema.json`](specs/001-country-browser/contracts/country-data.schema.json).

### Similitud

La propuesta calcula una puntuación determinista de 0 a 100 con cuatro rasgos: región (30%),
cantidad de idiomas (20%), población (25%) y área (25%). Población y área se transformarán con
`log1p` y se normalizarán para que las diferencias de escala no dominen el resultado. Si falta un
rasgo, se excluirá y se ajustarán las ponderaciones disponibles. Se excluirá el país consultado;
los empates se resolverán por nombre común en español y código `cca3`.

Cada recomendación deberá incluir razones legibles, basadas solo en rasgos disponibles. Los
detalles de esta lógica pueden cambiar durante la implementación y se actualizarán aquí si eso
ocurre.

### Persistencia y reglas de Firebase

Los favoritos se guardarán como códigos ISO alpha-3 en `localStorage`, con una clave versionada.
Al leerlos se validarán, eliminarán duplicados e ignorarán códigos que no existan en el conjunto de
países. Si el almacenamiento no está disponible, el directorio debe seguir funcionando.

No se usan Firestore ni Realtime Database; por lo tanto, no hay colecciones, índices ni archivos
de reglas de seguridad de bases de datos que configurar para esta aplicación. Firebase se usará
para alojar los archivos estáticos. No se deben incluir claves privadas, tokens ni credenciales de
cuentas de servicio en el repositorio o en el código del navegador.

## Decisiones técnicas

- **Conjunto local en lugar de API en vivo**: evita distribuir una clave privada y elimina la
  dependencia de un proxy con Cloud Functions. La contrapartida es que los datos representan una
  revisión puntual y requieren actualización manual.
- **Fuente ODbL con atribución**: permite redistribuir el conjunto derivado si se conservan los
  avisos y obligaciones de la licencia. La fuente, revisión y atribución deberán acompañar los
  datos.
- **Favoritos locales**: satisfacen el requisito de persistencia sin cuentas ni infraestructura de
  base de datos. No se sincronizan entre navegadores o dispositivos.
- **Explicaciones de similitud**: hacen inspeccionable la clasificación sin incorporar una
  biblioteca de gráficas ni recomendaciones opacas.
- **Emojis en lugar de imágenes de banderas**: se derivan de códigos ISO y evitan redistribuir
  imágenes cuya licencia puede ser distinta a la de los datos.

## Escalabilidad y mantenimiento

El alcance previsto es de cerca de 250 países y territorios. Cargar un recurso JSON estático una
vez y hacer la búsqueda en memoria debería ser suficiente para ese volumen; el objetivo del spec es
actualizar resultados en menos de 300 ms después de la carga. Si el conjunto o el volumen de
interfaz crecen, se revisarán el tamaño del recurso, la paginación o virtualización de listas y la
necesidad de separar la carga de datos. No se agrega esa infraestructura de antemano.

La normalización de datos se realizará en el límite entre el archivo fuente y el modelo que usa la
interfaz. Los nombres, códigos y tipos se describen en
[`specs/001-country-browser/data-model.md`](specs/001-country-browser/data-model.md). Los cambios a
la fuente de datos deben revisar su procedencia, licencia, avisos y compatibilidad con el esquema.

## Estados, navegación y rendimiento

Se contemplan estados explícitos para carga, error con opción de reintento, búsqueda sin
resultados, país no encontrado y lista de favoritos vacía. Las rutas deben funcionar también al
abrirse directamente desde Firebase Hosting.

La carga estática se hará una sola vez por sesión y las transformaciones de búsqueda se mantendrán
en memoria. Para los datos faltantes no se fabricarán valores. No hay paginación prevista para el
conjunto inicial; el diseño se revisará si la cantidad de registros o los resultados visibles lo
requieren.

## Seguridad y validación

- No almacenar secretos en archivos del repositorio ni en código que se envía al navegador.
- Validar y normalizar los datos recibidos del archivo local antes de usarlos en la interfaz.
- Tratar los valores de `localStorage` como entrada no confiable: validar formato, códigos y
  duplicados, y tolerar JSON inválido o excepciones de acceso.
- No usar contenido del conjunto como HTML ejecutable.
- No hay reglas de Firestore/Realtime Database porque no se utiliza una base de datos Firebase.
- Conservar la licencia ODbL-1.0, su URI, atribución y revisión de fuente junto al conjunto
  redistribuido.

## Accesibilidad

Los recorridos principales deben poder completarse con teclado, con foco visible, etiquetas y
nombres accesibles, contraste WCAG AA y mensajes claros para los estados de carga, error y vacío.
Las banderas deben tener un texto alternativo útil o ser decorativas si el nombre del país ya
comunica esa información. La revisión final incluirá navegación por teclado y las comprobaciones
de accesibilidad indicadas en el repositorio y en la guía de aceptación.

## Despliegue en Firebase Hosting

El destino previsto es Firebase Hosting con los archivos generados en
`dist/country-explorer-angular/browser/` y una reescritura de rutas de la SPA a `index.html`. El
despliegue requiere acceso a un proyecto Firebase seleccionado para la evaluación y Firebase CLI.

```bash
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only hosting
```

Antes del despliegue se debe verificar la configuración de `firebase.json` y volver a ejecutar la
compilación de producción. **URL pública:** pendiente de despliegue.

La guía de instalación, ejecución, aceptación y despliegue está en
[`specs/001-country-browser/quickstart.md`](specs/001-country-browser/quickstart.md).

## Uso de IA

Esta sección es un registro inicial y se ajustará al terminar la implementación. No se incluyen
conversaciones completas ni logs; resume el propósito de las consultas y las decisiones tomadas.

- **Dónde se usó y por qué:** apoyo para organizar los requisitos del reto, comparar opciones de
  datos y preparar la especificación, el plan y la lista de tareas dentro del tiempo disponible.
- **Sugerencias aceptadas:** separar la carga/normalización de datos, la lógica de similitud y los
  favoritos; incluir razones visibles para que las recomendaciones sean comprensibles.
- **Sugerencias adaptadas:** la prueba propone REST Countries; se eligió un conjunto abierto local
  con licencia y atribución para evitar exponer una clave o desplegar un proxy con Cloud Functions.
  Esta diferencia se documentará también en la interfaz o créditos y en los datos finales.
- **Riesgos y mitigaciones:** se identificaron la exposición de claves, las restricciones de copia
  de la API, la antigüedad de un conjunto local y los campos faltantes. Las mitigaciones previstas
  son no incluir secretos, conservar atribución/licencia, registrar revisión/fecha y omitir rasgos
  ausentes del cálculo.
- **Enfoque de prompts:** se proporcionó el encargo, las restricciones de tiempo, la preferencia por
  no desplegar backend y las reglas del repositorio; se solicitaron especificación, decisiones
  trazables y tareas revisables. No se copiaron logs completos al README.
- **Aprendizajes pendientes:** al concluir se documentará qué propuestas de IA se modificaron o
  rechazaron durante el código, qué riesgos se confirmaron y qué mejoras quedaron pendientes.

## Limitaciones y siguientes pasos

- La fuente elegida no es una integración en vivo con la API alojada de REST Countries.
- El conjunto local puede quedar desactualizado; actualizarlo requiere revisar origen, licencia y
  atribución.
- Los favoritos están limitados al almacenamiento del navegador actual y se pierden al borrar los
  datos del sitio.
- Los países con información incompleta pueden tener menos rasgos comparables y, en consecuencia,
  menos de tres sugerencias.
- La URL pública, las decisiones verificadas contra el código final y los resultados de
  accesibilidad/despliegue se completarán antes de entregar.

## Estructura de documentación

- [`specs/001-country-browser/spec.md`](specs/001-country-browser/spec.md): alcance y requisitos.
- [`specs/001-country-browser/plan.md`](specs/001-country-browser/plan.md): arquitectura y decisiones
  de implementación.
- [`specs/001-country-browser/tasks.md`](specs/001-country-browser/tasks.md): tareas ordenadas.
- [`specs/001-country-browser/quickstart.md`](specs/001-country-browser/quickstart.md): recorrido
  manual de aceptación.
=======
# country-explorer-angular
Aplicación web en Angular para explorar países, consultar sus datos y descubrir países similares por región e idioma.
>>>>>>> origin/main
