# Instrucciones para agentes

<!-- PLANTILLA: copiar como AGENTS.md, completar el contexto y cambiar referencias a README.base.md y CONTRIBUTING.base.md por sus nombres finales. Retirar esta nota y la sección de preparación al terminar el arranque. -->

Estas instrucciones se aplican al repositorio que contiene este archivo. Leer junto con [README.base.md](README.base.md) y [CONTRIBUTING.base.md](CONTRIBUTING.base.md) antes de generar código.

## Contexto del proyecto

Completar al adoptar esta plantilla; la configuración y el código reales son la fuente de verdad:

- Producto y alcance: {{PROJECT_PURPOSE}}.
- Renderizado y adaptador: {{OUTPUT_ADAPTER_AND_ROUTE_POLICY}}.
- Idiomas, prefijos y rutas públicas: {{LANGUAGES_AND_ROUTES}}.
- Herramientas, licencia, plataforma y controles: {{TOOLS_LICENSE_AND_CI}}.
- Interactividad: {{CLIENT_INTERACTIVITY_APPROACH}}.
- Servicios, autenticación y datos: {{IMPLEMENTED_SERVICES_OR_NONE}}.
- Contratos o invariantes importantes: {{DOMAIN_INVARIANTS_OR_NONE}}.
- Despliegue confirmado: {{CONFIRMED_DEPLOYMENT}}.
- Comprobaciones existentes: {{REAL_VALIDATION_SCRIPTS}}.

No interpretar los campos pendientes como funcionalidades implementadas ni añadir dependencias para satisfacerlos.

### Preparación de un proyecto con lo mínimo

- Consultar [GUIDE.base.md](GUIDE.base.md) desde la biblioteca durante el arranque. La selección de paquetes está en [ALWAYS.base.md](ALWAYS.base.md) y los ejemplos de convenciones en [CONVENTIONS.base.md](CONVENTIONS.base.md).
- Incorporar las decisiones aplicables en este `AGENTS.md`, el `README.md` y la configuración real. Las reglas de contribución y commits permanecen en `CONTRIBUTING.md`.
- Antes de terminar, retirar esta sección, las notas de edición, las copias de archivos `*.base.md` y las referencias que dependan de la biblioteca. Conservar únicamente código, configuración, dependencias y documentación necesarios. Los originales de la biblioteca permanecen allí.

## Antes de editar

- Revisar `package.json`, `astro.config.mjs`, `tsconfig.json`, `pnpm-workspace.yaml` y los consumidores de los archivos afectados.
- Usar las versiones y APIs del proyecto; consultar documentación oficial si una capacidad depende de la versión.
- Respetar trabajo previo del usuario y del equipo. Mantener el cambio dentro del objetivo y no revertir modificaciones ajenas.
- No cambiar arquitectura, adaptador, proveedor, salida, framework cliente ni sistema de estilos por conveniencia.

## Responsabilidades y comandos

- En todos los proyectos, comprobar que el propietario haya preparado las skills con `pnpx autoskills` y que esté disponible `security-audit` de Cloudflare, independientemente del adaptador. Si falta, indicar los pasos de «Skills del proyecto» en `README.md`. No afirmar que se realizó una auditoría por tener la skill instalada.
- **El agente nunca crea ramas nuevas en Git.** Trabajar en la rama actual; si se necesita otra rama, su creación corresponde al propietario.
- **El propietario ejecuta todas las instalaciones y los comandos del proyecto**: pnpm, dev, build, preview, check, tests, lint, seeds, migraciones y despliegues.
- El agente indica el comando exacto, el directorio, su propósito y qué salida necesita. Espera el resultado cuando sea necesario para confirmar una validación.
- Para actualizar la base de datos de producción, entregar el SQL completo directamente en el chat, en un bloque `sql` listo para que el propietario lo copie y ejecute. No generar archivos SQL, archivos de migración ni scripts auxiliares para esa entrega.
- No eludir esta regla mediante npm, npx, yarn, bun, Node, Astro, ejecutables directos, scripts equivalentes o herramientas alternativas.
- El agente puede explorar archivos, buscar referencias, editar código y documentación y hacer comprobaciones de solo lectura, como revisar diffs y `git diff --check`.
- No afirmar que un build, prueba o despliegue pasó sin su resultado. Diferenciar revisión por inspección, ejecución confirmada y verificación pendiente.
- No hacer commits ni publicar sin encargo explícito. Incluir en la entrega el directorio, propósito, comando exacto y resultado necesario de cada comprobación pendiente.

