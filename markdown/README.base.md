# {{PROJECT_NAME}}

{{PROJECT_DESCRIPTION: qué hace, para quién y qué problema resuelve}}

<!-- PLANTILLA: copiar como README.md, completar {{...}}, cambiar referencias a AGENTS.base.md y CONTRIBUTING.base.md por sus nombres finales, retirar estas notas y quitar las secciones que no apliquen. No anunciar funcionalidades previstas como implementadas. -->

**Sitio:** {{PUBLIC_URL_OR_REMOVE}} · **Repositorio:** {{REPOSITORY_URL}}

## Qué puedes hacer

- {{IMPLEMENTED_CAPABILITY_1}}
- {{IMPLEMENTED_CAPABILITY_2}}

## Tecnologías y arquitectura

| Capa | Implementación |
| --- | --- |
| Framework | Astro; versiones exactas en `package.json` y `pnpm-lock.yaml`. |
| Lenguaje | TypeScript con la configuración estricta de Astro. |
| Estilos | Tailwind CSS 4 mediante `@tailwindcss/vite`. |
| Renderizado | {{STATIC_OR_SERVER_AND_PRERENDERED_ROUTES}} |
| Interactividad | {{NATIVE_SCRIPTS_OR_REACT_ISLANDS}} |
| Adaptador y despliegue | {{CONFIGURED_ADAPTER_AND_CONFIRMED_HOSTING}} |
| Capacidades adicionales | {{ONLY_INSTALLED_AND_USED_INTEGRATIONS}} |

Documenta aquí la elección de paquetes y el perfil real del proyecto. No deducir el alojamiento real únicamente del adaptador instalado.

## Desarrollo local

### Requisitos

- Node.js {{NODE_REQUIREMENT}}; mantenerlo sincronizado con `engines.node`.
- pnpm {{PNPM_VERSION}}; fijar la versión elegida en `packageManager` de `package.json`. Si se conserva `allowBuilds` en `pnpm-workspace.yaml`, requiere pnpm 10.26.0 o posterior.
- {{EXTERNAL_DEVELOPMENT_SERVICES_OR_REMOVE}}

Ejecuta desde la raíz del repositorio:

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

### Comandos disponibles

<!-- Mantener solo scripts realmente presentes en package.json. -->

| Comando | Uso |
| --- | --- |
| `pnpm install` | Instalar dependencias y generar o actualizar el lockfile. |
| `pnpm run dev` | Desarrollo local. |
| `pnpm run build` | Compilación de producción. |
| `pnpm run preview` | Previsualización del último build. |

### Variables de entorno

{{STATE_NO_VARIABLES_OR_DOCUMENT_NAMES_CONTEXT_REQUIRED_STATUS_AND_PURPOSE}}

Si existen, declara las variables de la aplicación con el esquema de entorno de Astro y documenta ejemplos sin secretos en `.env.example`. Los secretos se consumen desde `astro:env/server`; los valores públicos, desde `astro:env/client`. No publiques `.env` ni credenciales reales.

## Organización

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
    site.ts              Identidad y configuración regional
    navigation.ts        Rutas y orden de navegación
    links.ts             Enlaces externos
    types/               Contratos compartidos por dominio
  styles/global.css      Tailwind, tokens y patrones compartidos
```

Los módulos de servidor, UI, dominio, contenido e idiomas se añaden cuando se necesitan; las convenciones técnicas están en [AGENTS.base.md](AGENTS.base.md).

## Editar contenido y estilos

- **Textos:** `src/lib/texts.ts`; no escribir frases de UI directamente en páginas o componentes. Si el proyecto usa varios idiomas, documentar los diccionarios que sustituyen al catálogo único.
- **Marca e idioma:** `src/lib/site.ts`, consumiendo el catálogo de textos.
- **Rutas y menús:** `src/lib/navigation.ts`; enlaces externos en `src/lib/links.ts`.
- **Dominio:** únicamente `site` en `astro.config.mjs`; usar el contexto de Astro para URL absolutas.
- **Colores y estilos compartidos:** `src/styles/global.css`; tokens semánticos, utilidades y componentes según `AGENTS.md`.
- **Imports internos:** alias definidos en `tsconfig.json`, extensión explícita y archivo concreto.

{{CONTENT_COLLECTION_WORKFLOW_IF_IMPLEMENTED_OR_REMOVE}}

## SEO y rastreo

{{DESCRIBE_ONLY_IMPLEMENTED_CANONICAL_METADATA_ROBOTS_SITEMAP_AND_OPTIONAL_RSS}}

Si se adopta la base de esta biblioteca, `/robots.txt` permite el rastreo y anuncia `/sitemap-index.xml`, generado por `@astrojs/sitemap` durante el build. Comprobar su cobertura en rutas dinámicas SSR. RSS requiere una implementación independiente; no se obtiene por instalar sitemap.

## Verificación

Para cambios de código, configuración o contenido publicado, ejecutar el build y las comprobaciones pertinentes:

- Vistas afectadas en móvil y escritorio; teclado, foco y movimiento reducido.
- Navegación, carga, vacío, error y recuperación cuando haya interacción.
- Metadatos, canónicas, robots, índice y XML del sitemap si se modifican.
- Permisos, aislamiento de datos, validación y contratos si hay servidor o API.
- {{PROJECT_SPECIFIC_CHECKS_OR_REMOVE}}

{{REAL_TEST_LINT_CHECK_SCRIPTS_OR_STATE_NOT_CONFIGURED}}

El build no sustituye pruebas de tipos, lint, comportamiento ni validación visual. Los cambios exclusivamente de documentación no requieren compilar.

## Despliegue

{{CONFIRMED_ENVIRONMENT_BUILD_COMMAND_OUTPUT_DIRECTORY_RUNTIME_ENV_AND_RELEASE_FLOW}}

No confundir el preview local con el servidor de producción. En SSR con Node standalone, documentar el comando de inicio y las variables del runtime. Si la operación necesita una guía extensa, crear `DEPLOY.md` y enlazarla aquí.

## Colaboración

Consulta [CONTRIBUTING.base.md](CONTRIBUTING.base.md) para contribuciones y commits y [AGENTS.base.md](AGENTS.base.md) para convenciones técnicas y trabajo con IA. Mantén estos documentos coherentes con la implementación.

## Licencia

{{LICENSE_NAME_AND_LINK_IF_LICENSE_FILE_EXISTS}}

Elegir la licencia del proyecto explícitamente y mantener su identificador coherente con `package.json`; no heredar una licencia solo por copiar esta plantilla.

