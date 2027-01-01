export default {
  title: 'Información legal',
  summary: 'Condiciones de navegación, privacidad y uso del dispositivo.',
  draft: 'Borrador sin aprobar',
  date: 'Última revisión editorial',
  operator: 'Operador',
  controller: 'Responsable del tratamiento',
  reserved: 'Todos los derechos reservados',
  scroll: 'Astro puede guardar la posición de desplazamiento en el historial y en sessionStorage durante la sesión de la pestaña para restaurarla al volver.',
  theme: 'El tema sigue al sistema sin guardar una elección.',
  limit: 'En rutas bajo demanda la instancia cuenta solicitudes por IP en memoria y rechaza el exceso temporalmente (HTTP 429). Ventana en segundos',
  terms: {
    title: 'Términos y condiciones',
    parts: [
      ['Objeto y alcance', 'Consulta pública de las páginas de este sitio.'],
      ['Condiciones de uso', 'Respeta los derechos de terceros y evita interferir con el servicio.'],
      ['Contenidos y propiedad intelectual', 'La licencia del código, cuando exista, no concede por sí sola derechos sobre contenidos o marcas ni regula el acceso al servicio.'],
      ['Disponibilidad y responsabilidad', 'Puede haber interrupciones. Se mantienen los derechos irrenunciables que reconozca la ley.'],
      ['Cambios y contacto', 'Consulta la fecha de revisión y dirige tus preguntas al operador indicado arriba.'],
    ],
  },
  privacy: {
    title: 'Aviso de privacidad',
    parts: [
      ['Responsable y contacto', 'Para ejercer tus derechos utiliza el contacto del responsable indicado al inicio.'],
      ['Datos, finalidades y bases jurídicas', 'Tu navegador comunica al servidor la IP y la ruta necesarias para entregar la página. Sin esa solicitud no se puede mostrar.'],
      ['Destinatarios y transferencias', 'El alojamiento recibe la solicitud. Los enlaces externos llevan a servicios que reciben su propia solicitud al visitarlos.'],
      ['Conservación', 'La transmisión dura lo que tarda la respuesta. Los registros del servidor requieren una evaluación separada.'],
      ['Derechos y reclamaciones', 'Indica el derecho y la solicitud que permitan localizar tus datos. Si aplica el RGPD, puedes pedir acceso, rectificación, supresión, limitación y, cuando corresponda, oposición, portabilidad o retirada del consentimiento sin efecto retroactivo. Respuesta en un mes, ampliable otros dos con justificación durante el primero. Puedes reclamar ante la autoridad de tu residencia, trabajo o lugar de la infracción en la UE.'],
      ['Decisiones automatizadas', 'La aplicación no crea perfiles ni toma decisiones automatizadas con efectos jurídicos o similares significativos.'],
    ],
  },
  cookies: {
    title: 'Cookies y almacenamiento local',
    parts: [
      ['Qué utilizamos', 'La navegación no requiere guardar preferencias en tu navegador.'],
      ['Inventario', 'En el código revisado no se identificaron cookies HTTP ni uso de localStorage. La infraestructura se revisa por separado.'],
      ['Cómo gestionar tus preferencias', 'Puedes bloquear o borrar datos del sitio en tu navegador. Esto no elimina registros del servidor.'],
    ],
  },
} as const;
