# Plantillas de proyectos

Biblioteca personal de documentación, configuraciones y ejemplos para iniciar proyectos con Astro, TypeScript estricto y Tailwind CSS 4.

La [CLI @marcvspt/templates-astro](cli/README.md) crea proyectos nuevos y permite aplicar la plantilla a un proyecto Astro existente con confirmación y copia de seguridad. También puedes adoptar los archivos manualmente. La raíz no tiene manifiesto ni lockfile. El paquete de la CLI vive en `cli/` y el manifiesto de ejemplo para la adopción manual en `config/`.

> [!WARNING]
> **TypeScript 7 y Astro Check.** [`@astrojs/check` 0.9.12](https://registry.npmjs.org/@astrojs/check/0.9.12) aún no admite TypeScript 7. Por eso el perfil predeterminado omite `astro check` en local y en CI. Un build correcto no garantiza la comprobación de tipos de los archivos `.astro`.

## Inicio con el asistente

Desde la carpeta donde quieras crear el proyecto, con Node 26 o posterior y pnpm 12.31.0, ejecuta en PowerShell:

```powershell
pnpx @marcvspt/templates-astro@latest
```

Elige una carpeta nueva, el modo de renderizado, adaptador, idiomas y características. Usa las flechas para moverte, espacio para marcar o desmarcar y Enter para aceptar. RSS, sitemap y robots son independientes. Puedes revisar primero el resultado con `--dry-run`. No hace falta clonar la biblioteca en cada producto ni ejecutar el asistente oficial además de esta CLI.

Puedes dejar la URL en blanco para usar `https://example.com` hasta que tengas dominio. Si aún no decides el renderizado, pulsa Enter para empezar con `static` y elige «Ninguno» en adaptador. Con i18n, revisa la ruta de cada idioma en el resumen.

Indica dónde alojas el repositorio o introduce su URL para obtener una selección editable. GitHub, GitLab, Gitea y Gogs con Drone disponen de controles independientes de integridad y seguridad, ambos marcados por defecto. Puedes elegir una instancia propia o prescindir de la integración. Consulta los [requisitos por plataforma y cómo exigir los controles antes del despliegue](cli/README.md#repositorio-y-controles-previos-al-despliegue).

Al terminar, el asistente te ofrece elegir skills con AutoSkills de midudev e instalar `security-audit` de Cloudflare por separado. Puedes omitir ambas y [prepararlas después](cli/README.md#skills-del-proyecto-generado).

Consulta los [perfiles y ejemplos](cli/README.md). Para distribuir una nueva versión de `@marcvspt/templates-astro`, sigue la guía para [publicar la CLI manualmente en npm](cli/README.md#publicar-la-cli-manualmente-en-npm). La [landing del paquete](landing/README.md) se desarrolla y despliega por separado en `landing/`.

En cada proyecto, ya sea generado o adoptado manualmente, verifica que `NODE_ENV` corresponda al entorno. Los flags `DEV_*` son opcionales y la plantilla no activa ninguno. Declara las variables de aplicación en `env.schema` con `envField` de `astro/config` y consúmelas desde `astro:env/server` o `astro:env/client`. Consulta [Variables de entorno](markdown/README.base.md#variables-de-entorno) y el [ejemplo de la landing](landing/README.md#variables-de-entorno).

La CLI y los scripts independientes usan las [API nativas de Node.js](https://nodejs.org/api/environment_variables.html) para gestionar el entorno. Si necesitan cargar un archivo, usa `--env-file` o `process.loadEnvFile()`.

## Organización

```text
README.md                 Uso de esta biblioteca y pasos de instalación
AGENTS.md                 Instrucciones para agentes que trabajan aquí
CONTRIBUTING.md           Contribuciones y commits de la biblioteca
cli/                      Asistente, generadores y manifiesto del paquete npm
landing/                  Sitio estático independiente de presentación de la CLI
markdown/                 Plantillas documentales y referencias de preparación
config/                   Configuraciones para copiar o fusionar en el destino
src/                      Código y estilos de ejemplo
```

Los nombres de páginas y archivos deben estar siempre en inglés. El contenido documental, los textos propios del ejemplo y los mensajes de commit están en español.

| Origen | Uso o destino |
| --- | --- |
| [markdown/README.base.md](markdown/README.base.md) | Copiar como `README.md` del producto. |
| [markdown/AGENTS.base.md](markdown/AGENTS.base.md) | Copiar como `AGENTS.md` del producto. |
| [markdown/CONTRIBUTING.base.md](markdown/CONTRIBUTING.base.md) | Copiar como `CONTRIBUTING.md` del producto. |
| [markdown/GUIDE.base.md](markdown/GUIDE.base.md) | Consultar el procedimiento de adopción y su comprobación final. |
| [markdown/ALWAYS.base.md](markdown/ALWAYS.base.md) | Elegir paquetes, perfiles de renderizado y requisitos. |
| [markdown/CONVENTIONS.base.md](markdown/CONVENTIONS.base.md) | Consultar ejemplos de convenciones técnicas. |
| [markdown/ANALYSIS.base.md](markdown/ANALYSIS.base.md) | Consultar la evidencia histórica de los proyectos de origen. |
| [config/package.json](config/package.json) | Copiar o fusionar como `package.json` en la raíz del destino. |
| [config/astro.config.mjs](config/astro.config.mjs) | Copiar como `astro.config.mjs` en la raíz del destino. |
| [config/tsconfig.json](config/tsconfig.json) | Copiar como `tsconfig.json` en la raíz del destino. |
| [config/pnpm-workspace.yaml](config/pnpm-workspace.yaml) | Copiar como `pnpm-workspace.yaml` en la raíz del destino. |
| [config/.gitignore](config/.gitignore) | Copiar o fusionar como `.gitignore` en la raíz del destino. |
| [config/workflows/ci.yml](config/workflows/ci.yml) y [security.yml](config/workflows/security.yml) | Bases opcionales de GitHub Actions. Para adopción manual, copiar las elegidas en `.github/workflows/` y ajustar los scripts. La CLI adapta los controles a cada plataforma. |
| [config/licenses/](config/licenses/) | Textos de [SPDX v3.29.0](https://github.com/spdx/license-list-data/tree/v3.29.0/text) para generar únicamente el `LICENSE` elegido. Para adopción manual copia el texto como `LICENSE`, completa el aviso de titularidad si procede y fija el identificador en el manifiesto. |
| [src/](src/) | Copiar los archivos necesarios a `src/` del destino. |

Los tres documentos de la raíz describen esta biblioteca y permanecen aquí. El sufijo `.base.md` identifica el material reutilizable.

## Crear un proyecto manualmente

Los comandos siguientes los ejecuta el propietario. Esta sección describe un proyecto nuevo; para uno existente, utiliza el procedimiento de fusión indicado más abajo.

### 1. Crear el destino

Desde la carpeta que contendrá el nuevo proyecto, ejecuta:

```sh
pnpm create astro@latest
```

Elige una plantilla mínima y la carpeta del producto. La base manual requiere Node **26.0.0 o posterior** y fija `pnpm@12.31.0` en `packageManager`. La opción `allowBuilds` requiere como mínimo pnpm 10.26.0. La CLI usa la versión detectada o la indicada mediante `--pnpm-version`.

Este mínimo corresponde a esa opción de pnpm. No confirma por sí solo la compatibilidad entre Node, Astro, Tailwind y las integraciones. Las decisiones y opciones están en [ALWAYS.base.md](markdown/ALWAYS.base.md).

### 2. Copiar los archivos

Puedes copiar según la tabla anterior o usar este bloque de PowerShell. Ejecútalo desde la raíz de esta biblioteca y sustituye `C:/ruta/my-project` por la carpeta del proyecto recién creado.

**El bloque escribe los tres documentos, las cinco configuraciones, incluido `package.json`, y los ejemplos de `src/`; sustituye archivos del mismo nombre. Úsalo en un destino nuevo y revisa antes cualquier archivo que hayas editado allí.**

```powershell
$templateRoot = (Get-Location).Path
$projectRoot = 'C:/ruta/my-project'

if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'package.json'))) {
  throw 'Crea primero el proyecto Astro y corrige la ruta del destino.'
}

foreach ($name in @('README', 'AGENTS', 'CONTRIBUTING')) {
  $sourcePath = Join-Path $templateRoot "markdown/$name.base.md"
  $content = Get-Content -LiteralPath $sourcePath -Raw
  foreach ($reference in @('README', 'AGENTS', 'CONTRIBUTING')) {
    $content = $content.Replace("$reference.base.md", "$reference.md")
  }
  Set-Content -LiteralPath (Join-Path $projectRoot "$name.md") -Value $content -Encoding utf8
}

foreach ($name in @('package.json', 'astro.config.mjs', 'tsconfig.json', 'pnpm-workspace.yaml', '.gitignore')) {
  Copy-Item -LiteralPath (Join-Path $templateRoot "config/$name") -Destination (Join-Path $projectRoot $name)
}

Copy-Item -LiteralPath (Join-Path $templateRoot 'src') -Destination $projectRoot -Recurse
```

El bloque convierte las referencias entre las tres plantillas a sus nombres finales. Si copias manualmente, realiza también esa conversión. Las carpetas `markdown/` y `config/` de la biblioteca no se copian al producto: sus archivos se seleccionan y se ubican en las rutas de destino indicadas.

### 3. Adaptar el producto

- Desde la raíz del proyecto nuevo, ejecuta `pnpx autoskills` y comprueba que incluya `security-audit` de Cloudflare. Sigue «Skills del proyecto» del README del destino tanto si usas la CLI como si copias las plantillas manualmente.
- Completa los campos `{{...}}` de los documentos y `src/lib/texts.ts`.
- Adapta `name`, `version` y `description` de `package.json`; conserva `private: true` si no vas a publicar el proyecto como paquete. Fija `packageManager` con la versión exacta de pnpm elegida.
- Sustituye `site` en `astro.config.mjs` y cambia o elimina el enlace ficticio de `src/lib/links.ts`.
- Adapta el [aviso de licencia del pie de página](markdown/README.base.md#licencia-en-el-pie-de-página). Si eliges una licencia SPDX, enlaza su nombre completo al texto público de `LICENSE`. La plantilla requiere configurar este enlace en el destino.
- Ajusta identidad, configuración regional, navegación y paleta. Conserva siempre [la página 404](src/pages/404.astro) y adapta su mensaje y enlace de regreso al producto. La CLI también la incluye con `--features none`.
- Conserva únicamente capacidades, rutas y scripts implementados. El ejemplo asume un sitio público en la raíz `/`.
- Completa el contexto de `AGENTS.md`; retira su sección de preparación y las notas de edición de los tres documentos.
- No conserves archivos `*.base.md` ni referencias a la biblioteca en el producto definitivo.

La comprobación completa de adopción está en [GUIDE.base.md](markdown/GUIDE.base.md).

### 4. Instalar y comprobar

El [manifiesto base](config/package.json) fija Astro `7.5.4`, TypeScript `7.1.2`, Tailwind CSS y su plugin Vite `4.3.5` y sitemap `3.7.8`. Antes de copiarlo comprueba las versiones estables en npm y sus requisitos. La CLI consulta las versiones de las dependencias directas al crear cada destino y las fija en su manifiesto. La simulación usa las referencias locales.

Después de copiar y adaptar el manifiesto, instala desde la raíz del proyecto destino:

```sh
pnpm install
```

El comando instala las versiones directas fijadas y genera o actualiza `pnpm-lock.yaml` para las dependencias transitivas. Conserva ese lockfile en el producto. No ejecutes la instalación desde esta biblioteca ni desde su carpeta `config/`. Los paquetes opcionales y la referencia histórica están en [ALWAYS.base.md](markdown/ALWAYS.base.md).

El manifiesto incluye los scripts `dev`, `build`, `preview` y `astro`. Después ejecuta desde el destino:

```sh
pnpm run build
pnpm run preview
```

Para continuar el desarrollo, usa `pnpm run dev`. Solicita una URL inexistente y verifica HTTP 404, `noindex` y el regreso al inicio. Revisa portada, navegación, teclado, móvil y escritorio; comprueba también metadatos, canónicas, robots y los archivos de sitemap generados.

El build no sustituye la comprobación de tipos. Si incorporas esa herramienta, configura y documenta su script real; no anuncies pruebas, lint o check que aún no existan.

## Adoptar partes en un proyecto existente

Si acabas de utilizar `pnpm create astro@latest`, puedes [aplicar la plantilla desde el proyecto existente](cli/README.md#aplicar-la-plantilla-a-un-proyecto-astro-existente). El asistente muestra los reemplazos, solicita confirmación explícita y guarda una copia de los archivos afectados antes de sustituirlos. El manifiesto se sustituye completo.

Para una fusión manual, no ejecutes el bloque de copia completo. Revisa el manifiesto y las configuraciones reales, compara los archivos necesarios y fusiona sus cambios individualmente. Conserva adaptador, versiones, contenido, alias, variables y arquitectura del producto salvo que una migración forme parte de la tarea.

Para migrar pruebas existentes, sigue la [guía de fusión por archivo](markdown/GUIDE.base.md#fusionar-en-un-repositorio-existente). La CLI separa lógica, salida compilada y navegador en `tests/unit/`, `tests/site/` y `tests/e2e/` según el [perfil elegido](cli/README.md#árbol-y-scripts-por-perfil). La base manual mantiene sus cuatro scripts. Solo se genera TypeScript 7. Puedes cambiarlo manualmente en el destino.

Para reutilizar solo robots o ampliar el perfil a SSR, consulta [GUIDE.base.md](markdown/GUIDE.base.md) y [ALWAYS.base.md](markdown/ALWAYS.base.md). React, autenticación, correo, datos y RSS son opciones documentadas; no están implementados en el ejemplo.

## Mantenimiento y verificación de la biblioteca

Prioriza `node:test` y `node:assert/strict` para las pruebas unitarias y de integración. Añade casos de error y regresión junto con los cambios de comportamiento. El propietario ejecuta `pnpm run test` desde `cli/` para comprobar el generador en memoria. El resultado esperado es una suite sin fallos. Desde la raíz de la biblioteca, `node ./cli/src/index.mjs demo --defaults --dry-run` muestra la selección y los archivos sin crear `demo/`. La comprobación de cada destino se hace por separado según su README.

- [AGENTS.md](AGENTS.md) define el contexto y las reglas de trabajo aquí.
- [CONTRIBUTING.md](CONTRIBUTING.md) define la revisión y los mensajes de commit.
- Las reglas del futuro producto se mantienen en `markdown/AGENTS.base.md`; los ejemplos detallados, en `markdown/CONVENTIONS.base.md`.
- Los paquetes y la compatibilidad se documentan en `markdown/ALWAYS.base.md`; el procedimiento de adopción, en `markdown/GUIDE.base.md`.

Aquí se revisan archivos, enlaces, imports, sintaxis JSON y coherencia documental. La compilación y la revisión visual necesitan un destino configurado. Las versiones del análisis son evidencia histórica, no una combinación instalada y validada en esta biblioteca.

No hay alojamiento ni despliegue confirmado de esta biblioteca. Sus cambios no actualizan automáticamente proyectos que ya copiaron las plantillas.

## Licencia

La biblioteca y la landing comparten la [GNU General Public License, versión 3](LICENSE). La CLI incluye [una copia](cli/LICENSE) en el paquete de npm.

Para el proyecto generado, la CLI permite elegir una licencia SPDX, declarar `UNLICENSED` u omitir la declaración con `none` (opción inicial).

## Límites de solicitudes

La CLI ofrece `--rate-limit` con un adaptador de servidor. El control corresponde a `rate-limiter-flexible` en la aplicación salvo petición expresa de usar el alojamiento. Consulta la [configuración de la cuota](cli/README.md#límites-de-solicitudes).