## Organización y manifiesto

- Mantener en la raíz configuraciones, manifiesto, lockfile y documentos de entrada. Conservar las rutas especiales de cada plataforma. Reservar `docs/` para procedimientos y `scripts/` para operaciones externas a Astro. Si se necesitan, ubicar auxiliares de compilación en `scripts/astro/` y operaciones de correo en `scripts/email/`. Nunca conectar envíos, escrituras en servicios reales ni cambios de datos a instalación, CI o build.
- Crear directorios solo con consumidores. En `src/lib/`, usar `i18n/` para lógica de idioma cuando proceda y conservar los diccionarios existentes. Evitar árboles de utilidades paralelos. Usar TypeScript estricto y módulos ESM para Node con extensiones explícitas, sin depender de transformaciones de Vite.
- Ordenar los campos presentes de `package.json` como `name`, `version`, `private`, `description`, `license`, `type`, `packageManager`, `engines`, `scripts`, `dependencies`, `devDependencies`. Conservar campos adicionales y el orden de condiciones como las de `exports`. Fijar pnpm en `packageManager`, versiones directas exactas y dependencias alfabéticas por bloque. Al añadir o actualizar paquetes, comprobar en npm la última versión estable y revisar sus requisitos antes de fijarla. Mantener TypeScript 7 salvo decisión explícita del propietario. Mantener los tipos de React en desarrollo si se usa.
- Incluir únicamente scripts implementados. Ordenar `dev`, `build`, `preview`, `start`, `check`, `lint`, `lint:fix`, `format`, `format:check`, `test`, `test:site`, `test:e2e`, `db:seed:dev`, `db:seed:prod`, `db:seed:key`, otros scripts por nombre completo con `Object.keys(...).sort()` y finalmente `astro`.
- Distinguir desarrollo, compilación, vista previa y arranque de producción. Separar tipos de compilación. Mantener el mismo alcance en cada pareja de lint y formato. Solo `lint:fix` y `format` escriben correcciones y quedan fuera de CI. Actualizar README y revisar CI con cada cambio de script.

Para auxiliares en `scripts/<ámbito>/`, resuelve rutas relativas al módulo ESM, conserva consumidores y códigos de salida y ofrece ayuda y errores claros.

## Variables de entorno

- Exigir `NODE_ENV` en cada proyecto. Comprobar que corresponda a la tarea en desarrollo (`development`), pruebas (`test`) y producción (`production`). Reservar `NODE_VERSION` para ajustes manuales del alojamiento cuando sean necesarios.
- Añadir flags `DEV_*` solo si existe una función de desarrollo que los consuma. Documentar cada flag en el README y dejarlo desactivado por defecto. Exigir tanto `NODE_ENV=development` como el valor literal `true` del flag. Probar que la función permanezca desactivada en producción incluso con el flag activo.

