// Foto del día para el motor de crecimiento (skill daily-product-growth-engine). Junta en UNA página corta lo que
// hace falta para decidir las 3 mejoras del día — meta de visitas, canales, Search Console, agenda, clima, redes,
// fotos, guardián y revisión — así la rutina no tiene que leer 15 archivos (menos contexto, menos errores).
// Uso: node scripts/growth-snapshot.mjs   → context/growth-snapshot.md   (no necesita build; el clima sí necesita red)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../src/lib/fechaBA.ts';

const read = (f, fallback = null) => {
  try {
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback;
  } catch {
    return fallback;
  }
};
const n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

/** Actividades vigentes en los próximos `days` días (incluye las que siguen en cartelera). */
export function upcomingCount(events, today, days = 3) {
  const end = new Date(Date.parse(`${today}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
  const live = events.filter((e) => (e.end ?? e.start) >= today && e.start <= end);
  return { total: live.length, free: live.filter((e) => e.free === true).length };
}

/** Promedio de vistas o interacciones por red, con lo que haya en content/social/datos/. */
export function socialSummary(data) {
  return {
    instagram: { followers: n(data.instagram?.account?.followers_count), posts: (data.instagram?.media ?? []).length, avgViews: avg((data.instagram?.media ?? []).map((m) => n(m.insights?.views))) },
    tiktok: { posts: (data.tiktok?.videos ?? []).length, avgViews: avg((data.tiktok?.videos ?? []).map((v) => n(v.view_count))) },
    youtube: { posts: (data.youtube?.videos ?? []).length, avgViews: avg((data.youtube?.videos ?? []).map((v) => n(v.viewCount))) },
    facebook: { posts: (data.facebook?.posts ?? []).length },
  };
}

/** Umbral de monetización (dueño, 20/12/2026): promedio de 28 días >= 100 sesiones por día. docs/MONETIZAR_DESDE_100.md */
export const UMBRAL_MONETIZAR = 100;
export function umbralMonetizacion(last28) {
  const sesiones = n(last28?.sessions);
  const promedio = Math.round(sesiones / 28);
  const cumplido = promedio >= UMBRAL_MONETIZAR;
  return {
    promedio,
    cumplido,
    texto: cumplido
      ? `- **Umbral de monetización CUMPLIDO:** ${promedio} sesiones por día (promedio de 28 días, meta ${UMBRAL_MONETIZAR}). Avisarle al dueño con la lista de \`docs/MONETIZAR_DESDE_100.md\` para que elija qué se prende.`
      : `- Umbral de monetización: ${promedio} de ${UMBRAL_MONETIZAR} sesiones por día (promedio de 28 días). Hasta llegar, lo monetizable nuevo se anota en \`docs/MONETIZAR_DESDE_100.md\` y no se prende.`,
  };
}

export function snapshotMarkdown(s) {
  const g = s.analytics?.goal ?? {};
  const lines = [
    `# Foto del día · ${s.today}`,
    '',
    'La arma `scripts/growth-snapshot.mjs` para el motor de crecimiento diario. Todo sale de archivos del repo (y el clima de Open-Meteo).',
    '',
    '## Meta de visitas',
    `- ${n(g.sessions)} sesiones en ${g.month ?? 'el mes'} (${g.target == null ? 'meta sin calcular' : `${g.pct ?? 0} % de ${n(g.target)}`}${g.regla ? `, regla: ${g.regla}` : ''}); ritmo de 7 días: ${n(g.pace7)} por día; hacen falta ${n(g.neededPerDay)} por día. Proyección: ${n(g.projection)}.`,
    umbralMonetizacion(s.analytics?.last28).texto,
    `- Por canal: ${Object.entries(g.byChannel ?? {}).map(([k, v]) => `${k} ${v}`).join(' · ') || 'sin datos'}.`,
    `- Entradas principales: ${(s.analytics?.landings ?? []).slice(0, 5).map((l) => `${l.landingPage} (${l.sessions})`).join(' · ') || 'sin datos'}.`,
    `- Búsquedas internas sin resultado: ${(s.analytics?.noResults ?? []).length}.`,
    '',
    '## Google (Search Console)',
    ...((s.analytics?.searchConsole?.pages ?? []).length
      ? [...s.analytics.searchConsole.pages].sort((a, b) => n(b.impressions) - n(a.impressions)).slice(0, 5).map((p) => `- ${p.page.replace('https://www.chehagamos.com', '')}: ${p.impressions} impresiones, posición ${p.position}`)
      : ['- Sin datos todavía.']),
    '',
    '## Agenda',
    `- ${s.agenda.total} actividades en los próximos 3 días (${s.agenda.free} gratis confirmadas).`,
    '',
    '## Clima (5 días)',
    ...(s.weather.length ? s.weather.map((d) => `- ${d.date}: máx ${d.max} °C, lluvia ${d.rain} %`) : ['- Sin conexión: no se pudo leer el clima.']),
    '',
    '## Redes',
    `- Instagram: ${s.social.instagram.followers} seguidores, ${s.social.instagram.posts} publicaciones, ${s.social.instagram.avgViews} vistas promedio.`,
    `- TikTok: ${s.social.tiktok.posts} videos, ${s.social.tiktok.avgViews} vistas promedio.`,
    `- YouTube: ${s.social.youtube.posts} videos, ${s.social.youtube.avgViews} vistas promedio. Facebook: ${s.social.facebook.posts} publicaciones.`,
    '',
    '## Calidad y huecos',
    `- Fotos: ${s.photos.placesWithout} de ${s.photos.places} lugares y ${s.photos.eventsWithout} de ${s.photos.events} actividades sin foto (muestran la placa de marca).`,
    `- Guardián: ${s.guardian.problems} problemas en ${s.guardian.pages} páginas, ${s.guardian.deadSources} fuentes caídas.`,
    `- Planes publicados: ${s.plans.published} de ${s.plans.total} (el resto espera aprobación del dueño).`,
    '',
    '## Propuestas anteriores (no repetir)',
    ...(s.previous.length ? s.previous.map((t) => `- ${t}`) : ['- Ninguna todavía.']),
    '',
  ];
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('growth-snapshot.mjs')) {
  const today = fechaBA();
  const analytics = read('content/analytics/latest.json', {});
  const events = read('content/events.json', []);
  const cov = read('content/fotos/cobertura.json', {});
  const guardian = read('content/guardian/latest.json', {});
  const missions = ['content/missions_seed.json', 'src/content/missions_drafts_claude.json', 'src/content/missions_family_claude.json', 'src/content/missions_casa_claude.json'].flatMap((f) => read(f, []));
  let weather = [];
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-34.61&longitude=-58.38&daily=temperature_2m_max,precipitation_probability_max&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=5', { signal: AbortSignal.timeout(15000) });
    const d = (await r.json()).daily;
    weather = d.time.map((date, i) => ({ date, max: Math.round(d.temperature_2m_max[i]), rain: d.precipitation_probability_max[i] }));
  } catch {
    weather = [];
  }
  const log = existsSync('context/product-roadmap-log.md') ? readFileSync('context/product-roadmap-log.md', 'utf8') : '';
  const snapshot = {
    today,
    analytics,
    agenda: upcomingCount(events, today),
    weather,
    social: socialSummary(Object.fromEntries(['instagram', 'tiktok', 'youtube', 'facebook'].map((k) => [k, read(`content/social/datos/${k}.json`, {})]))),
    photos: {
      places: n(cov.places?.total),
      placesWithout: (cov.places?.withoutPhoto ?? []).length || n(cov.places?.withoutPhoto),
      events: n(cov.events?.total),
      eventsWithout: (cov.events?.withoutPhoto ?? []).length || n(cov.events?.withoutPhoto),
    },
    guardian: { pages: n(guardian.pages), problems: (guardian.pageProblems ?? []).length + (guardian.brokenLinks ?? []).length + (guardian.brokenImages ?? []).length, deadSources: (guardian.deadSources ?? []).length },
    plans: { total: missions.length, published: missions.filter((m) => m.published && m.editorialStatus === 'approved').length },
    previous: [...log.matchAll(/^### #\d+ · (.+)$/gm)].map((m) => m[1]).slice(-15),
  };
  mkdirSync('context', { recursive: true });
  writeFileSync('context/growth-snapshot.md', snapshotMarkdown(snapshot));
  console.log(`foto del día → context/growth-snapshot.md (${snapshot.agenda.total} actividades, ${weather.length} días de clima)`);
}
