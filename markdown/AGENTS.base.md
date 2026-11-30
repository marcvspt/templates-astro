# Instrucciones para agentes

<!-- PLANTILLA: copiar como AGENTS.md, completar el contexto y cambiar referencias a README.base.md y CONTRIBUTING.base.md por sus nombres finales. Retirar esta nota y la sección de preparación al terminar el arranque. -->

Estas instrucciones se aplican al repositorio que contiene este archivo. Leer junto con [README.base.md](README.base.md) y [CONTRIBUTING.base.md](CONTRIBUTING.base.md) antes de generar código.

## Preparación de un proyecto con lo mínimo

- Consultar [GUIDE.base.md](GUIDE.base.md) desde la biblioteca durante el arranque. La selección de paquetes está en [ALWAYS.base.md](ALWAYS.base.md) y los ejemplos de convenciones en [CONVENTIONS.base.md](CONVENTIONS.base.md).
- Incorporar las decisiones aplicables en este `AGENTS.md`, el `README.md` y la configuración real. Las reglas de contribución y commits permanecen en `CONTRIBUTING.md`.
- Antes de terminar, retirar esta sección, las notas de edición, las copias de archivos `*.base.md` y las referencias que dependan de la biblioteca. Conservar únicamente código, configuración, dependencias y documentación necesarios. Los originales de la biblioteca permanecen allí.

## Contexto del proyecto destino

Completar al adoptar esta plantilla; la configuración y el código reales son la fuente de verdad:

- Producto y alcance: {{PROJECT_PURPOSE}}.
- Renderizado y adaptador: {{OUTPUT_ADAPTER_AND_ROUTE_POLICY}}.
- Interactividad: {{CLIENT_INTERACTIVITY_APPROACH}}.
- Servicios, autenticación y datos: {{IMPLEMENTED_SERVICES_OR_NONE}}.
- Contratos o invariantes importantes: {{DOMAIN_INVARIANTS_OR_NONE}}.
- Despliegue confirmado: {{CONFIRMED_DEPLOYMENT}}.
- Comprobaciones existentes: {{REAL_VALIDATION_SCRIPTS}}.

No interpretar los campos pendientes como funcionalidades implementadas ni añadir dependencias para satisfacerlos.

## Responsabilidades y comandos

- **El agente nunca crea ramas nuevas en Git.** Trabajar en la rama actual; si se necesita otra rama, su creación corresponde al propietario.
- **El propietario ejecuta todas las instalaciones y los comandos del proyecto**: pnpm, dev, build, preview, check, tests, lint, seeds, migraciones y despliegues.
- El agente indica el comando exacto, el directorio, su propósito y qué salida necesita. Espera el resultado cuando sea necesario para confirmar una validación.
- Para actualizar la base de datos de producción, entregar el SQL completo directamente en el chat, en un bloque `sql` listo para que el propietario lo copie y ejecute. No generar archivos SQL, archivos de migración ni scripts auxiliares para esa entrega.
- No eludir esta regla mediante npm, npx, yarn, bun, Node, Astro, ejecutables directos, scripts equivalentes o herramientas alternativas.
- El agente puede explorar archivos, buscar referencias, editar código y documentación y hacer comprobaciones de solo lectura, como revisar diffs y `git diff --check`.
- No afirmar que un build, prueba o despliegue pasó sin su resultado. Diferenciar revisión por inspección, ejecución confirmada y verificación pendiente.

## Antes de editar

- Revisar `package.json`, `astro.config.mjs`, `tsconfig.json`, `pnpm-workspace.yaml` y los consumidores de los archivos afectados.
- Usar las versiones y APIs del proyecto; consultar documentación oficial si una capacidad depende de la versión.
- Respetar trabajo previo del usuario y del equipo. Mantener el cambio dentro del objetivo y no revertir modificaciones ajenas.
- No cambiar arquitectura, adaptador, proveedor, salida, framework cliente ni sistema de estilos por conveniencia.

