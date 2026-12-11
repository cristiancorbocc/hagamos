// Datos de la página “Armá tu salida” que también usa el pre-render (título, descripción y preguntas frecuentes).
export const SALIDA_PATH = '/arma-tu-salida';
export const SALIDA_TITLE = 'Armá tu salida en Buenos Aires: plan para hoy, con dónde comer cerca';
export const SALIDA_DESCRIPTION =
  '¿Qué hacemos hoy? Elegí cuándo, con quién y por qué zona, y armamos un plan en Buenos Aires: una actividad de la agenda de hoy o del finde y dónde comer o tomar algo cerca.';

export const SALIDA_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: '¿Qué hacemos hoy en Buenos Aires?',
    a: 'Elegí hoy, con quién vas y qué zona te queda cómoda, y esta página te propone una actividad de la agenda y un lugar cerca para comer o tomar algo. Podés cambiar el día si hoy no hay nada que te guste.',
  },
  {
    q: '¿Cómo se arma la salida?',
    a: 'Con la agenda de actividades de la Ciudad, que se actualiza todos los días, y los lugares de Che, hagamos. Primero va una actividad en la fecha que elegiste y después un bar, café o restaurante de la misma zona, para no cruzar la ciudad.',
  },
  {
    q: '¿Hay salidas gratis?',
    a: 'Sí. Con “Solo planes gratis”, la actividad es gratis según su fuente y el segundo paso es una caminata por un parque o paseo público cercano, en lugar de un lugar para comer.',
  },
  {
    q: '¿Hace falta registrarse?',
    a: 'No. Elegís y listo; la salida se puede mandar por WhatsApp y el link abre las mismas opciones.',
  },
];
