# @marcvspt/templates-astro

Generador de proyectos Astro en español. Consulta el [paquete en npm](https://www.npmjs.com/package/@marcvspt/templates-astro) o la [biblioteca](../README.md).

## Qué puedes hacer

Crea un sitio estático o de servidor, selecciona idiomas, herramientas y controles de CI o aplica una plantilla a un proyecto existente con copia de seguridad.

## Cómo empezar

Para usar el código local, ejecuta desde la carpeta que contiene el repositorio:

```powershell
node ./templates-astro/cli/src/index.mjs
node ./templates-astro/cli/src/index.mjs my-blog --defaults --features rss,sitemap,robots --dry-run
```

Para usar la versión publicada en npm, ejecuta:

```sh
pnpx @marcvspt/templates-astro@latest
```

Para crear un proyecto nuevo indica una carpeta en minúsculas y con guiones. Si estás dentro de un proyecto Astro, puedes aplicar la plantilla en esa misma carpeta. Usa las flechas, espacio para marcar casillas, Enter para confirmar y Esc para cancelar. Define `NO_COLOR=1` si prefieres texto sin color.

### Transiciones de página

Tras elegir características, el asistente pregunta si quieres activar [View Transitions de Astro](https://docs.astro.build/en/guides/view-transitions/). La respuesta inicial es «No», también con `--defaults`. Para simular desde la raíz de esta biblioteca usa `node ./cli/src/index.mjs demo --defaults --view-transitions --dry-run`. La opción funciona incluso con `--features none`.

El layout incorpora un único `ClientRouter` con `fallback="swap"` y un fundido de 160 ms. La configuración desactiva la precarga automática. Sin soporte de la API o con movimiento reducido se omite la animación. Sin JavaScript se mantienen los enlaces normales. Revisa los scripts que dependen del DOM y el historial antes de integrar esta opción en un sitio existente.

### Aplicar la plantilla a un proyecto Astro existente

Si ya ejecutaste `pnpm create astro@latest`, entra en la carpeta creada. El asistente comprueba que exista `src/pages/` y detecta `astro` en `dependencies` o `devDependencies` del `package.json` local. Puedes omitir el nombre o usar `.`. Desde la carpeta padre también puedes indicar el nombre del destino.

Mientras trabajes con una copia local de la biblioteca junto al proyecto, ejecuta desde la raíz del proyecto Astro en PowerShell:

```powershell
node ../templates-astro/cli/src/index.mjs . --defaults --dry-run
node ../templates-astro/cli/src/index.mjs .
```

Ejecuta `pnpx @marcvspt/templates-astro@latest` desde el proyecto. Si prefieres crear un proyecto nuevo dentro de esa carpeta, proporciona otro nombre.

1. Revisa la lista de archivos que se crearán, conservarán o reemplazarán. La simulación usa las versiones locales y no escribe nada.
2. Al escribir, elige **Sí** para autorizar la sustitución. **No** está seleccionado inicialmente. Enter en esa opción o Esc cancela sin escribir. Incluso con `--defaults` se requiere una terminal interactiva para sobrescribir.
3. El asistente copia los originales afectados en una carpeta hermana `nombre-backup-XXXXXX/` y registra las acciones en `changes.json`. Reemplaza archivos completos, incluido `package.json`. Los scripts y dependencias personalizados de ese archivo pueden perderse en el destino. No fusiona contenidos ni borra archivos ajenos al plan.
4. Revisa el diff, los archivos propios y posibles rutas duplicadas antes de ejecutar `pnpm install`. Se conservan Git y el lockfile existente. Las opciones `--git` y `--install` se reservan para carpetas nuevas. Si hay una interrupción durante la escritura, revisa la lista, restaura los originales desde la copia y comprueba qué archivos nuevos llegaron a crearse.

Para proyectos personalizados conviene [fusionar los cambios por archivo](../markdown/GUIDE.base.md#fusionar-en-un-repositorio-existente). Si tu proyecto usa otra carpeta de páginas, opta por la fusión manual. El asistente rechaza carpetas sin Astro y enlaces simbólicos en las rutas que va a escribir.

## Tecnologías y arquitectura

La CLI combina las bases con las opciones del perfil, valida versiones en npm al crear y ordena el manifiesto después de seleccionar scripts y flujos.

## Desarrollo local

La CLI requiere Node 26 o posterior y fija `pnpm@12.31.0` para su desarrollo. Los destinos usan Node 26 o posterior, TypeScript 7 y la versión de pnpm detectada o indicada con `--pnpm-version` (mínimo 10.26.0). Con ESLint se requiere Node `>=26.3.0`. La CLI usa módulos nativos de Node y se puede ejecutar desde el código fuente sin instalar dependencias.

> [!WARNING]
> **TypeScript 7 y Astro Check.** [`@astrojs/check` 0.9.12](https://registry.npmjs.org/@astrojs/check/0.9.12) aún no admite TypeScript 7. Por eso el perfil predeterminado omite `astro check` en local y en CI. Un build correcto no garantiza la comprobación de tipos de los archivos `.astro`.

La CLI siempre genera TypeScript 7. Cualquier cambio de versión mayor se hace a mano en el destino. Revisa los requisitos antes de elegir Astro Check, [Svelte](https://registry.npmjs.org/@astrojs/svelte/9.1.7) o [el parser de ESLint](https://registry.npmjs.org/@typescript-eslint/parser/8.79.0). Las versiones de referencia de estas herramientas excluyen TS7. Si eliges `check` explícitamente, el script queda disponible para uso manual. La CI lo omite hasta que verifiques la compatibilidad y lo actives en el flujo.

Desde `cli/` ejecuta `node ./src/index.mjs demo --defaults --dry-run`. Para desarrollar el sitio generado sigue su README y prepara su entorno antes del arranque.

## Variables de entorno

El asistente interactivo no requiere archivo de entorno. Desde `cli/`, `test` usa `node --env-file=../scripts/test.env` y `prepack`, `ci` y `security` usan `node --env-file=../scripts/public.env`. La CLI crea en el destino solo los archivos públicos que requieren sus scripts personalizados. Las pruebas cargan `scripts/test.env` con `NODE_ENV=test` y los demás comandos personalizados usan `scripts/public.env`. El destino exige `NODE_ENV` según la tarea. Los comandos nativos de Astro permanecen intactos. Consulta la [convención para auxiliares](../README.md#variables-de-entorno).

| Nombre | Finalidad | Obligatoria | Alcance | Entorno |
| --- | --- | --- | --- | --- |
| `NO_COLOR` | Desactivar color | No | Proceso CLI | Terminal |
| `TERM` | Detectar terminal `dumb` | No | Proceso CLI | Terminal |
| `npm_config_user_agent` | Detectar versión de pnpm | No | Proceso CLI | Ejecución con gestor |

## Comandos

| Comando | Finalidad | Requisitos y efectos |
| --- | --- | --- |
| `pnpx @marcvspt/templates-astro@latest` | Asistente publicado | Desde la carpeta padre, puede crear o modificar archivos. |
| `node ./src/index.mjs --help` | Mostrar opciones | Desde `cli/`, solo lectura. |
| `node ./src/index.mjs demo --defaults --dry-run` | Revisar una selección local | Desde `cli/`, sin escritura ni consulta a npm. |
| `pnpm run ci` | Probar el generador | Desde `cli/`, instala con lockfile congelado y ejecuta `pnpm run test`. |
| `pnpm run security` | Revisar antes del push | Desde `cli/`, audita su lockfile y revisa el repositorio completo con Git y Docker en ejecución. |
| `pnpm run test` | Probar la CLI | Desde `cli/`, usa destinos temporales sin instalar Astro. |
| `pnpm pack --out "$tgz"` | Empaquetar | Solo propietario desde `cli/`, genera `templates.json` mediante `prepack` y escribe el paquete según el procedimiento de publicación. |

### Opciones

| Opción | Comportamiento |
| --- | --- |
| `--defaults` | Omite preguntas. Usa salida estática, sin adaptador, sin framework, español, sitemap, robots, 404, Open Graph, `node:test` y AGENTS.md. Sin terminal interactiva también se aplican estos valores. |
| `--static`, `--server` | Enter acepta la opción inicial `static` si aún no lo has decidido. `server` requiere adaptador. |
| `--adapter` | `none`, `netlify`, `vercel`, `cloudflare` o `node` en modo standalone. Configura la integración sin desplegar. |
| `--site` | Origen HTTP o HTTPS, sin rutas. Deja la respuesta en blanco para usar `https://example.com` y cámbialo antes de publicar. |
| `--license` | `none`, `UNLICENSED`, `MIT`, `Apache-2.0`, `BSD-3-Clause`, `ISC`, `MPL-2.0` o `GPL-3.0-only`. |
| `--holder` | Titular del aviso de derechos para MIT, BSD-3-Clause e ISC. Se solicita en el asistente y es obligatorio con esas licencias en modo automático. |
| `--rate-limit`, `--no-rate-limit` | Activar u omitir el control en la aplicación. Desactivado por defecto. Requiere un adaptador. |
| `--rate-points`, `--rate-window` | Solicitudes por IP y segundos de la ventana. Cada opción activa el control y admite enteros positivos. |
| `--i18n es,en` | El primer idioma es el principal. Aquí `es` usa `/` o `/es/` con `--prefix`. El inglés usa `/en/` en ambos casos. Genera portadas, selector, enlaces alternativos y diccionarios. |
| `--framework` | `none`, `react`, `preact`, `vue` o `svelte`. Se acepta también el nombre como bandera, por ejemplo `--react`. Configura la integración sin añadir islas de muestra. |
| `--view-transitions` / `--no-view-transitions` | Activa el fundido entre páginas o conserva la navegación nativa. La pregunta es independiente de `--features`. |
| `--features` | Lista separada por comas entre `rss,sitemap,robots,open-graph,dark,content,mdx`. Sustituye la selección completa. Usa `none` para omitir los extras. La página legal en borrador y la 404 se incluyen siempre y se acepta `404` por compatibilidad. |
| `--tools` | Sustituye la selección inicial. Usa una lista separada por comas entre `node:test,check,eslint,prettier,vitest,playwright` o `none`. Elige un solo ejecutor unitario. |
| `--no-agents` | Omite AGENTS.md y sus enlaces. |
| `--repo URL` | Sugiere una plataforma a partir del dominio HTTPS o SSH. No guarda la URL ni configura el remoto. |
| `--provider` | `github`, `gitlab`, `gitea`, `gogs` o `none`. La selección manual tiene prioridad. |
| `--self-hosted` | Identifica una instancia propia. Es independiente del adaptador de Astro y de la ubicación del runner. |
| `--workflows` | `ci,security` por defecto, `ci`, `security` o `none`. Independiente de `--features`, `--tools` e inicialización de Git. |
| `--git`, `--install` | Solicitan Git e instalación en el destino. En automático se omiten por defecto. También existen `--no-git` y `--no-install`. |
| `--pnpm-version x.y.z` | Fija el gestor del destino. Por defecto toma la versión de pnpm detectada. En simulación sin versión detectada muestra el mínimo. |
| `--dry-run` | Muestra el plan y los archivos sin crear carpetas, inicializar Git ni instalar. |
| `--help` | Muestra la ayuda. |

### Avisos y operaciones locales

Cada idioma incorpora su aviso prerenderizado incluso con `--features none`. Revisa `src/lib/legal.ts`, los diccionarios y el README del destino. Antes de publicar exige `pnpm run legal:check`. El asistente no recopila datos para este aviso. Si detecta posibles rutas legales, comodines o textos propios que podrían perderse, detiene la operación antes de la copia. Fusiona manualmente y conserva redirecciones antiguas. La detección es conservadora y no interpreta rutas de terceros o del alojamiento.

La landing solo copia texto al pulsar. Al ejecutar `pnpx`, incluso para pedir ayuda, puede descargarse y ejecutarse la versión publicada y quedar en caché. Una vez iniciado, el generador simula sin red. En creación y actualización consulta versiones directas en registry.npmjs.org antes de escribir. Puede consultar pnpm local, inicializar Git e instalar dependencias en destinos nuevos según las opciones. Los instaladores de skills aceptados se ejecutan desde el destino con pnpx y pueden conectar a sus proveedores. No hay telemetría propia. Revisa el historial del terminal, cachés, archivos y copias locales, incluido changes.json. Protege los originales y elimina las copias cuando ya no necesites restaurarlas. Evita datos privados en argumentos. Compartir el número de versión con npm no garantiza que el árbol local esté publicado.

Los diccionarios incluyen textos iniciales en español, inglés, francés, alemán y portugués. Los demás idiomas parten de una copia en español marcada para traducir. La colección de ejemplo y la 404 usan el idioma principal como ruta de referencia. Revisa el contenido editorial de muestra en español.

### Skills del proyecto generado

Al finalizar la creación o actualización interactiva, la CLI ofrece dos opciones independientes desde la raíz del destino. Ambas empiezan en «No».

1. Abrir [AutoSkills de midudev](https://github.com/midudev/autoskills) con `pnpx autoskills` para elegir qué instalar.
2. Instalar [security-audit de Cloudflare](https://github.com/cloudflare/security-audit-skill) con `pnpx skills add cloudflare/security-audit-skill --skill security-audit`. Si ya la elegiste en AutoSkills, puedes omitir este paso.

Las preguntas aparecen incluso con `--no-install` o `--no-agents`. Se omiten con `--defaults`, `--dry-run` o sin terminal interactiva. Esc en estas preguntas termina la selección y conserva el proyecto. Los comandos quedan en el README generado para ejecutarlos después. Si generas `AGENTS.md`, incluye las reglas de optimización de imágenes y SEO.

## Organización del proyecto

El binario `templates-astro` apunta a `src/index.mjs`. `src/sources.mjs` selecciona las bases, `src/config.mjs` configura el perfil y `src/project.mjs` compone los documentos. `tests/` contiene las pruebas del generador.

### Árbol y scripts por perfil

Ejemplos derivados de las opciones sobre `--defaults`. Todas las variantes conservan `src/pages/index.astro`, `src/pages/404.astro`, las configuraciones y los documentos de entrada salvo `AGENTS.md` si se omite. Este árbol parcial muestra dónde aparecen los archivos opcionales.

```text
src/lib/
  normalize-path.ts             node:test
  server/rate-limit.ts          cuota activa
tests/
  unit/
    normalize-path.test.mjs     node:test
    home.test.ts                Vitest en lugar de node:test
    rate-limit.test.mjs         cuota y node:test (.ts con Vitest)
  site/site.test.mjs            integridad estática sin adaptador
  e2e/
    home.spec.ts                Playwright
    not-found.spec.ts           Playwright
```

| Selección | Scripts en el orden del manifiesto |
| --- | --- |
| Predeterminada | `dev, build, preview, test, test:site, ci, security, astro` |
| `--features none --tools none` | `dev, build, preview, test:site, ci, security, astro` |
| La anterior con `--provider none` o `--workflows none` | `dev, build, preview, astro` |
| `--features none --tools none --workflows security` | `dev, build, preview, security, astro` |
| `--tools vitest,playwright,eslint,prettier,check` | `dev, build, preview, check, lint, lint:fix, format, format:check, test, test:site, test:e2e, ci, security, astro` |
| `--server --adapter node --rate-limit` | `dev, build, preview, start, test, ci, security, astro` |
| `--server --adapter netlify` | `dev, build, preview, test, ci, security, astro` |

`lint` y `format:check` leen `src/`. Sus parejas `lint:fix` y `format` modifican esos mismos archivos y se reservan para uso local. El orden de CI responde a los requisitos de cada fase. Tras instalar, ejecuta solo las fases disponibles. Primero `lint` y `test`. Después `build` y `test:site`. Por último prepara Chromium con `pnpm exec playwright install --with-deps chromium` y ejecuta `test:e2e` si se eligió Playwright. En local basta con `pnpm exec playwright install chromium` si el sistema ya tiene sus dependencias.

Para ampliar la suite de lógica, consulta el [ejemplo de integración](../markdown/CONVENTIONS.base.md#estructura-de-carpetas). Para actualizar un destino anterior sigue la [guía de fusión por archivo](../markdown/GUIDE.base.md#fusionar-en-un-repositorio-existente).

### Licencia del proyecto

La opción inicial `none` omite el campo `license`. `UNLICENSED` lo establece explícitamente. Ninguna de estas dos opciones genera `LICENSE`. Las demás escriben el identificador en el manifiesto y el texto correspondiente de [SPDX v3.29.0](https://github.com/spdx/license-list-data/tree/v3.29.0/text) en `LICENSE`. Para MIT, BSD-3-Clause e ISC se usa el año actual y el titular indicado. El manifiesto conserva `private: true` en todos los casos.

Antes de publicar, adapta el pie de página según el README generado. La CLI documenta el aviso y deja su configuración en `src/components/Footer.astro` a cargo del proyecto. Para una licencia SPDX, enlaza su nombre completo al texto público de `LICENSE`. Para `UNLICENSED`, añade «Todos los derechos reservados» al copyright. Para `none`, conserva solo el copyright.

## Seguridad y privacidad

### Límites de solicitudes

La CLI ofrece [rate-limiter-flexible](https://github.com/animir/node-rate-limiter-flexible) 11.10.0 si hay adaptador. El middleware controla las rutas bajo demanda en la aplicación. Solo se delega la cuota al alojamiento por indicación expresa del propietario. La CLI no crea reglas en el proveedor.

Al activarlo, la cuota inicial es de 60 solicitudes por IP cada 60 segundos por instancia. Se puede ajustar en el asistente o desde la carpeta que contiene esta biblioteca:

```powershell
node ./templates-astro/cli/src/index.mjs my-api --defaults --server --adapter node --license UNLICENSED --rate-limit --rate-points 30 --rate-window 60 --dry-run
node ./templates-astro/cli/src/index.mjs my-site --defaults --license MIT --holder "Example Team" --dry-run
```

El middleware comparte el contador entre rutas dinámicas y usa `context.clientAddress`. Verifica qué IP entrega el adaptador detrás de un proxy. Los excesos devuelven 429 con `Retry-After` en segundos y `Cache-Control: no-store`. El prerenderizado y las respuestas servidas directamente por una caché quedan fuera. En modo estático con adaptador solo se aplica a las rutas que opten por renderizado bajo demanda.

`RateLimiterMemory` pierde el estado al reiniciar la instancia. Para compartir la cuota en múltiples procesos, funciones o réplicas, configura un almacén compartido de la misma biblioteca. Comprueba el comportamiento en el runtime del adaptador elegido antes de publicar.

## SEO y rastreo

### RSS, sitemap y robots

Las tres casillas son independientes. Ejemplos con la versión publicada:

```sh
pnpx @marcvspt/templates-astro@latest my-site --defaults --features none
pnpx @marcvspt/templates-astro@latest my-feed --defaults --features rss
pnpx @marcvspt/templates-astro@latest my-store --defaults --server --adapter netlify --features sitemap,robots
pnpx @marcvspt/templates-astro@latest my-blog --defaults --i18n es,en --features rss,sitemap,robots,content --install
```

- `rss` genera `src/pages/rss.xml.ts` y enlaza el feed desde el layout. Con `content` publica las entradas de la colección. Sin colección incluye la portada como entrada inicial.
- `sitemap` registra la integración, enlaza el índice y añade las portadas en modo server. Revisa la cobertura al agregar rutas dinámicas.
- `robots` genera `src/pages/robots.txt.ts` con rastreo público. Solo anuncia el índice si se eligió sitemap. Omitir robots no impide el rastreo.

## Verificación

### Validación y distribución

La CLI y los destinos priorizan `node:test` y `node:assert/strict`. El propietario ejecuta `pnpm run test` desde `cli/` para comprobar la generación en memoria y el manejo de destinos existentes en carpetas temporales. Desde la raíz de la biblioteca, `node ./cli/src/index.mjs demo --defaults --dry-run` muestra el plan sin escribir archivos. En la raíz del proyecto nuevo, `pnpm run test` ejecuta las pruebas de lógica si se eligió `node:test` o Vitest. Usa Vitest solo si el proyecto lo requiere. Playwright comprueba la portada y que una URL inexistente devuelva HTTP 404 con `noindex` y permita volver al inicio. Se ejecuta por separado con `pnpm run test:e2e` cuando está configurado.

Al generar o sobrescribir un proyecto, incluso sin `--install`, la CLI consulta `latest` en el registro público de npm para Astro y cada dependencia directa seleccionada. Verifica el nombre, la versión estable exacta, la ausencia de un aviso de retirada y que TypeScript siga en la versión mayor 7. Si falla la consulta o la validación, se detiene antes de escribir. La consulta de metadatos no garantiza compatibilidad entre paquetes ni un build correcto.

La simulación `--dry-run` funciona sin red y muestra versiones locales de referencia. Astro se toma del mismo manifiesto que la base manual.

Desde cada destino nuevo ejecuta `pnpm install` si omitiste la instalación, `pnpm run build` y `pnpm run preview`. Revisa las portadas, los idiomas y los endpoints elegidos, así como la ausencia de enlaces a los omitidos. Para Node standalone en modo server usa `pnpm run start` después del build. Comprueba también el runtime del proveedor antes del despliegue.

### Repositorio y controles previos al despliegue

Elige la plataforma o selecciona «Detectar por URL HTTPS o SSH». La sugerencia aparece marcada y puedes cambiarla con las flechas antes de pulsar Enter. También puedes corregir la opción de alojamiento propio. No introduzcas tokens ni contraseñas. La detección de plataforma no consulta servidores ni lee el remoto de la carpeta padre.

Se reconocen los dominios públicos y se usa como pista el primer subdominio si coincide con una plataforma, por ejemplo `gitlab.example.org`. En modo automático indica `--provider` si el dominio es ambiguo. Sin URL ni plataforma, `--defaults` usa GitHub. Gogs presupone una instalación propia. Con `--provider none` se omiten los flujos.

| Plataforma | Archivos en el proyecto | Requisitos |
| --- | --- | --- |
| GitHub | `.github/workflows/ci.yml` y/o `.github/workflows/security.yml` | GitHub Actions y runner Linux compatible con las acciones seleccionadas. |
| GitLab | `.gitlab-ci.yml` | Runner con imágenes de contenedor para push y merge requests. |
| Gitea | `.gitea/workflows/ci.yml` y/o `.gitea/workflows/security.yml` | [Gitea Actions](https://docs.gitea.com/usage/actions/comparison/) activo y runner con etiqueta `ubuntu-latest`. Para seguridad se requieren Git y Docker con acceso al directorio de trabajo en la misma ruta. |
| Gogs | `.drone.yml` | Conectar [Drone a Gogs](https://docs.drone.io/server/provider/gogs/) y activar un runner Docker y los eventos admitidos por la instancia. |

Desde la carpeta que contiene esta biblioteca puedes simular la selección:

```powershell
node ./templates-astro/cli/src/index.mjs my-blog --repo git@gitlab.com:team/my-blog.git --dry-run
node ./templates-astro/cli/src/index.mjs my-site --defaults --provider gitea --self-hosted --workflows ci --dry-run
node ./templates-astro/cli/src/index.mjs my-app --defaults --provider gogs --workflows security --dry-run
```

Los dos controles empiezan marcados. Espacio activa o desactiva cada uno. El destino recibe solo el comando y el archivo de `scripts/` de cada control seleccionado. GitHub y Gitea ejecutan esos mismos comandos. GitLab y Drone ejecutan `pnpm run ci` y mantienen los escáneres en contenedores independientes para evitar compartir el socket Docker.

Desde el destino, ejecuta los controles elegidos antes del push. Si falta el lockfile, ejecuta `pnpm install` y revisa los cambios. Un fallo devuelve un código distinto de cero.

- **Integridad** con `pnpm run ci` ejecuta `pnpm install --frozen-lockfile`, ejecuta lint y pruebas unitarias cuando existen, y compila. En salida estática sin adaptador añade `pnpm run test:site` después del build para revisar el HTML y los recursos seleccionados en `dist/`. Si se eligió Playwright, instala Chromium y ejecuta las pruebas de navegador contra el servidor de desarrollo.
- **Seguridad** con `pnpm run security` necesita Git inicializado y Docker para Linux x64. Si falta Docker, instálalo y agrega su ejecutable al PATH. Si no responde, inicia Docker Desktop o el servicio y comprueba los permisos con `docker info`. Se ejecutan `pnpm audit --audit-level high`, Bearer y TruffleHog. Los contenedores montan el repositorio en lectura. TruffleHog revisa el historial disponible desde HEAD y los archivos modificados o nuevos que Git no ignora, sin red ni verificación externa. Muestra metadatos de los hallazgos y omite los valores detectados. Usa runners aislados.

Versiona el lockfile generado por pnpm. Comprueba los jobs en la plataforma y exige los resultados en las reglas de integración de la rama. Si tu alojamiento despliega automáticamente cada push, configúralo para esperar al éxito de los controles del mismo commit. Generar estos archivos por sí solo no bloquea despliegues externos. No se crean credenciales, repositorios ni trabajos de publicación.

## Despliegue

### Publicar la CLI manualmente en npm

El propietario ejecuta estos pasos en una misma sesión de PowerShell desde `cli/` con Node 26 o posterior, pnpm 12.31.0 y una cuenta con permiso de publicación en `@marcvspt`. Detente si falla algún comando. Este flujo publica una versión estable con la etiqueta `latest`. El despliegue de la landing es independiente.

#### 1. Comprobar la cuenta y elegir la versión

```powershell
pnpm whoami
pnpm view @marcvspt/templates-astro versions --json
```

Si no tienes sesión, ejecuta `pnpm login` y vuelve a comprobar la cuenta. En la primera publicación el paquete puede no existir todavía. Revisa `version` en [package.json](package.json) y elige una versión inédita. npm no permite reutilizar una versión ya publicada.

> [!IMPORTANT]
> Antes de empaquetar, confirma los cambios de la versión con `git commit` y súbelos al remoto con `git push`. Comprueba con `git status -sb` que la rama esté sincronizada y que no queden archivos modificados ni sin seguimiento en todo el repositorio, incluido `landing/`. Si hay cambios pendientes, `pnpm publish` puede detenerse con `ERR_PNPM_GIT_UNCLEAN` incluso con `--dry-run`.

#### 2. Probar y empaquetar

```powershell
pnpm run test
$work = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
$tgz = Join-Path $work.FullName 'templates-astro.tgz'
pnpm pack --out "$tgz"
tar -tf "$tgz"
```

Comprueba que todas las pruebas pasen. [pnpm pack](https://pnpm.io/cli/pack) ejecuta `prepack`, que genera `templates.json` a partir de la [lista de fuentes](src/sources.mjs). Verifica que el archivo incluya `package.json`, `LICENSE`, `src/index.mjs`, los demás módulos de `src/` y `templates.json`. Deben quedar fuera `landing/`, `pack.mjs` y los archivos de entorno. No subas a Git el archivo comprimido ni `cli/templates.json`.

#### 3. Probar el paquete y simular la publicación

```powershell
pnpm --dir "$($work.FullName)" init
pnpm --dir "$($work.FullName)" add "$tgz"
pnpm --dir "$($work.FullName)" exec templates-astro demo --defaults --dry-run
pnpm publish "$tgz" --access public --tag latest --dry-run
```

La CLI instalada debe mostrar el plan sin crear `demo/`. Revisa el nombre, la versión, el registro de npm y el acceso público en la simulación. Si cambias las fuentes, repite desde el paso 2.

#### 4. Publicar y verificar

Este paso publica en npm el mismo archivo que probaste. Completa la autenticación que solicite el registro.

```powershell
pnpm publish "$tgz" --access public --tag latest
pnpm view @marcvspt/templates-astro@latest version
```

Comprueba que el registro devuelva la versión elegida en el paso 1.

## Solución de problemas

Ante `ERR_PNPM_GIT_UNCLEAN`, revisa el estado de todo el repositorio y sigue los [pasos previos al empaquetado](#publicar-la-cli-manualmente-en-npm).

## Colaboración

Consulta [CONTRIBUTING.md](../CONTRIBUTING.md) y [AGENTS.md](../AGENTS.md).

## Licencia

`@marcvspt/templates-astro` se distribuye bajo la [GNU General Public License, versión 3](LICENSE) (`GPL-3.0-only`). La opción `--license` configura la [licencia del proyecto generado](#licencia-del-proyecto).
