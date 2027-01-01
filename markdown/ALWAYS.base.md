# Base recurrente de proyectos

Esta referencia reúne decisiones y paquetes de arranque. “Siempre” significa revisar la base, no instalar todas las opciones. Las reglas vigentes del destino están en [AGENTS.base.md](AGENTS.base.md); los ejemplos explicados, en [CONVENTIONS.base.md](CONVENTIONS.base.md).

**Solo preparación:** consultar desde esta biblioteca. Seguir [GUIDE.base.md](GUIDE.base.md) para la copia, adaptación y limpieza del destino.

## Base común

| Decisión | Estándar |
| --- | --- |
| Gestor | pnpm 10.26.0 o posterior para el ejemplo con `allowBuilds`; fijar la versión exacta y conservar lockfile y configuración. |
| Node | `>=26.0.0`, declarado en el manifiesto base. Revisar si un cambio de versiones exige otro requisito. |
| Framework | Astro con TypeScript 7.1.2 estricto por defecto. |
| Estilos | Tailwind CSS 4 con `tailwindcss` y `@tailwindcss/vite`. |
| SEO público | `@astrojs/sitemap`, `site`, canónicas y endpoint `robots.txt.ts`. Es el estándar de esta base para sitios públicos. |
| Dependencias | Versiones exactas en [package.json](../config/package.json). Usar `--save-exact` al añadir paquetes. |
| Identidad y textos | Catálogo en `src/lib/texts.ts`, configuración en `site.ts`, rutas en `navigation.ts` y enlaces en `links.ts`. |
| Imports | Alias por carpeta, extensiones reales e importación del archivo concreto. |
| Documentación definitiva | `README.md`, `CONTRIBUTING.md` y `AGENTS.md`. |

Los proyectos privados o sin contenido indexable deben definir su política de SEO antes de copiar el endpoint público de ejemplo.

## Comandos de arranque

**Los ejecuta el propietario desde la raíz del proyecto destino.** Aquí no se ha instalado ni ejecutado ningún proyecto.

Para crear uno nuevo, desde el directorio que contendrá su carpeta:

```sh
pnpm create astro@latest
```

El asistente determina la versión inicial. Antes de añadir paquetes, confirmar requisitos de Node y compatibilidad entre Astro, integraciones y adaptador. No aplicar versiones de esta biblioteca automáticamente a un proyecto con otro major.

Para un proyecto nuevo, copia y adapta primero el [manifiesto base](../config/package.json) y las configuraciones según [GUIDE.base.md](GUIDE.base.md). Después, desde la raíz del destino:

```sh
pnpm install
```

El manifiesto fija las versiones directas de la base actual; pnpm genera el lockfile para resolver y conservar las transitivas. Antes de adoptar, comprobar en npm la versión estable de cada dependencia directa y revisar sus requisitos. La CLI realiza la consulta al crear un proyecto. Solo se genera TypeScript 7.

La combinación observada en el análisis original del **14 de octubre de 2026** es distinta de la del manifiesto actual. Solo para reproducir aquella referencia histórica, usar en su lugar:

```sh
pnpm add --save-exact astro@7.3.5 tailwindcss@4.3.3 @tailwindcss/vite@4.3.3 @astrojs/sitemap@3.7.4
```

Es una fotografía de tus repositorios, no una afirmación de que esas versiones seguirán siendo las apropiadas para futuros proyectos. No ejecutar ambos comandos para una misma instalación.

Antes de instalar, copiar y adaptar [astro.config.mjs](../config/astro.config.mjs), [tsconfig.json](../config/tsconfig.json), [src/styles/global.css](../src/styles/global.css) y los módulos de ejemplo de [src/](../src/). Las configuraciones de `config/` se ubican en la raíz del destino; no conservar allí la carpeta contenedora de esta biblioteca. Importar el CSS desde el layout.

## Paquetes según la necesidad

Los comandos sin versión explícita requieren revisar compatibilidad al ejecutarlos; para reproducir un proyecto existente, usar sus versiones exactas.

