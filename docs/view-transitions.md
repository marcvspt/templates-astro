# Prompt para homologar las transiciones en un proyecto Astro

Implementa View Transitions en este proyecto Astro para que la navegación entre páginas se sienta natural. Trabaja en la rama actual, lee las instrucciones del repositorio y conserva los cambios previos. Adapta el código existente sin regenerar el proyecto ni sustituir su diseño.

## Patrón compartido

1. Comprueba la versión instalada y la [guía oficial de Astro](https://docs.astro.build/en/guides/view-transitions/). Identifica los layouts, routers y animaciones existentes. Evita duplicarlos. Si la versión exige una migración incompatible, explica el bloqueo antes de cambiar dependencias.
2. Importa `{ ClientRouter, fade }` de `astro:transitions`. Usa un único `<ClientRouter fallback="swap" />` en el `head` de cada página participante. Añade `transition:animate={fade({ duration: '160ms' })}` al `html` conservando sus atributos. Aplica el mismo fundido al avanzar y retroceder. Evita desplazamientos, zoom, retrasos artificiales y animaciones de entrada en la primera carga.
3. Respeta `prefers-reduced-motion` y la navegación sin JavaScript. Conserva enlaces reales, teclado, foco, títulos, anuncios de ruta, idioma, tema, scroll y fragmentos. Evita saltos por la barra de desplazamiento. Si la API de transiciones no está disponible, permite el intercambio sin animación.
4. Usa `prefetch: false` en la configuración de Astro para evitar solicitudes especulativas. Si el proyecto ya tiene una política explícita de precarga, revisa sus consumidores y conserva las excepciones justificadas. No añadas dependencias, almacenamiento propio ni telemetría. Revisa el almacenamiento del router instalado. Astro puede usar el historial y `sessionStorage` para restaurar el desplazamiento. Actualiza los inventarios y avisos afectados en cada idioma, sin asumir que se ha revisado el despliegue.

## Integración

- Revisa scripts, componentes interactivos e islas. Los módulos procesados pueden ejecutarse solo una vez. Inicializa el DOM de forma idempotente en `astro:page-load` o usa delegación estable. Usa `astro:after-swap` para ajustes que deban ocurrir antes de pintar y `astro:before-swap` para liberar listeners, temporizadores, observadores y recursos de la vista anterior. Evita referencias a nodos retirados y acciones duplicadas.
- Comprueba menú móvil, selector de idioma, anclas legales, tema, consentimiento, formularios, autenticación, widgets y analítica donde existan. Conserva las recargas completas necesarias con `data-astro-reload`. Evita persistir datos privados, estado obsoleto o elementos completos por defecto. Documenta cualquier excepción.

## Verificación y entrega

Añade pruebas de regresión con las herramientas existentes. Respeta las restricciones locales de ejecución. Comprueba varias idas y vueltas entre páginas, atrás y adelante, enlaces con fragmento, 404, navegación directa, móvil, escritorio, teclado, movimiento reducido y JavaScript desactivado. Comprueba que no haya destellos, errores de consola, solicitudes inesperadas ni eventos duplicados. Verifica que los controles respondan después de volver.

Actualiza la documentación del proyecto. Resume los archivos modificados, las excepciones y los resultados reales. Indica los comandos pendientes y qué debe observarse si no puedes ejecutarlos. No hagas commit, publicación ni despliegue.
