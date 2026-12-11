import { describe, expect, it } from 'vitest';
import { ESCAPADA_PHOTOS } from '../escapadas/photos';
import { AVION_PHOTOS } from '../escapadas/avionPhotos';
import { PLACE_GALLERY } from '../places/gallery';
import { PLACE_PHOTOS } from '../places/photos';
import { POOL_CREDITS } from './poolCredits';

/** Cada foto de Commons que muestra el sitio, con dónde se usa: lugares, su galería, escapadas y bancos. */
const fotosDelSitio = (): (readonly [donde: string, archivo: string])[] => [
  ...Object.entries(PLACE_PHOTOS).map(([id, f]) => [`lugar ${id}`, f.file] as const),
  ...Object.entries(PLACE_GALLERY).flatMap(([id, fotos]) => fotos.map((f) => [`galería de ${id}`, f.file] as const)),
  ...Object.entries(ESCAPADA_PHOTOS).map(([id, f]) => [`escapada ${id}`, f.file] as const),
  ...Object.entries(AVION_PHOTOS).map(([id, f]) => [`escapada en avión ${id}`, f.file] as const),
  ...Object.entries(POOL_CREDITS).map(([id, f]) => [`banco ${id}`, f.file] as const),
];

describe('fotos de Commons en todo el sitio', () => {
  it('ninguna se usa dos veces: las exactas no se repiten y las de referencia no se cruzan con ellas', () => {
    const vista = new Map<string, string>();
    for (const [donde, archivo] of fotosDelSitio()) {
      expect(vista.get(archivo), `${archivo} está en ${vista.get(archivo)} y en ${donde}`).toBeUndefined();
      vista.set(archivo, donde);
    }
  });

  it('ninguna viene de Unsplash (dueño): las que Commons importó de ahí se reemplazan', () => {
    for (const [donde, archivo] of fotosDelSitio()) expect(archivo, donde).not.toMatch(/unsplash/i);
  });
});
