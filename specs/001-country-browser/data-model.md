# Modelo de datos: Navegador de países y similares

**Funcionalidad**: [spec.md](spec.md)  
**Plan**: [plan.md](plan.md)

## Registro de país

Un registro por cada país o territorio ISO incluido en el conjunto de datos seleccionado.

| Campo | Tipo | Obligatorio | Restricciones / uso |
|---|---|---:|---|
| `cca2` | cadena | sí | Código ISO 3166-1 alpha-2; exactamente dos letras mayúsculas; permite derivar un emoji de bandera |
| `cca3` | cadena | sí | Código ISO 3166-1 alpha-3; exactamente tres letras mayúsculas; identidad única y estable, y clave de favoritos |
| `name.common` | cadena | sí | Nombre común no vacío en inglés; nombre alternativo para mostrar y buscar |
| `name.official` | cadena | no | Nombre oficial cuando esté disponible |
| `translations.spa.common` | cadena | no | Nombre preferido para mostrar y buscar en español, cuando esté disponible |
| `region` | cadena o null | no | Región que se muestra y usa para similitud; si falta o está vacía, se trata como no disponible |
| `subregion` | cadena | no | Ubicación geográfica para la vista de detalle |
| `capital` | arreglo de cadenas | no | Cero o más nombres de capitales; no asumir que solo existe una |
| `population` | número o null | no | Valor de origen no negativo; se usa después de normalizar con `log1p` |
| `area` | número o null | no | Área no negativa en kilómetros cuadrados; se usa después de normalizar con `log1p` |
| `languages` | objeto con claves de cadena | sí | Código de idioma ISO 639-3 y nombre; se admite un objeto vacío |

El recurso de entrada es un contenedor de metadatos con `source`, `sourceRevision`, `retrievedAt`,
`license`, `licenseUrl` y un arreglo `countries`. Solo contiene los campos que requiere la
aplicación. Al preparar el archivo de datos, registrar la revisión upstream y la fecha de descarga.
Conservar el aviso de licencia ODbL-1.0 junto a la base de datos derivada. Las imágenes de
banderas no se incluyen en el conjunto.

## País normalizado

El servicio de datos transforma el registro de origen en un modelo de aplicación inmutable:

- `code`: `cca3`
- `alpha2`: `cca2`
- `commonName`: nombre común en español cuando esté disponible; de lo contrario, nombre común en inglés
- `searchNames`: nombres comunes en español e inglés normalizados
- `region`, `subregion`, `capitals`, `population`, `area`, `languages`
- `languageCount`: cantidad de códigos de idioma únicos
- `flagEmoji`: derivado de `alpha2`; nunca se obtiene de imágenes de banderas externas

La normalización DEBE recortar los espacios del texto, ignorar mayúsculas y diacríticos al buscar,
tratar los valores opcionales ausentes como no disponibles y dejar intacto el recurso de origen.
La población o área igual a cero y un objeto de idiomas vacío indican que el rasgo no está
disponible para calcular similitud, no que el país carezca de población, área o idiomas.

## Resultado de similitud

| Campo | Tipo | Restricción / significado |
|---|---|---|
| `countryCode` | cadena | Código `cca3` del país candidato; no puede ser igual al código del país seleccionado |
| `score` | entero | Puntuación redondeada en el rango inclusivo de 0–100 |
| `reasons` | arreglo de `SimilarityReason` | Rasgos disponibles ordenados por contribución, con una etiqueta comprensible y la intensidad de la coincidencia |

`SimilarityReason` contiene el rasgo (`region`, `languageCount`, `population` o `area`), una
etiqueta sencilla en español y una contribución normalizada en `[0, 1]`. La puntuación ponderada
usa región 30%, similitud de cantidad de idiomas 20%, similitud de población 25% y similitud de
área 25%. Los valores numéricos se transforman con `log1p`, se normalizan dentro del rango del
conjunto y se comparan por cercanía. Si a uno de los países le falta un rasgo, se omite ese rasgo y
se normalizan de nuevo las ponderaciones restantes. Los resultados se ordenan por puntuación
descendente, nombre común en español ascendente y luego `cca3` ascendente.

## Favorito

- **Identidad**: cadena ISO alpha-3 `cca3`.
- **Datos guardados**: arreglo que contiene solo códigos de países únicos; no incluye perfiles ni
  información personal.
- **Ciclo de vida**: agregar desde el detalle de un país, quitar desde el detalle o la vista de
  favoritos y restaurar después de recargar la página en el mismo navegador.
- **Estado inválido**: ignorar o quitar JSON malformado, códigos duplicados o códigos ausentes del
  conjunto de datos; una excepción al acceder al almacenamiento no debe bloquear la navegación.

## Estado de los recursos de interfaz

El directorio de países usa uno de estos estados: `loading`, `ready` o `error`. `ready` puede
contener una búsqueda sin resultados. El detalle del país usa `loading`, `found` o `not-found`.
Favoritos usa `ready` con cero o más entradas. Las transiciones de estado DEBE mostrar un mensaje
útil y una acción siguiente cuando corresponda.
