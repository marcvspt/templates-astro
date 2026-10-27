# Contribuir a Plantillas de proyectos

Esta guía regula los cambios en la biblioteca. Su alcance y contenido están en [README.md](README.md); las instrucciones para agentes, en [AGENTS.md](AGENTS.md). El documento que recibe un producto nuevo es [markdown/CONTRIBUTING.base.md](markdown/CONTRIBUTING.base.md).

## Preparar un cambio

1. Identifica si afecta a la biblioteca, a una plantilla o a los ejemplos de código y configuración.
2. Lee los archivos relacionados y sus consumidores. Conserva el trabajo previo del propietario.
3. Mantén cada cambio centrado en un objetivo; evita incorporar herramientas o capacidades opcionales sin necesidad.
4. Actualiza las referencias, la tabla de adopción y la documentación afectada en la misma tarea.
5. Si se trabaja en un repositorio Git propio, utiliza una rama enfocada. Las ramas creadas por Codex usan `codex/` salvo indicación distinta.

Todos los nombres de archivo se escriben en inglés. La documentación, los textos propios del ejemplo y los commits se redactan en español, sin emojis.

## Qué pertenece a cada documento

- `README.md`: presentación, inventario y uso de esta biblioteca.
- `AGENTS.md`: contexto y reglas para mantenerla con agentes.
- `CONTRIBUTING.md`: contribución, verificación y commits de la biblioteca.
- `markdown/*.base.md`: documentación reutilizable y referencias para el arranque del destino.
- `config/` y `src/`: configuraciones y código de ejemplo, que conservan sus rutas finales al copiarse según el README.

Las instrucciones finales del producto se adaptan desde las tres plantillas correspondientes. Sigue [markdown/GUIDE.base.md](markdown/GUIDE.base.md) para su renombrado y limpieza. No mezcles instrucciones operativas de la biblioteca con funcionalidades del futuro producto.

## Verificación

| Cambio | Revisión requerida aquí |
| --- | --- |
| Documentación | Enlaces locales, nombres de archivo, referencias, bloques Markdown, espacios finales y coherencia con los ejemplos. |
| Renombrado de plantillas | Inventario, enlaces entrantes y salientes, nombres finales y procedimiento de adopción. |
| Código de ejemplo | Imports y consumidores, alias, tipos por inspección, textos y configuración relacionada. |
| Configuración | Sintaxis aplicable, coherencia entre archivos y compatibilidad documentada en fuentes oficiales. |
| Paquetes o perfiles de arranque | Separación entre requisitos mínimos, versiones históricas y combinaciones comprobadas; ausencia de dependencias opcionales impuestas. |

La biblioteca no tiene scripts propios de test, lint, check ni build. Los scripts de `config/package.json` son parte de la plantilla del destino. Revisar su JSON y su coherencia con las configuraciones; no instalar una aplicación aquí ni en `config/` para validar los ejemplos o generar un lockfile.

Para comprobar compilación o comportamiento, el propietario prepara un proyecto destino con las versiones y el perfil elegidos y ejecuta sus comandos reales. La revisión de UI incluye móvil, escritorio, teclado, foco, metadatos y rutas afectadas. Un build no sustituye la comprobación de tipos ni la revisión visual.

Las comprobaciones de archivos pueden ejecutarse sin instalar dependencias. Si existe un repositorio Git propio, revisar también estado, diff y `git diff --check`. No modificar la configuración global de Git para acceder a un repositorio padre ajeno.

Los enlaces históricos a proyectos vecinos son contexto opcional. Si una fuente deja de existir, conservar su identificación como texto y señalar que no está disponible; no mantener un enlace roto ni inventar una ubicación.

## Dependencias y archivos generados

- Conservar el carácter de biblioteca: el manifiesto reutilizable vive en `config/package.json`. No añadir uno a la raíz ni instalar dependencias, generar salidas de build o incorporar herramientas de validación sin que la tarea lo requiera expresamente.
- Los comandos de instalación, desarrollo, build, preview, pruebas y despliegue pertenecen al destino y los ejecuta el propietario.
- No editar a mano resoluciones de lockfiles ni incluir `node_modules/`, `dist/`, `.astro/` o `.netlify/`.
- No incluir archivos de entorno reales, credenciales ni información privada. Los ejemplos utilizan valores ficticios.
- Documentar una opción de una herramienta no demuestra que la combinación completa del ejemplo haya sido instalada o compilada.

## Mensajes de commit

Usar un prefijo con inicial mayúscula y una descripción breve en español, sin punto final. El ámbito es opcional:

```text
Prefijo: descripción del cambio
Prefijo(área): descripción del cambio
```

| Prefijo | Uso |
| --- | --- |
| `Fix:` | Corregir un defecto o referencia incorrecta. |
| `Feature:` | Añadir una capacidad reutilizable. |
| `Refactor:` | Reorganizar archivos o responsabilidades. |
| `Style:` | Ajustar el formato del código. |
| `UI:` | Cambiar el diseño de los ejemplos. |
| `Docs:` | Mejorar documentación o instrucciones. |
| `Test:` | Incorporar comprobaciones. |
| `Perf:` | Mejorar rendimiento. |
| `Build:` | Cambiar configuración de compilación o dependencias. |
| `CI:` | Cambiar automatización de integración o despliegue. |
| `Chore:` | Otras tareas de mantenimiento. |
| `Revert:` | Revertir un cambio anterior. |

Conservar `Fix:` y `Feature:`; no alternarlos con `fix:` y `feat:`. Usar verbos concretos y separar cambios independientes. La recomendación de commit debe describir la tarea revisada; si se pide cubrir todos los cambios pendientes, revisar antes estado, diffs y archivos nuevos no ignorados.

## Entrega

Explicar qué cambió, qué se verificó y qué necesita ejecución en un destino. Incluir una recomendación de commit; no realizarlo ni publicar sin autorización. Si no se identifica un repositorio Git propio, indicarlo y limitar la recomendación a los archivos revisados.