## Implementación

- Imports internos de `src/` con los alias específicos de `tsconfig.json`, extensión real explícita y archivo concreto. No usar barrels ni asumir un alias genérico `@/*`. Configuración y scripts externos a Astro usan rutas compatibles con su runtime.
- Componentes y layouts en PascalCase; módulos y assets nuevos en kebab-case; hooks React con prefijo `use`; constantes compartidas en UPPER_SNAKE_CASE. SVG con identificador PascalCase y sufijo `Icon`.
- Nunca usar emojis en la interfaz, textos, documentación, commits ni comunicaciones del proyecto. Cuando se necesiten iconos, usar exclusivamente SVG; no sustituirlos por emojis, caracteres Unicode decorativos, fuentes de iconos o imágenes rasterizadas.
- Páginas y endpoints en `src/pages/`, layouts en `src/layouts/`, componentes reutilizables en `src/components/` y lógica y tipos compartidos en `src/lib/`. Añadir `lib/ui/`, `lib/server/`, `lib/types/` y módulos de dominio solo cuando se necesiten.
- Centralizar todo texto propio visible, accesibilidad, SEO y mensajes en `src/lib/texts.ts`, mediante `TEXTS_GENERAL` por secciones y funciones tipadas para parámetros. En proyectos multilingües, los diccionarios sustituyen al catálogo único. Markdown editorial, contenido del usuario y respuestas de servicios mantienen su fuente propia.
- Identidad y configuración regional en `lib/site.ts`, rutas y menús en `lib/navigation.ts`, enlaces externos en `lib/links.ts`. Enlaces con `id`, `label`, `href`; metadatos con `title`, `description`. Elegir comportamiento por ID estable, nunca por etiquetas ni posición de arrays.
- Por defecto, los enlaces externos a otro sitio se abren con `target="_blank"` y `rel="noopener noreferrer"`. Los enlaces internos, incluidos rutas del sitio y anclas de la misma página, conservan la navegación en la misma pestaña.
- Dominio público únicamente en `site` de `astro.config.mjs`; canónicas con `Astro.site` y endpoints con `context.site`. Mantener robots y sitemap coherentes con las rutas públicas; RSS solo si está implementado.
- Tailwind CSS 4 mediante Vite y `src/styles/global.css`. Tokens semánticos en `@theme`; nombres nuevos en inglés por función, como `primary`, `surface` y `foreground`.
- Priorizar siempre las clases de utilidad de Tailwind directamente en el marcado. Reutilizar sus utilidades, escalas, tokens y breakpoints antes de escribir CSS propio. Evitar valores arbitrarios como `w-[700px]` si las opciones disponibles cubren la necesidad; reservarlos para requisitos concretos que no puedan resolverse con ellas.
- Evitar `@apply` en archivos `.css`. Cuando hagan falta reglas propias, escribir CSS vanilla con declaraciones y variables de los tokens existentes.
- Crear patrones CSS compartidos solo cuando las utilidades existentes o su composición local no cubran la necesidad. Utilidades propias de layout mediante `@utility` en el nivel superior, con nombres kebab-case por función, como `page-shell` y `section-space`; controles con estados mediante `@layer components`, como `button-primary`, `text-link` y `status-badge`. Evitar duplicar patrones y construir clases con interpolaciones parciales.
- Estilizar tanto el campo como el desplegable de los `<select>` y los `<input list>` con `<datalist>` usados en búsquedas o filtros. Aplicar los tokens del proyecto a la tipografía, el espaciado, el contraste y los estados de foco y selección. Preferir el control nativo cuando permita aplicar ese diseño en los navegadores objetivo. Para `<select>`, comprobar el soporte de `appearance: base-select` y `::picker(select)` antes de usarlos.
- Si el control nativo no permite estilizar el desplegable como requiere el diseño, crear o reutilizar un componente accesible. Para autocompletar una selección única mientras se escribe, usar un [combobox editable](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). Mantener el contrato del campo, incluido si admite texto libre o exige una opción de la lista. Verificar etiqueta accesible, foco visible, navegación y selección con teclado, cierre con Escape y uso con lector de pantalla y en móvil.
- Usar selección única por defecto. Habilitar la selección múltiple cuando se solicite, con `<select multiple>` si cumple el diseño y la interacción o con una [lista de selección múltiple accesible](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/). Si se necesitan ambos modos en un componente personalizado, reutilizar el mismo componente con un modo configurable.
- Cuando se solicite «Seleccionar todo», añadir una acción accesible separada de las opciones. Indicar si abarca los resultados filtrados o la lista completa y aplicarla solo a las opciones habilitadas dentro de ese alcance.
- Conservar las convenciones y contratos de proyectos existentes salvo migración dentro del alcance. Mantener el formato de los archivos editados; para archivos nuevos sin estilo previo, usar dos espacios y comillas simples en TS/JS.
- Preferir componentes Astro para estructura y contenido; datos y HTML en servidor cuando requieran la petición. Mantener generación estática para contenido independiente de ella.
- Añadir React e hidratación solo si la interacción necesita ese modelo. Mantener APIs del navegador fuera de la ejecución SSR.
- Separar UI, dominio, validación, HTTP y acceso a datos; no concentrar todo en páginas ni componentes.
- No importar módulos de servidor, repositorios con acceso a BD ni secretos desde código cliente, tampoco de forma indirecta.
- Declarar variables con `env.schema` y `envField` y consumirlas con `astro:env/server` o `astro:env/client` según contexto. No sustituir ese contrato por lecturas manuales en la aplicación.
- Reutilizar validadores, tipos y contratos existentes. En los proyectos que lo incluyen, Zod se obtiene de `astro/zod`; no añadir otro paquete equivalente sin necesidad.
- Conservar accesibilidad, estados de error, carga y vacío, responsive y limpieza de eventos durante navegación cliente.
- No usar eyebrows ni antetítulos decorativos: etiquetas, frases breves o textos en mayúsculas colocados sobre el título de un hero, sección o tarjeta. Empezar directamente con el título y su descripción; conservar categorías, estados o breadcrumbs únicamente cuando aporten información funcional.
- No exponer secretos ni datos personales en archivos, logs, documentación o capturas. No consultar servicios con cuota solo para comprobar documentación.

