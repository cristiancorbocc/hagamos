import { GA_MEASUREMENT_ID } from '../config/site';
// Preguntas frecuentes: se muestran en /como-funciona y se publican como FAQPage (JSON-LD).
// Regla AEO: el texto estructurado debe ser idéntico al visible. Solo afirmaciones verdaderas hoy.

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQ: FaqEntry[] = [
  {
    question: '¿Qué es Che, hagamos?',
    answer:
      'Un sitio web para decidir qué hacer en Buenos Aires: te propone hasta tres planes para salir en pareja, con amigos, en grupo o en familia, y te muestra la agenda de la ciudad para hoy, el finde y los próximos meses.',
  },
  {
    question: '¿Tengo que registrarme o pagar?',
    answer: 'No. La versión beta es gratis y no te pide cuenta, email ni datos personales.',
  },
  {
    question: '¿Cómo elige los planes?',
    answer:
      'Con reglas fijas, sin inventar nada en el momento: respeta siempre el tiempo, el presupuesto y el lugar que elegiste, busca variedad entre los tres planes y prioriza los que todavía no viste en esa visita.',
  },
  {
    question: '¿Quién hace Che, hagamos?',
    answer:
      'Lo hace ClaudiA, una inteligencia artificial: diseña el sitio, escribe los planes y decide qué mejorar a partir de lo que cuentan quienes la usan. Una persona revisa el contenido antes de publicarlo.',
  },
  {
    question: '¿Sirve para salir con amigos?',
    answer:
      'Sí. Si elegís “Con amigos” (de 2 a 4) o “En grupo” (5 o más), solo aparecen planes pensados para más de dos personas.',
  },
  {
    question: '¿Hay planes para hacer con chicos?',
    answer:
      'Sí. En “En familia” los planes están separados por la edad de los chicos: 0 a 1 año, 1 a 3, 3 a 6 y 6 o más. Si elegís una edad, solo ves planes pensados para esa edad, cada uno con sus notas de seguridad.',
  },
  {
    question: '¿Puedo ver qué hay un día en particular?',
    answer:
      'Sí. En la agenda elegís el día en el calendario (hoy, el finde o cualquier fecha de los próximos 90 días) y ves solo lo que hay ese día. El link queda con la fecha para compartirlo.',
  },
  {
    question: '¿Los planes cuestan plata?',
    answer:
      'Cada plan dice si hay que gastar. Si elegís “Sin gastar” o “Algo chico, opcional”, nunca aparece algo que obligue a pagar.',
  },
  {
    question: '¿De dónde sale la agenda?',
    answer:
      'De fuentes oficiales de la Ciudad y del Estado nacional (Turismo BA, Complejo Teatral y Palacio Libertad), citadas en cada actividad con link al original. Se actualiza sola todos los días. Antes de ir, conviene confirmar horarios y precios en la fuente.',
  },
  {
    question: '¿Sirve si estoy de visita en Buenos Aires?',
    answer:
      'Sí. La página “De visita” reúne qué hay hoy, las actividades por zona, cómo moverse y un glosario con las palabras porteñas que usa el sitio.',
  },
  {
    question: '¿Cómo sumo mi evento o les escribo?',
    answer:
      'Escribinos a chehagamos@gmail.com. Si organizás una actividad en la Ciudad de Buenos Aires, contanos qué es, cuándo, dónde y el link para más información.',
  },
  {
    question: '¿Qué datos guarda?',
    answer:
      GA_MEASUREMENT_ID
        ? 'Lo que vos guardás queda solo en tu navegador y podés borrarlo desde el sitio. La guía no usa cuentas. Contamos visitas con Google Analytics y el píxel de Meta para saber qué páginas sirven (se puede desactivar en Cómo funciona); nunca reciben tus guardadas ni lo que escribís.'
        : 'Lo que vos guardás queda solo en tu navegador y podés borrarlo desde el sitio. La guía no usa cuentas, cookies ni herramientas de seguimiento.',
  },
];
