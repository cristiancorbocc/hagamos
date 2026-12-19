// Vigía de Pinterest: imprime la línea del semáforo y sale con 1 si está en rojo. Lo corre redes.yml al final de cada
// turno (la alarma de robots abre el aviso con 2 corridas de Redes seguidas en rojo). Solo lee; nunca frena un pin.
import { existsSync, readFileSync } from 'node:fs';
import { ERRORES, evaluarPinterest } from '../lib/pinterest-semaforo.mjs';

const leer = (f) => {
  try {
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
  } catch {
    return [];
  }
};
const r = evaluarPinterest({
  historial: leer('content/social/pinterest-historial.json'),
  errores: leer(ERRORES),
  porDia: Number(process.env.PINTEREST_POR_DIA) || 5,
});
console.log(`${r.estado} Pinterest: ${r.nota}`);
if (r.estado === '🔴') {
  console.log(`::error title=Pinterest sin pines::${r.nota}`);
  process.exit(1);
}
