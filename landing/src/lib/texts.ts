export const texts = {
  skip: 'Saltar al contenido',
  docs: 'Documentación',
  nav: 'Enlaces del proyecto',
  intro: 'Crea tu proyecto Astro con TypeScript estricto y Tailwind CSS. Elige el resto desde tu terminal.',
  modes: 'Modo de ejecución',
  commands: [
    ['Asistente', '', 'Pega el comando en tu terminal y sigue los pasos en español.'],
    ['Simulación', ' demo --defaults --dry-run', 'Revisa el plan para demo sin escribir archivos ni instalar paquetes.'],
    ['Ayuda', ' --help', 'Consulta todas las opciones disponibles en tu terminal.'],
  ],
  copy: 'Copiar comando',
  success: 'Comando copiado',
  manual: 'Selecciona el comando y cópialo manualmente.',
  features: 'Opciones del asistente',
  items: [
    ['Renderizado', 'Genera un sitio estático o usa un servidor con Node, Netlify, Vercel o Cloudflare.'],
    ['Contenido y SEO', 'Elige los idiomas de tu sitio y activa RSS, sitemap y robots.txt por separado.'],
    ['Pruebas y CI', 'Empieza con node:test y elige qué controles de integridad y seguridad ejecutar en tu repositorio.'],
  ],
  faq: 'Preguntas frecuentes',
  answers: [
    ['¿Qué necesito para empezar?', 'La CLI funciona desde Node 24. Para trabajar en el proyecto generado usa Node 26 o posterior y pnpm 10.26.0 o posterior. Si eliges ESLint, usa Node 26.3.0 o posterior.'],
    ['¿Puedo usarlo en un proyecto existente?', 'Sí. Ejecuta el asistente en la raíz de tu proyecto Astro. Revisa el plan antes de confirmar. Se guarda una copia de seguridad y se reemplazan archivos completos, incluido package.json.'],
    ['¿Qué incluye la configuración inicial?', 'Un sitio estático en español con TypeScript 7, Tailwind CSS 4, página 404, Open Graph, sitemap, robots.txt, pruebas con Node y documentación. Astro Check se omite por compatibilidad con TypeScript 7.'],
  ],
  missing: 'Página no encontrada',
  back: 'Volver al inicio',
} as const;
