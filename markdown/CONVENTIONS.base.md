# Convenciones de trabajo y código

Estándar común para personas, equipo e IA. Parte de los patrones compartidos de los cinco proyectos y fija nombres para proyectos nuevos. Al trabajar sobre un repositorio existente, conserva sus contratos hasta que una migración forme parte del alcance.

**Solo preparación:** las reglas vigentes del destino se mantienen en [AGENTS.base.md](AGENTS.base.md); este documento desarrolla su aplicación con ejemplos. Seguir [GUIDE.base.md](GUIDE.base.md) para incorporar las convenciones necesarias y retirar el material de preparación del destino.

## Estructura de carpetas

```text
public/                         Archivos accesibles directamente por URL
  img/                          Imágenes públicas y de contenido editorial
src/
  assets/                       Recursos importados; SVG e imágenes procesadas
  fonts/                        Fuentes locales, si existen
  components/                   Componentes reutilizables
    ui/                         UI compartida, cuando haga falta agruparla
    <feature>/                  Componentes propios de una función o sección
  layouts/                      BaseLayout y envoltorios de página
  pages/                        Páginas y endpoints de Astro
    api/                        HTTP de servidor, si existe API
    robots.txt.ts               Política pública de rastreo
  lib/
    texts.ts                    Copy de UI, accesibilidad, SEO y mensajes
    site.ts                     Identidad y configuración regional
    navigation.ts               Rutas y orden de los menús
    links.ts                    Enlaces externos y sociales
    types/                      Contratos compartidos por dominio
    catalog/                    Datos y catálogos por ID estable
    ui/                         Comportamiento del navegador y hooks
    server/                     Secretos, transporte y servicios del servidor
    validation/                 Validación pura compartida, cuando proceda
    <domain>/                   Contenido, selección y presentación del dominio
    modules/<module>/           Repositorios y lógica de una app con datos
    i18n/                       Diccionarios y resolución de idioma, si aplica
  data/<collection>/            Contenido editorial Markdown, si existe
  styles/global.css             Tailwind, tokens, utilidades y clases compartidas
  content.config.ts             Colecciones y sus esquemas, si existen
docs/                           Procedimientos extensos, si existen
scripts/astro/                  Auxiliares de compilación
scripts/email/                  Operaciones de correo explícitas
db/schemas/01-core.sql          Primer esquema para una BD vacía
db/seed.js                      Entrada ESM si hay datos iniciales
tests/unit/normalize-path.test.mjs
tests/integration/catalog.test.mjs
tests/helpers/register-aliases.mjs
tests/fixtures/catalog.json
tests/site/site.test.mjs
tests/e2e/home.spec.ts
```

Este árbol es una guía de ubicación, no una obligación de crear carpetas vacías. Un sitio pequeño puede mantener sus componentes directamente en `components/`.

- Las páginas componen secciones y obtienen datos; los layouts controlan documento, metadatos y estructura compartida.
- Los componentes presentan UI; los módulos de dominio deciden selección, cálculo y reglas. Separar `content.ts` de `presentation.ts` cuando la complejidad lo justifique.
- `server/` no se importa desde el navegador. Los repositorios de `modules/` que acceden a BD también son exclusivos de servidor, aunque no estén bajo esa carpeta.
- No crear `scripts/`, `sections/`, `utils/` o carpetas paralelas para duplicar responsabilidades de `lib/ui/`, `components/` o `lib/`.

Por ejemplo, una función pura de rutas se prueba en `unit/`. Una lectura del catálogo con datos ficticios puede ir en `integration/`. Para incluir ambas suites en Node cuando existan, usar `node --env-file=scripts/test.env --test "tests/unit/**/*.test.mjs" "tests/integration/**/*.test.mjs"`. En Vitest, ampliar `include` con `tests/integration/**/*.test.ts` solo al crear esos casos. La comprobación del HTML compilado y la interacción en navegador tienen entradas independientes.

## Nombres y contratos

Los nombres de páginas y archivos deben estar siempre en inglés, independientemente del idioma del contenido. Por ejemplo, usar `about.astro` y `contact.astro`; los títulos y las etiquetas visibles siguen el idioma del producto. Conservar la sintaxis especial de Astro indicada más abajo.

