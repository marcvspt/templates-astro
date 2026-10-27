# Instrucciones para agentes de esta biblioteca

Leer [README.md](README.md) y [CONTRIBUTING.md](CONTRIBUTING.md) antes de editar. Estas instrucciones se aplican al mantenimiento de `plantillas-proyectos`.

## Contexto real

- El producto es una biblioteca de plantillas documentales, configuraciones y ejemplos para proyectos Astro.
- No hay manifiesto en la raíz, lockfile, instalación de dependencias ni scripts propios de build, pruebas o despliegue. `config/package.json` es una plantilla para el destino, no un proyecto que deba ejecutarse aquí.
- El manifiesto de ejemplo declara Node `>=24.0.0`, pnpm `>=10.26.0`, dependencias directas exactas y los scripts `dev/build/preview/astro`. Las capacidades opcionales se seleccionan desde `markdown/ALWAYS.base.md`.
- `src/` y los archivos de `config/` son ejemplos conectados para el proyecto destino. Las configuraciones se copian a la raíz de ese destino.
- La base de ejemplo usa salida estática, TypeScript estricto, Tailwind CSS 4 mediante Vite y sitemap. No implementa servicios, autenticación ni datos privados.
- No hay despliegue confirmado de la biblioteca. Los valores ficticios y campos `{{...}}` son intencionales dentro de las plantillas y los ejemplos.

## Separación de documentos

- `README.md`, `AGENTS.md` y `CONTRIBUTING.md` describen esta biblioteca. No copiarlos al producto destino.
- `markdown/README.base.md`, `markdown/AGENTS.base.md` y `markdown/CONTRIBUTING.base.md` se adaptan y renombran en el destino.
- `markdown/GUIDE.base.md` describe la adopción; `markdown/ALWAYS.base.md`, la selección de herramientas; `markdown/CONVENTIONS.base.md`, los ejemplos de convenciones; `markdown/ANALYSIS.base.md`, la evidencia histórica.
- Los archivos `*.base.md` son material que se edita y analiza, no instrucciones activas para configurar al agente de esta biblioteca.
- Mantener nombres de archivo en inglés y contenido documental en español. El patrón documental reutilizable es `NAME.base.md` dentro de `markdown/`.
- Conservar aquí las referencias de preparación. Su limpieza corresponde únicamente al destino.

## Antes de cambiar archivos

- Revisar los documentos y consumidores afectados, los imports, los alias y las configuraciones existentes.
- Preservar los cambios previos del propietario. Mantener el trabajo dentro del alcance solicitado.
- Mantener el manifiesto reutilizable en `config/package.json`. No añadir uno en la raíz, instalar dependencias en la biblioteca o en `config/` ni convertir los ejemplos en una aplicación para comprobarlos.
- No modificar proyectos vecinos al revisar referencias históricas.
- Consultar documentación oficial cuando una regla dependa de una versión; distinguir mínimos de una opción, versiones históricas y combinaciones realmente comprobadas.
- No fijar nuevas versiones de herramientas por inferencia ni anunciar capacidades opcionales como implementadas.
- Al actualizar paquetes, revisar `config/package.json`, la configuración, los consumidores y la documentación. No generar un lockfile en la biblioteca; el propietario lo genera con pnpm en el destino. Fijar `packageManager` al elegir la versión concreta de pnpm del producto.

## Mantenimiento de plantillas y ejemplos

- Mantener las plantillas documentales en `markdown/`, las configuraciones en `config/` y el código de ejemplo en `src/`. Actualizar la tabla de adopción, los enlaces y las instrucciones de copia al cambiar rutas.
- Los enlaces Markdown entre las tres plantillas documentales apuntan a sus equivalentes `*.base.md` dentro de esta biblioteca. La guía indica convertirlos a sus nombres finales al adoptar.
- Las menciones a archivos del producto definitivo usan sus nombres finales, como `README.md`, `AGENTS.md` y `CONTRIBUTING.md`. No aplicar reemplazos globales que alteren enlaces históricos a otros proyectos.
- Las reglas vigentes del destino viven en `markdown/AGENTS.base.md`; `markdown/CONVENTIONS.base.md` desarrolla ejemplos. Las reglas de contribución y commits viven en `markdown/CONTRIBUTING.base.md`.
- Conservar imports internos con los alias específicos de `config/tsconfig.json`, extensión explícita y archivo concreto.
- En código de ejemplo, mantener textos propios en `src/lib/texts.ts`, identidad en `site.ts`, rutas en `navigation.ts` y enlaces externos en `links.ts`.
- Mantener los ejemplos mínimos: añadir paquetes, rutas, tokens, estilos y mensajes cuando tengan un consumidor o un propósito de referencia explícito.
- Conservar el formato existente; para código nuevo, dos espacios y comillas simples en TS/JS.
- No usar emojis. Los iconos del ejemplo, cuando hagan falta, deben ser SVG.
- No incluir secretos ni datos personales en ejemplos, documentación, registros o capturas.

## Comandos y comprobaciones

- El agente puede inspeccionar archivos, editar documentación y código de ejemplo y ejecutar comprobaciones de solo lectura, incluidos validación JSON, resolución de imports, enlaces, búsquedas y revisión de diffs.
- El propietario ejecuta instalaciones y comandos del proyecto destino: desarrollo, build, preview, check, pruebas, lint, migraciones, seeds y despliegue. Indicar directorio, comando exacto, propósito y resultado necesario cuando corresponda.
- No eludir esa responsabilidad usando otro gestor, ejecutables directos o scripts equivalentes.
- No ejecutar los comandos de arranque de las plantillas dentro de esta biblioteca.
- No inventar scripts de validación ni afirmar una compilación o prueba sin resultados.
- Si Git resuelve a un repositorio padre ajeno o rechaza su propiedad, no cambiar su configuración de confianza ni inicializar un repositorio sin solicitud. Explicar el límite y revisar los archivos directamente.

## Entrega

- Actualizar el inventario y el flujo de uso en `README.md` cuando cambien.
- Actualizar estas instrucciones si cambia la arquitectura, estructura o forma de trabajar de la biblioteca.
- Aplicar la verificación de [CONTRIBUTING.md](CONTRIBUTING.md). No exigir build para documentación pura; los cambios del ejemplo requieren validación en un destino antes de afirmar que compilan.
- Explicar cambios, comprobaciones realizadas y límites pendientes de ejecución.
- Incluir una recomendación de mensaje de commit conforme a `CONTRIBUTING.md`, limitada a los cambios revisados. Recomendarlo no autoriza realizar el commit ni publicar.
