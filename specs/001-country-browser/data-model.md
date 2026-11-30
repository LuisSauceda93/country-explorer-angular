# Modelo de datos: Navegador de países y similares

**Funcionalidad**: [spec.md](spec.md)
**Plan**: [plan.md](plan.md)

## Registro recibido de countries.dev

La aplicación solicitará una lista de registros al endpoint `/countries` y pedirá solo los campos
que usa la funcionalidad. La respuesta es un arreglo JSON; no incluye un contenedor de metadatos
propio del proyecto.

| Campo recibido | Tipo esperado | Uso y validación |
|---|---|---|
| `alpha2Code` | cadena | Código ISO 3166-1 alpha-2; validar dos letras y usar como respaldo para la bandera si falta `flag` |
| `alpha3Code` | cadena | Código ISO 3166-1 alpha-3; validar tres letras y usar como identidad estable |
| `name` | cadena | Nombre común de respaldo y término de búsqueda |
| `translations.spa.common` o `translations.es.common` | cadena opcional | Nombre preferido en español cuando el proveedor lo incluya |
| `flag` | cadena opcional | Emoji de bandera entregado por la API |
| `region` | cadena o null | Rasgo categórico para mostrar y comparar |
| `subregion` | cadena opcional | Dato geográfico del detalle |
| `capital` | cadena opcional | Dato de detalle; normalizar a una lista de cero o un nombre |
| `population` | número opcional | Valor no negativo; cero, no finito o ausente se considera no disponible para similitud |
| `area` | número opcional | Valor no negativo en kilómetros cuadrados; cero, no finito o ausente se considera no disponible |
| `languages` | arreglo opcional | Lista de idiomas; usar códigos ISO para identificar y contar valores únicos |

El contrato de respuesta está en [country-data.schema.json](contracts/country-data.schema.json).
Los campos opcionales se validan en el límite del servicio y no se inventan cuando faltan.

## País normalizado

El servicio de datos transforma cada registro externo en un modelo inmutable de la aplicación:

- `code`: `alpha3Code`
- `alpha2`: `alpha2Code`
- `commonName`: traducción española cuando exista; en caso contrario, nombre localizado mediante
  el código ISO alpha-2 y, como último recurso, `name`
- `searchTerms`: nombre en español, nombre original, capitales originales y localizadas, regiones
  y subregiones en ambos idiomas, normalizados para ignorar
  mayúsculas, diacríticos y espacios externos
- `region`: valor canónico del origen para comparación; `displayRegion` y `displaySubregion`:
  textos localizados al español para la interfaz
- `capitals`: nombres en español cuando exista una forma habitual; `population`, `area`
- `languages`: nombres de idioma localizados al español mediante sus códigos ISO
- `languageCount`: cantidad de identificadores de idioma únicos
- `flagEmoji`: campo `flag`; si falta, se deriva de `alpha2`

La normalización DEBE preservar la respuesta original, recortar texto y tratar valores opcionales
vacíos como no disponibles. Una lista de idiomas vacía significa que no se conoce el rasgo, no que
se haya confirmado que el país no tiene idiomas.

## Resultado de similitud

| Campo | Tipo | Restricción / significado |
|---|---|---|
| `countryCode` | cadena | `alpha3Code` del candidato; no puede ser el código seleccionado |
| `score` | entero | Puntuación redondeada entre 0 y 100 |
| `reasons` | arreglo de `SimilarityReason` | Rasgos disponibles ordenados por contribución, con una explicación en español |

`SimilarityReason` contiene el rasgo (`region`, `languageCount`, `population` o `area`), una
etiqueta legible y su similitud en el rango `[0, 1]`. Cada rasgo pesa 25% antes de excluir los
valores faltantes. Un candidato solo es comparable cuando comparte al menos un rasgo disponible
con el país seleccionado; si no comparte ninguno, se excluye. La puntuación final es la media
ponderada de los rasgos disponibles en una escala de 0–100. Para ordenar razones se usa la
contribución ponderada de mayor a menor. Los candidatos se ordenan por puntuación descendente,
nombre común en español ascendente y `alpha3Code` ascendente.

## Favorito

- **Identidad**: cadena ISO alpha-3 `alpha3Code`.
- **Datos guardados**: arreglo de códigos únicos; no contiene perfil ni información personal.
- **Ciclo de vida**: agregar desde el detalle, quitar desde el detalle o Favoritos y restaurar tras
  recargar el mismo navegador.
- **Estado inválido**: ignorar JSON malformado, quitar duplicados y descartar códigos que no estén
  en la respuesta cargada. Una excepción de almacenamiento no debe bloquear el directorio.

## Estado de los recursos de interfaz

El directorio usa `loading`, `ready` o `error`; `ready` puede tener cero resultados de búsqueda.
El detalle usa `loading`, `found` o `not-found`. Favoritos usa `ready` con cero o más entradas.
Cuando corresponda, cada transición DEBE mostrar un mensaje útil y una acción siguiente.
