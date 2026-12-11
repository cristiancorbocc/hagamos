// Graba la voz de Elena del video con Albus (9 bloques, final "Ahora ya sabés"). Necesita edge-tts
// (scripts/social/requirements-voz.txt). Uso, desde la raíz del repo: node content/social/presentacion/albus/fuente/grabar-voz.mjs
// Deja .cache/presentacion-albus/voz/voz.mp3, voz.palabras.json y voz.bloques.json.
import { mkdirSync } from 'node:fs';
import { generarVozBloques } from '../../../../../scripts/social/voz.mjs';
const textos = [
  '¿Otra vez el mismo bar de siempre?',
  'Che, hagamos es la guía para encontrar qué hacer en Buenos Aires. Hoy.',
  'La agenda: recitales, teatro, ferias, stand-up y planes gratis, todo verificado en su fuente.',
  '¿No sabés por dónde arrancar? Tocás Elegí por mí y te arma dos paradas cerca.',
  'Armá tu salida: sumás lugares, ves cuánto se camina y lo mandás al grupo para votar.',
  'Bares notables, bodegones, museos y parques, barrio por barrio, con mapa.',
  'Escapadas a menos de cuatro horas, en auto o en avión.',
  'Y si te quedás en casa, el Desafío del día.',
  'Sin cuenta, sin descargas, gratis. Ahora ya sabés. Para planes en Buenos Aires, chehagamos punto com.',
];
mkdirSync('.cache/presentacion-albus/voz', { recursive: true });
const v = generarVozBloques(textos, 'elena', '.cache/presentacion-albus/voz/voz', { semilla: 'presentacion' });
console.log(v ? `${v.seconds.toFixed(2)} s, ${v.bloques.length} bloques` : 'sin voz');
