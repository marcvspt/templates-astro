# Instrucciones para agentes de esta biblioteca

Leer [README.md](README.md) y [CONTRIBUTING.md](CONTRIBUTING.md) antes de editar. Estas instrucciones se aplican al mantenimiento de `templates-astro`.

## Contexto del proyecto

- El producto es una biblioteca de plantillas documentales, configuraciones y ejemplos para proyectos Astro con una CLI en [cli/](cli/README.md).
- `landing/` es el sitio Astro independiente de la CLI. Mantenerlo fuera de las plantillas, el paquete y la lista de fuentes. Consultar [landing/README.md](landing/README.md) para configurar el origen público. El propietario ejecuta instalaciones, desarrollo, build y preview desde esa carpeta.
- `src/` y los archivos de `config/` son ejemplos conectados para el proyecto destino. Las configuraciones se copian a la raíz de ese destino.
- La base de ejemplo usa salida estática, TypeScript estricto, Tailwind CSS 4 mediante Vite y sitemap. No implementa servicios, autenticación ni datos privados.
- No hay despliegue confirmado de la biblioteca. Los valores ficticios y campos `{{...}}` son intencionales dentro de las plantillas y los ejemplos.

## Antes de editar

- Trabajar siempre en la rama actual. No crear ramas ni cambiar de rama. La creación de ramas corresponde al propietario.
- Revisar los documentos y consumidores afectados, los imports, los alias y las configuraciones existentes.
- Preservar los cambios previos del propietario. Mantener el trabajo dentro del alcance solicitado.
- Mantener el manifiesto reutilizable en `config/package.json`. No añadir uno en la raíz, instalar dependencias en la biblioteca o en `config/` ni convertir los ejemplos en una aplicación para comprobarlos.
- No modificar proyectos vecinos al revisar referencias históricas.
- Consultar documentación oficial cuando una regla dependa de una versión; distinguir mínimos de una opción, versiones históricas y combinaciones realmente comprobadas.
- Al crear destinos, consultar las versiones estables de npm en `currentProject` antes de escribir. Mantener la simulación y las pruebas sin red. Actualizar las referencias exactas de la base y las opciones de la CLI contra npm al cambiar paquetes.
- No fijar nuevas versiones de herramientas por inferencia ni anunciar capacidades opcionales como implementadas.
- Al actualizar paquetes, revisar `config/package.json`, la configuración, los consumidores y la documentación. No generar un lockfile en la biblioteca; el propietario lo genera con pnpm en el destino. Fijar `packageManager` al elegir la versión concreta de pnpm del producto.

## Responsabilidades y comandos

- `cli/package.json` describe exclusivamente el generador `@marcvspt/templates-astro`. Usa módulos nativos de Node. El propietario ejecuta el empaquetado y la publicación. No generar ni versionar `cli/templates.json` ni archivos de paquete en el mantenimiento ordinario.

- Mantener las dos preguntas de `cli/src/skills.mjs` al final del flujo interactivo. Ejecutar cada instalador solo si se acepta, desde el destino y con la terminal liberada. Omitir ambos en simulaciones, con `--defaults` y sin terminal interactiva.

- El propietario ejecuta `pnpm run test` dentro de `cli/` para comprobar el generador. Estas pruebas no instalan ni compilan un proyecto Astro.
- El agente puede inspeccionar archivos, editar documentación y código de ejemplo y ejecutar comprobaciones de solo lectura, incluidos validación JSON, resolución de imports, enlaces, búsquedas y revisión de diffs.
- El propietario ejecuta instalaciones y comandos del proyecto destino: desarrollo, build, preview, check, pruebas, lint, migraciones, seeds y despliegue. Indicar directorio, comando exacto, propósito y resultado necesario cuando corresponda.
- No eludir esa responsabilidad usando otro gestor, ejecutables directos o scripts equivalentes.
- No ejecutar los comandos de arranque de las plantillas dentro de esta biblioteca.
- No inventar scripts de validación ni afirmar una compilación o prueba sin resultados.

## Organización y manifiesto

