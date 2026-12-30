# Templates Astro

Landing estática en español de [@marcvspt/templates-astro](https://www.npmjs.com/package/@marcvspt/templates-astro). Está separada del [generador](../cli/README.md) y de los archivos que este copia. El comando principal se define en [site.ts](src/lib/site.ts) y las variantes en [texts.ts](src/lib/texts.ts).

## Desarrollo

El propietario ejecuta estos comandos desde `landing/` con Node 26 o posterior y pnpm 12.31.0.

```sh
pnpm install
pnpm run dev
```

Conserva el lockfile generado en esta carpeta. La landing usa TypeScript 7.1.2. Astro Check 0.9.12 admite TypeScript 5 y 6, por lo que se omite. El build no sustituye la comprobación de tipos.

## Variables de entorno

Verifica que `NODE_ENV` corresponda a desarrollo al ejecutar `pnpm run dev` y a producción al ejecutar `pnpm run build`. Si la herramienta ya establece el valor correcto, no hace falta duplicarlo.

En Netlify, deja sin marcar `Contains secret` para `NODE_ENV` y `SITE_URL`. Ambos valores son públicos. Si marcas alguno como secreto, el [escáner de Netlify](https://docs.netlify.com/build/environment-variables/secrets-controller/) puede bloquear el despliegue al encontrar su valor en la documentación o en el sitio generado.

Declara las variables de la aplicación en [astro.config.mjs](astro.config.mjs) con `env.schema` y `envField` de `astro/config`. Usa `astro:env/server` en servidor y reserva `astro:env/client` para datos públicos que necesite el navegador.

`SITE_URL` es un origen público opcional de servidor. Astro necesita conocerlo antes de cargar los módulos virtuales para configurar `site` y el sitemap. La configuración usa `getEnv` y `validateEnvVariable` de `astro/env/runtime` para leer el entorno del proceso y aplicar el mismo campo del esquema. La portada y `robots.txt` usan el origen ya configurado. El archivo [.env.example](.env.example) documenta el formato. Copiarlo a `.env` por sí solo no configura `site`.

## Publicación

Define `SITE_URL` en el entorno del proceso de build con el origen HTTPS definitivo, sin subruta. El sitio se sirve desde la raíz del dominio. Si se omite esta variable, las páginas llevan `noindex` y se omiten las canónicas, Open Graph y el sitemap para evitar indexar vistas previas.

```sh
pnpm run build
pnpm run preview
```

Publica el contenido de `landing/dist/`. Verifica la canónica de la portada, `/robots.txt`, `/sitemap-index.xml` y que una ruta inexistente devuelva HTTP 404 con `noindex` y enlace de regreso.

En móvil y escritorio, comprueba el foco con teclado, los tres modos y el texto copiado en HTTPS o localhost. Si se deniega el acceso al portapapeles, debe seleccionarse el comando para copiarlo manualmente. Sin JavaScript debe seguir visible el comando del asistente.

En la portada y la 404, comprueba que por debajo de `40rem` el menú hamburguesa muestre Documentación y GitHub incluso sin JavaScript. Con JavaScript, verifica el cierre al pulsar fuera, elegir un enlace o salir con Tab. Escape debe devolver el foco al control. Al ampliar la ventana, los enlaces deben quedar visibles en línea y el menú debe permanecer cerrado al volver a móvil.

## Licencia

La landing se distribuye bajo la [GNU General Public License, versión 3](../LICENSE) (`GPL-3.0-only`).