| Elemento | Convención para proyectos nuevos | Ejemplo |
| --- | --- | --- |
| Rutas internas, incluidas las dinámicas | Inglés, siempre en minúsculas y con guiones entre palabras (kebab-case). | `/privacy-policy` |
| Slug de un post | Español o inglés, siempre en minúsculas y en kebab-case. La excepción de idioma solo se aplica al slug. | `/blog/seguridad-web` o `/blog/web-security` |
| Componentes y layouts | PascalCase | `EventCard.astro`, `BaseLayout.astro`. |
| Módulos, carpetas y assets nuevos | Inglés y kebab-case | `status-messages.ts`, `arrow-right.svg`. |
| Hooks React | `use` + PascalCase | `useClickOutside.ts`. |
| Variables y funciones | camelCase | `getPublishedPosts`, `canonicalURL`. |
| Constantes de catálogo | UPPER_SNAKE_CASE | `SITE_PAGES`, `TEXTS_GENERAL`. |
| Tipos e interfaces | PascalCase | `LinkItem`, `PageMetadata`. |
| Clases CSS compartidas | Inglés y kebab-case, por función | `page-shell`, `button-primary`. |
| IDs de sistema | Estables y ajenos al texto traducido | `home`, `coming-soon`. |
| Copy y documentación principal | Español | Etiquetas, errores, README y commits. |

Los nombres de rutas especiales de Astro conservan su sintaxis: `index.astro`, `[...slug].astro`, `404.astro`, `robots.txt.ts`. No renombrar assets o contratos existentes solo para aplicar esta tabla.

Los enlaces nuevos comparten `id`, `label`, `href`; los metadatos usan `title`, `description`. No escoger iconos, comportamiento ni registros por la etiqueta visible o por la posición de un array. Usar el ID estable. Los tipos compartidos se importan de `lib/types/<dominio>.ts`; los tipos exclusivos de un componente pueden permanecer en él.

Por defecto, los enlaces externos a otro sitio usan `target="_blank"` y `rel="noopener noreferrer"`. Las rutas internas y las anclas de la misma página se abren en la misma pestaña. Una URL absoluta del propio sitio sigue siendo interna.

```astro
<a href={externalLink.href} target="_blank" rel="noopener noreferrer">
  {externalLink.label}
</a>
```

Nunca usar emojis en la interfaz, textos, documentación, commits ni comunicaciones del proyecto. Cuando se necesiten iconos, usar exclusivamente SVG; no sustituirlos por emojis, caracteres Unicode decorativos, fuentes de iconos o imágenes rasterizadas.

SVG importado en Astro como componente, con identificador PascalCase y sufijo `Icon`: `arrow-right.svg` → `ArrowRightIcon`. En React, `.svg?react` requiere el plugin y los tipos correspondientes. Iconos decorativos con `currentColor` y `aria-hidden="true"`.

## Imports y alias

Definir patrones explícitos en `tsconfig.json`: `@/pages/*`, `@/layouts/*`, `@/components/*`, `@/assets/*`, `@/fonts/*`, `@/styles/*` y `@/lib/*`, según las carpetas utilizadas. El [archivo de ejemplo](../config/tsconfig.json) incluye esos patrones; no hay alias comodín genérico `@/*`.

```ts
import Hero from '@/components/Hero.astro';
import { TEXTS_GENERAL } from '@/lib/texts.ts';
import { SITE_PAGES } from '@/lib/navigation.ts';
import type { LinkItem } from '@/lib/types/site.ts';
import '@/styles/global.css';
```

- Usar alias para imports internos de `src/`, incluso tipos y estilos. Incluir la extensión real (`.ts`, `.tsx`, `.astro`, `.svg`, `.css`).
- Importar el archivo concreto; sin barrels, reexportaciones de conveniencia ni resolución implícita de directorios. `pages/api/.../index.ts` puede ser un endpoint y no un barrel.
- Mantener nombres originales de paquetes y módulos virtuales, como `astro:env/server`.
- En configuración o scripts ejecutados fuera de Astro, usar rutas compatibles con su runtime; no asumir que Node interpreta los alias de TypeScript.
- Respetar exactamente las mayúsculas: producción puede tener un sistema de archivos sensible a ellas.

