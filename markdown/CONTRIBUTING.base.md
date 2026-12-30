# Guía de contribución

<!-- PLANTILLA: copiar como CONTRIBUTING.md, adaptar el flujo y cambiar las referencias a AGENTS.base.md por AGENTS.md. Retirar esta nota al adoptar la plantilla. -->

Esta guía define cómo preparar, revisar y entregar cambios de forma consistente. La organización del código, las convenciones técnicas y las responsabilidades de la IA se describen en [AGENTS.base.md](AGENTS.base.md).

## Preparar un cambio

1. Lee `README.md` y las convenciones vigentes en `AGENTS.md`. Revisa `package.json`, la configuración y las secciones relacionadas antes de decidir la implementación.
2. Mantén el cambio enfocado en un objetivo. El agente trabaja en la rama actual y nunca crea ramas nuevas en Git; si se necesita otra rama, su creación corresponde al propietario.
3. Reutiliza layouts, componentes, lógica, contratos y estilos. Centraliza los textos nuevos antes de consumirlos.
4. Conserva cambios previos del propietario y del equipo. No mezcles limpieza, actualizaciones de dependencias o migraciones ajenas al objetivo.
5. Verifica el resultado según el alcance y actualiza la documentación afectada en la misma contribución.
6. Abre un pull request o merge request con el problema, el comportamiento final, la razón del cambio y la verificación realizada. Añade capturas si cambias la UI y enlaza el issue cuando exista.

## Entorno y dependencias

- Usa pnpm y respeta los requisitos de Node y pnpm del proyecto.
- Conserva `pnpm-lock.yaml` y `pnpm-workspace.yaml`. El lockfile lo genera pnpm; no inventes ni edites a mano sus resoluciones.
- Las dependencias se añaden por necesidad y con versiones compatibles. Revisa `package.json`, la configuración y las decisiones documentadas en `README.md` y `AGENTS.md` antes de incorporar una herramienta.
- No edites ni versiones salidas generadas como `dist/`, `.astro/`, `.netlify/` o `node_modules/`.
- No incluyas `.env`, credenciales ni datos privados en commits, capturas o registros. `.env.example` solo contiene nombres y valores ficticios.

En sesiones con IA, **el propietario ejecuta instalaciones y comandos del proyecto**, incluidos builds, pruebas, servidores, seeds, migraciones y despliegues. El agente entrega los comandos exactos y revisa los resultados. No sustituye pnpm por otra herramienta para eludir esta responsabilidad.

## Qué verificar

Incluye las pruebas automatizadas de cada cambio de comportamiento en la misma contribución. Prioriza `node:test` con `node:assert/strict` al probar lógica nueva. Cubre el caso normal, los límites y las rutas de error. Añade una prueba de regresión en las correcciones reproducibles. Justifica cualquier otro ejecutor por una necesidad concreta o por compatibilidad con la suite existente. Identifica por separado las comprobaciones ejecutadas y las pendientes.

| Tipo de cambio | Comprobación |
| --- | --- |
| Solo documentación | Rutas, enlaces, comandos y coherencia con los archivos reales; diff y espacios. No requiere build. |
| Código, configuración o contenido publicado | `pnpm run build` y scripts de verificación existentes relacionados con el cambio. |
| Interfaz o interacción | Build y preview; móvil/escritorio, teclado, foco, estados, navegación entre páginas y regreso. |
| Navegación principal | Comprobar el menú hamburguesa en móvil y los enlaces visibles en escritorio. Probar teclado, tacto, cierre con Escape, retorno del foco y acceso sin JavaScript. |
| Licencia o pie de página | Verificar el año automático y el aviso en móvil y escritorio. Con una licencia SPDX, abrir el enlace del nombre completo sin iniciar sesión y comparar el texto con `LICENSE`. Con `UNLICENSED`, comprobar «Todos los derechos reservados» y con `none`, solo el copyright, ambos sin enlace de licencia. |
| Componente compartido | Revisar sus consumidores y variantes, incluidos los temas e idiomas implementados. |
| Contenido, SEO o rutas | 404 propia con estado HTTP 404, `noindex` y regreso al inicio, publicados/borradores, URL, metadatos, canónicas, robots y sitemaps; RSS solo si existe. |
| API, autenticación o datos | Validación del servidor, errores, permisos e aislamiento por usuario; casos límite del dominio. |
| Dependencias o despliegue | Compatibilidad de versiones, lockfile, adaptador, variables y runtime de destino. |

Cuando cambies un script, revisa su alcance, el README y los controles de CI. Comprueba que las pruebas de lógica funcionen sin compilar, que las de salida usen un build reciente y que las de navegador tengan su propio entorno. Evita correcciones automáticas en CI y verifica que los fallos se propaguen.

No anuncies scripts de test, lint o check que no existan. Una compilación correcta no demuestra por sí sola que pasaron esas comprobaciones. Si queda algún caso sin cubrir, explica el motivo y cómo verificarlo.

## Documentación

- `README.md`: producto, configuración, uso y documentación técnica actual.
- `AGENTS.md`: arquitectura, contratos, comandos y reglas que necesiten los siguientes agentes.
- `CONTRIBUTING.md`: contribución, validación y commits.

Describe lo implementado y retira instrucciones obsoletas. Si hay traducciones del README, actualiza primero la versión principal en español y después sus traducciones.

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

## Entrega

Explica qué cambió y por qué, qué se comprobó y qué sigue pendiente. No afirmes resultados de ejecución que no hayas recibido.

