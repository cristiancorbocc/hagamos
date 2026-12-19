// Medidas de las fotos de las piezas del 16/12/2026 (public/p16): las suman los armadores a las tablas de fotos.
import t from '../public/p16/medidas.json';
import t17 from '../public/p17/medidas.json';
export const FOTOS16 = { ...t, ...t17 } as Record<string, [number, number]>;
