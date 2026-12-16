// Imágenes para compartir (1200×630) que se dibujan en cada build con scripts/og-finde.mjs: una por /hoy/<barrio>
// con las salidas del día, y las fijas de /salida-armada y /votar (los links con ?p= no pueden tener imagen propia
// sin un servidor: llevan una que dice qué es antes de tocar).
import type { AgendaEvent } from '../events/importer';
import { barrioSlug } from '../events/zones';
import { hoyEn, hoyOg, hoyOgPath } from './hoy';
import { HOY_BARRIOS } from './paths';

export interface OgLista {
  top: string;
  label: string;
  picks: Array<{ title: string; venue: string }>;
}

export const SALIDA_ARMADA_OG = '/og/salida-armada.png';
export const VOTAR_OG = '/og/votar.png';

export function hoyOgFiles(events: readonly AgendaEvent[], today: string): Array<[string, OgLista]> {
  return [
    ...HOY_BARRIOS.map((b): [string, OgLista] => [hoyOgPath(barrioSlug(b)), hoyOg(hoyEn(b, events, today))]),
    [
      SALIDA_ARMADA_OG,
      {
        top: 'Te armaron una salida',
        label: 'Abrila para ver el recorrido',
        picks: [
          { title: 'Las paradas en orden', venue: 'Lugares, agenda y escapadas de Buenos Aires' },
          { title: 'Minutos a pie entre una y otra', venue: 'Y el recorrido en el mapa' },
          { title: 'Sumala a tu salida o pasala', venue: 'Sin registrarte' },
        ],
      },
    ],
    [
      VOTAR_OG,
      {
        top: 'Te pasaron estos planes',
        label: 'Planes para salir en Buenos Aires',
        picks: [
          { title: 'Mirá las opciones con foto', venue: 'Lugares, agenda y escapadas de Buenos Aires' },
          { title: 'Sumalos a tu lista', venue: 'Y mandala al grupo por WhatsApp' },
        ],
      },
    ],
  ];
}
