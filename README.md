# Plantillas de proyectos

Biblioteca personal de documentación, configuraciones y ejemplos para iniciar proyectos con Astro, TypeScript estricto y Tailwind CSS 4.

## Qué puedes hacer

La [CLI @marcvspt/templates-astro](cli/README.md) crea proyectos nuevos y permite aplicar la plantilla a un proyecto Astro existente con confirmación y copia de seguridad. También puedes adoptar los archivos manualmente. La raíz no tiene manifiesto ni lockfile. El paquete de la CLI vive en `cli/` y el manifiesto de ejemplo para la adopción manual en `config/`.

## Cómo empezar

### Inicio con el asistente

Desde la carpeta donde quieras crear el proyecto, con Node 26 o posterior y pnpm 12.31.0, ejecuta en PowerShell:

```powershell
pnpx @marcvspt/templates-astro@latest
```

Elige una carpeta nueva, el modo de renderizado, adaptador, idiomas y características. Usa las flechas para moverte, espacio para marcar o desmarcar y Enter para aceptar. RSS, sitemap y robots son independientes. Puedes revisar primero el resultado con `--dry-run`. No hace falta clonar la biblioteca en cada producto ni ejecutar el asistente oficial además de esta CLI.

La pregunta de View Transitions permite activar un fundido de 160 ms entre páginas con `ClientRouter` de Astro. Por defecto se conserva la navegación del navegador. Consulta [las opciones de la CLI](cli/README.md#transiciones-de-página) y el [prompt para proyectos existentes](docs/view-transitions.md).

Puedes dejar la URL en blanco para usar `https://example.com` hasta que tengas dominio. Si aún no decides el renderizado, pulsa Enter para empezar con `static` y elige «Ninguno» en adaptador. Con i18n, revisa la ruta de cada idioma en el resumen.

Indica dónde alojas el repositorio o introduce su URL para obtener una selección editable. GitHub, GitLab, Gitea y Gogs con Drone disponen de controles independientes de integridad y seguridad, ambos marcados por defecto. Puedes elegir una instancia propia o prescindir de la integración. Consulta los [requisitos por plataforma y cómo exigir los controles antes del despliegue](cli/README.md#repositorio-y-controles-previos-al-despliegue).

Al terminar, el asistente te ofrece elegir skills con AutoSkills de midudev e instalar `security-audit` de Cloudflare por separado. Puedes omitir ambas y [prepararlas después](cli/README.md#skills-del-proyecto-generado).

Consulta los [perfiles y ejemplos](cli/README.md). Para distribuir una nueva versión de `@marcvspt/templates-astro`, sigue la guía para [publicar la CLI manualmente en npm](cli/README.md#publicar-la-cli-manualmente-en-npm). La [landing del paquete](landing/README.md) se desarrolla y despliega por separado en `landing/`.

## Tecnologías y arquitectura

La CLI usa módulos nativos de Node. Combina las fuentes de `config/`, `markdown/` y `src/` con las opciones del perfil y genera un manifiesto por destino. La base manual prerenderiza con Astro y usa Tailwind mediante Vite. El asistente también permite renderizado bajo demanda con adaptador.

## Desarrollo local

Desde la raíz puedes simular la generación sin instalar dependencias. Para mantener la [CLI](cli/README.md#desarrollo-local) o la [landing](landing/README.md#desarrollo-local) usa el directorio de cada producto. Antes del primer arranque revisa [el entorno](#variables-de-entorno).

> [!WARNING]
> **TypeScript 7 y Astro Check.** [`@astrojs/check` 0.9.12](https://registry.npmjs.org/@astrojs/check/0.9.12) aún no admite TypeScript 7. Por eso el perfil predeterminado omite `astro check` en local y en CI. Un build correcto no garantiza la comprobación de tipos de los archivos `.astro`.

## Variables de entorno

| Nombre | Finalidad | Obligatoria | Alcance | Entorno |
| --- | --- | --- | --- | --- |
| `NODE_ENV` | Modo del destino y la landing | Sí | Proceso de servidor | `development`, `test` o `production` según la tarea |
| `SITE_URL` | Origen de la landing | Opcional | Servidor, público | Configuración y build |

En cada proyecto, ya sea generado o adoptado manualmente, verifica que `NODE_ENV` corresponda al entorno. Los flags `DEV_*` son opcionales y la plantilla no activa ninguno. Declara las variables de aplicación en `env.schema` con `envField` de `astro/config` y consúmelas desde `astro:env/server` o `astro:env/client`. Consulta [Variables de entorno](markdown/README.base.md#variables-de-entorno) y el [ejemplo de la landing](landing/README.md#variables-de-entorno).

La CLI y la landing comparten [scripts/public.env](scripts/public.env) para los controles y el empaquetado. Las pruebas de la CLI cargan [scripts/test.env](scripts/test.env). Las rutas empiezan por `../scripts/` desde cada producto. Consulta la [opción de Node.js](https://nodejs.org/api/cli.html#--env-filefile).

Conserva `dev`, `build`, `preview`, `check` y `astro` como comandos nativos de Astro. Todo script personalizado de `package.json` debe empezar con `node --env-file=<ruta>` antes de las demás opciones y del ejecutable, incluso si todavía no necesita variables. Fija la ruta por tarea en el manifiesto. Usa sufijos `:dev` y `:prod` para destinos distintos. Desde la terminal, otros scripts y CI ejecuta `pnpm run <script>` solo con argumentos funcionales. Valida las variables antes de actuar.

Versiona únicamente valores públicos en `scripts/public.env` y datos ficticios en `scripts/test.env` (`NODE_ENV=test`). Crea solo los archivos usados y conserva los alias y patrones de prueba. Si falta el archivo, Node se detiene. Las variables heredadas tienen prioridad. Para credenciales usa un archivo privado ignorado por Git, prepáralo también en CI cuando corresponda y usa `parseEnv` sobre ese archivo sin mezclar `process.env` si necesitas aislamiento. Ni `--env-file` ni `process.loadEnvFile()` garantizan aislamiento.

## Comandos

| Comando | Directorio y finalidad | Requisitos y efectos |
| --- | --- | --- |
| `pnpx @marcvspt/templates-astro@latest` | Carpeta padre, abrir el asistente | Descarga la CLI y permite escribir el destino. |
| `node ./cli/src/index.mjs demo --defaults --dry-run` | Raíz, revisar el plan | Node 26, sin red ni escritura del proyecto. |
| `pnpm run test` | `cli/`, comprobar el generador | Usa memoria y directorios temporales. |
| `pnpm install` | Landing o destino, preparar dependencias | Genera o actualiza el lockfile local. |
| `pnpm run dev` | Landing o destino, desarrollo | Con dependencias, inicia el servidor local. |
| `pnpm run build` | Landing o destino, producción | Compila con el entorno configurado. |
| `pnpm run preview` | Landing o destino, revisión local | Sirve el build si el adaptador lo admite. |
| `pnpm run astro` | Landing o destino, CLI de Astro | Efecto según el subcomando. |
| `pnpm run ci` | `cli/`, `landing/` o destino con integridad | Instalación congelada y fases del manifiesto. |
| `pnpm run security` | Cada producto o destino con seguridad | Auditoría del lockfile y escáneres con Docker. |

### Antes de enviar cambios

Desde la raíz, ejecuta los mismos comandos que [integridad](.github/workflows/ci.yml) y [seguridad](.github/workflows/security.yml) para ambos productos. También puedes entrar en cada carpeta y omitir `--dir`.

```sh
pnpm --dir cli run ci
pnpm --dir landing run ci
pnpm --dir cli run security
pnpm --dir landing run security
```

Integridad instala con `pnpm install --frozen-lockfile`, ejecuta las pruebas del generador en `cli/` y compila el sitio y prueba su HTML en `landing/`. Seguridad audita el lockfile de la carpeta activa y revisa el repositorio completo con Bearer y TruffleHog. Requiere Git inicializado, Docker en ejecución con contenedores Linux y acceso a los registros. Si falla, revisa el paso indicado antes del push. Consulta [los controles por plataforma](cli/README.md#repositorio-y-controles-previos-al-despliegue).

## Organización del proyecto

```text
README.md                 Uso de esta biblioteca y pasos de instalación
AGENTS.md                 Instrucciones para agentes que trabajan aquí
CONTRIBUTING.md           Contribuciones y commits de la biblioteca
cli/                      Asistente, generadores y manifiesto del paquete npm
landing/                  Sitio estático independiente de presentación de la CLI
markdown/                 Plantillas documentales y referencias de preparación
config/                   Configuraciones para copiar o fusionar en el destino
scripts/                  Controles compartidos por la CLI, la landing y los destinos
.github/workflows/        Actions de esta biblioteca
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
| [config/workflows/ci.yml](config/workflows/ci.yml) y [security.yml](config/workflows/security.yml) | Bases opcionales de GitHub Actions. Para adopción manual, copiar las elegidas en `.github/workflows/` junto con sus auxiliares de la fila siguiente. La CLI adapta los controles a cada plataforma. |
| [scripts/ci.mjs](scripts/ci.mjs) y [scripts/security.mjs](scripts/security.mjs) | Copiar también [scripts/public.env](scripts/public.env). Copiar el archivo de cada control elegido en `scripts/` y añadir a los scripts de `package.json` la entrada correspondiente, `"ci": "node --env-file=scripts/public.env scripts/ci.mjs"` o `"security": "node --env-file=scripts/public.env scripts/security.mjs"`. |
| [config/licenses/](config/licenses/) | Textos de [SPDX v3.29.0](https://github.com/spdx/license-list-data/tree/v3.29.0/text) para generar únicamente el `LICENSE` elegido. Para adopción manual copia el texto como `LICENSE`, completa el aviso de titularidad si procede y fija el identificador en el manifiesto. |
| [scripts/legal.mjs](scripts/legal.mjs) y [scripts/public.env](scripts/public.env) | Copiar ambos a `scripts/` para validar la publicación. |
| [src/](src/) | Copiar los archivos necesarios a `src/` del destino. |

Los tres documentos de la raíz describen esta biblioteca y permanecen aquí. El sufijo `.base.md` identifica el material reutilizable.

### Crear un proyecto manualmente

Los comandos siguientes los ejecuta el propietario. Esta sección describe un proyecto nuevo; para uno existente, utiliza el procedimiento de fusión indicado más abajo.

#### 1. Crear el destino

Desde la carpeta que contendrá el nuevo proyecto, ejecuta:

```sh
pnpm create astro@latest
```

Elige una plantilla mínima y la carpeta del producto. La base manual requiere Node **26.0.0 o posterior** y fija `pnpm@12.31.0` en `packageManager`. La opción `allowBuilds` requiere como mínimo pnpm 10.26.0. La CLI usa la versión detectada o la indicada mediante `--pnpm-version`.

Este mínimo corresponde a esa opción de pnpm. No confirma por sí solo la compatibilidad entre Node, Astro, Tailwind y las integraciones. Las decisiones y opciones están en [ALWAYS.base.md](markdown/ALWAYS.base.md).

#### 2. Copiar los archivos

Puedes copiar según la tabla de adopción o usar este bloque de PowerShell. Ejecútalo desde la raíz de esta biblioteca y sustituye `C:/ruta/my-project` por la carpeta del proyecto recién creado.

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

New-Item -ItemType Directory -Force (Join-Path $projectRoot 'scripts') | Out-Null
foreach ($name in @('legal.mjs', 'public.env')) {
  Copy-Item -LiteralPath (Join-Path $templateRoot "scripts/$name") -Destination (Join-Path $projectRoot 'scripts')
}
Copy-Item -LiteralPath (Join-Path $templateRoot 'src') -Destination $projectRoot -Recurse
```

El bloque convierte las referencias entre las tres plantillas a sus nombres finales. Si copias manualmente, realiza también esa conversión. Las carpetas `markdown/` y `config/` de la biblioteca no se copian al producto: sus archivos se seleccionan y se ubican en las rutas de destino indicadas.

#### 3. Adaptar el producto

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

#### 4. Instalar y comprobar

El [manifiesto base](config/package.json) fija las versiones exactas de Astro, TypeScript 7, Tailwind CSS, su plugin Vite y sitemap. Antes de copiarlo comprueba las versiones estables en npm y sus requisitos. La CLI consulta las versiones de las dependencias directas al crear cada destino y las fija en su manifiesto. La simulación usa las referencias locales.

Después de copiar y adaptar el manifiesto, instala desde la raíz del proyecto destino:

```sh
pnpm install
```

El comando instala las versiones directas fijadas y genera o actualiza `pnpm-lock.yaml` para las dependencias transitivas. Conserva ese lockfile en el producto. No ejecutes la instalación desde esta biblioteca ni desde su carpeta `config/`. Los paquetes opcionales y la referencia histórica están en [ALWAYS.base.md](markdown/ALWAYS.base.md).

El manifiesto incluye los scripts `dev`, `build`, `preview`, `astro` y `legal:check`. Después ejecuta desde el destino:

```sh
pnpm run build
pnpm run preview
```

Para continuar el desarrollo, usa `pnpm run dev`. Solicita una URL inexistente y verifica HTTP 404, `noindex` y el regreso al inicio. Revisa portada, navegación, teclado, móvil y escritorio; comprueba también metadatos, canónicas, robots y los archivos de sitemap generados.

El build no sustituye la comprobación de tipos. Si incorporas esa herramienta, configura y documenta su script real; no anuncies pruebas, lint o check que aún no existan.

### Adoptar partes en un proyecto existente

Si acabas de utilizar `pnpm create astro@latest`, puedes [aplicar la plantilla desde el proyecto existente](cli/README.md#aplicar-la-plantilla-a-un-proyecto-astro-existente). El asistente muestra los reemplazos, solicita confirmación explícita y guarda una copia de los archivos afectados antes de sustituirlos. El manifiesto se sustituye completo. Si debes conservar scripts personalizados, utiliza la fusión manual.

Para una fusión manual, no ejecutes el bloque de copia completo. Revisa el manifiesto y las configuraciones reales, compara los archivos necesarios y fusiona sus cambios individualmente. Conserva scripts personalizados, adaptador, versiones, contenido, alias, variables y arquitectura del producto salvo que una migración forme parte de la tarea.

Para migrar pruebas existentes, sigue la [guía de fusión por archivo](markdown/GUIDE.base.md#fusionar-en-un-repositorio-existente). La CLI separa lógica, salida compilada y navegador en `tests/unit/`, `tests/site/` y `tests/e2e/` según el [perfil elegido](cli/README.md#árbol-y-scripts-por-perfil). La base manual incluye también la comprobación previa a publicación. Solo se genera TypeScript 7. Puedes cambiarlo manualmente en el destino.

Para reutilizar solo robots o ampliar el perfil a SSR, consulta [GUIDE.base.md](markdown/GUIDE.base.md) y [ALWAYS.base.md](markdown/ALWAYS.base.md). React, autenticación, correo, datos y RSS son opciones documentadas; no están implementados en el ejemplo.

## Seguridad y privacidad

La base incluye [la página legal](src/pages/legal.astro) y [LegalLinks](src/components/LegalLinks.astro) incluso con `--features none`. Cada portada enlaza su ruta `/legal/` o `/{locale}/legal/` con los fragmentos `#terms`, `#privacy` y `#cookies`. El selector conserva el fragmento con JS. Sin JS el índice sigue accesible. No hay almacenamiento de tema ni gestor de consentimiento por defecto.

Revisa la [matriz de evidencia y bloqueos](docs/legal.md) y la [guía de configuración](markdown/README.base.md#revisión-legal). La landing mantiene su propio aviso. La CI permite desarrollo con borradores. Configura el despliegue del destino para exigir `pnpm run legal:check` antes del build y nunca publiques un borrador.

No incluyas credenciales en los ejemplos, capturas ni registros. La CLI no genera servicios privados.

### Límites de solicitudes

La CLI ofrece `--rate-limit` con un adaptador de servidor. El control corresponde a `rate-limiter-flexible` en la aplicación salvo petición expresa de usar el alojamiento. Consulta la [configuración de la cuota](cli/README.md#límites-de-solicitudes).

### Si el proyecto incorpora Turso

Referencia para una ampliación futura. La biblioteca y los perfiles actuales no incluyen base de datos ni estos scripts. Conserva `db/seed.js` y aplica `db/schemas/NN-nombre.sql` en orden numérico para una base vacía. No renombres archivos privados. Reserva `db:seed:key` para productos que generen claves.

Fragmento de `package.json` para un seed ya implementado

```json
{
  "scripts": {
    "db:seed:dev": "node --env-file=.env.development db/seed.js dev .env.development",
    "db:seed:prod": "node --env-file=.env.production db/seed.js prod .env.production"
  }
}
```

Desde la raíz del producto, el propietario valida localmente configuración e insumos sin crear cliente, conectar ni escribir.

```sh
pnpm run db:seed:dev --dry-run
pnpm run db:seed:prod --dry-run
```

Sin `--dry-run` se aplica el seed. Confirma la identidad de la base por separado, pues el nombre del archivo no la verifica. Elige únicamente la operación autorizada. Debe poder repetirse sin borrar datos ni reiniciar la base.

```sh
pnpm run db:seed:dev
pnpm run db:seed:prod
```

Usa `parseArgs` y `parseEnv` de `node:util`. Usa `node --env-file=.env.development` para desarrollo y `node --env-file=.env.production` para producción. Pasa la misma ruta al seed para leer el archivo y entregar su contenido a `parseEnv`. Para consultar la ayuda sin archivo usa `node db/seed.js --help`. Exige el par destino y archivo del manifiesto, rechaza argumentos desconocidos y un segundo archivo. Lee solo el archivo indicado en un objeto aislado, sin entorno heredado, otros archivos ni valores predeterminados. Antes de crear el cliente valida la lectura, `TURSO_DB_URL` remota con `libsql://` o `https://` sin credenciales incrustadas y `TURSO_DB_TOKEN` no vacío. Evita efectos al importar, cierra el cliente en `finally` y devuelve un código no exitoso ante fallos sin revelar secretos ni errores crudos del proveedor.

Prueba ambos destinos con archivos temporales ficticios y cliente simulado. Cubre rutas con espacios, archivo ausente o ilegible, argumentos extra, variables inválidas, entorno heredado contradictorio, `--help`, `--dry-run`, repetición, fallos y cierre. Comprueba que no haya red ni escrituras reales y que la ayuda y la simulación nunca creen cliente.

## SEO y rastreo

La base manual permite el rastreo en `/robots.txt` y anuncia `/sitemap-index.xml`. El asistente permite [elegir cada recurso por separado](cli/README.md#rss-sitemap-y-robots), incluido RSS.

## Verificación

### Mantenimiento y verificación de la biblioteca

Prioriza `node:test` y `node:assert/strict` para las pruebas unitarias y de integración. Añade casos de error y regresión junto con los cambios de comportamiento. El propietario ejecuta `pnpm run test` desde `cli/` para comprobar el generador en memoria. El resultado esperado es una suite sin fallos. Desde la raíz de la biblioteca, `node ./cli/src/index.mjs demo --defaults --dry-run` muestra la selección y los archivos sin crear `demo/`. La comprobación de cada destino se hace por separado según su README.

Aquí se revisan archivos, enlaces, imports, sintaxis JSON y coherencia documental. La compilación y la revisión visual necesitan un destino configurado. Las versiones del análisis son evidencia histórica, no una combinación instalada y validada en esta biblioteca.

## Despliegue

No hay alojamiento ni despliegue confirmado de esta biblioteca. Sus cambios no actualizan automáticamente proyectos que ya copiaron las plantillas. Consulta el [despliegue de la landing](landing/README.md#despliegue) y la [publicación del paquete](cli/README.md#publicar-la-cli-manualmente-en-npm).

## Solución de problemas

Si la simulación muestra otra versión de pnpm, revisa la detección o fija `--pnpm-version`. Sin versión detectada la simulación usa el mínimo de `allowBuilds`.

## Colaboración

- [AGENTS.md](AGENTS.md) define el contexto y las reglas de trabajo aquí.
- [CONTRIBUTING.md](CONTRIBUTING.md) define la revisión y los mensajes de commit.
- Las reglas del futuro producto se mantienen en `markdown/AGENTS.base.md`; los ejemplos detallados, en `markdown/CONVENTIONS.base.md`.
- Los paquetes y la compatibilidad se documentan en `markdown/ALWAYS.base.md`; el procedimiento de adopción, en `markdown/GUIDE.base.md`.

## Licencia

La biblioteca y la landing comparten la [GNU General Public License, versión 3](LICENSE). La CLI incluye [una copia](cli/LICENSE) en el paquete de npm.

Para el proyecto generado, la CLI permite elegir una licencia SPDX, declarar `UNLICENSED` u omitir la declaración con `none` (opción inicial).