- Declarar cada variable de aplicación en `env.schema` de `astro.config.mjs` con `envField` de `astro/config`. Definir tipo, contexto, acceso, validación y obligatoriedad. Actualizar el README y `.env.example` sin valores reales.
- Importar las variables de servidor desde `astro:env/server`, incluidos los secretos. Reservar `astro:env/client` para datos públicos que necesite el navegador. No leer variables propias con `process.env` ni `import.meta.env` en la aplicación.
- Si la configuración necesita una variable antes de cargar los módulos virtuales, limitar la lectura del entorno del proceso a `astro.config.mjs`, validar con el mismo campo del esquema y documentar el motivo.
- Conserva `dev`, `build`, `preview`, `check` y `astro` como comandos nativos de Astro. Todo script personalizado de `package.json` debe empezar con `node --env-file=<ruta>` antes de las demás opciones y del ejecutable, incluso si todavía no necesita variables. Fija la ruta por tarea en el manifiesto. Usa sufijos `:dev` y `:prod` para destinos distintos. Desde la terminal, otros scripts y CI ejecuta `pnpm run <script>` solo con argumentos funcionales. Valida las variables antes de actuar.
- Versiona únicamente valores públicos en `scripts/public.env` y datos ficticios en `scripts/test.env` (`NODE_ENV=test`). Crea solo los archivos usados y conserva los alias y patrones de prueba. Si falta el archivo, Node se detiene. Las variables heredadas tienen prioridad. Para credenciales usa un archivo privado ignorado por Git, prepáralo también en CI cuando corresponda y usa `parseEnv` sobre ese archivo sin mezclar `process.env` si necesitas aislamiento. Ni `--env-file` ni `process.loadEnvFile()` garantizan aislamiento.

## Base de datos y API

Si se añade persistencia, documenta contratos de API, permisos, validación y errores.

- Para inicializar una base vacía, aplicar `db/schemas/NN-nombre.sql` en orden numérico determinista. Mantener `db/seed.js` como entrada ESM y separar datos auxiliares en `db/seeds/` solo cuando crezcan. Inicializar una base vacía y migrar una existente son operaciones distintas. Para actualizar producción rige la entrega de SQL exclusivamente en el chat.
- Separar desarrollo y producción, exigir entorno explícito y confirmar el destino antes de modificar datos. Nunca elegir producción por defecto. Documentar ejemplos sin secretos y probar con datos ficticios en entornos aislados. Sin persistencia, omitir ORM, esquemas, migraciones, credenciales y seeds.

### Si el proyecto incorpora Turso

Define `db:seed:dev` y `db:seed:prod` con `dev .env.development` y `prod .env.production` respectivamente en el manifiesto. No renombres los archivos. El nombre no acredita el destino. Con `--dry-run` valida insumos sin cliente ni operaciones externas. Sin él aplica el seed de manera repetible sin borrar datos. Usa `parseArgs` y `parseEnv` de `node:util`. Usa `node --env-file=.env.development` para desarrollo y `node --env-file=.env.production` para producción. Pasa la misma ruta al seed para leer el archivo y entregar su contenido a `parseEnv`. Para consultar la ayuda sin archivo usa `node db/seed.js --help`. Exige el par destino y archivo del manifiesto, rechaza argumentos desconocidos y un segundo archivo. Lee solo el archivo indicado en un objeto aislado, sin entorno heredado, otros archivos ni valores predeterminados. Antes de crear el cliente valida la lectura, `TURSO_DB_URL` remota con `libsql://` o `https://` sin credenciales incrustadas y `TURSO_DB_TOKEN` no vacío. Evita efectos al importar, cierra el cliente en `finally` y devuelve un código no exitoso ante fallos sin revelar secretos ni errores crudos del proveedor.

Prueba ambos destinos con archivos temporales ficticios y cliente simulado. Cubre rutas con espacios, archivo ausente o ilegible, argumentos extra, variables inválidas, entorno heredado contradictorio, `--help`, `--dry-run`, repetición, fallos y cierre. Comprueba que no haya red ni escrituras reales y que la ayuda y la simulación nunca creen cliente.

### Revisión legal

