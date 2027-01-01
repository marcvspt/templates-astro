# Guía de contribución

<!-- PLANTILLA: copiar como CONTRIBUTING.md, adaptar el flujo y cambiar las referencias a AGENTS.base.md por AGENTS.md. Retirar esta nota al adoptar la plantilla. -->

Esta guía define cómo preparar, revisar y entregar cambios de forma consistente. Consulta [README.base.md](README.base.md) para conocer el producto.

Consulta las instrucciones técnicas y las responsabilidades de la IA en [AGENTS.base.md](AGENTS.base.md).

## Preparar una contribución

1. Lee `README.md`. Revisa `package.json`, la configuración y las secciones relacionadas antes de decidir la implementación.
2. Mantén el cambio enfocado en un objetivo. El agente trabaja en la rama actual y nunca crea ramas nuevas en Git; si se necesita otra rama, su creación corresponde al propietario.
3. Reutiliza layouts, componentes, lógica, contratos y estilos. Centraliza los textos nuevos antes de consumirlos.
4. Conserva cambios previos del propietario y del equipo. No mezcles limpieza, actualizaciones de dependencias o migraciones ajenas al objetivo.
5. Verifica el resultado según el alcance y actualiza la documentación afectada en la misma contribución.
6. Abre un pull request o merge request con el problema, el comportamiento final, la razón del cambio y la verificación realizada. Añade capturas si cambias la UI y enlaza el issue cuando exista.

## Entorno y dependencias

