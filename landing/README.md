# Templates Astro

Landing estática en español de [@marcvspt/templates-astro](https://www.npmjs.com/package/@marcvspt/templates-astro). Está separada del [generador](../cli/README.md) y de los archivos que este copia.

## Qué puedes hacer

Compara los modos de uso y copia el comando de la CLI.

## Cómo empezar

Elige un modo en la portada y usa el botón de copia. Sigue [la guía del asistente](../cli/README.md#cómo-empezar) en la carpeta donde crearás el proyecto.

## Tecnologías y arquitectura

Astro prerenderiza la portada, el [aviso legal](src/pages/legal.astro) y la 404 con Tailwind CSS mediante Vite. El [adaptador de Netlify](astro.config.mjs) está configurado. El sitemap se limita a la portada.

El [layout](src/layouts/BaseLayout.astro) usa `ClientRouter` con `fallback="swap"`, fundido de 160 ms y `prefetch: false`. Astro respeta el movimiento reducido. El menú libera sus listeners antes del intercambio y el panel de comandos se prepara al insertarse.

## Desarrollo local

Antes de arrancar revisa [el entorno](#variables-de-entorno). El propietario ejecuta estos comandos desde `landing/` con Node 26 o posterior y pnpm 12.31.0.

```sh
pnpm install
pnpm run dev
```

Conserva el lockfile generado en esta carpeta. La landing usa TypeScript 7.1.2. Astro Check 0.9.12 admite TypeScript 5 y 6, por lo que se omite. El build no sustituye la comprobación de tipos.

## Variables de entorno

| Nombre | Finalidad | Obligatoria | Alcance | Entorno |
| --- | --- | --- | --- | --- |
| `NODE_ENV` | Modo de ejecución | Sí | Proceso de servidor | Desarrollo o producción |
| `SITE_URL` | Origen público para metadatos y rastreo | No | Configuración de servidor | Desarrollo y build |

Verifica que `NODE_ENV` corresponda a desarrollo al ejecutar `pnpm run dev` y a producción al ejecutar `pnpm run build`. Si la herramienta ya establece el valor correcto, no hace falta duplicarlo.

En Netlify, deja sin marcar `Contains secret` para `NODE_ENV` y `SITE_URL`. Ambos valores son públicos. Si marcas alguno como secreto, el [escáner de Netlify](https://docs.netlify.com/build/environment-variables/secrets-controller/) puede bloquear el despliegue al encontrar su valor en la documentación o en el sitio generado.

Declara las variables de la aplicación en [astro.config.mjs](astro.config.mjs) con `env.schema` y `envField` de `astro/config`. Usa `astro:env/server` en servidor y reserva `astro:env/client` para datos públicos que necesite el navegador.

Los scripts personalizados `ci` y `security` empiezan con `node --env-file=../scripts/public.env`. El archivo compartido solo admite valores públicos. Mantén `dev`, `build`, `preview` y `astro` sin argumentos de entorno.

`SITE_URL` es un origen público opcional de servidor. Astro necesita conocerlo antes de cargar los módulos virtuales para configurar `site` y el sitemap. La configuración usa `getEnv` y `validateEnvVariable` de `astro/env/runtime` para leer el entorno del proceso y aplicar el mismo campo del esquema. La portada y `robots.txt` usan el origen ya configurado. El archivo [.env.example](.env.example) documenta el formato. Copiarlo a `.env` por sí solo no configura `site`.

## Comandos

| Comando | Directorio y finalidad | Requisitos y efectos |
| --- | --- | --- |
| `pnpm install` | `landing/`, preparar dependencias | Genera o actualiza el lockfile local. |
| `pnpm run dev` | `landing/`, desarrollo | Con dependencias, inicia el servidor local. |
| `pnpm run ci` | Compilar la landing | Desde `landing/`, instala con lockfile congelado y ejecuta `pnpm run build`. |
| `pnpm run security` | Revisar antes del push | Desde `landing/`, audita su lockfile y revisa el repositorio completo con Git y Docker en ejecución. |
| `pnpm run build` | `landing/`, producción | Compila con el entorno configurado. |
| `pnpm run preview` | `landing/`, revisión local | Sirve el build si el adaptador lo admite. |
| `pnpm run astro` | `landing/`, CLI de Astro | Efecto según el subcomando. |
| `pnpm run test:site` | `landing/`, estructura legal y enlaces del pie | Requiere un build reciente. |

## Organización del proyecto

El comando principal se define en [site.ts](src/lib/site.ts) y las variantes en [texts.ts](src/lib/texts.ts). Las rutas viven en `src/pages/` y los componentes en `src/components/`.

## Privacidad y condiciones de uso

El pie e índice comparten `LegalLinks` y enlazan a `/legal/#terms`, `/legal/#privacy` y `/legal/#cookies`. Conserva noindex y la exclusión del sitemap. Ejecuta `pnpm run test:site` después del build con `../scripts/test.env`. La CI lo incluye. Revisa [los bloqueos de publicación](../docs/legal.md) antes de desplegar. El aviso describe la navegación, la copia local, los enlaces externos y la licencia. Se limita a esta landing. No se incluye en los proyectos generados.

Antes de publicar, revisa el ámbito territorial del [RGPD, artículos 3 y 13](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A32016R0679) y la legislación nacional aplicable. La configuración del adaptador no acredita el alojamiento efectivo. Antes de publicar, completa [los textos del aviso](src/lib/texts.ts) con la información real del despliegue.

- Identifica al responsable y un canal privado para ejercer derechos. Incluye al representante y al delegado de protección de datos cuando corresponda.
- Confirma qué registran el alojamiento y la CDN, con qué fines, base jurídica por finalidad, destinatarios y plazos de conservación o criterios para fijarlos. Si invocas interés legítimo, identifica el interés y documenta la ponderación.
- Verifica las transferencias fuera del EEE y, cuando existan, indica la decisión de adecuación o las garantías aplicables y cómo consultarlas.

En una sesión limpia del sitio desplegado, revisa las solicitudes, las cabeceras `Set-Cookie`, el almacenamiento y los scripts añadidos por el proveedor. Repite al cambiar de modo y copiar. El código actual no incorpora rastreadores. Si se añade almacenamiento o acceso al dispositivo que requiera consentimiento, bloquéalo hasta que se acepte y permite rechazarlo y retirar el permiso con facilidad. Consulta el [artículo 5.3 de la Directiva de privacidad electrónica](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A32009L0136) y su transposición nacional.

## SEO y rastreo

Define `SITE_URL` en el entorno del proceso de build con el origen HTTPS definitivo, sin subruta. El sitio se sirve desde la raíz del dominio. Si se omite esta variable, las páginas llevan `noindex` y se omiten las canónicas, Open Graph y el sitemap para evitar indexar vistas previas. `/robots.txt` permite el rastreo y solo anuncia el sitemap con origen configurado. No hay RSS.

## Verificación

```sh
pnpm run build
pnpm run preview
```

Con origen configurado verifica la canónica de la portada, `/robots.txt`, `/sitemap-index.xml` y que una ruta inexistente devuelva HTTP 404 con `noindex` y enlace de regreso. Con y sin `SITE_URL`, abre `/legal/` desde ambos pies sin JavaScript. Comprueba su título, `noindex`, la licencia y el regreso al inicio.

Recorre portada, aviso y regreso varias veces, también con atrás y adelante. Comprueba las anclas, el menú y la copia después de volver. Repite con movimiento reducido y verifica que no haya animación ni solicitudes por pasar el cursor sobre enlaces.

En móvil y escritorio, comprueba el foco con teclado, los tres modos y el texto copiado en HTTPS o localhost. Si se deniega el acceso al portapapeles, debe seleccionarse el comando para copiarlo manualmente. Sin JavaScript debe seguir visible el comando del asistente.

En la portada y la 404, comprueba que por debajo de `40rem` el menú hamburguesa muestre Documentación y GitHub incluso sin JavaScript. Con JavaScript, verifica el cierre al pulsar fuera, elegir un enlace o salir con Tab. Escape debe devolver el foco al control. Al ampliar la ventana, los enlaces deben quedar visibles en línea y el menú debe permanecer cerrado al volver a móvil.

## Despliegue

Configura `SITE_URL` en el proceso del proveedor, ejecuta `pnpm run build` desde `landing/` y publica `landing/dist/`. Comprueba la 404 también en el alojamiento.

## Solución de problemas

Si faltan las canónicas, comprueba que el proceso reciba el origen sin rutas. Si el portapapeles falla, copia la selección manualmente.

## Colaboración

Consulta [CONTRIBUTING.md](../CONTRIBUTING.md) y [AGENTS.md](../AGENTS.md).

## Licencia

La landing se distribuye bajo la [GNU General Public License, versión 3](../LICENSE) (`GPL-3.0-only`).
