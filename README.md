# Plantillas de proyectos

Biblioteca personal de documentación, configuraciones y ejemplos para iniciar proyectos con Astro, TypeScript estricto y Tailwind CSS 4.

Esta biblioteca no tiene un manifiesto en la raíz, lockfile, dependencias instaladas ni scripts propios de desarrollo, build o pruebas. Incluye una plantilla de `package.json` en `config/`; sus scripts e instalaciones corresponden al proyecto destino.

## Organización

```text
README.md                 Uso de esta biblioteca y pasos de instalación
AGENTS.md                 Instrucciones para agentes que trabajan aquí
CONTRIBUTING.md           Contribuciones y commits de la biblioteca
markdown/                 Plantillas documentales y referencias de preparación
config/                   Configuraciones para copiar o fusionar en el destino
src/                      Código y estilos de ejemplo
```

Los nombres de archivo están en inglés. El contenido documental, los textos propios del ejemplo y los mensajes de commit están en español.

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
| [src/](src/) | Copiar los archivos necesarios a `src/` del destino. |

Los tres documentos de la raíz describen esta biblioteca y permanecen aquí. El sufijo `.base.md` identifica el material reutilizable.

## Crear un proyecto

Los comandos siguientes los ejecuta el propietario. Esta sección describe un proyecto nuevo; para uno existente, utiliza el procedimiento de fusión indicado más abajo.

### 1. Crear el destino

Desde la carpeta que contendrá el nuevo proyecto, ejecuta:

```sh
pnpm create astro@latest
```

Elige una plantilla mínima y la carpeta del producto. El manifiesto de esta biblioteca declara Node **24.0.0 o posterior** y pnpm **10.26.0 o posterior**; el mínimo de pnpm corresponde a `allowBuilds`. Antes de instalar, fija la versión exacta de pnpm elegida en `packageManager` del `package.json` del destino.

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

- Completa los campos `{{...}}` de los documentos y `src/lib/texts.ts`.
- Adapta `name`, `version` y `description` de `package.json`; conserva `private: true` si no vas a publicar el proyecto como paquete. Fija `packageManager` con la versión exacta de pnpm elegida.
- Sustituye `site` en `astro.config.mjs` y cambia o elimina el enlace ficticio de `src/lib/links.ts`.
- Ajusta identidad, configuración regional, navegación y paleta.
- Conserva únicamente capacidades, rutas y scripts implementados. El ejemplo asume un sitio público en la raíz `/`.
- Completa el contexto de `AGENTS.md`; retira su sección de preparación y las notas de edición de los tres documentos.
- No conserves archivos `*.base.md` ni referencias a la biblioteca en el producto definitivo.

La comprobación completa de adopción está en [GUIDE.base.md](markdown/GUIDE.base.md).

### 4. Instalar y comprobar

El [manifiesto base](config/package.json) incluye Astro `7.4.2`, Tailwind CSS y su plugin Vite `4.3.3`, y sitemap `3.7.4`. Las versiones se tomaron de los manifiestos locales de CyberEvents, CyberThreat, el sitio personal y Open PRP al preparar esta plantilla; no se ejecutó un build de esta combinación aquí.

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

Para continuar el desarrollo, usa `pnpm run dev`. Revisa portada, 404, navegación, teclado, móvil y escritorio; comprueba también metadatos, canónicas, robots y los archivos de sitemap generados.

El build no sustituye la comprobación de tipos. Si incorporas esa herramienta, configura y documenta su script real; no anuncies pruebas, lint o check que aún no existan.

## Adoptar partes en un proyecto existente

No ejecutes el bloque de copia completo. Revisa el manifiesto y las configuraciones reales, compara los archivos necesarios y fusiona sus cambios individualmente. Conserva adaptador, versiones, contenido, alias, variables y arquitectura del producto salvo que una migración forme parte de la tarea.

Para reutilizar solo robots o ampliar el perfil a SSR, consulta [GUIDE.base.md](markdown/GUIDE.base.md) y [ALWAYS.base.md](markdown/ALWAYS.base.md). React, autenticación, correo, datos y RSS son opciones documentadas; no están implementados en el ejemplo.

## Mantenimiento y verificación de la biblioteca

- [AGENTS.md](AGENTS.md) define el contexto y las reglas de trabajo aquí.
- [CONTRIBUTING.md](CONTRIBUTING.md) define la revisión y los mensajes de commit.
- Las reglas del futuro producto se mantienen en `markdown/AGENTS.base.md`; los ejemplos detallados, en `markdown/CONVENTIONS.base.md`.
- Los paquetes y la compatibilidad se documentan en `markdown/ALWAYS.base.md`; el procedimiento de adopción, en `markdown/GUIDE.base.md`.

Aquí se revisan archivos, enlaces, imports, sintaxis JSON y coherencia documental. La compilación y la revisión visual necesitan un destino configurado. Las versiones del análisis son evidencia histórica, no una combinación instalada y validada en esta biblioteca.

No hay alojamiento ni despliegue confirmado de esta biblioteca. Sus cambios no actualizan automáticamente proyectos que ya copiaron las plantillas.

## Licencia

La biblioteca no incluye un archivo de licencia. El propietario debe elegir explícitamente la licencia del producto destino; las licencias citadas en el análisis no se heredan.
