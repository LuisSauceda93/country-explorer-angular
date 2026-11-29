<!--
Informe de impacto de sincronización
- Cambio de versión: 1.2.0 → 1.2.1
- Principios modificados: ninguno; se corrigió la concordancia gramatical en la redacción normativa.
- Secciones agregadas: ninguna.
- Secciones eliminadas: ninguna.
- Elementos pendientes: ninguno.
-->

# Constitución de Country Explorer

## Principios fundamentales

### I. Entregar el alcance evaluado
La aplicación DEBE satisfacer el encargo seleccionado de exploración de países antes de agregar
funciones opcionales. Dentro del límite de 3–4 horas de evaluación, el recorrido principal incluye
buscar países, consultar su detalle y ver tres sugerencias de países similares.
La primera entrega incluye un solo extra de producto: explicar de forma comprensible por qué cada
país es similar. Los favoritos son el mecanismo de persistencia elegido. Cualquier otra función
requiere una compensación explícita dentro del tiempo disponible para la evaluación.

### II. Mantener Angular tipado y cohesivo
La aplicación DEBE usar la arquitectura standalone existente de Angular 22 y la configuración
estricta de TypeScript. Los componentes DEBEN mantener un propósito acotado, las responsabilidades
del dominio y la presentación DEBEN permanecer separadas, y el estado derivado de la interfaz DEBE
ser predecible. Seguir `AGENTS.md` para las convenciones de Angular, plantillas, signals e
inyección de dependencias. Toda biblioteca o capa nueva requiere una necesidad concreta.

### III. Hacer accesibles los recorridos principales
Todos los flujos de usuario DEBEN admitir navegación por teclado, foco visible, etiquetas
significativas, contraste legible y estados claros de carga, contenido vacío, sin resultados y
error. La interfaz DEBE cumplir WCAG AA y el requisito de axe del repositorio. Las banderas DEBEN
tener texto alternativo útil o ser decorativas cuando el nombre del país ya comunique lo mismo.

### IV. Gestionar con cuidado los datos externos y secretos
Los datos de países DEBEN ser de solo lectura y normalizarse en el límite de la aplicación. El
resultado de similitud DEBE ser determinista, excluir al país seleccionado y explicar los rasgos
coincidentes más relevantes. La aplicación DEBE manejar campos faltantes y datos no disponibles
sin bloquearse. Las credenciales de API NO DEBEN confirmarse en el repositorio ni incluirse en
código enviado al navegador; la estrategia de acceso a datos DEBE quedar documentada junto con sus
limitaciones. Si los datos se incluyen localmente, la licencia de origen DEBE permitir su
redistribución y sus avisos obligatorios DEBEN acompañarlos. La aplicación NO DEBE redistribuir una
copia de respuestas de la API alojada de REST Countries cuando sus términos lo prohíban. Los
favoritos DEBEN contener solo identificadores de países y NO DEBEN requerir cuentas de usuario.

### V. Documentar las decisiones y el uso de IA con honestidad
El repositorio DEBE explicar el alcance elegido, la arquitectura, la configuración, el despliegue,
las limitaciones conocidas y el uso de IA. La documentación sobre IA DEBE distinguir las
sugerencias aceptadas de las modificadas o rechazadas, e indicar los riesgos relevantes y sus
mitigaciones. Los commits DEBEN describir cambios coherentes.

## Restricciones técnicas

- El proyecto usa el espacio de trabajo existente de Angular 22, TypeScript y npm.
- La evaluación requiere publicar la aplicación en Firebase Hosting o App Hosting y entregar un
  repositorio de GitHub con instrucciones reproducibles de configuración.
- En esta versión, la persistencia se limita a favoritos en el almacenamiento local del
  navegador; no se incluyen inicio de sesión, perfiles, bases de datos ni sincronización entre
  dispositivos.
- El límite de 3–4 horas de evaluación es una restricción estricta de alcance. Se prefiere una
  solución pequeña y completa a infraestructura o amplitud opcionales.
- El servicio alojado actual de REST Countries requiere una clave de API y restringe las copias
  persistentes del conjunto de datos. La aplicación NO DEBE llamarlo desde código del navegador
  con una clave privada ni incluir una copia prohibida de sus datos. Toda fuente sustituta DEBE
  documentar su procedencia y licencia.

## Flujo de entrega

- Redactar y revisar una especificación, un plan y tareas ordenadas de Spec Kit antes de
  implementar la aplicación.
- Mantener cada tarea lo bastante pequeña para revisarla y relacionarla con un requisito o
  escenario de aceptación.
- Antes de la entrega, contrastar la implementación con la especificación y documentar los
  requisitos incompletos como limitaciones, en vez de afirmar que están resueltos.
- Incluir en el README los pasos de instalación, ejecución local y despliegue. Nunca confirmar
  archivos de cuentas de servicio, tokens de acceso ni credenciales privadas de API.
- No agregar dependencias, pruebas ni infraestructura opcionales sin un requisito de tarea y un
  beneficio claro para el resultado evaluado.

## Idioma de la documentación

Todos los artefactos nuevos o actualizados de Spec Kit, incluidos especificaciones, planes,
investigación, modelos de datos, guías rápidas, tareas y listas de verificación, DEBEN redactarse en
español. La documentación propia del proyecto también DEBE redactarse en español, salvo que el
repositorio ya establezca otra convención. Se mantienen sin traducir los identificadores de código,
nombres de propiedades, rutas, comandos, nombres oficiales de productos y términos técnicos que
deban conservar su forma exacta.

## Governanza

Esta constitución complementa el encargo de evaluación y el `AGENTS.md` del repositorio; no
reemplaza ninguno. Si hay requisitos en conflicto, preservar los entregables de evaluación y
seguir las reglas explícitas del repositorio sobre código y accesibilidad. Actualizar este
documento cuando cambien los principios del proyecto, incrementar su versión semántica y registrar
la fecha de modificación. El plan y la lista de tareas DEBEN verificar el cumplimiento de estos
principios; toda excepción necesaria DEBE documentar su motivo y considerar una alternativa más
sencilla.

**Versión**: 1.2.1 | **Ratificada**: 2026-11-28 | **Última modificación**: 2026-11-29