Sigue el [desarrollo local](README.base.md#desarrollo-local) antes de cambiar código.

- Usa pnpm y respeta los requisitos de Node y pnpm del proyecto.
- Conserva `pnpm-lock.yaml` y `pnpm-workspace.yaml`. El lockfile lo genera pnpm; no inventes ni edites a mano sus resoluciones.
- Las dependencias se añaden por necesidad y con versiones compatibles. Revisa `package.json`, la configuración y las decisiones documentadas en `README.md` antes de incorporar una herramienta.
- No edites ni versiones salidas generadas como `dist/`, `.astro/`, `.netlify/` o `node_modules/`.
- No incluyas `.env`, credenciales ni datos privados en commits, capturas o registros. `.env.example` solo contiene nombres y valores ficticios.

En sesiones con IA, **el propietario ejecuta instalaciones y comandos del proyecto**, incluidos builds, pruebas, servidores, seeds, migraciones y despliegues. El agente entrega los comandos exactos y revisa los resultados. No sustituye pnpm por otra herramienta para eludir esta responsabilidad.

## Convenciones del proyecto

Usa nombres de archivo y rutas en inglés, con la excepción de los slugs de publicaciones en español. Mantén los textos y las traducciones en los catálogos del producto y comprueba los consumidores de cada cambio.

Conserva los comandos nativos de Astro. Comprueba que todo script personalizado de `package.json` empiece con `node --env-file=<ruta>` y que el archivo esté disponible en local y en CI. Mantén los secretos fuera de los archivos versionados. Comprueba que terminal y CI invoquen `pnpm run <script>` sin indicarla. Consulta [Variables de entorno](README.base.md#variables-de-entorno). Si se requiere aislamiento, usa `parseEnv` sin mezclar credenciales heredadas. Prueba archivos ausentes, valores inválidos y argumentos adicionales con datos ficticios.

## Qué comprobar según el cambio

Incluye las pruebas automatizadas de cada cambio de comportamiento en la misma contribución. Prioriza `node:test` con `node:assert/strict` al probar lógica nueva. Cubre el caso normal, los límites y las rutas de error. Añade una prueba de regresión en las correcciones reproducibles. Justifica cualquier otro ejecutor por una necesidad concreta o por compatibilidad con la suite existente. Identifica por separado las comprobaciones ejecutadas y las pendientes.

| Tipo de cambio | Comprobación | Evidencia esperada |
| --- | --- | --- |
| Solo documentación | Rutas, enlaces, comandos y coherencia con los archivos reales; diff y espacios. No requiere build. | Enlaces resueltos y diff limpio. |
| Código, configuración o contenido publicado | `pnpm run build` y scripts de verificación existentes relacionados con el cambio. | Salida y estado de cada comando. |
| Interfaz o interacción | Build y preview; móvil/escritorio, teclado, foco, estados, navegación entre páginas y regreso. | Capturas y recorrido manual. |
| Navegación principal | Comprobar el menú hamburguesa en móvil y los enlaces visibles en escritorio. Probar teclado, tacto, cierre con Escape, retorno del foco y acceso sin JavaScript. | Foco recuperado y enlaces accesibles. |
| Licencia o pie de página | Verificar el año automático y el aviso en móvil y escritorio. Con una licencia SPDX, abrir el enlace del nombre completo sin iniciar sesión y comparar el texto con `LICENSE`. Con `UNLICENSED`, comprobar «Todos los derechos reservados» y con `none`, solo el copyright, ambos sin enlace de licencia. | Aviso y destino público correctos. |
| Componente compartido | Revisar sus consumidores y variantes, incluidos los temas e idiomas implementados. | Variantes revisadas. |
| Contenido, SEO o rutas | 404 propia con estado HTTP 404, `noindex` y regreso al inicio, publicados/borradores, URL, metadatos, canónicas, robots y sitemaps; RSS solo si existe. | Estados HTTP y HTML servido. |
| API, autenticación o datos | Validación del servidor, errores, permisos e aislamiento por usuario; casos límite del dominio. | Casos positivos y negativos aislados. |
| Dependencias o despliegue | Compatibilidad de versiones, lockfile, adaptador, variables y runtime de destino. | Lockfile y configuración revisados. |

Antes del push, ejecuta los controles locales de integridad y seguridad habilitados en el manifiesto según el README. Cuando cambies un script, revisa su alcance, el README y los controles de CI. Comprueba que las pruebas de lógica funcionen sin compilar, que las de salida usen un build reciente y que las de navegador tengan su propio entorno. Evita correcciones automáticas en CI y verifica que los fallos se propaguen.

No anuncies scripts de test, lint o check que no existan. Una compilación correcta no demuestra por sí sola que pasaron esas comprobaciones. Si queda algún caso sin cubrir, explica el motivo y cómo verificarlo.

### Revisión legal

- [ ] Mantén una página prerenderizada por idioma en `/legal/` con el prefijo correspondiente. Verifica un main y H1, índice y pie en orden `#terms`, `#privacy`, `#cookies`, teclado, 320 px, escritorio, traducciones y regreso sin JS.
- [ ] Revisa `src/lib/legal.ts` y `src/lib/legal/` al cambiar licencias, proveedores, formularios, registros, almacenamiento o idiomas. Confirma identidad y canales, bases por finalidad, transferencias, plazos, ejercicio de derechos e inventario con el titular. Comprueba red y almacenamiento sin consentimiento y al retirarlo si procede.
- [ ] Mantén borrador y noindex hasta la revisión editorial. Exige `pnpm run legal:check` en la publicación, fuera de la CI inicial.

## Documentación

- `README.md`: producto, configuración, uso y documentación técnica actual.
- `AGENTS.md`: arquitectura, contratos, comandos y reglas que necesiten los siguientes agentes.
- `CONTRIBUTING.md`: contribución, validación y commits.

Describe lo implementado y retira instrucciones obsoletas. Si hay traducciones del README, actualiza primero la versión principal en español y después sus traducciones.

Actualiza ejemplos, guías y traducciones afectadas al cambiar comandos, opciones, rutas o comportamiento.

## Mensajes de commit

Usa un prefijo con inicial mayúscula y una descripción breve en español, sin punto final. El ámbito es opcional:

```text
Prefijo: descripción del cambio
Prefijo(área): descripción del cambio
```

| Prefijo | Uso | Ejemplo |
| --- | --- | --- |
| `Fix:` | Corregir un defecto funcional o visual. | `Fix(menu): corrige el cierre con Escape` |
| `Feature:` | Añadir funcionalidad. | `Feature: agrega un filtro por categoría` |
| `Refactor:` | Reorganizar sin cambiar comportamiento. | `Refactor: centraliza las rutas del sitio` |
| `Style:` | Formato del código. | `Style: unifica la indentación` |
| `UI:` | Cambios de diseño. | `UI: ajusta la jerarquía del encabezado` |
| `Docs:` | Documentación. | `Docs: documenta las convenciones del proyecto` |
| `Test:` | Pruebas. | `Test: cubre la validación de fechas` |
| `Perf:` | Rendimiento. | `Perf: reduce JavaScript en la portada` |
| `Build:` | Dependencias o compilación. | `Build: actualiza la integración de sitemap` |
| `CI:` | Integración y despliegue automatizados. | `CI: agrega la validación del build` |
| `Chore:` | Mantenimiento restante. | `Chore: actualiza archivos ignorados` |
| `Revert:` | Revertir un cambio anterior. | `Revert: revierte el cambio de navegación` |

Conserva `Fix:` y `Feature:`; evita alternarlos con `fix:` y `feat:`. Usa verbos concretos: agrega, corrige, actualiza, elimina. Separa cambios independientes en commits distintos. Si hace falta contexto, añade un cuerpo después de una línea en blanco.

Usa el ámbito solo si identifica mejor el cambio.

## Entrega

Explica qué cambió y por qué, qué se comprobó y qué sigue pendiente. No afirmes resultados de ejecución que no hayas recibido.

- [ ] Revisar el diff y los archivos nuevos.
- [ ] Registrar comprobaciones, resultados y evidencia.
- [ ] Indicar pendientes, motivos y comandos necesarios.
