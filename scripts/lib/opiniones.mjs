// "¿Fuiste? ¿Valió la pena?" (27/12/2026): personas por nota y por ficha, para content/producto/opiniones.json.
const FICHA = /^\/(agenda|lugares|juegos)\/[a-z0-9-]+$/;

/** Filas de GA4 (página, evento opinion_N, personas) → { "/lugares/x": [n1, n2, n3, n4, n5] }, en orden estable. */
export function opinionesPorFicha(filas) {
  const out = {};
  for (const [ruta, evento, personas] of filas) {
    const nota = Number(/^opinion_([1-5])$/.exec(evento)?.[1]);
    const limpia = String(ruta).replace(/\/+$/, '');
    const n = Number(personas);
    if (!nota || !FICHA.test(limpia) || !(n > 0)) continue;
    (out[limpia] ??= [0, 0, 0, 0, 0])[nota - 1] += n;
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}