## Documentación y entrega

- Actualizar `README.md` al cambiar configuración, uso o comportamiento público.
- Actualizar este `AGENTS.md` en la misma tarea cuando cambien arquitectura, contratos, estructura, comandos, dependencias relevantes, entorno o despliegue. Explicar la implementación final y retirar reglas obsoletas.
- Mantener las convenciones vigentes en este archivo y las decisiones de paquetes y configuración en `README.md` y sus archivos reales. No introducir documentos auxiliares de preparación en el proyecto definitivo.
- Conservar manifiesto y lockfile coherentes. Si una dependencia requiere instalación, entregar el comando al propietario y declarar pendiente la actualización generada por pnpm.
- Antes de entregar, revisar cambios y referencias. No editar salidas generadas ni inventar pruebas o funcionalidades existentes.
- Explicar cambios, verificación y limitaciones reales. Indicar comandos pendientes solo cuando el cambio necesite ejecución; documentación pura no requiere build.
- Al entregar cambios en este proyecto, incluir siempre una recomendación de mensaje de commit conforme a la sección «Mensajes de commit» de [CONTRIBUTING.base.md](CONTRIBUTING.base.md).
- La recomendación debe describir los cambios de la tarea. Si se solicita cubrir todos los cambios pendientes, revisar `git status`, los diffs preparados y sin preparar y los archivos nuevos no ignorados antes de redactarla.
- Recomendar un mensaje no autoriza realizar el commit ni publicar cambios. Si la biblioteca o el proyecto destino todavía no tiene repositorio Git, indicarlo y limitar la propuesta a los cambios revisados.

