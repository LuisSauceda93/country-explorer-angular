# Plan de implementación: Navegador de países y similares

**Rama**: `master` | **Fecha**: 2026-11-28 | **Especificación**: [spec.md](spec.md)

**Entrada**: Especificación de funcionalidad de `specs/001-country-browser/spec.md`

## Summary

Entregar los recorridos de búsqueda y detalle de países, junto con tres sugerencias de países
similares, explicaciones comprensibles y favoritos guardados localmente. Usar Angular 22 y un
conjunto JSON reducido de países, con atribución, derivado de `mledoze/countries` bajo ODbL-1.0.
Así se evita distribuir una clave de REST Countries o conservar una copia prohibida por sus
términos actuales. El README debe aclarar que la aplicación no llama a la API alojada de REST
Countries. Publicar el sitio estático de Angular en Firebase Hosting.

## Contexto técnico

**Lenguaje/Versión**: TypeScript 6.0, Angular 22.3, Node.js 22.22.3 (espacio de trabajo existente)  
**Dependencias principales**: Angular common, core, forms, platform-browser, router y RxJS ya
presentes; no se planean bibliotecas nuevas en tiempo de ejecución  
**Almacenamiento**: Conjunto reducido de países en `public/data/countries.json`; códigos ISO
alpha-3 de favoritos en el almacenamiento local del navegador  
**Verificación**: Recorrido manual de aceptación en `quickstart.md`; no se solicitaron tareas de
pruebas automatizadas  
**Plataforma objetivo**: Navegadores actuales de escritorio y móvil; Firebase Hosting  
**Tipo de proyecto**: Aplicación web de una sola página  
**Metas de rendimiento**: Después de cargar los datos, los resultados de búsqueda se actualizan en
menos de 300 ms; el conjunto inicial debe ser lo bastante pequeño para cargarse como un recurso
estático  
**Restricciones**: Límite de evaluación de 3–4 horas; sin claves de API en el navegador o el
repositorio; sin Cloud Functions ni Firestore; cumplir WCAG AA y el requisito axe del repositorio;
conservar los avisos ODbL y la atribución; aclarar la desviación de la fuente REST Countries  
**Escala/alcance**: Cerca de 250 registros de países y territorios, una persona usuaria anónima,
tres rutas principales y cuatro rasgos de similitud

## Constitution Check

### Antes de la fase 0

- **I. Alcance evaluado**: CUMPLE — incluye lista, búsqueda, detalle, tres sugerencias, explicación
  y favoritos; excluye gráficas, mapas, cuentas y sincronización con bases de datos.
- **II. Angular y seguridad de tipos**: CUMPLE — usa la aplicación Angular 22 standalone existente,
  TypeScript estricto, servicios/componentes enfocados, signals para estado de interfaz y rutas de
  funcionalidad con carga diferida.
- **III. Accesibilidad**: CUMPLE — conserva controles con nombre accesible, navegación por teclado,
  foco visible, contraste WCAG AA y estados claros de carga, contenido vacío y error.
- **IV. Datos y secretos**: CUMPLE — usa un conjunto ODbL redistribuible, conserva sus avisos y no
  incluye respuestas ni credenciales de REST Countries alojado.
- **V. Documentación e IA**: CUMPLE — actualiza el README con alcance, desviación de fuente,
  configuración, despliegue en Firebase, limitaciones y 5–8 viñetas honestas sobre el uso de IA.

### Después del diseño de la fase 1

- El diseño no introduce incumplimientos de la constitución.
- **Decisión que debe explicarse en el README**: la evaluación menciona REST Countries, mientras
  que el enfoque seleccionado sin backend usa un conjunto abierto compatible para evitar
  credenciales, configuración de Blaze y copias prohibidas. Si la evaluación exige llamadas en
  vivo a la API REST Countries, antes de implementar habría que cambiar el alcance e incorporar un
  proxy del lado del servidor.
- **Condición de licencia**: la base de datos derivada y sus avisos permanecen bajo ODbL-1.0; el
  código fuente de la aplicación conserva una licencia independiente. No copiar las imágenes de
  banderas de la fuente.

## Decisiones de diseño

1. Cargar una vez el conjunto incluido mediante Angular `HttpClient`; normalizar los valores de
   origen en un servicio de datos de países y conservar el resultado normalizado durante la sesión.
2. Mantener el extra de producto elegido enfocado en explicar las similitudes. Generar emojis de
   banderas a partir de códigos de país ISO alpha-2, en vez de incluir imágenes de banderas.
3. Usar cuatro rasgos ponderados: región 30%, cantidad de idiomas 20%, población 25% y área 25%.
   Comparar población y área después de aplicar `log1p` y normalización min-max. Omitir los valores
   faltantes y normalizar de nuevo las ponderaciones restantes. Tratar como no disponibles la
   población o área igual a cero y los datos de idiomas vacíos. Calcular una media ponderada de
   0–100.
4. Resolver empates por nombre común en español y luego por código ISO alpha-3. Excluir al país
   seleccionado. Explicar cada sugerencia con los rasgos coincidentes disponibles más relevantes.
5. Guardar solo códigos alpha-3 válidos y únicos en el almacenamiento local, con una clave
   versionada. Los datos no válidos o el almacenamiento no disponible no deben impedir explorar
   el directorio.
6. Mantener la interfaz en español. Preferir la traducción española del nombre común de la fuente y
   usar el nombre común en inglés como alternativa.
7. No incorporar paquetes nuevos para gráficas, iconos, gestión de estado, bases de datos ni
   clientes de API.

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
public/
└── data/
    ├── countries.json
    └── LICENSE-ODbL-1.0.txt

src/app/
├── core/
│   ├── data/
│   │   ├── country.model.ts
│   │   └── country-data.service.ts
│   ├── favorites/
│   │   └── favorites.service.ts
│   └── similarity/
│       └── country-similarity.service.ts
├── features/countries/
│   ├── components/
│   ├── pages/
│   └── countries.routes.ts
├── app.routes.ts
└── app.ts

src/styles.scss
firebase.json
README.md
```

**Decisión de estructura**: Ampliar la aplicación Angular única existente. Mantener en `core/` los
datos compartidos de países, favoritos y lógica de similitud; mantener las vistas de países por
ruta en `features/countries/`; publicar los datos reducidos como recurso estático en `public/data/`.
Configurar Firebase Hosting para servir `dist/country-explorer-angular/browser` y redirigir las
rutas de la aplicación a `index.html`.

## Seguimiento de complejidad

No hay incumplimientos de la constitución ni capas arquitectónicas adicionales que justificar.
