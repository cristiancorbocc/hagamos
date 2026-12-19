import { asegurarMapa, recuadro } from 'file:///C:/HAGAMOS_Paquete_Claude_v1.4/.claude/worktrees/che-content-strategy-08fb12/scripts/social/mapa-real.mjs';
import { writeFileSync } from 'node:fs';
const bbox = recuadro([[-34.5863, -58.39251]], { minimo: 0.007 });
const d = await asegurarMapa(bbox);
writeFileSync(process.argv[2], JSON.stringify(d));
console.log(bbox, d ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])) : 'null');
