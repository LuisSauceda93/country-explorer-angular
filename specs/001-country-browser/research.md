# Investigación: Navegador de países y similares

**Funcionalidad**: [spec.md](spec.md)  
**Fecha**: 2026-11-28

## Decisiones

### Fuente de datos de países

* **Decisión**: Incluir un conjunto JSON reducido derivado de `mledoze/countries`
  (`world-countries`) bajo sus términos ODbL-1.0. Registrar la revisión/fecha de la fuente, incluir
  la licencia de la base de datos y la atribución requerida, y mantener el conjunto claramente
  separado del código de la aplicación. No copiar al repositorio respuestas de REST Countries
  alojado.
* **Justificación**: Respeta la preferencia de evitar un backend y se ajusta al tiempo de
  evaluación. El servicio alojado actual de REST Countries requiere una clave API bearer; sus
  términos permiten el uso dentro de productos, pero limitan la caché a tres días y prohíben
  conservar una copia completa. Una clave incluida en el navegador también sería visible. Firebase
  Functions mantendría la clave en el servidor, pero su despliegue requiere el plan Blaze y agrega
  configuración fuera de la entrega requerida en Firebase Hosting.
* **Alternativas consideradas**:
  - REST Countries v5 oficial mediante una Firebase HTTPS Function y Secret Manager: coincide mejor
    con la fuente indicada y mantiene las credenciales fuera del navegador, pero agrega un backend
    y requiere Blaze para desplegar.
  - Llamadas directas a la API oficial desde Angular: descartadas porque la clave API se incluiría
    en el paquete del navegador.
  - Copia local tomada de la API oficial alojada: descartada porque el servicio actual limita la
    caché de respuestas a tres días y prohíbe expresamente conservar una copia completa.
  - La API alojada antigua `/v3.1`: descartada porque el proyecto indica que sus endpoints ya no
    están activos.

### Conjunto de datos abierto y atribución

* **Decisión**: Usar solo los campos que necesita la aplicación: identificadores ISO alpha-2 y
  alpha-3, nombres comunes en español, región/subregión, capital, población, área e idiomas.
  Conservar la atribución ODbL y el aviso de licencia junto a los datos y en el README. Generar el
  emoji de bandera a partir del código alpha-2 en vez de redistribuir imágenes.
* **Justificación**: El conjunto de origen proporciona los datos de países y las traducciones al
  español requeridas. Su base de datos tiene licencia ODbL-1.0, que exige avisos y compartir bajo
  los mismos términos las bases derivadas de uso público. Su README indica que las imágenes de
  banderas no están cubiertas por ODbL, por lo que el proyecto evita copiarlas.
* **Alternativas consideradas**: Obtener datos en tiempo de ejecución de la API REST Countries
  alojada o usar su CDN de banderas. Estas opciones se acercan más al nombre de la prueba, pero
  requieren la credencial de API y conexión continua; para evitar exponer la clave, las llamadas
  en tiempo de ejecución requieren un proxy backend.

### Cálculo de similitud

* **Decisión**: Calcular una puntuación determinista de similitud de 0–100 usando cuatro rasgos:
  misma región (30%), similitud en cantidad de idiomas (20%), similitud de población (25%) y
  similitud de área (25%). Aplicar `log1p` antes de normalizar población y área dentro del rango
  del conjunto de datos. Comparar la cantidad de idiomas con el máximo del conjunto. Tratar como
  no disponibles la población o área igual a cero o faltante y un objeto de idiomas vacío; omitir
  ese rasgo y normalizar de nuevo las ponderaciones restantes. Excluir al país seleccionado.
  Resolver empates por nombre común en español y luego por código ISO alpha-3.
* **Justificación**: La puntuación usa cuatro rasgos aprobados para la evaluación, evita el sesgo
  de magnitud directa y se puede explicar para cada país sin agregar una biblioteca de gráficas.
* **Alternativas consideradas**: Similitud Jaccard de conjuntos de idiomas y distancia geográfica;
  ambas agregan complejidad o cambian los rasgos solicitados sin mejorar el MVP acotado.

### Persistencia local

* **Decisión**: Guardar solo códigos ISO alpha-3 en el almacenamiento local del navegador;
  validarlos y eliminar duplicados al leerlos. No se necesita cuenta de usuario ni base de datos
  remota.
* **Justificación**: El encargo permite almacenamiento local para favoritos y esto cumple el
  requisito de persistencia sin backend.
* **Alternativas consideradas**: Firestore, descartado por el límite de tiempo, ya que los
  favoritos son privados de un navegador y no requieren sincronización.

## Fuentes

- Documentación oficial de REST Countries, endpoint v5 actual y requisito de clave bearer:
  <https://restcountries.com/docs/countries>
- Términos oficiales de REST Countries, límite de caché de 3 días, prohibición de copias completas y atribución:
  <https://restcountries.com/legal/terms-of-service>
- Repositorio oficial de REST Countries; sus endpoints alojados antiguos están inactivos:
  <https://github.com/restcountries/restcountries>
- Referencia de campos y notas de origen de `mledoze/countries`:
  <https://github.com/mledoze/countries>
- Licencia ODbL-1.0 de `mledoze/countries`:
  <https://github.com/mledoze/countries/blob/master/LICENSE>
- Requisitos oficiales para desplegar Functions de Firebase y usar secretos del lado del servidor:
  <https://firebase.google.com/docs/functions/get-started>
  <https://firebase.google.com/docs/functions/config-env>

## Riesgos y mitigaciones

- **Desviación de la fuente indicada en la prueba**: la aplicación publicada usa un conjunto
  abierto con atribución en vez de la API REST Countries alojada actual. Aclararlo en el README y
  explicar las restricciones de clave, copia y despliegue; no afirmar que existe integración en
  vivo con REST Countries.
- **Antigüedad del conjunto de datos**: el conjunto incluido es una copia de un momento específico.
  Registrar la revisión upstream y la fecha de descarga; las actualizaciones requieren una
  revisión intencional y conservar los avisos de licencia.
- **Obligaciones ODbL**: mantener el archivo de datos derivado bajo ODbL-1.0 e incluir el URI de la
  licencia, la atribución y el enlace a la fuente. Mantener separados los términos de licencia del
  código de la aplicación y de la base de datos.
- **Valores incompletos**: normalizar los valores opcionales en el límite de datos y excluir del
  cálculo los rasgos no disponibles, en vez de sustituirlos por valores inventados.
- **Derechos de imágenes de banderas**: no incluir imágenes de banderas del repositorio de origen;
  crear emojis de bandera desde códigos ISO alpha-2 estándar.
