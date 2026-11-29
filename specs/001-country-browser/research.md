# Investigación: Navegador de países y similares

**Funcionalidad**: [spec.md](spec.md)
**Fecha**: 2026-11-29

## Decisiones

### Fuente de datos

- **Decisión**: Consultar `countries.dev` directamente desde el navegador mediante
  `GET https://countries.dev/countries?fields=name,translations,alpha2Code,alpha3Code,flag,region,subregion,capital,population,area,languages`.
- **Justificación**: El endpoint de lista entrega los países en una sola respuesta y permite elegir
  campos. La documentación declara que no requiere clave y permite solicitudes desde el navegador
  mediante CORS; esto evita Firebase Functions, un secreto en el frontend y un archivo de datos
  que mantener.
- **Uso**: Cargar la lista una vez por sesión, normalizarla en el servicio de datos y reutilizarla
  en memoria para búsqueda, detalle y cálculo de similitud. La caché HTTP del navegador puede
  respetar las cabeceras que entrega el proveedor.
- **Alternativas consideradas**:
  - REST Countries alojado: es la fuente mencionada en el reto, pero su servicio actual requiere
    clave y tiene restricciones de uso/caché documentadas; se descarta para evitar clave y proxy.
  - Copia local derivada de `mledoze/countries`: se descarta al elegir consumo en vivo y evitar
    mantener un snapshot/licencia de base de datos distribuido con la aplicación.
  - Una consulta `/alpha/{code}` por cada detalle: se descarta como estrategia principal porque
    las similitudes necesitan comparar el país con el conjunto completo; se usará una consulta de
    lista por sesión.

### Contrato y atribución

- **Decisión**: Solicitar explícitamente solo los campos que usa la interfaz y definir un contrato
  para la respuesta de lista en `contracts/country-data.schema.json`. Normalizar `name` como nombre
  común de respaldo, `translations.spa.common` como nombre preferido cuando esté disponible, y
  `flag` como emoji de bandera.
- **Atribución**: El sitio actual de `countries.dev` identifica los datos geográficos como
  procedentes de GeoNames bajo CC BY 4.0. Mostrar esa atribución y enlaces a ambas fuentes en el
  README y la aplicación. La implementación consume los datos en vivo y no guardará ni redistribuirá
  una copia local de la respuesta completa.
- **Alternativas consideradas**: Descargar imágenes de banderas desde el campo `flags`; se elige
  mostrar el emoji `flag` incluido en la respuesta para no depender de otra solicitud ni copiar
  recursos gráficos.

### Cálculo de similitud

- **Decisión**: Comparar cuatro rasgos con igual peso (25% cada uno): región, cantidad de idiomas,
  población y área.
- Región: 1 si ambos países tienen la misma región; 0 si tienen regiones distintas. Si una región
  falta, omitir este rasgo.
- Cantidad de idiomas: `1 - abs(cantidadA - cantidadB) / cantidadMáximaDelConjunto`. Si la lista de
  idiomas de cualquiera de los países está vacía o falta, omitir este rasgo.
- Población y área: tratar cero, valor faltante o no finito como no disponible. Para valores
  válidos, aplicar `log1p` y min-max sobre todos los datos válidos del conjunto; después calcular
  `1 - abs(valorNormalizadoA - valorNormalizadoB)`. Si el mínimo y máximo coinciden, los valores
  disponibles de ese rasgo tienen similitud 1.
- Puntuación: calcular la media ponderada de los rasgos disponibles y expresarla de 0 a 100. Si
  un rasgo falta en cualquiera de los dos países, excluirlo y renormalizar los pesos restantes.
  Un candidato es comparable si comparte al menos un rasgo disponible con el país seleccionado;
  excluirlo si no comparte ninguno. Excluir también el país consultado y desempatar por nombre
  común en español, luego por `alpha3Code`.
- **Justificación**: El reto pide elegir de 3 a 5 rasgos, pero no impone pesos ni una fórmula. Los
  pesos iguales evitan introducir una preferencia arbitraria. Las transformaciones acotan las
  diferencias y permiten explicar cada sugerencia con valores observables.
- **Alternativas consideradas**: Ponderaciones distintas entre región, idioma, población y área;
  se descartan porque no hay evidencia en el reto para privilegiar un rasgo.

### Favoritos locales

- **Decisión**: Guardar solo códigos ISO alpha-3 en `localStorage`; validar y quitar duplicados al
  leerlos. No se necesita una cuenta ni una base de datos remota.
- **Justificación**: El reto permite persistencia local y así se evita agregar backend e
  infraestructura.
- **Alternativas consideradas**: Firestore, descartado por el tiempo disponible y porque no se
  requiere sincronización entre dispositivos.

## Fuentes

- [Documentación de inicio de countries.dev](https://countries.dev/docs): llamadas sin clave,
  endpoint base y uso desde navegador.
- [Lista de países de countries.dev](https://countries.dev/docs/api/countries): endpoint
  `/countries` y parámetros `fields`, `full`, orden y paginación.
- [Formato de respuesta de countries.dev](https://countries.dev/docs/response-format): campos
  omitidos por defecto y selección explícita de campos, incluidas las traducciones.
- [Autenticación y CORS de countries.dev](https://countries.dev/docs/authentication): solicitudes
  directas desde el navegador sin clave.
- [Límites y caché de countries.dev](https://countries.dev/docs/rate-limits): política vigente de
  solicitudes y cabeceras de caché.
- [Respuesta de ejemplo para Japón](https://countries.dev/alpha/JP): muestra área, población,
  región, idiomas, códigos ISO y emoji de bandera.
- [Página principal de countries.dev](https://countries.dev/): declara que los datos geográficos
  proceden de GeoNames bajo CC BY 4.0 e incluye el crédito de atribución.
- [REST Countries: documentación oficial](https://restcountries.com/docs/countries) y
  [términos del servicio](https://restcountries.com/legal/terms-of-service): fuente nombrada por el
  reto y motivo por el que se decidió usar una alternativa.

## Riesgos y mitigaciones

- **Disponibilidad externa**: sin conexión o si el servicio falla, búsqueda/detalle no podrán
  cargar datos nuevos. Mostrar carga, error y reintento; aprovechar memoria de la sesión y la caché
  HTTP del navegador.
- **Límite de uso**: la página actual del proveedor declara que no tiene cuotas por clave y que las
  respuestas se sirven con caché. La aplicación hace una sola solicitud de lista por sesión y trata
  `429` como un error recuperable por si el proveedor aplica controles de abuso.
- **Cambios de respuesta**: validar el arreglo y normalizar los campos opcionales en el límite de
  datos. Si el proveedor cambia nombres o tipos, la aplicación debe mostrar un error legible en vez
  de fallar silenciosamente.
- **Datos incompletos**: no sustituir valores ausentes por ceros inventados; omitir los rasgos
  ausentes en el cálculo y mostrar el detalle disponible.
- **Licencia y atribución**: el proveedor atribuye los datos geográficos a GeoNames bajo CC BY 4.0.
  Mostrar el crédito enlazado en la app y el README, y no redistribuir una copia local del conjunto.
- **Diferencia con la fuente del reto**: declarar que la app consume `countries.dev` y no afirmar
  que está integrada con la API REST Countries alojada.
