# Guía de adopción

Procedimiento para convertir los archivos de esta biblioteca en un proyecto con documentación propia. Consulta el inventario y los comandos de copia e instalación en el [README de la biblioteca](../README.md).

Este documento, `ALWAYS.base.md`, `CONVENTIONS.base.md` y `ANALYSIS.base.md` se consultan desde `markdown/` y permanecen únicamente en esta biblioteca.

## Preparar el destino

1. Define el alcance, el perfil de renderizado, la política de rastreo y las capacidades necesarias.
2. Crea un proyecto Astro o revisa el manifiesto de uno existente. Consulta requisitos y paquetes en [ALWAYS.base.md](ALWAYS.base.md).
3. Copia `README.base.md`, `AGENTS.base.md` y `CONTRIBUTING.base.md` como `README.md`, `AGENTS.md` y `CONTRIBUTING.md` en la raíz del destino. No uses los documentos propios de la raíz de esta biblioteca.
4. En los tres documentos copiados, cambia todas las referencias a esos tres nombres `*.base.md` por sus nombres finales. El bloque de copia del README hace esta conversión.
5. Copia o fusiona las configuraciones de `config/`, incluido `package.json`, en la raíz del destino. En un producto existente, conserva sus paquetes, scripts e identidad al fusionar el manifiesto. Copia únicamente los archivos necesarios de `src/`, conservando las rutas. Los alias de `tsconfig.json` se interpretan desde la raíz del producto, no desde `config/` de esta biblioteca.
6. Completa los campos `{{...}}` y adapta el dominio, el enlace ficticio, la identidad, los textos y la paleta. Adapta también `name`, `version` y `description` de `package.json` y fija la versión exacta de pnpm en `packageManager`. Registra únicamente capacidades implementadas.
7. Traslada las decisiones a la configuración, el README y el contexto técnico de AGENTS. Las convenciones vigentes están en [AGENTS.base.md](AGENTS.base.md); los ejemplos explicados, en [CONVENTIONS.base.md](CONVENTIONS.base.md).
8. El propietario instala las dependencias y ejecuta las comprobaciones reales desde el destino. Documenta los resultados recibidos.
9. Retira las notas de edición y la sección de preparación de `AGENTS.md`. Elimina del destino cualquier copia de los documentos auxiliares y toda referencia a `*.base.md`, `markdown/` o la ubicación de esta biblioteca que haya quedado de la preparación. Conserva los originales aquí.

La base de ejemplo es estática y pública. Si eliges SSR, configura el adaptador y la política de prerender de cada ruta; si usas `base` para un subdirectorio, adapta conjuntamente los enlaces, la navegación y las URL de SEO.

## Copiar únicamente robots

El ejemplo está en [src/pages/robots.txt.ts](../src/pages/robots.txt.ts). Para reutilizarlo:

1. Copia el archivo a `src/pages/robots.txt.ts` del destino.
2. Confirma que el destino define `site` y registra `sitemap()` desde `@astrojs/sitemap`.
3. Comprueba el alias `@/lib/*` y el mensaje `TEXTS_GENERAL.errors.siteRequired`. Si existe otro catálogo, adapta el import sin reemplazar sus textos.
4. Revisa las URL si el despliegue usa un subdirectorio. El ejemplo asume la raíz `/`.
5. Evita definir también `public/robots.txt`, porque ambas rutas colisionan.
6. Confirma que permitir rastreo es la política del producto y que el build genera el índice de sitemap anunciado.

El endpoint se prerenderiza incluso con salida server. Copiarlo no requiere layouts ni componentes del ejemplo. Robots no protege contenido privado ni garantiza desindexación.

## Mantener el producto adoptado

| Responsabilidad | Documento definitivo |
| --- | --- |
| Producto, configuración, comandos y uso | `README.md`. |
| Arquitectura, contratos y convenciones vigentes | `AGENTS.md`. |
| Contribución, comprobaciones y commits | `CONTRIBUTING.md`. |

Una guía de despliegue separada se añade solo si la operación lo necesita y se enlaza desde el README. Los documentos definitivos deben permitir continuar el trabajo sin depender de esta biblioteca.

## Comprobación final

- [ ] Los tres documentos definitivos tienen sus nombres finales y enlaces entre ellos válidos.
- [ ] No quedan campos `{{...}}`, notas de edición, dominios ni enlaces ficticios.
- [ ] La configuración está en la raíz del destino y los imports resuelven desde sus rutas reales.
- [ ] Node, pnpm, paquetes, adaptador y política de renderizado son coherentes.
- [ ] `packageManager` fija la versión exacta de pnpm; el lockfile lo generó pnpm.
- [ ] El README anuncia únicamente scripts, rutas y capacidades implementados.
- [ ] Los textos propios y metadatos proceden del catálogo o los diccionarios elegidos.
- [ ] Se comprobaron build, preview y los casos pertinentes; las verificaciones sin ejecutar están identificadas.
- [ ] Las convenciones necesarias están incorporadas en `AGENTS.md`.
- [ ] No quedan archivos `*.base.md`, la sección de preparación ni referencias que dependan de la biblioteca.

Esta limpieza se aplica al proyecto destino. Los documentos de referencia se conservan en `markdown/` de esta biblioteca.

