# Guía rápida: Navegador de países y similares

Esta guía contiene el recorrido manual de aceptación de la funcionalidad. Describe las
comprobaciones que se deben realizar después de la implementación; no agrega pruebas automatizadas.

## Requisitos previos

- Node.js 22.22.3 o una versión compatible de Node.js LTS.
- npm instalado.
- Conexión a internet para consultar `countries.dev`.
- Un proyecto de Firebase y Firebase CLI, únicamente para el paso de despliegue en Hosting.

## Ejecutar localmente

```bash
npm ci
npm start
```

Abrir `http://localhost:4200/`.

## Recorrido de aceptación

1. Confirmar que el directorio de países en español cargue desde `countries.dev` y muestre un
   nombre, región y emoji de bandera recibido. Comprobar que el estado de carga se distinga de un
   resultado vacío.
2. Buscar `méxico` y luego `MÉXICO`; ambas búsquedas deben encontrar México. Buscar `Tokio` y
   confirmar que aparece Japón; buscar una región en español y confirmar sus países. Buscar una cadena sin
   coincidencias y confirmar que aparece un mensaje de resultados vacíos junto a un campo editable.
3. Buscar un país y elegir una región; confirmar que los resultados cumplen ambos criterios.
   Seleccionar «Todos» debe quitar el filtro regional sin borrar el término de búsqueda.
   Avanzar a la página siguiente y confirmar que aparezcan hasta 24 países. Abrir un detalle y
   volver: deben conservarse la página, la búsqueda y la región seleccionadas.
4. Abrir México. Confirmar que el detalle muestre los valores disponibles y que los valores
   faltantes no aparezcan como ceros inventados ni etiquetas vacías.
5. Confirmar que aparezcan tres países similares cuando haya suficientes candidatos. Verificar
   que México esté excluido, las sugerencias conserven un orden estable y cada una tenga una
   explicación sencilla.
6. Marcar México como favorito, abrir Favoritos y recargar para confirmar que siga guardado.
   Abrir su detalle y volver; Favoritos debe seguir seleccionado y conservar la lista. Quitar el
   favorito y verificar que el estado vacío ofrezca volver al directorio. Guardar más de 24 países
   y confirmar que Favoritos también se divida en páginas y conserve la página al volver del detalle.
7. Usar solo el teclado para recorrer la navegación, la búsqueda, los filtros, las filas de países, los
   controles de favoritos y los enlaces al detalle. Comprobar que el foco sea visible y los
   controles tengan nombres accesibles. Revisar las combinaciones de color según WCAG AA y el
   requisito axe del repositorio.
8. Abrir directamente una ruta de detalle conocida y recargar. Confirmar que Firebase Hosting
   sirva la ruta de Angular sin responder con un error 404 de hosting.
9. Confirmar que la aplicación siga funcionando si el almacenamiento local del navegador no está
   disponible o contiene valores malformados; la navegación no debe depender de los favoritos.
10. En una compilación de producción, usar el panel Performance del navegador para medir 20
   búsquedas representativas desde la entrada hasta la actualización visible de resultados.
   Registrar navegador y dispositivo; al menos 19 de 20 mediciones deben quedar por debajo de
   300 ms.

## Construir y desplegar

```bash
npm run build
firebase login
firebase use --add
firebase deploy --only hosting
```

Seleccionar el proyecto Firebase de evaluación con `firebase use --add`. El destino de Hosting
debe apuntar a `dist/country-explorer-angular/browser` y redirigir las rutas de la aplicación a
`index.html`. Después del despliegue, repetir los pasos 1–7 en la URL pública de Firebase.

## Verificación de la API y atribución

- Validar la respuesta del endpoint de lista contra
  [country-data.schema.json](contracts/country-data.schema.json).
- Confirmar en las herramientas de red del navegador que se solicite una sola vez el endpoint
  `/countries` por sesión y que la respuesta incluya los campos utilizados.
- Probar los estados de error y reintento cuando no hay conexión; manejar `429` como un error
  recuperable y no crear una clave API.
- Confirmar que README y los créditos de la aplicación atribuyan los datos geográficos a GeoNames
  bajo CC BY 4.0, enlacen a `countries.dev` y describan que esa es la fuente usada en lugar de la
  API REST Countries nombrada por el reto.
- No guardar ni redistribuir una copia local completa de las respuestas del proveedor.
