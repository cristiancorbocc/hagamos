// Libro de gasto de Firecrawl (17-18/12/2026: los 1000 créditos del período llegaron a 0 sin saber quién los gastó).
// Cada lectura real que paga créditos agrega una línea compacta {at, quien, host, ruta, c}: quién la pidió, el dominio y
// la ruta (nunca la URL con parámetros ni claves) y cuántos créditos costó. Se guardan ~60 días.
// Sirve para tres cosas: gasto por quién en el parte del orquestador, tope diario de la prioridad alta y un cupo chico
// por día cuando no se puede leer el saldo. Todo sin red y sin gastar nada.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fechaBA } from '../../src/lib/fechaBA.ts';

export const LIBRO = 'content/curaduria/firecrawl-gasto.json';
export const DIAS_GUARDADOS = 60;

export function leerLibro(file = LIBRO) {
  if (!existsSync(file)) return [];
  try {
    const j = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(j?.gasto) ? j.gasto : [];
  } catch {
    return [];
  }
}

/** Dominio y ruta sin parámetros ni fragmento: nada que pueda llevar claves. */
export function hostRuta(url) {
  try {
    const u = new URL(url);
    return { host: u.hostname.replace(/^www\./, ''), ruta: u.pathname.slice(0, 80) };
  } catch {
    return { host: 'desconocido', ruta: '' };
  }
}

/** Agrega una línea al libro y descarta lo de más de 60 días. Nunca rompe a quien llama. */
export function registrarGasto({ quien, url = '', creditos = 1 }, file = LIBRO, ahora = Date.now()) {
  try {
    const corte = ahora - DIAS_GUARDADOS * 86_400_000;
    const previo = leerLibro(file).filter((l) => Date.parse(l.at) >= corte);
    const linea = { at: new Date(ahora).toISOString(), quien: String(quien).slice(0, 40), ...hostRuta(url), c: Number(creditos) || 0 };
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ nota: 'Libro de gasto de Firecrawl: quién leyó qué y cuánto costó. Lo escribe scripts/lib/firecrawl-gasto.mjs.', gasto: [...previo, linea] }, null, 1)}\n`);
    return linea;
  } catch {
    return null;
  }
}

/** Créditos gastados hoy (día de Buenos Aires), de un solo `quien` o de todos. */
export function gastoHoy(libro, { quien, ahora = Date.now() } = {}) {
  const hoy = fechaBA(ahora);
  return libro.filter((l) => fechaBA(Date.parse(l.at)) === hoy && (!quien || l.quien === quien)).reduce((s, l) => s + (Number(l.c) || 0), 0);
}

/** ¿Esa misma página ya se pagó hoy por ese `quien`? (para no releer una fuente 403 dos veces el mismo día) */
export function yaLeidaHoy(libro, quien, url, ahora = Date.now()) {
  const { host, ruta } = hostRuta(url);
  const hoy = fechaBA(ahora);
  return libro.some((l) => l.quien === quien && l.host === host && l.ruta === ruta && fechaBA(Date.parse(l.at)) === hoy);
}

/** Créditos por `quien` desde una fecha ISO (por defecto, todo el libro), de mayor a menor. */
export function gastoPorQuien(libro, desde = '') {
  const t = desde ? Date.parse(desde) : 0;
  const m = new Map();
  for (const l of libro) if (Date.parse(l.at) >= t) m.set(l.quien, (m.get(l.quien) ?? 0) + (Number(l.c) || 0));
  return [...m].sort((a, b) => b[1] - a[1]).map(([quien, creditos]) => ({ quien, creditos }));
}

/** Lecturas (no créditos) de un `quien` desde una fecha ISO: sirve para el navegador propio, que cuesta c:0. */
export function lecturasDe(libro, quien, desde = '') {
  const t = desde ? Date.parse(desde) : 0;
  return libro.filter((l) => l.quien === quien && Date.parse(l.at) >= t).length;
}
