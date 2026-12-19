// Datos de la página “Armá tu salida” que también usa el pre-render (título, descripción y preguntas frecuentes).
export const SALIDA_PATH = '/arma-tu-salida';
export const SALIDA_TITLE = 'Armá tu salida en Buenos Aires: el plan de la tarde o la noche, a pie';
export const SALIDA_DESCRIPTION =
  '¿Qué hacemos hoy? Elegí cuándo, a qué hora, con quién y por dónde: te armamos la salida en Buenos Aires con algo antes, una actividad de la agenda y dónde comer después, todo cerca y a pie.';

export const SALIDA_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: '¿Qué hacemos hoy en Buenos Aires?',
    a: 'Elegí hoy, si es a la tarde o a la noche, con quién vas y qué zona te queda cómoda, y esta página te arma el plan entero: algo antes, una actividad de la agenda y dónde comer o caminar después. Si hoy no hay nada que te guste, cambiá el día.',
  },
  {
    q: '¿Cómo se arma la salida?',
    a: 'Con la agenda de actividades de la Ciudad, que se actualiza todos los días, y los lugares de Che, hagamos. El plan principal es una actividad en la fecha y la franja que elegiste; antes va un café, una previa o una caminata, y después un lugar para comer, todo a no más de 20 minutos a pie del plan principal, para no cruzar la ciudad.',
  },
  {
    q: '¿Puedo cambiar una parte del plan?',
    a: 'Sí. Cada paso tiene “Cambiar este paso”: cambia solo ese y deja los otros como estaban. Si cambiás el plan principal, lo de antes y después se arma de nuevo cerca del nuevo.',
  },
  {
    q: '¿Hay salidas gratis o bajo techo?',
    a: 'Sí. Con “Solo planes gratis”, la actividad es gratis según su fuente y los otros pasos son caminatas por espacio público. Con “Bajo techo” quedan afuera los parques, paseos y terrazas; si el pronóstico de hoy da lluvia, te lo sugerimos.',
  },
  {
    q: '¿Cómo lo mando al grupo?',
    a: 'Con “Mandar al grupo” sale un mensaje de WhatsApp con los pasos y un link que abre el mismo plan. Si no se deciden, podés mandar las opciones para que elijan. No hace falta registrarse.',
  },
];