- [ ] Mantén una página prerenderizada por idioma en `/legal/` con el prefijo correspondiente. Verifica un main y H1, índice y pie en orden `#terms`, `#privacy`, `#cookies`, teclado, 320 px, escritorio, traducciones y regreso sin JS.
- [ ] Revisa `src/lib/legal.ts` y `src/lib/legal/` al cambiar licencias, proveedores, formularios, registros, almacenamiento o idiomas. Confirma identidad y canales, bases por finalidad, transferencias, plazos, ejercicio de derechos e inventario con el titular. Comprueba red y almacenamiento sin consentimiento y al retirarlo si procede.
- [ ] Mantén borrador y noindex hasta la revisión editorial. Exige `pnpm run legal:check` en la publicación, fuera de la CI inicial.

## Implementación

- Si se necesitan límites de solicitudes, aplicar la cuota en el servidor de la aplicación con `rate-limiter-flexible`. Delegarla al proveedor de alojamiento solo si el propietario lo pide expresamente. No reemplazar la biblioteca por contadores caseros.
- Definir qué rutas comparten cuota, cómo identificar al cliente, el número de solicitudes y la ventana en segundos. No confiar en cabeceras de IP arbitrarias. Excluir prerenderizado, devolver 429 con `Retry-After` al agotar la cuota y distinguir errores del almacén. Probar el aislamiento entre clientes. La memoria local no comparte contadores entre instancias. Usar un almacén compartido si se requiere una cuota global.
- Respetar la licencia elegida para este proyecto. Mantener coherentes `package.json`, el README y el archivo `LICENSE` cuando corresponda. No cambiar la licencia ni atribuir derechos sin indicación del propietario.
- En el pie de página, calcular el año del copyright automáticamente. Con una licencia SPDX, enlazar siempre su nombre completo al `LICENSE` del repositorio o a una copia idéntica en el sitio si el archivo no es público. Con `UNLICENSED`, añadir «Todos los derechos reservados». Con `none`, dejar solo el copyright en el aviso. En ambos casos, omitir el enlace de licencia.
- Los nombres de páginas y archivos deben estar siempre en inglés, independientemente del idioma del contenido. Por ejemplo, usar `about.astro` y `contact.astro`. Los títulos y las etiquetas visibles siguen el idioma del producto.
- Las rutas internas, incluidas las dinámicas, deben estar en inglés y siempre en minúsculas, con guiones entre palabras (kebab-case). Solo el slug de un post puede estar en español o en inglés y debe mantener el mismo formato.
- Imports internos de `src/` con los alias específicos de `tsconfig.json`, extensión real explícita y archivo concreto. No usar barrels ni asumir un alias genérico `@/*`. Configuración y scripts externos a Astro usan rutas compatibles con su runtime.
- Componentes y layouts en PascalCase; módulos y assets nuevos en kebab-case; hooks React con prefijo `use`; constantes compartidas en UPPER_SNAKE_CASE. SVG con identificador PascalCase y sufijo `Icon`.
- Nunca usar emojis en la interfaz, textos, documentación, commits ni comunicaciones del proyecto. Cuando se necesiten iconos, usar exclusivamente SVG; no sustituirlos por emojis, caracteres Unicode decorativos, fuentes de iconos o imágenes rasterizadas.
- Páginas y endpoints en `src/pages/`, layouts en `src/layouts/`, componentes reutilizables en `src/components/` y lógica y tipos compartidos en `src/lib/`. Añadir `lib/ui/`, `lib/server/`, `lib/types/`, `lib/i18n/` y módulos de dominio solo cuando se necesiten.
- Centralizar todo texto propio visible, accesibilidad, SEO y mensajes en `src/lib/texts.ts`, mediante `TEXTS_GENERAL` por secciones y funciones tipadas para parámetros. En proyectos multilingües, los diccionarios sustituyen al catálogo único. Markdown editorial, contenido del usuario y respuestas de servicios mantienen su fuente propia.
- Identidad y configuración regional en `lib/site.ts`, rutas y menús en `lib/navigation.ts`, enlaces externos en `lib/links.ts`. Enlaces con `id`, `label`, `href`; metadatos con `title`, `description`. Elegir comportamiento por ID estable, nunca por etiquetas ni posición de arrays.
- En la barra de navegación principal, usar un menú hamburguesa en móvil y mostrar los mismos enlaces en escritorio. Dar al control un nombre accesible, indicar su estado abierto o cerrado y mantener el foco visible. Permitir cerrar con Escape y devolver el foco al control. Comprobar que los enlaces sean accesibles sin JavaScript.
- Por defecto, los enlaces externos a otro sitio se abren con `target="_blank"` y `rel="noopener noreferrer"`. Los enlaces internos, incluidos rutas del sitio y anclas de la misma página, conservan la navegación en la misma pestaña.
- Dominio público únicamente en `site` de `astro.config.mjs`; canónicas con `Astro.site` y endpoints con `context.site`. Mantener robots y sitemap coherentes con las rutas públicas; RSS solo si está implementado.
- Tailwind CSS 4 mediante Vite y `src/styles/global.css`. Tokens semánticos en `@theme`; nombres nuevos en inglés por función, como `primary`, `surface` y `foreground`.
- Priorizar siempre las clases de utilidad de Tailwind directamente en el marcado. Reutilizar sus utilidades, escalas, tokens y breakpoints antes de escribir CSS propio. Evitar valores arbitrarios como `w-[700px]` si las opciones disponibles cubren la necesidad; reservarlos para requisitos concretos que no puedan resolverse con ellas.
- No usar `@apply` en archivos `.css`. Cuando hagan falta reglas propias, escribir CSS vanilla con declaraciones y variables de los tokens existentes.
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
- Validar entradas y permisos en el servidor aunque el cliente compruebe los campos. Justificar cada isla por la interacción que requiere.
- Reutilizar validadores, tipos y contratos existentes. En los proyectos que lo incluyen, Zod se obtiene de `astro/zod`; no añadir otro paquete equivalente sin necesidad.
- Conservar accesibilidad, estados de error, carga y vacío, responsive y limpieza de eventos durante navegación cliente.
- No usar eyebrows ni antetítulos decorativos: etiquetas, frases breves o textos en mayúsculas colocados sobre el título de un hero, sección o tarjeta. Empezar directamente con el título y su descripción; conservar categorías, estados o breadcrumbs únicamente cuando aporten información funcional.
- No exponer secretos ni datos personales en archivos, logs, documentación o capturas. No consultar servicios con cuota solo para comprobar documentación.