| Necesidad | Paquetes y comando | Configuración adicional |
| --- | --- | --- |
| Sitio estático | Ningún adaptador obligatorio en la base genérica. | `output: 'static'`. Añadir adaptador si el proveedor o una capacidad lo requiere. |
| SSR en Netlify | `pnpm add --save-exact @astrojs/netlify` | `output: 'server'` y `adapter: netlify()`. |
| SSR en Node propio | `pnpm add --save-exact @astrojs/node` | `output: 'server'` y `adapter: node({ mode: 'standalone' })`; documentar inicio de producción. |
| Islas React | `pnpm add --save-exact @astrojs/react react react-dom` | Registrar `react()` en integraciones. |
| Comprobación de tipos | Revisar primero los requisitos de `@astrojs/check`. La CLI conserva TypeScript 7 en todos los perfiles. | Omitir `astro check` con TypeScript 7. Consultar las [excepciones de compatibilidad](../cli/README.md). |
| Pruebas unitarias y de integración | Priorizar [`node:test`](https://nodejs.org/docs/latest-v26.x/api/test.html) y `node:assert/strict`, incluidos en Node. | Con pruebas unitarias en `tests/unit/`, configurar `node --env-file=scripts/test.env --test "tests/unit/**/*.test.mjs"` como script `test`. Si existe integración local, añade su [patrón específico](CONVENTIONS.base.md#estructura-de-carpetas). Reservar otros ejecutores para necesidades específicas. |
| Vitest | Elegirlo explícitamente como alternativa para lógica. | Limitar `include` a `tests/unit/**/*.test.ts` y ampliar solo con integración real. |
| Navegador | Playwright y Chromium si se necesitan. | Separar `test:e2e` de la comprobación de salida `test:site`. |
| Lint y formato | ESLint y Prettier son independientes. | Usar `lint` y `format:check` para lectura. Reservar `lint:fix` y `format` para cambios locales. |
| Tipos React | `pnpm add -D --save-exact @types/react @types/react-dom` | Añadir `jsx: 'react-jsx'` y `jsxImportSource: 'react'` a `compilerOptions`. |
| Markdown con estilos de lectura | `pnpm add -D --save-exact @tailwindcss/typography` | `@plugin '@tailwindcss/typography';` en CSS y clases `prose` en el consumidor. |
| RSS con contenido público periódico | `pnpm add --save-exact @astrojs/rss` | Implementar `src/pages/rss.xml.ts`; no se registra como integración `rss()` en Astro. |
| SVG como componentes React | `pnpm add -D --save-exact vite-plugin-svgr` | Registrar el plugin, sus tipos e importar `.svg?react`. SVG en Astro no requiere este plugin. |
| Correo SMTP | `pnpm add --save-exact nodemailer` y `pnpm add -D --save-exact @types/nodemailer` | Transporte solo en servidor y variables secretas. |
| Límites de solicitudes | `pnpm add --save-exact rate-limiter-flexible` | Aplicar en la aplicación salvo petición explícita de usar el alojamiento. Definir identidad, cuota, ventana y respuesta 429 con `Retry-After`. La memoria es por instancia. |
| Autenticación con Clerk | `pnpm add --save-exact @clerk/astro` | Integración, middleware, variables y rutas protegidas. Añadir `@clerk/localizations` si se usan traducciones. |
| Turso/libSQL | `pnpm add --save-exact @libsql/client` | Cliente de servidor y repositorios con autorización y SQL parametrizado. Consulta el [contrato opcional](../README.md#si-el-proyecto-incorpora-turso). |
| Markdown progresivo de IA | `pnpm add --save-exact streamdown` | Solo para un flujo que lo necesite, como CyberThreat AI. |

No instalar React para una landing que se resuelve con Astro y scripts nativos, ni RSS para un sitio sin feed. No copiar Clerk, Turso, correo o streaming a todos los proyectos.

## Manifiesto base

[config/package.json](../config/package.json) es la fuente de verdad de los paquetes y scripts de la base. Contiene:

- `type: module`, nombre genérico, versión `0.0.0` y `private: true`.
- Node `>=26.0.0` y `packageManager` fijado en `pnpm@12.31.0`.
- Scripts `dev`, `build`, `preview` y `astro`.
- Astro, Tailwind CSS, su plugin Vite y sitemap con versiones exactas.

La base manual y la simulación de la [CLI](../cli/README.md#validación-y-distribución) comparten la misma versión de referencia de Astro. La creación consulta las versiones estables y guarda números exactos en el destino.

Adapta la identidad al producto y ajusta `packageManager` si eliges otra versión de pnpm distinta de `pnpm@12.31.0`. En un proyecto existente, fusiona los cambios sin reemplazar sus scripts, dependencias o configuración. Las librerías opcionales de la tabla anterior no forman parte del manifiesto base.

`allowBuilds` está disponible desde pnpm 10.26.0 y autoriza o deniega scripts de dependencias. El ejemplo de [pnpm-workspace.yaml](../config/pnpm-workspace.yaml) incluye `esbuild` y `sharp`; conservar únicamente las entradas necesarias para las dependencias elegidas. No combinar esa configuración con listas antiguas de permisos ni permitir todos los scripts por defecto. Referencia: [allowBuilds en pnpm 10](https://pnpm.io/10.x/settings#allowbuilds).

No añadir scripts ficticios de `test`, `lint` o `check`. Si se incorporan herramientas de comprobación, configurarlas y documentarlas antes de anunciar sus comandos. `astro build` no sustituye una comprobación de tipos dedicada. La opción de `@astrojs/check` y TypeScript de la tabla requiere instalación y un script real antes de documentar `pnpm run check`. Referencia: [comprobación de tipos en Astro](https://docs.astro.build/en/guides/typescript/#type-checking).

## Transiciones de página opcionales

La base manual conserva navegación nativa. Con `--view-transitions` la CLI añade `ClientRouter` y `fade` de `astro:transitions` sin dependencias adicionales. Usa `fallback="swap"`, un fundido de 160 ms en `html` y `prefetch: false`. Revisa los [eventos de navegación](https://docs.astro.build/en/guides/view-transitions/) y el movimiento reducido.

## Elección de renderizado y SEO

- Resolver contenido independiente de la petición durante el build.
- Usar SSR para sesión, permisos, datos actuales por petición o personalización. En salida `server`, declarar `prerender = true` en las rutas públicas que deban generarse durante el build.
- Para `@astrojs/sitemap`, comprobar rutas públicas reales y cobertura de rutas dinámicas SSR; añadir `customPages` o un sitemap propio registrado cuando proceda. Referencia: [integración oficial de sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/).
- El template de robots permite rastreo y publica el índice. No representa una política de staging ni restringe acceso privado.
- En staging que deba quedar fuera de buscadores, definir `noindex` mediante metadatos o cabecera y, si corresponde, protección de acceso. No considerar `Disallow` como autenticación o garantía de desindexación.
- Si se elige Netlify, conservar `.netlify/` entre las salidas ignoradas; la plantilla de `.gitignore` ya lo contempla.
- El ejemplo asume despliegue en `/`. Si se usa `base` para un subdirectorio, adaptar conjuntamente enlaces, navegación, sitemap y robots; no copiar URL raíz sin revisarlas.

## Registro del proyecto destino

Usar esta tabla durante la preparación y trasladar sus decisiones al `README.md`, `AGENTS.md` y la configuración antes de eliminar la copia de este archivo del proyecto destino:

| Decisión | Valor |
| --- | --- |
| Nombre y fecha de adopción | {{PROJECT_AND_DATE}} |
| Node y versión exacta de pnpm | {{NODE_AND_PNPM}} |
| Versión de Astro y Tailwind | {{ASTRO_AND_TAILWIND}} |
| Perfil y adaptador | {{STATIC_OR_SERVER_ADAPTER}} |
| Despliegue y dominio confirmados | {{HOSTING_AND_DOMAIN}} |
| Paquetes opcionales elegidos y motivo | {{OPTIONAL_PACKAGES_AND_REASON}} |
| Un idioma o diccionarios i18n | {{TEXT_STRATEGY}} |
| Tema único o varios temas | {{THEME_STRATEGY}} |
| Colecciones, sitemap dinámico y RSS | {{PUBLIC_CONTENT_STRATEGY}} |
| Scripts reales de verificación | {{VALIDATION_SCRIPTS}} |


### Avisos legales

El aviso legal es parte de la base sin dependencias adicionales. El tema usa CSS y el límite opcional cuenta IP por instancia. Revisa ambos al elegir capacidades. Consulta [la revisión legal](README.base.md#revisión-legal).