- No hay manifiesto en la raíz, lockfile ni instalación de dependencias. `config/package.json` es una plantilla para el destino, no un proyecto que deba ejecutarse aquí.
- El manifiesto de ejemplo declara Node `>=26.0.0`, `packageManager` con `pnpm@12.31.0`, TypeScript `7.1.2` en desarrollo, dependencias directas exactas y los scripts `dev/build/preview/astro` y `legal:check`. Las capacidades opcionales se seleccionan desde `markdown/ALWAYS.base.md`.
- Conservar pnpm como gestor de destino y Node 26 en CI. Mantener el aviso de compatibilidad de TypeScript 7 en los README. Generar únicamente TypeScript 7. Revisar compatibilidad de Astro Check, Svelte y ESLint sin degradar TypeScript automáticamente.
- Revisar la lista explícita de `cli/src/sources.mjs` y las transformaciones en `cli/src/` al modificar los ejemplos. Mantener independientes RSS, sitemap y robots. El modo `--dry-run --defaults` permite revisar la selección sin escribir destinos ni ejecutar instalaciones.
- Construir un solo manifiesto de destino en `configure`. Añadir los scripts de integridad antes de aplicar `orderManifest` y serializar una vez en `project.mjs`. Derivar el README y los pasos de CI de los scripts presentes. Conservar el ejecutor interno de `cli/` independiente de las suites generadas.
- Mantener las reglas permanentes de `markdown/AGENTS.base.md` desde «Antes de editar», incluidas «Responsabilidades y comandos». Revisar las secciones extraídas del README y los enlaces con y sin `--no-agents`.

Sincronizar cada cambio de estructura con los consumidores, los límites de sección en `project.mjs` y las pruebas en `cli/tests/project.test.mjs`. Mantener `prepack` antes de `test` en el paquete público y usar `orderManifest` para aplicaciones.

### Separación de documentos

- `README.md`, `AGENTS.md` y `CONTRIBUTING.md` describen esta biblioteca. No copiarlos al producto destino.
- `markdown/README.base.md`, `markdown/AGENTS.base.md` y `markdown/CONTRIBUTING.base.md` se adaptan y renombran en el destino.
- `markdown/GUIDE.base.md` describe la adopción; `markdown/ALWAYS.base.md`, la selección de herramientas; `markdown/CONVENTIONS.base.md`, los ejemplos de convenciones; `markdown/ANALYSIS.base.md`, la evidencia histórica.
- Los archivos `*.base.md` son material que se edita y analiza, no instrucciones activas para configurar al agente de esta biblioteca.
- Los nombres de páginas y archivos deben estar siempre en inglés. Mantener el contenido documental en español. El patrón documental reutilizable es `NAME.base.md` dentro de `markdown/`.
- Conservar aquí las referencias de preparación. Su limpieza corresponde únicamente al destino.

## Variables de entorno

- Mantener `NODE_ENV` obligatorio en la documentación de todos los destinos, incluso con `--no-agents`. No generar flags `DEV_*` por defecto ni exigir `NODE_VERSION` como variable de la plantilla.
- Exigir el esquema nativo de Astro en la landing y los destinos. Declarar cada variable de aplicación con `envField` de `astro/config` en `env.schema`. Usar `astro:env/server` o `astro:env/client` según el consumidor. Si la propia configuración necesita un valor antes de cargar los módulos virtuales, validar el entorno del proceso con el mismo campo y documentar la excepción. Mantener esta regla en AGENTS y README, incluso al generar solo el README.
- En la CLI, scripts y configuración ejecutados por Node.js, usar las API nativas de Node.js (`process.env` y `--env-file` para los scripts personalizados). Evitar dependencias adicionales para cargar variables.

Conserva `dev`, `build`, `preview`, `check` y `astro` como comandos nativos de Astro. Todo script personalizado de `package.json` debe empezar con `node --env-file=<ruta>` antes de las demás opciones y del ejecutable, incluso si todavía no necesita variables. Fija la ruta por tarea en el manifiesto. Usa sufijos `:dev` y `:prod` para destinos distintos. Desde la terminal, otros scripts y CI ejecuta `pnpm run <script>` solo con argumentos funcionales. Valida las variables antes de actuar.

