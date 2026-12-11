// Auditoría de la skill zero-attribution-image-pipeline: qué lugares y actividades no tienen foto, cuáles dependen
// de una licencia que exige crédito y qué fotos pesan más de 80 KB. Arma su propia build de servidor (unos segundos).
//
//   node scripts/fotos-cobertura.mjs        → content/fotos/cobertura.md
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadSite } from './lib/ssr.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';

export const MAX_KB = 80;

export function heavyFiles(dirs, maxKb = MAX_KB) {
  const out = [];
  for (const d of dirs) for (const f of readdirSync(d)) if (f.endsWith('.webp') && statSync(join(d, f)).size > maxKb * 1024) out.push(`${d}/${f} (${Math.round(statSync(join(d, f)).size / 1024)} KB)`);
  return out;
}

export function coverageMarkdown(c, heavy, today) {
  const pct = (n, t) => `${t ? Math.round((n / t) * 100) : 0} %`;
  const lic = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(' · ');
  return `# Cobertura de fotos (${today})

Generado por \`node scripts/fotos-cobertura.mjs\` (skill \`zero-attribution-image-pipeline\`). No editar a mano.

| | Total | Sin foto | Con licencia que pide crédito |
|---|---|---|---|
| Lugares | ${c.places.total} | ${c.places.withoutPhoto.length} (${pct(c.places.withoutPhoto.length, c.places.total)}) | ${c.places.needsCredit.length} |
| Actividades de la agenda | ${c.events.total} | ${c.events.withoutPhoto.length} (${pct(c.events.withoutPhoto.length, c.events.total)}) | ver banco |

"Sin foto" = sin foto **propia** (del lugar o de la sala): esas tarjetas muestran una foto de referencia de su
categoría, sin repetir en la misma pantalla (\`src/photos/referencia.ts\`, dueño 06/12/2026). Ninguna queda con placa.
| Banco de fotos (\`public/fotos/pool\`) | ${c.pool.total} | — | ${c.pool.total - (c.pool.byLicense['Sin atribución'] ?? 0)} |

- Licencias de las fotos de lugares: ${lic(c.places.byLicense)}.
- Licencias del banco: ${lic(c.pool.byLicense)}.
- Actividades con foto real de su sala: ${c.events.real}; con foto de referencia de su tipo: ${c.events.withoutPhoto.length + c.events.illustrative}.
- Fotos de referencia por familia: ${Object.entries(c.referencias).map(([k, v]) => `${k} ${v}`).join(' · ')}.
- Fotos de más de ${MAX_KB} KB: ${heavy.length}${heavy.length ? ` (${heavy.slice(0, 10).join(', ')}${heavy.length > 10 ? '…' : ''})` : ''}.

## Lugares sin foto propia (llevan una de referencia)
${c.places.withoutPhoto.map((id) => `- ${id}`).join('\n') || '- Ninguno.'}
`;
}

if (process.argv[1]?.endsWith('fotos-cobertura.mjs')) {
  const server = await loadSite();
  const c = server.photoCoverage(server.AGENDA_EVENTS);
  const heavy = heavyFiles(['public/lugares', 'public/fotos/pool']);
  mkdirSync('content/fotos', { recursive: true });
  writeFileSync('content/fotos/cobertura.md', coverageMarkdown(c, heavy, fechaBA()));
  writeFileSync('content/fotos/cobertura.json', `${JSON.stringify({ ...c, heavy }, null, 2)}\n`);
  console.log(`lugares sin foto propia (van con referencia): ${c.places.withoutPhoto.length}/${c.places.total} · con crédito obligatorio: ${c.places.needsCredit.length} · agenda sin foto de sala (van con referencia): ${c.events.withoutPhoto.length}/${c.events.total} · > ${MAX_KB} KB: ${heavy.length}`);
}
