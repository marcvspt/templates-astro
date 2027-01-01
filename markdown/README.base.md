# {{PROJECT_NAME}}

{{PROJECT_DESCRIPTION: qué hace, para quién y qué problema resuelve}}

<!-- PLANTILLA: copiar como README.md, completar {{...}}, cambiar referencias a AGENTS.base.md y CONTRIBUTING.base.md por sus nombres finales, retirar estas notas y quitar las secciones que no apliquen. No anunciar funcionalidades previstas como implementadas. -->

**Sitio:** {{PUBLIC_URL_OR_REMOVE}} · **Repositorio:** {{REPOSITORY_URL}}

## Qué puedes hacer

- {{IMPLEMENTED_CAPABILITY_1}}
- {{IMPLEMENTED_CAPABILITY_2}}

## Cómo empezar

{{FIRST_USER_ACTION_AND_EXPECTED_RESULT}}

## Tecnologías y arquitectura

| Capa | Implementación |
| --- | --- |
| Framework | Astro; versiones exactas en `package.json` y `pnpm-lock.yaml`. |
| Lenguaje | TypeScript 7 con la configuración estricta de Astro. |
| Estilos | Tailwind CSS 4 mediante `@tailwindcss/vite`. |
| Renderizado | {{STATIC_OR_SERVER_AND_PRERENDERED_ROUTES}} |
| Interactividad | {{NATIVE_SCRIPTS_OR_REACT_ISLANDS}} |
| Adaptador y despliegue | {{CONFIGURED_ADAPTER_AND_CONFIRMED_HOSTING}} |
| Capacidades adicionales | {{ONLY_INSTALLED_AND_USED_INTEGRATIONS}} |

Documenta aquí la elección de paquetes y el perfil real del proyecto. No deducir el alojamiento real únicamente del adaptador instalado.

## Desarrollo local

### Compatibilidad de TypeScript