## Variables de entorno de Astro

Si una función de servidor necesita una clave privada, incorpora el campo a la configuración existente en `astro.config.mjs`. Este ejemplo solo se aplica cuando existe ese consumidor.

```js
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  env: {
    schema: {
      API_KEY: envField.string({ context: 'server', access: 'secret', min: 1 }),
    },
  },
});
```

En el módulo de servidor, usa `import { API_KEY } from 'astro:env/server'`. Reserva `astro:env/client` para campos con `context: 'client'` y `access: 'public'`. Documenta la variable en el README y usa un valor ficticio en `.env.example`.

### Auxiliares de Node

Agrupa módulos ESM en `scripts/<ámbito>/` y resuelve rutas desde `import.meta.url`. Conserva la ayuda, los argumentos funcionales y los códigos de salida. Conserva `dev`, `build`, `preview`, `check` y `astro` como comandos nativos de Astro. Todo script personalizado de `package.json` debe empezar con `node --env-file=<ruta>` antes de las demás opciones y del ejecutable, incluso si todavía no necesita variables. Fija la ruta por tarea en el manifiesto. Usa sufijos `:dev` y `:prod` para destinos distintos. Desde la terminal, otros scripts y CI ejecuta `pnpm run <script>` solo con argumentos funcionales. Valida las variables antes de actuar.

Versiona únicamente valores públicos en `scripts/public.env` y datos ficticios en `scripts/test.env` (`NODE_ENV=test`). Crea solo los archivos usados y conserva los alias y patrones de prueba. Si falta el archivo, Node se detiene. Las variables heredadas tienen prioridad. Para credenciales usa un archivo privado ignorado por Git, prepáralo también en CI cuando corresponda y usa `parseEnv` sobre ese archivo sin mezclar `process.env` si necesitas aislamiento. Ni `--env-file` ni `process.loadEnvFile()` garantizan aislamiento.

### Si el proyecto incorpora Turso