### Página 404

- Mantener siempre `src/pages/404.astro` adaptada a la identidad, el diseño, el tono y los idiomas del proyecto. Explicar qué ocurrió y ofrecer un enlace accesible a la portada desde la navegación centralizada.
- Probar una URL inexistente en el entorno publicado o de vista previa. Debe mostrar la página propia con HTTP 404 y `noindex`, sin redirigir automáticamente al inicio. Comprobar que el enlace de regreso funciona con el prefijo de idioma configurado.

### Optimización de imágenes

- Guardar originales locales que deban optimizarse en `src/assets/` o junto al contenido. Importarlos con `Image` o `Picture` de `astro:assets`. Reservar `public/` para archivos que deban servirse sin transformar. Conservar SVG cuando corresponda.
- Ajustar las variantes al ancho real del componente en móvil y escritorio. Revisar `srcset` y `sizes`, elegir formatos y calidad según el peso y la fidelidad visual, y evitar descargar el original completo para una miniatura.
- Reservar espacio con dimensiones o proporción para evitar saltos de diseño. Dar prioridad a la imagen que determina el LCP si está en la primera pantalla, evitar la carga diferida en ella y mantenerla para imágenes fuera de vista.
- Escribir texto alternativo según la función de la imagen y traducirlo con el contenido. Usar `alt=""` para imágenes decorativas. Limitar la optimización remota a orígenes autorizados.
- Al revisar el resultado, comprobar en móvil y escritorio la variante descargada, el peso transferido, la nitidez, los recortes y los cambios de diseño. No atribuir mejoras de rendimiento sin mediciones.

