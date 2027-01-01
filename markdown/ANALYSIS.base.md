# Análisis de convenciones existentes

Referencia histórica de esta biblioteca, conservada en `markdown/`. Consultar [GUIDE.base.md](GUIDE.base.md) para su uso durante la preparación; no copiar al producto definitivo.

Revisión original documentada del **14 de octubre de 2026**. Las tablas describen aquella revisión y no afirman el estado actual de los proyectos vecinos. Alcance: los cinco proyectos no excluidos dentro de `Desktop/Dev`. Se revisaron documentación de trabajo, manifiestos, configuración de Astro/TypeScript/pnpm, estructura de `src/`, estilos, catálogos de textos, navegación, layouts y endpoints de robots. Es un análisis de convenciones para elaborar plantillas, no una auditoría funcional o de seguridad de cada línea de código.

Excluidos por petición: `marcvspt`, `assets-animaciones-web` e `iocdb-share`. `marcvspt-web` es distinto de `marcvspt` y sí se analizó. La biblioteca actual separa documentación reutilizable en `markdown/`, configuraciones en `config/` y ejemplos en `src/`.

Para adoptar hoy la base consulta el [manifiesto vigente](../config/package.json) y la [guía de adopción](GUIDE.base.md).

## Comparación técnica

| Proyecto | Salida y adaptador configurados | Interactividad | Textos | Extras relevantes |
| --- | --- | --- | --- | --- |
| `csirt-landing-master` | `server`, Node standalone; páginas públicas prerenderizadas. | Scripts nativos. | Bloques `TEXTS_SHARED`, `TEXTS_HOME`, etc. en `lib/texts.ts`; RFC en módulo separado. | SMTP, rate limit, fuentes locales, Docker/Nginx y GitLab CI. |
| `cyberevents-mx` | `server`, Netlify; mezcla SSR y prerender. | Astro y scripts nativos. | `TEXTS_GENERAL` agrupado por sección. | Colección de eventos, Typography, RSS y sitemap propio de fichas SSR. |
| `cyberthreat-ai` | `server`, Netlify en configuración. | Islas React. | `TEXTS_GENERAL` con mensajes y funciones parametrizadas. | Proveedores CTI, streaming, rate limit y Markdown con Streamdown. |
| `marcvspt-web` | `static`, Netlify configurado. | Astro y scripts nativos. | `TEXTS_GENERAL`; contenido editorial en Markdown. | Blog, Typography y RSS. |
| `open-prp` | `server`, Netlify; landings prerenderizadas. | Astro SSR e islas React. | Diccionarios `es.ts` y `en.ts` en `lib/i18n/`. | Clerk, Turso/libSQL, repositorios, temas y CRUD. |

Los cinco manifiestos declaran Node `>=24.0.0`, Astro `7.3.5`, Tailwind y su plugin Vite `4.3.3`, scripts `dev/build/preview/astro` y versiones exactas. Todos conservan lockfile de pnpm y `pnpm-workspace.yaml`. Ninguno declara `packageManager` ni scripts de `test`, `lint` o `check`.

`@astrojs/sitemap` aparece en cuatro proyectos, todos salvo CSIRT. RSS y Typography aparecen en dos, React en dos, y `@astrojs/netlify` en cuatro. Estas frecuencias motivan una base común y módulos opcionales, en vez de instalar todo en cada proyecto.

## Lo que ya es consistente

- pnpm como gestor y propietario como ejecutor de instalaciones y comandos; la IA inspecciona, prepara cambios y explica verificación pendiente.
- TypeScript estricto, páginas en `src/pages/`, layouts en `src/layouts/`, componentes en `src/components/` y lógica compartida en `src/lib/`.
- Alias explícitos por carpeta en `tsconfig.json`. Los proyectos más detallados exigen extensión e importación del archivo concreto, sin barrels.
- Textos fuera del markup. Datos del sitio, navegación, enlaces y tipos separados por responsabilidad, con diferencias de nombres según la evolución del proyecto.
- Tailwind CSS 4 vía Vite y tokens globales en `global.css`.
- Componentes Astro para estructura, SSR cuando aporta valor y React solo en productos que necesitan esa interacción.
- `README.md`, `CONTRIBUTING.md` y `AGENTS.md`; actualización de instrucciones cuando cambia arquitectura o configuración.
- Commits en español con `Fix:`, `Feature:`, `Docs:`, etc., inicial mayúscula y ámbito opcional.
- No afirmar builds o pruebas sin resultados; documentación pura sin compilación obligatoria.

## Diferencias resueltas para proyectos nuevos