Usa el [contrato de destino, simulación y pruebas](../README.md#si-el-proyecto-incorpora-turso).

## Textos: una fuente de verdad

Para proyectos de un idioma, **todo texto propio visible se define en `src/lib/texts.ts`**: títulos, párrafos, botones, navegación, `aria-label`, `alt`, placeholders, validaciones, carga, vacío, errores y metadatos. Las páginas y componentes solo lo consumen.

Estándar nuevo: `TEXTS_GENERAL`, agrupado por responsabilidad (`site`, `navigation`, `pages`, `common`, `home`, `footer`, `errors`). Las claves son semánticas; los textos con parámetros usan funciones tipadas, nunca reemplazos de cadenas repartidos por los componentes.

```ts
export const TEXTS_GENERAL = {
  common: {
    close: 'Cerrar',
    readMore: (title: string) => `Leer más sobre ${title}`,
  },
} as const;
```

```astro
---
import { TEXTS_GENERAL } from '@/lib/texts.ts';
---
<button type="button">{TEXTS_GENERAL.common.close}</button>
```

Conservar bloques `TEXTS_HOME`, `TEXTS_SHARED`, etc. en proyectos que ya los usan. Dividir un catálogo grande por responsabilidad cuando sea necesario y actualizar sus imports; no crear objetos paralelos con el mismo contenido.

Excepciones con fuente propia: Markdown editorial y su frontmatter, contenido escrito por usuarios y respuestas generadas por servicios. IDs, códigos HTTP, claves, clases y atributos técnicos no son copy. Las frases de protocolo de robots (`User-agent`, `Allow`, `Sitemap`) conservan su sintaxis técnica.

Si hay varios idiomas, **los diccionarios de `lib/i18n/` sustituyen al catálogo monolingüe**; no mantener simultáneamente un `texts.ts` con las mismas etiquetas. Añadir las mismas claves en todos los idiomas y pasar locale a los formateadores. No traducir contenido del usuario.

## Datos, rutas y dominio

| Archivo | Contiene | Evitar |
| --- | --- | --- |
| `texts.ts` o diccionarios | Frases, etiquetas y metadatos legibles. | IDs técnicos, URLs y decisiones de comportamiento. |
| `site.ts` | `SITE_DATA`, `SITE_LOCALE`; marca obtenida del catálogo. | Otro dominio base duplicado. |
| `navigation.ts` | `SITE_PAGES`, `MAIN_NAVIGATION` y rutas internas. | URL repetida en cada consumidor. |
| `links.ts` | Recursos externos, redes y enlaces de licencia si existe. | Elegir comportamiento por `label`. |
| `catalog/` | Configuración de elementos por ID estable. | Duplicar textos que ya están en el catálogo. |
| `types/` | Contratos compartidos. | Reexportar tipos desde hooks o módulos con efectos. |

Configurar el dominio público únicamente en `site` de `astro.config.mjs`. Canónicas con `Astro.site`; endpoints con `context.site`. Fallar de forma explícita si hace falta una URL absoluta y `site` está ausente. No recurrir a un dominio ficticio silenciosamente.

## Tailwind: tokens, utilidades y componentes

Usar Tailwind CSS 4 mediante `@tailwindcss/vite` y `@import 'tailwindcss';`. La configuración compartida vive en `src/styles/global.css`. No introducir por costumbre una configuración de Tailwind 3.

Priorizar siempre las clases de utilidad de Tailwind directamente en el marcado. Antes de escribir CSS propio, comprobar si las utilidades existentes y su composición local resuelven la necesidad. En archivos `.css`, evitar `@apply`; cuando hagan falta reglas propias, escribir CSS vanilla con declaraciones y variables de los tokens existentes.

### Tokens con `@theme`

Para proyectos nuevos, unificar nombres técnicos en inglés y por función: `background`, `surface`, `surface-raised`, `border`, `foreground`, `muted`, `primary`, `secondary`, `success`, `warning`, `danger` e `info`. La paleta concreta depende del proyecto.

```css
@theme {
  --color-primary: #1d4ed8;
  --color-surface: #f8fafc;
  --color-foreground: #0f172a;
  --font-sans: system-ui, sans-serif;
}
```

Esto permite clases como `bg-primary`, `text-primary`, `border-primary`, `bg-surface` y `text-foreground`. Son utilidades generadas desde tokens, no bloques `@utility` escritos a mano. Conservar el vocabulario español o `string` de repositorios existentes hasta una migración coordinada.

Definir tokens nuevos cuando expresen una decisión compartida. Reutilizar las utilidades, escalas, tokens y breakpoints disponibles de Tailwind. Evitar valores arbitrarios como `w-[700px]` si esas opciones cubren la necesidad; reservarlos para requisitos concretos que no puedan resolverse con ellas. Un ajuste puntual justificado no necesita variable global. Colores del sistema se consumen por nombre semántico, sin repetir hexadecimales en componentes.

### Utilidades propias con `@utility`

Crear utilidades propias solo cuando las existentes o su composición local no cubran la necesidad de un patrón de layout reutilizable. Usar nombres por función en kebab-case, sin punto en la declaración y sin prefijos como `custom-` o nombres como `style-1`.

```css
@utility page-shell {
  margin-inline: auto;
  width: 100%;
  max-width: 72rem;
  padding-inline: 1.25rem;
}

@utility section-space {
  padding-block: 3rem;
}
```

Usarlas como `class="page-shell section-space"`; admiten variantes de Tailwind. Declararlas en el nivel superior del CSS. Antes de crear otra, comprobar que una utilidad estándar o la composición local no cubran la necesidad. Referencia: [utilidades propias en Tailwind](https://tailwindcss.com/docs/adding-custom-styles#adding-custom-utilities).

### Patrones de componentes con `@layer components`

Para controles o superficies, preferir también la composición de utilidades en el marcado:

```astro
<button class="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 font-semibold text-on-primary">
  {label}
</button>
```

`text-on-primary` requiere `--color-on-primary`, incluido en el CSS de ejemplo. Si hacen falta reglas CSS compartidas para un control con estados, escribirlas en CSS vanilla dentro de `@layer components`, con nombres descriptivos como `button-primary`, `button-secondary`, `text-link` o `status-badge`. `@layer components` define clases de componentes; `@utility` registra utilidades propias. No mezclar sus responsabilidades. Las tarjetas con estructura propia se implementan como componentes Astro o React.

Evitar construir clases con interpolación como `bg-${color}`. Mapear estados a nombres completos y existentes para que Tailwind pueda detectarlos. No duplicar un patrón como `.btn-primary`, `.primary-button` y `.button-primary`.

### Tipografía, temas y movimiento

- Usar `--font-sans` para `font-sans`. Si hay fuentes locales, `@font-face`, `font-display: swap` y peso real de cada archivo; un archivo estático no declara un rango variable.
- Mantener tema único si el producto lo usa. Si hay claro/oscuro, cambiar valores de tokens y documentar selección y persistencia; no duplicar todas las vistas.
- Para Markdown, añadir Typography solo si existe contenido de lectura y usar `prose` y sus modificadores. Evitar copiar ajustes internos `--tw-prose-*` de otro proyecto sin necesidad.
- Animaciones compartidas con nombres semánticos como `--animate-fade-in`; respetar movimiento reducido.

## Renderizado y comportamiento del navegador

- Astro genera la estructura y obtiene los datos que puedan resolverse fuera del navegador. Estático para contenido independiente de la petición; SSR cuando haya necesidad por petición.
- Scripts nativos para interacciones sencillas. Islas React para estado complejo, formularios dinámicos o streaming que lo justifique; hidratar solo lo necesario.
- Si se usa `ClientRouter`, inicializar comportamiento ligado al DOM en `astro:page-load`, limpiar antes del reemplazo y evitar listeners globales duplicados. `ClientRouter` es opcional; la base manual lo omite y la CLI lo ofrece con `--view-transitions`. Usar un fundido de 160 ms, `fallback="swap"` y respetar el movimiento reducido.
- Formularios con validación de servidor y mensajes accesibles. No ocultar fallos como listas vacías ni repetir mutaciones automáticamente.
- Conservar filtros y estado de navegación en URL cuando el producto los use. No copiar la infraestructura de una app grande a una landing.

## Accesibilidad y coherencia visual

Layout base con idioma, título y descripción por página, un `main`, salto al contenido y footer en flujo normal. Reutilizar escala tipográfica, contenedores, separación, iconografía y estados en todas las secciones.

No usar eyebrows ni antetítulos decorativos sobre los títulos de heroes, secciones o tarjetas. Presentar directamente el título y su descripción, sin etiquetas o frases de relleno en la parte superior. Las categorías, estados y breadcrumbs se muestran solo cuando tienen una función informativa o de navegación.

Usar HTML semántico, etiquetas de formularios, nombres accesibles centralizados, foco visible y navegación por teclado. Comprobar contraste en la paleta elegida y los estados hover, activo, deshabilitado, carga, vacío y error. Revisar móvil y escritorio y movimiento reducido.

## Documentación y cambios

Conservar el formato de los archivos existentes. Para código nuevo sin formato establecido, usar dos espacios, comillas simples en TS/JS e imports directos. Estos detalles se fijan como convención nueva porque los proyectos actuales tienen estilos de formato distintos.

En el proyecto definitivo, actualizar uso, herramientas y configuración en `README.md`, contribuciones y commits en `CONTRIBUTING.md` y convenciones técnicas y responsabilidades de IA en `AGENTS.md`. En esta biblioteca, mantener también las referencias de preparación. Las convenciones deben describir reglas vigentes, no convertirse en un historial de tareas.


### Avisos legales

Usa LegalLinks para índice y pie, anclas enfocables y rutas con base. Mantén los textos en `src/lib/legal/` y los datos del responsable en `src/lib/legal.ts`. Consulta [la revisión legal](README.base.md#revisión-legal).
