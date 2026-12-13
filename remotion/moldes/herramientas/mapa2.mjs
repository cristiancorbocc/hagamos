import { asegurarMapa, recuadro, archivoDe } from 'file:///C:/HAGAMOS_Paquete_Claude_v1.4/.claude/worktrees/che-content-strategy-08fb12/scripts/social/mapa-real.mjs';
import { writeFileSync, rmSync } from 'node:fs';
const bbox = recuadro([[-34.62856, -58.35696], [-34.58155, -58.39297], [-34.66246, -58.50003]], { margen: 0.012 });
const d = await asegurarMapa(bbox);
writeFileSync(process.argv[2], JSON.stringify({ bbox, ...d }));
try { rmSync(archivoDe(bbox)); } catch {}
console.log(bbox, d ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])) : 'null');
