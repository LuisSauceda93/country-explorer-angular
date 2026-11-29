# Guía rápida: Navegador de países y similares

Esta guía contiene el recorrido manual de aceptación de la funcionalidad. Describe las
comprobaciones que se deben realizar después de la implementación; no agrega pruebas automatizadas.

## Requisitos previos

- Node.js 22.22.3 o una versión compatible de Node.js LTS.
- npm instalado.
- Un proyecto de Firebase y Firebase CLI, únicamente para el paso de despliegue en Hosting.

## Ejecutar localmente

```bash
npm ci
npm start
```

Abrir `http://localhost:4200/`.

## Recorrido de aceptación

1. Confirmar que el directorio de países en español cargue y muestre un nombre, región y emoji de
   bandera generado. Comprobar que el estado de carga se distinga de un resultado vacío.
2. Buscar `mexico` y luego `MÉXICO`; ambas búsquedas deben encontrar México. Buscar una cadena sin
   coincidencias y confirmar que aparece un mensaje de resultados vacíos junto a un campo editable.
3. Abrir México. Confirmar que el detalle muestre los valores disponibles y que los valores
   faltantes no aparezcan como ceros inventados ni etiquetas vacías.
4. Confirmar que aparezcan tres países similares cuando haya suficientes candidatos. Verificar
   que México esté excluido, las sugerencias conserven un orden estable y cada una tenga una
   explicación sencilla.
5. Marcar México como favorito, abrir Favoritos, recargar y comprobar que siga guardado. Quitar el
   favorito y verificar que el estado vacío ofrezca volver al directorio.
6. Usar solo el teclado para recorrer la navegación, la búsqueda, las tarjetas de países, los
   controles de favoritos y los enlaces al detalle. Comprobar que el foco sea visible y los
   controles tengan nombres accesibles. Revisar las combinaciones de color según WCAG AA y el
   requisito axe del repositorio.
7. Abrir directamente una ruta de detalle conocida y recargar. Confirmar que Firebase Hosting
   sirva la ruta de Angular sin responder con un error 404 de hosting.
8. Confirmar que la aplicación siga funcionando si el almacenamiento local del navegador no está
   disponible o contiene valores malformados; la navegación no debe depender de los favoritos.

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

## Verificación de datos y atribución

- Validar el recurso final con [country-data.schema.json](contracts/country-data.schema.json).
- Confirmar que el conjunto reducido incluya una revisión de origen, fecha de descarga, licencia
  ODbL-1.0 y atribución en el repositorio y en los créditos de la aplicación.
- No agregar al recurso respuestas de la API REST Countries alojada, credenciales ni imágenes de
  sus banderas.
- Si la fuente, licencia o términos cambian antes de entregar la evaluación, detenerse y
  documentar la decisión revisada antes de reemplazar el conjunto de datos.