> [!WARNING]
> **TypeScript 7 y Astro Check.** [`@astrojs/check` 0.9.12](https://registry.npmjs.org/@astrojs/check/0.9.12) aún no admite TypeScript 7. Por eso el perfil predeterminado omite `astro check` en local y en CI. Un build correcto no garantiza la comprobación de tipos de los archivos `.astro`.

### Requisitos

- Node.js 26 o posterior; mantenerlo sincronizado con `engines.node`.
- pnpm 12.31.0 por defecto. Fijar la versión elegida en `packageManager` de `package.json`. Si se conserva `allowBuilds` en `pnpm-workspace.yaml`, requiere pnpm 10.26.0 o posterior.
- {{EXTERNAL_DEVELOPMENT_SERVICES_OR_REMOVE}}

Revisa [las variables de entorno](#variables-de-entorno) antes de arrancar. Desde la raíz ejecuta

```sh
pnpm install
pnpm run dev
```

Consulta la dirección local que muestre la terminal. Para revisar la compilación:

```sh
pnpm run build
pnpm run preview
```

Cuando trabajes con una IA, el propietario ejecuta las instalaciones y los comandos del proyecto. La IA prepara los cambios, indica los comandos necesarios y revisa los resultados compartidos, según [AGENTS.base.md](AGENTS.base.md).

### Skills del proyecto

Si ya elegiste las skills al terminar el asistente, comprueba el resultado. Para elegirlas después, ejecuta desde la raíz:

```sh
pnpx autoskills
```

Revisa las recomendaciones de [AutoSkills](https://github.com/midudev/autoskills) y elige las que correspondan al proyecto. Incluye siempre [`security-audit` de Cloudflare](https://github.com/cloudflare/security-audit-skill), incluso en sitios estáticos y aunque uses otro proveedor de alojamiento. Si no aparece entre las recomendaciones o falta en el proyecto, instálala desde la misma carpeta:

```sh
pnpx skills add cloudflare/security-audit-skill --skill security-audit
```

Comprueba que el agente reconoce `security-audit` al iniciar una sesión nueva. Instalar la skill no ejecuta una auditoría.

## Variables de entorno

| Nombre | Finalidad | Obligatoria | Alcance | Entorno |
| --- | --- | --- | --- | --- |
| `NODE_ENV` | Modo de ejecución | Sí | Proceso de servidor | Desarrollo, pruebas, producción |

`NODE_ENV` es obligatorio. Usa `NODE_ENV=development` para el desarrollo local, `NODE_ENV=test` para las pruebas y `NODE_ENV=production` para compilar y servir la versión de producción. Si la herramienta ya establece el valor adecuado, no hace falta duplicarlo.

Los flags `DEV_*` son opcionales. El proyecto no incluye ninguno por defecto. Por ejemplo, si se implementa una vista de borradores, solo se habilita cuando coinciden `NODE_ENV=development` y `DEV_DRAFTS=true`. Si falta cualquiera de los dos valores o el flag tiene otro valor, la vista queda desactivada.

Declara cada variable de la aplicación en `env.schema` de `astro.config.mjs` con `envField` de `astro/config`. Define su tipo, contexto, acceso, restricciones y si es obligatoria. Documenta su propósito y añade valores ficticios a `.env.example`. No publiques `.env` ni credenciales reales.

Importa las variables de servidor desde `astro:env/server`, incluidos los secretos. Usa `astro:env/client` solo para datos públicos necesarios en el navegador. Evita leer variables propias con `process.env` o `import.meta.env` en la aplicación. Si la configuración necesita un valor antes de cargar los módulos virtuales, valida el entorno del proceso con el mismo campo del esquema y documenta esa lectura.

Conserva `dev`, `build`, `preview`, `check` y `astro` como comandos nativos de Astro. Todo script personalizado de `package.json` debe empezar con `node --env-file=<ruta>` antes de las demás opciones y del ejecutable, incluso si todavía no necesita variables. Fija la ruta por tarea en el manifiesto. Usa sufijos `:dev` y `:prod` para destinos distintos. Desde la terminal, otros scripts y CI ejecuta `pnpm run <script>` solo con argumentos funcionales. Valida las variables antes de actuar.

Versiona únicamente valores públicos en `scripts/public.env` y datos ficticios en `scripts/test.env` (`NODE_ENV=test`). Crea solo los archivos usados y conserva los alias y patrones de prueba. Si falta el archivo, Node se detiene. Las variables heredadas tienen prioridad. Para credenciales usa un archivo privado ignorado por Git, prepáralo también en CI cuando corresponda y usa `parseEnv` sobre ese archivo sin mezclar `process.env` si necesitas aislamiento. Ni `--env-file` ni `process.loadEnvFile()` garantizan aislamiento.

## Comandos

| Comando | Finalidad | Requisitos y efectos |
| --- | --- | --- |
| `pnpm install` | Preparar el proyecto | Node y pnpm compatibles. Actualiza dependencias y lockfile. |
| `pnpm run dev` | Desarrollo local | Con dependencias, inicia el servidor. |
| `pnpm run build` | Compilar para producción | Con dependencias, escribe `dist/`. |
| `pnpm run preview` | Vista previa local | Sirve el último build. |
| `pnpm run legal:check` | Validar antes de publicar | Requiere el origen real y la aprobación de todos los idiomas. |
| `pnpm run astro` | CLI de Astro | Con dependencias, efecto según subcomando. |

## Organización del proyecto

<!-- Ajustar este árbol a los archivos reales; no crear carpetas vacías para completarlo. -->

```text
public/                  Archivos públicos sin transformar
src/
  assets/                Recursos importados y SVG
  components/            Componentes reutilizables
  layouts/               HTML y estructura compartida
  pages/                 Rutas y endpoints
  lib/
    texts.ts             Textos de UI, accesibilidad, SEO y errores
    legal.ts             Datos públicos y estado de revisión por idioma
    legal/               Textos e inventario del aviso
    site.ts              Identidad y configuración regional
    navigation.ts        Rutas y orden de navegación
    links.ts             Enlaces externos
    types/               Contratos compartidos por dominio
  styles/global.css      Tailwind, tokens y patrones compartidos
```

Los módulos de servidor, UI, dominio, contenido e idiomas se añaden cuando se necesitan; las convenciones técnicas están en [AGENTS.base.md](AGENTS.base.md).

### Editar contenido y estilos

- **Textos:** `src/lib/texts.ts`; no escribir frases de UI directamente en páginas o componentes. Si el proyecto usa varios idiomas, documentar los diccionarios que sustituyen al catálogo único.
- **Marca e idioma:** `src/lib/site.ts`, consumiendo el catálogo de textos.
- **Rutas y menús:** `src/lib/navigation.ts`; enlaces externos en `src/lib/links.ts`.
- **Dominio:** únicamente `site` en `astro.config.mjs`; usar el contexto de Astro para URL absolutas.
- **Colores y estilos compartidos:** `src/styles/global.css`; tokens semánticos, utilidades y componentes según `AGENTS.md`.
- **Imports internos:** alias definidos en `tsconfig.json`, extensión explícita y archivo concreto.

{{CONTENT_COLLECTION_WORKFLOW_IF_IMPLEMENTED_OR_REMOVE}}

### Navegación móvil

Si el proyecto incluye una barra de navegación, agrupa los enlaces en un menú hamburguesa en móvil y muéstralos en línea en escritorio. Comprueba que se pueda abrir y cerrar con teclado y pantalla táctil, que Escape devuelva el foco al control y que los enlaces sigan disponibles sin JavaScript.

### Licencia en el pie de página

En `src/components/Footer.astro`, muestra el copyright con el año actual calculado automáticamente. Adapta el aviso a la licencia del proyecto antes de publicar.

- Con una licencia SPDX, muestra su nombre completo como enlace al archivo `LICENSE` del repositorio. Si el repositorio es privado o aún no existe, publica una copia idéntica en el sitio y enlázala.
- Con `UNLICENSED`, añade «Todos los derechos reservados» sin enlace.
- Con `none`, muestra solo el copyright en el aviso.

Comprueba que cualquier visitante pueda leer la licencia sin iniciar sesión. Mantén `public/LICENSE` idéntico a `LICENSE` si usas una copia pública y configura el nombre en `src/lib/legal.ts`.

## Seguridad y privacidad

Mantén los secretos fuera del cliente, del repositorio y de los registros.

### Límites de solicitudes

Si el proyecto necesita límites, usa `rate-limiter-flexible` en la aplicación. Solo se delegan al alojamiento por indicación expresa del propietario. Documenta las rutas afectadas, la identidad del cliente, la cuota, la ventana y si el contador se comparte entre instancias. Verifica que el exceso devuelva HTTP 429 con `Retry-After` y que otro cliente conserve su cuota.

### Revisión legal

- [ ] Revisa `/legal/` en cada idioma y prefijo, su índice y el pie con `#terms`, `#privacy` y `#cookies`. Conserva las URL anteriores. Comprueba teclado, 320 px, escritorio, temas, HTML sin JS, canónica y alternates.
- [ ] Completa `owner` en `src/lib/legal.ts` con operador, responsable y ambos canales públicos. Edita los textos en `src/lib/legal/`. Por cada entrada de `notices`, usa `{ ...notice(es), reviewed: 'AAAA-MM-DD', approved: true, basis, recipientsAndTransfers, retention, jurisdiction }` con el diccionario y valores reales del idioma. Sustituye la copia española de idiomas pendientes y retira el segundo argumento `false` solo después de traducir. Verifica el origen de Astro.
- [ ] Documenta por finalidad datos, origen, obligatoriedad, consecuencias, fundamento e interés concreto, encargados, países, garantías consultables, eliminación, jurisdicción, derechos, plazos, autoridad, representante y DPD cuando procedan. Revisa licencias, proveedores y registros con el titular antes de aprobar. Sustituye el inventario al cambiar servicios, formularios o almacenamiento. Verifica red y almacenamiento en perfil limpio, bloquea usos opcionales hasta obtener consentimiento y prueba rechazo, recarga, retirada y fallos.
- [ ] Exige `pnpm run legal:check` antes del build de publicación y bloquea el despliegue si falla. La CI inicial permite compilar borradores con noindex. El control detecta omisiones, no acredita exactitud jurídica. Mantén las páginas fuera del sitemap según la política inicial.

### Si el proyecto incorpora Turso

Esta guía solo se aplica si se añade persistencia. Conserva `db/seed.js` y `db/schemas/NN-nombre.sql`. Define en `package.json` los pares fijos `dev .env.development` y `prod .env.production` para cada destino. No renombres archivos privados. Verifica la identidad de la base por separado. Con `--dry-run` valida insumos localmente sin crear cliente, conectar ni escribir. Sin esa opción aplica datos de forma repetible, sin borrados.

Usa `parseArgs` y `parseEnv` de `node:util`. Usa `node --env-file=.env.development` para desarrollo y `node --env-file=.env.production` para producción. Pasa la misma ruta al seed para leer el archivo y entregar su contenido a `parseEnv`. Para consultar la ayuda sin archivo usa `node db/seed.js --help`. Exige el par destino y archivo del manifiesto, rechaza argumentos desconocidos y un segundo archivo. Lee solo el archivo indicado en un objeto aislado, sin entorno heredado, otros archivos ni valores predeterminados. Antes de crear el cliente valida la lectura, `TURSO_DB_URL` remota con `libsql://` o `https://` sin credenciales incrustadas y `TURSO_DB_TOKEN` no vacío. Evita efectos al importar, cierra el cliente en `finally` y devuelve un código no exitoso ante fallos sin revelar secretos ni errores crudos del proveedor.

## SEO y rastreo

{{DESCRIBE_ONLY_IMPLEMENTED_CANONICAL_METADATA_ROBOTS_SITEMAP_AND_OPTIONAL_RSS}}

Si se adopta la base de esta biblioteca, `/robots.txt` permite el rastreo y anuncia `/sitemap-index.xml`, generado por `@astrojs/sitemap` durante el build. Comprobar su cobertura en rutas dinámicas SSR. RSS requiere una implementación independiente; no se obtiene por instalar sitemap.

### Imágenes y SEO

Mantén `src/pages/404.astro` adaptada al diseño, el tono y los idiomas del proyecto. Abre una URL inexistente y comprueba que devuelve HTTP 404, incluye `noindex` y permite volver a la portada correcta con el teclado. Repite la comprobación en el alojamiento final.

Para imágenes locales, usa [`Image` o `Picture` de Astro](https://docs.astro.build/en/guides/images/) y ajusta las variantes al tamaño de visualización. Define el texto alternativo y reserva espacio para evitar saltos. Comprueba en móvil y escritorio el peso descargado y evita la carga diferida de la imagen principal visible al abrir la página.

Revisa el título, la descripción y la URL canónica de cada página indexable en el HTML servido. Si hay traducciones, comprueba los enlaces recíprocos entre versiones equivalentes. Verifica los metadatos sociales y los recursos de rastreo que estén habilitados.

## Verificación

Para cambios de código, configuración o contenido publicado, ejecutar el build y las comprobaciones pertinentes:

- Vistas afectadas en móvil y escritorio; teclado, foco y movimiento reducido.
- Navegación, carga, vacío, error y recuperación cuando haya interacción.
- Metadatos, canónicas, robots, índice y XML del sitemap si se modifican.
- Permisos, aislamiento de datos, validación y contratos si hay servidor o API.
- {{PROJECT_SPECIFIC_CHECKS_OR_REMOVE}}

{{REAL_TEST_LINT_CHECK_SCRIPTS_OR_STATE_NOT_CONFIGURED}}

El build no sustituye pruebas de tipos, lint, comportamiento ni validación visual. Los cambios exclusivamente de documentación no requieren compilar.

### Pruebas

Añade o actualiza pruebas automatizadas con cada cambio de comportamiento. Prioriza [`node:test`](https://nodejs.org/docs/latest-v26.x/api/test.html) con `node:assert/strict` para las pruebas unitarias y de integración. Cubre el comportamiento esperado, los límites y los errores. Al corregir un defecto, añade una prueba que lo reproduzca y comprueba que pasa con la corrección.

Mantén `tests/unit/` e integración local en `tests/integration/` independientes de `dist/`. Si existen, comparte soporte en `tests/helpers/` y datos ficticios en `tests/fixtures/`.

Usa otro ejecutor solo si hay una necesidad concreta o una suite existente que lo justifique. Las pruebas de navegador complementan las unitarias. Mantén las pruebas independientes del orden de ejecución y de servicios externos reales.

<!-- Describe las suites que existen, sus rutas y sus requisitos. Separa lógica, revisión del build y navegador. -->

## Despliegue

Si hay integración continua, documenta los controles habilitados, el runner y los resultados exigidos para el commit que se va a publicar. Comprueba que el proveedor de despliegue espere a que pasen.

{{CONFIRMED_ENVIRONMENT_BUILD_COMMAND_OUTPUT_DIRECTORY_RUNTIME_ENV_AND_RELEASE_FLOW}}

No confundir el preview local con el servidor de producción. En SSR con Node standalone, documentar el comando de inicio y las variables del runtime. Si la operación necesita una guía extensa, crear `docs/DEPLOY.md` y enlazarla aquí.

## Solución de problemas

Si faltan canónicas o apuntan al dominio de ejemplo, revisa `site` en `astro.config.mjs` y vuelve a compilar.

## Colaboración

Consulta [CONTRIBUTING.base.md](CONTRIBUTING.base.md) para contribuciones y commits y [AGENTS.base.md](AGENTS.base.md) para convenciones técnicas y trabajo con IA. Mantén estos documentos coherentes con la implementación.

## Licencia

{{LICENSE_NAME_AND_LINK_IF_LICENSE_FILE_EXISTS}}

Al adoptar, sustituye esta nota por la decisión del proyecto. Para una licencia SPDX, enlaza `LICENSE` y usa el mismo identificador en `package.json`. Con `UNLICENSED`, declara ese valor en el manifiesto. Con `none`, omite el campo `license`. No heredes la licencia de la herramienta.