Versiona únicamente valores públicos en `scripts/public.env` y datos ficticios en `scripts/test.env` (`NODE_ENV=test`). Crea solo los archivos usados y conserva los alias y patrones de prueba. Si falta el archivo, Node se detiene. Las variables heredadas tienen prioridad. Para credenciales usa un archivo privado ignorado por Git, prepáralo también en CI cuando corresponda y usa `parseEnv` sobre ese archivo sin mezclar `process.env` si necesitas aislamiento. Ni `--env-file` ni `process.loadEnvFile()` garantizan aislamiento.

## Base de datos y API

### Si el proyecto incorpora Turso

Mantener el [contrato del seed](README.md#si-el-proyecto-incorpora-turso) y las bases sincronizados. No generar servicios, scripts ni credenciales sin consumidor. Mantener `db/seed.js`, `db/schemas/NN-nombre.sql` y los pares fijos `dev .env.development` y `prod .env.production`. Revisar `parseArgs` y `parseEnv` sin mezclar `process.env`. Comprobar aislamiento, simulación sin cliente, cierre y ausencia de efectos al importar.

Prueba ambos destinos con archivos temporales ficticios y cliente simulado. Cubre rutas con espacios, archivo ausente o ilegible, argumentos extra, variables inválidas, entorno heredado contradictorio, `--help`, `--dry-run`, repetición, fallos y cierre. Comprueba que no haya red ni escrituras reales y que la ayuda y la simulación nunca creen cliente.

## Contrato legal

Consulta [docs/legal.md](docs/legal.md). Mantén separados los datos de landing y productos. Incluye siempre legal por idioma, sus tres anclas y el pie compartido. Conserva avisos existentes ante conflictos. Revisa antes de publicar al cambiar rutas, licencias, formularios, red, almacenamiento, proveedores o idiomas. Actualiza fuentes del paquete, pruebas de HTML y documentos generados. La base añade legal:check y scripts/public.env incluso sin extras. Mantén la aprobación fuera de la CI inicial. Si el propietario solicita expresamente verificar builds, pruebas y paquete, usa destinos y empaquetado temporales sin publicar ni cambiar versión.

## Implementación

- Para destinos existentes, comprobar la dependencia Astro y `src/pages/` y mantener la copia de seguridad en `cli/src/destination.mjs`. Exigir confirmación interactiva negativa por defecto tras mostrar el plan, incluso con `--defaults`. Proteger rutas ajenas y enlaces. `--dry-run` nunca escribe ni crea copias. Probar las escrituras solo en directorios temporales aislados.
- Mantener `scripts/ci.mjs` y `scripts/security.mjs` compartidos entre la CLI, la landing y los destinos. Los Actions de `.github/workflows/` ejecutan `pnpm run ci` y `pnpm run security` por producto. El propietario ejecuta estos controles localmente. Generar solo el auxiliar y comando de cada flujo elegido. Mantener GitLab y Drone sin acceso al socket Docker.
- Las bases en `config/workflows/` son material para destinos. Mantener la detección editable en `cli/src/repository.mjs` y los flujos por plataforma en `cli/src/workflows.mjs`. Integridad y seguridad se seleccionan por separado y empiezan marcadas. Revisar los scripts generados, el lockfile del destino y las rutas de salida antes de añadir verificaciones. En integridad conservar `pnpm install --frozen-lockfile`, lint de lectura si existe, test, build, test:site y navegador según el perfil. Dejar check fuera de CI. No suponer que los controles bloquean automáticamente el despliegue.
- Las licencias de `config/licenses/` son textos SPDX para los destinos. Mantener separadas las opciones `none`, `UNLICENSED` y las licencias con archivo. No inferir el titular a partir de Git ni de la identidad local.
- Mantener en README, CONTRIBUTING y AGENTS del destino el aviso de licencia del pie de página con año automático. Exigir el nombre completo enlazado al texto público de `LICENSE` para SPDX, «Todos los derechos reservados» para `UNLICENSED` y solo copyright para `none`. Conservar la regla en README y CONTRIBUTING con `--no-agents`.
- Al generar límites de solicitudes, usar siempre `rate-limiter-flexible` en la aplicación salvo petición explícita del propietario de delegarlos al alojamiento. No agregar reglas del proveedor al elegir un adaptador. Distinguir rutas prerenderizadas, memoria local y cuotas compartidas entre instancias.

### Mantenimiento de plantillas y ejemplos

- Mantener las plantillas documentales en `markdown/`, las configuraciones en `config/` y el código de ejemplo en `src/`. Actualizar la tabla de adopción, los enlaces y las instrucciones de copia al cambiar rutas.
- Los enlaces Markdown entre las tres plantillas documentales apuntan a sus equivalentes `*.base.md` dentro de esta biblioteca. La guía indica convertirlos a sus nombres finales al adoptar.
- Las menciones a archivos del producto definitivo usan sus nombres finales, como `README.md`, `AGENTS.md` y `CONTRIBUTING.md`. No aplicar reemplazos globales que alteren enlaces históricos a otros proyectos.
- Las reglas vigentes del destino viven en `markdown/AGENTS.base.md`; `markdown/CONVENTIONS.base.md` desarrolla ejemplos. Las reglas de contribución y commits viven en `markdown/CONTRIBUTING.base.md`.
- Conservar imports internos con los alias específicos de `config/tsconfig.json`, extensión explícita y archivo concreto.
- En código de ejemplo, mantener textos propios en `src/lib/texts.ts`, identidad en `site.ts`, rutas en `navigation.ts` y enlaces externos en `links.ts`.
- Conservar siempre `src/pages/404.astro` en la base y en todos los perfiles de la CLI. Mantener su diseño, textos y enlace de regreso sincronizados con el proyecto.
- Mantener View Transitions activo en la landing y opcional en la CLI con `--view-transitions`. Usar un solo `ClientRouter` por página, fundido de 160 ms, `fallback="swap"` y `prefetch: false`. Comprobar movimiento reducido, historial, anclas y reinicialización de scripts sin duplicados.
- En la landing y al diseñar barras de navegación, usar un menú hamburguesa accesible en móvil y enlaces visibles en escritorio. Conservar la directriz en el README generado incluso con `--no-agents`.
- Mantener los ejemplos mínimos: añadir paquetes, rutas, tokens, estilos y mensajes cuando tengan un consumidor o un propósito de referencia explícito.
- Conservar el formato existente; para código nuevo, dos espacios y comillas simples en TS/JS.
- No usar emojis. Los iconos del ejemplo, cuando hagan falta, deben ser SVG.
- No incluir secretos ni datos personales en ejemplos, documentación, registros o capturas.

## Pruebas y validación

- Priorizar siempre `node:test` con `node:assert/strict` para pruebas unitarias y de integración en la CLI y en los proyectos generados. Cubrir combinaciones de opciones, errores y regresiones. Justificar cualquier otro ejecutor y mantener coherentes los README, las plantillas y los scripts.

- Si Git resuelve a un repositorio padre ajeno o rechaza su propiedad, no cambiar su configuración de confianza ni inicializar un repositorio sin solicitud. Explicar el límite y revisar los archivos directamente.

## Documentación y entrega

- Actualizar el inventario y el flujo de uso en `README.md` cuando cambien.
- Actualizar estas instrucciones si cambia la arquitectura, estructura o forma de trabajar de la biblioteca.
- Aplicar la verificación de [CONTRIBUTING.md](CONTRIBUTING.md). No exigir build para documentación pura; los cambios del ejemplo requieren validación en un destino antes de afirmar que compilan.
- Explicar cambios, comprobaciones realizadas y límites pendientes de ejecución.
- Incluir una recomendación de mensaje de commit conforme a `CONTRIBUTING.md`, limitada a los cambios revisados. Recomendarlo no autoriza realizar el commit ni publicar.