### SEO e indexación

- Definir un título y una descripción específicos por página pública y por idioma. Mantener un encabezado principal descriptivo, jerarquía coherente y enlaces internos rastreables.
- Generar la canónica absoluta de cada página indexable desde `Astro.site`, con la política de barras finales del proyecto y sin parámetros de seguimiento. En i18n, enlazar con `hreflang` las traducciones equivalentes de forma recíproca, incluida la propia página.
- Si se usa Open Graph, comprobar título, descripción, URL y, cuando exista, la URL absoluta de la imagen social. Añadir datos estructurados solo si describen contenido visible y verificable.
- Respetar la selección independiente de RSS, sitemap y robots. No enlazar recursos ausentes. Incluir en el sitemap solo URL públicas, canónicas e indexables, y revisar también las rutas SSR. Si hay robots, anunciar el sitemap únicamente cuando exista.
- Comprobar el HTML servido y los códigos HTTP de las rutas modificadas. Excluir de la indexación las páginas que lo requieran y proteger el contenido privado con controles de acceso.

## Pruebas y validación

- Incluir pruebas automatizadas en la misma entrega que añade o modifica comportamiento. Si falta infraestructura, proponer la configuración mínima y documentar qué queda sin cubrir y por qué.
- Priorizar siempre `node:test` y `node:assert/strict` para pruebas unitarias y de integración. Antes de añadir otro ejecutor, justificar qué requisito no cubre Node o qué suite existente se debe conservar. Evitar duplicar suites.
- Probar el comportamiento observable de cada cambio de lógica, incluidos casos límite y errores. Para cada corrección, añadir una prueba de regresión cuando sea reproducible. Aislar reloj, red, datos y estado compartido cuando afecten al resultado.
- Mantener `tests/unit/` independiente de la compilación. Solo al añadir casos en `tests/integration/`, sumar al script de Node el patrón separado `"tests/integration/**/*.test.mjs"` junto a `"tests/unit/**/*.test.mjs"`, o añadir el patrón equivalente de TypeScript al include de Vitest. Nunca recorrer todo el árbol de pruebas. Usar `tests/helpers/` para soporte, `tests/helpers/register-aliases.mjs` si se requiere resolver alias y `tests/fixtures/` para datos ficticios. No contactar servicios reales.
- Cada flujo habilitado debe tener su comando local homónimo en `package.json` y su auxiliar en `scripts/`. Ejecutar los mismos controles antes del push y en Actions. En seguridad comprobar Docker y comunicar si falta, está detenido o no hay permisos. No exponer credenciales ni compartir el socket Docker con los contenedores.
- En integridad, instalar con `pnpm install --frozen-lockfile` y ejecutar solo las fases disponibles en orden de dependencia. Primero lint de lectura, pruebas unitarias e integración. Después compilar y verificar `dist/` con `test:site` en `tests/site/` si corresponde. Para Playwright, preparar Chromium antes de `test:e2e` en `tests/e2e/`. Mantener seguridad independiente y propagar los fallos. Dejar Astro Check fuera de CI por la compatibilidad con TypeScript 7.
- Separar las pruebas de navegador de las unitarias. En pruebas ejecutadas directamente por Node, usar rutas relativas con extensión explícita si los alias solo los resuelve Astro.
- Actualizar los comandos de prueba en `README.md`. Indicar al propietario cómo ejecutar la suite y qué resultado esperar. Si no se ejecutó, dejarlo explícito.
- Si hay integración continua, mantenerla alineada con los scripts reales y el gestor fijado en el manifiesto. Comprobar los resultados de integridad y seguridad habilitados para el mismo commit antes del despliegue. No asumir que el alojamiento espera esos resultados.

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
