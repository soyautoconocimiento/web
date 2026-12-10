/* ==========================================================
   SOY AUTOCONOCIMIENTO — DATOS DE OFERTA
   Acá se editan servicios y cursos. No hace falta tocar
   index.html, styles.css ni script.js para agregar/quitar uno.
   ========================================================== */

const SITE_DATA = {

  /* El servicio que abre el sitio. 2026-09-12: vivia escrito a mano dentro de
     `index.html`, en el hero, con sus datos en atributos `data-`. Dos fuentes
     para lo mismo es la falta que el nodo del cliente existe para terminar, y
     ademas dejaba a Marcela sin poder cambiar con que servicio se presenta.
     Ahora es un servicio como los otros, marcado con `hero: true`. */
  hero: "floral",

  services: [
    {
      id: "floral",
      type: "service",
      hero: true,
      title: "Terapia Floral Evolutiva",
      heroTitle: "Terapia Floral Evolutiva",
      description: "Te acompaño en un camino de autoconocimiento y trabajo personal, donde las Flores de Bach son el apoyo para cultivar tu bienestar y una vida más plena.\n\n\u201cEl bienestar nace de conocernos profundamente y vivir en coherencia con nuestra verdadera naturaleza.\u201d",
      format: "Online · Zoom",
      duration: "1 hora",
      image: "assets/hero-terapia-floral-warm.webp",
      urlAgenda: "https://calendar.app.google/bakqzB6p1NStA3Hy6"
    },
    {
      id: "constelaciones",
      regalo: "Regala una Constelación Familiar: una hora, en un espacio íntimo, para mirar la propia historia familiar con otros ojos.",
      type: "service",
      title: "Constelación Familiar",
      description: "En un espacio íntimo e individual, miramos juntos lo que tu historia familiar mueve en ti sin que lo veas, y que hoy puede estar frenando tu crecimiento.",
      format: "Online · Zoom",
      duration: "1 hora",
      image: "assets/constelaciones.webp",
      urlAgenda: "https://calendar.app.google/bakqzB6p1NStA3Hy6"
    },
    {
      id: "tarot",
      regalo: "Regala una Lectura de Tarot: una hora para mirar hacia adentro, con un lenguaje simbólico y espiritual.",
      type: "service",
      title: "Lectura de Tarot",
      description: "Las cartas son imágenes que hablan de ti. Te acompaño a leerlas para mirarte por dentro y vivir con más conciencia y coherencia.",
      format: "Online · Zoom",
      duration: "1 hora",
      image: "assets/curso_tarot-marcela-20261009.webp",
      urlAgenda: "https://calendar.app.google/bakqzB6p1NStA3Hy6"
    },
    {
      id: "carta-astral",
      regalo: "Regala una Carta Astral: una hora para leer su mapa natal y reconocer tu camino personal.",
      type: "service",
      title: "Carta Astral",
      description: "Leemos juntos tu carta natal, en su lenguaje de símbolos, para reconocer tus fortalezas y tus desafíos. Si lo decides, después podemos profundizar con Flores de Bach.",
      format: "Online · Zoom",
      duration: "1 hora",
      image: "assets/carta_astral.webp",
      urlAgenda: "https://calendar.app.google/bakqzB6p1NStA3Hy6"
    }
  ],

  /* CURSOS. Mismo modal que Servicios por ahora (título, descripción,
     formato, duración, botones). Si más adelante se necesita mostrar el
     temario completo, se agrega un campo "lessons: [...]" a cada curso
     y se extiende el modal, sin tocar la estructura de datos existente.

     Las imágenes están optimizadas para web y se mantienen separadas
     de sus originales de archivo. */
  courses: [
    {
      id: "curso-astrologia",
      type: "course",
      title: "Astrología",
      description: "Aprende el lenguaje de los astros y lee tu propia carta, para conocerte un poco más.",
      format: "Online · Zoom",
      requirement: "Entrevista previa",
      image: "assets/curso_astrologia.webp",
      urlAgenda: null
    },
    {
      id: "curso-tarot-2026",
      type: "course",
      title: "Tarot 2026",
      description: "Aprende a leer las cartas con tu intuición, y a mirar tus procesos y tu vida con otros ojos.\nArcanos Mayores y Menores · Tiradas · Relación con tu carta astral.",
      format: "Online · Zoom",
      requirement: "Entrevista previa",
      image: "assets/curso_tarot.webp",
      urlAgenda: null
    }
  ],

  /* TESTIMONIOS. Vacío por ahora — la clienta está recopilando los
     primeros. El bloque en el modal "Quién soy" se mantiene oculto
     mientras este array esté vacío; en cuanto se agregue el primer
     objeto, aparece solo, sin tocar HTML/CSS.
     Formato: { quote: "...", author: "Nombre o iniciales" } */
  testimonials: []

};
