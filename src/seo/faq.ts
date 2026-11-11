// Preguntas frecuentes: se muestran en /como-funciona y se publican como FAQPage (JSON-LD).
// Regla AEO: el texto estructurado debe ser idéntico al visible. Solo afirmaciones verdaderas hoy.

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQ: FaqEntry[] = [
  {
    question: '¿Qué es HAGAMOS?',
    answer:
      'Es una app web que propone hasta tres ideas de planes para hacer en pareja, con amigos o en grupo, según el tiempo, el presupuesto, la energía y si quieren quedarse en casa o salir.',
  },
  {
    question: '¿Hay que registrarse o pagar?',
    answer:
      'No. La versión de prueba es gratuita y no pide cuenta, email ni datos personales.',
  },
  {
    question: '¿Cómo elige las ideas?',
    answer:
      'Con reglas fijas, sin inteligencia artificial: respeta siempre el tiempo, el presupuesto y el lugar elegidos, busca variedad entre las tres ideas y no repite las que ya vieron en esa visita.',
  },
  {
    question: '¿Sirve para grupos de amigos?',
    answer:
      'Sí. Al elegir “Con amigos” (de 2 a 4) o “En grupo” (5 o más) solo aparecen ideas pensadas para más de dos personas.',
  },
  {
    question: '¿Las ideas tienen costo?',
    answer:
      'Cada idea indica si requiere gasto. Si eligen “Sin gastar” o “Algo chico, opcional”, nunca aparece algo que obligue a pagar.',
  },
  {
    question: '¿Qué datos guarda?',
    answer:
      'Solo lo que eligen guardar, en el propio navegador. No hay cuentas, cookies de seguimiento ni analítica, y se puede borrar todo desde la app.',
  },
];