| Tema | Evidencia | Estándar propuesto |
| --- | --- | --- |
| Catálogo de textos | Tres proyectos usan `TEXTS_GENERAL`; CSIRT usa bloques separados y Open PRP diccionarios. | `TEXTS_GENERAL` para un idioma; i18n lo sustituye cuando hay idiomas. Conservar bloques existentes en CSIRT. |
| Nombres de colores | Español en CSIRT, `string`/`panel` en Open PRP, `foreground`/`surface` en CyberEvents y otros tokens en CyberThreat. | Tokens semánticos en inglés para proyectos nuevos; no renombrar proyectos existentes automáticamente. |
| Utilidades propias | No hay bloques `@utility` en los cinco CSS globales revisados. CyberEvents usa `.page-shell`, botones y badges con `@layer components` y `@apply`. | Mantener nombres por función; `@utility` para layout reutilizable y clases de componentes para controles con estados. Es una decisión nueva. |
| Recursos e imports SVG | Mayúsculas en algunos assets; kebab-case y sufijo `Icon` documentados en Open PRP. | Archivos nuevos kebab-case e identificador PascalCase con `Icon`; respetar nombres existentes. |
| pnpm reproducible | Todos usan pnpm y versiones exactas de dependencias, sin versión de gestor declarada. | Registrar `packageManager` al adoptar la plantilla y conservar lockfile. No inventar una versión compartida. |
| Formato de código | Mezcla de indentación y comillas. | Respetar archivos existentes; dos espacios y comillas simples como punto de partida nuevo. |
| Sitemap y robots | Cuatro implementaciones de robots; CSIRT no tiene sitemap ni endpoint de robots. | Incluirlos en la base de sitios públicos, con validación explícita de `site` y tipo de respuesta. |
| Documentación de operación | CSIRT tiene `DEPLOY.md`; Open PRP concentra su documentación técnica en los README. | README principal; guía de despliegue separada solo si la operación lo necesita. |

## Límites que las plantillas hacen explícitos

- El adaptador no prueba dónde está alojada la aplicación. CyberThreat documenta VPS/Dokploy mientras configura Netlify; se conserva esa distinción y no se generaliza como hosting confirmado.
- Generar HTML en Astro durante el build no equivale a SSR por petición.
- El sitemap no implica RSS ni cobertura automática de rutas dinámicas SSR. CyberEvents mantiene un sitemap propio para sus fichas.
- `robots.txt` no protege datos privados ni garantiza desindexación.
- El proyecto multilingüe no necesita un segundo `texts.ts` duplicando los diccionarios.
- Las configuraciones de `allowBuilds` varían. No se copiaron excepciones de Clerk ni permisos particulares a la base común.
- La licencia GPL aparece en cuatro manifiestos, pero la plantilla deja su elección explícita para cada futuro producto.

## Fuentes locales principales

Los enlaces siguientes son contexto histórico opcional y dependen de conservar las carpetas vecinas. Las instrucciones de adopción no dependen de ellos:

- CSIRT: fuente histórica `csirt-landing-master/`, no disponible actualmente en la ubicación vecina original. Se conservan como referencia los archivos revisados: `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `package.json`, `src/styles/global.css` y `src/lib/texts.ts`.
- CyberEvents. La fuente histórica `cyberevents-mx/` ya no está disponible en su ubicación original. Se revisaron `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `package.json`, `src/styles/global.css`, `src/lib/navigation.ts` y `src/pages/robots.txt.ts`.
- CyberThreat: [AGENTS](../../cyberthreat-ai/AGENTS.md), [CONTRIBUTING](../../cyberthreat-ai/CONTRIBUTING.md), [README](../../cyberthreat-ai/README.md), [paquetes](../../cyberthreat-ai/package.json), `src/lib/texts.ts` (ruta histórica ya no disponible), [configuración](../../cyberthreat-ai/astro.config.mjs).
- Sitio personal: [AGENTS](../../marcvspt-web/AGENTS.md), [CONTRIBUTING](../../marcvspt-web/CONTRIBUTING.md), [README](../../marcvspt-web/README.md), [paquetes](../../marcvspt-web/package.json), [estilos](../../marcvspt-web/src/styles/global.css), [robots](../../marcvspt-web/src/pages/robots.txt.ts).
- Open PRP: [AGENTS](../../open-prp/AGENTS.md), [CONTRIBUTING](../../open-prp/CONTRIBUTING.md), [README](../../open-prp/README.md), [paquetes](../../open-prp/package.json), [estilos](../../open-prp/src/styles/global.css), [alias](../../open-prp/tsconfig.json).

La revisión no ejecutó instalaciones, builds, consultas externas de los productos, migraciones ni despliegues. Los proyectos originales no se modificaron.

## Verificación histórica de la entrega

La entrega original documentó una revisión de sus 24 archivos mediante inspección y comprobaciones de solo lectura: sintaxis JSON, resolución de imports locales del ejemplo, enlaces locales de los documentos, cierre de bloques Markdown y espacios finales. También registró el contraste de los datos de la tabla con los cinco manifiestos. Este registro histórico no certifica la reorganización posterior; el procedimiento vigente de verificación de la biblioteca está en [CONTRIBUTING.md](../CONTRIBUTING.md).

No se compiló la base Astro. Sus campos `{{...}}`, el dominio y el enlace de repositorio ficticios deben personalizarse antes de usarla; la instalación y el build corresponden al propietario en el proyecto destino.


### Avisos legales

La evidencia histórica no determina la identidad, la jurisdicción ni los tratamientos de un sitio nuevo. Consulta [la revisión legal](README.base.md#revisión-legal).
