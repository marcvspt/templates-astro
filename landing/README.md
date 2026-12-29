# Templates Astro

Landing estática en español de [@marcvspt/templates-astro](https://www.npmjs.com/package/@marcvspt/templates-astro). Está separada del [generador](../cli/README.md) y de los archivos que este copia. El comando principal se define en [site.ts](src/lib/site.ts) y las variantes en [texts.ts](src/lib/texts.ts).

## Desarrollo

El propietario ejecuta estos comandos desde `landing/` con Node 26 o posterior y pnpm 12.31.0.

```sh
pnpm install
pnpm run dev
```

Conserva el lockfile generado en esta carpeta. La landing usa TypeScript 7.1.2. Astro Check 0.9.12 admite TypeScript 5 y 6, por lo que se omite. El build no sustituye la comprobación de tipos.

## Publicación

Define `SITE_URL` en el entorno del proceso de build con el origen HTTPS definitivo, sin subruta. El sitio se sirve desde la raíz del dominio. Si se omite esta variable, las páginas llevan `noindex` y se omiten las canónicas, Open Graph y el sitemap para evitar indexar vistas previas.

```sh
pnpm run build
pnpm run preview
```

Publica el contenido de `landing/dist/`. Verifica la canónica de la portada, `/robots.txt`, `/sitemap-index.xml` y que una ruta inexistente devuelva HTTP 404 con `noindex` y enlace de regreso.

En móvil y escritorio, comprueba el foco con teclado, los tres modos y el texto copiado en HTTPS o localhost. Si se deniega el acceso al portapapeles, debe seleccionarse el comando para copiarlo manualmente. Sin JavaScript debe seguir visible el comando del asistente.

## Licencia

La landing se distribuye bajo la [GNU General Public License, versión 3](LICENSE) (`GPL-3.0-only`).
