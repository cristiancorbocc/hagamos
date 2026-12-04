// Puente web → redes (skill web-to-social-sync): toma lo mejor del sitio para los próximos días y la guía más nueva
// y deja un brief para el Social Media Manager. Solo datos del sitio, con su link exacto: nada inventado.
// Arma su propia build de servidor (unos segundos).
//
//   node scripts/social/brief-web.mjs [AAAA-MM-DD]      → content/social/brief-web.md
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadSite } from '../lib/ssr.mjs';

const SITE = 'https://www.chehagamos.com';
const addDays = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** Actividades que están en cartel entre `from` y `from + days`, primero las gratis y las que terminan antes. */
export function upcoming(events, from, days = 3) {
  const to = addDays(from, days);
  return events
    .filter((e) => e.start <= to && e.end >= from)
    .sort((a, b) => Number(b.free === true) - Number(a.free === true) || a.end.localeCompare(b.end) || a.id.localeCompare(b.id));
}

/** La guía publicada más nueva (por fecha de actualización o publicación). */
export const newestPost = (posts) =>
  [...posts].filter((p) => p.status === 'published' && !p.lang).sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published))[0] ?? null;

export function briefMarkdown({ today, events, post, finde }) {
  const free = events.filter((e) => e.free === true).slice(0, 6);
  const closing = events.filter((e) => e.end <= addDays(today, 3)).slice(0, 4);
  const line = (e) => `- **${e.title}** · ${e.venue}${e.barrio ? ` (${e.barrio})` : ''} · hasta el ${e.end}${e.free === true ? ' · gratis' : ''} → ${SITE}/agenda/${e.id} · fuente: ${e.sourceName}`;
  return `# Brief del sitio para redes (${today})

Generado por \`node scripts/social/brief-web.mjs\` (skill \`web-to-social-sync\`). Lo lee el Social Media Manager al
armar el plan del día. Son ideas con datos del sitio y su link exacto: el plan lo decide el SMM con los datos de redes.
Sin precios ni horarios en redes; cada dato va con su fuente en \`sources\`.

## Gratis en los próximos 3 días (${free.length})
${free.map(line).join('\n') || '- Nada gratis cargado para estos días.'}

## Últimos días: terminan antes del ${addDays(today, 3)} (${closing.length})
${closing.map(line).join('\n') || '- Nada termina estos días.'}

## El finde en 30 segundos (serie de los jueves a las 17:30)
${finde?.picks?.length ? `Los gratis del ${finde.label}, los mismos que muestra la vista previa de ${SITE}/agenda/este-finde al mandarla por WhatsApp:
${finde.picks.map((p) => `- **${p.title}** · ${p.venue} → ${SITE}/agenda/${p.id}`).join('\n')}
- Cierre y link de la pieza: ${SITE}/agenda/este-finde (con UTM \`utm_campaign=finde\`).` : '- Sin planes gratis cargados para el finde todavía.'}

## Guía más nueva del blog
${post ? `- **${post.title}** → ${SITE}/blog/${post.slug}\n  ${post.description}` : '- Ninguna.'}

## Cómo usarlo
- Una pieza "gratis del finde" o "últimos días" sale de acá, con el link a la ficha de la agenda (no a la portada).
- La guía nueva puede ser un \`paseo\` o unas \`placas\` con 3 a 5 datos de la guía y el link a la guía.
- Pasa por las etapas de siempre: \`viral-retention-critic\`, \`humanizer-editor\`, \`social-seo-packager\`.
`;
}

if (process.argv[1]?.endsWith('brief-web.mjs')) {
  const server = await loadSite();
  const today = process.argv[2] ?? new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
  const events = upcoming(server.AGENDA_EVENTS, today);
  mkdirSync('content/social', { recursive: true });
  const finde = server.findeOg(server.AGENDA_EVENTS, today);
  writeFileSync('content/social/brief-web.md', briefMarkdown({ today, events, post: newestPost(server.POSTS), finde }));
  console.log(`brief-web: ${events.length} actividades en los próximos 3 días → content/social/brief-web.md`);
}
