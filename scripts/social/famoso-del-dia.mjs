// Una pieza por día de Famoso por barrio (dueño, 29/12/2026: «que meta 1 vez por día contenido de Famosos por barrio: que diga
// que el juego es totalmente gratuito para jugar en familia y con amigos… que la placa final sea chehagamos.com/juegos»).
// Arma sola la pieza del turno que el plan le reserva: el video (remotion/moldes/auto/piezas) y su cola. Se juega una ronda
// real con los datos ya verificados del juego (src/juegos/famosos.ts e hitos.ts), nunca con datos nuevos. Rota tres variantes:
//   barrio  → ¿en qué barrio nació? (solo famosos con el barrio en dos fuentes) · primero → ¿quién nació antes? · quien → pistas
// Los famosos que menos salieron van primero; la música es la que hace más que no suena.
//   node scripts/social/famoso-del-dia.mjs <AAAA-MM-DD> [--ver]     (--ver muestra el guion y no escribe)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { FAMOSOS } from '../../src/juegos/famosos.ts';
import { HITOS } from '../../src/juegos/hitos.ts';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { frasesSueltas, problemasDeTexto } from './detalles.mjs';
import { JUEGO_DIARIO } from './plan-dia.mjs';

export const MOLDE = JUEGO_DIARIO.molde;
export const VARIANTES = ['barrio', 'primero', 'quien'];
const PIEZAS = 'remotion/moldes/auto/piezas', COLA = 'content/social/cola', LINK = 'https://www.chehagamos.com/juegos';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const VERBO = { nacio: ['nació', 'NACIÓ EN'], 'se-crio': ['se crió', 'SE CRIÓ EN'], vivio: ['vivió', 'VIVIÓ EN'] };
/** Temas de Incompetech con ritmo de juego (CC BY 4.0), guardados en remotion/moldes/auto/musica. */
export const MUSICA = ['Quirky Dog', 'Hyperfun', 'Fluffing a Duck', 'Groove Grove', 'Who Likes to Party', 'Dance Monster', 'Disco con Tutti', 'Marty Gots a Plan', 'Rynos Theme', 'Cipher', 'Neon Laser Horizon', 'Newer Wave'];

/** Segundos reales de reloj para contestar (dueño, 01/01/2027: «para adivinar da un poco más de tiempo»; antes 1,8).
 * En las marcas va con decimal («@v1-3.0»): sin él, el armador lee «v1-3» como nombre. */
export const PENSAR = 3;

/** Para el gancho: nombres que casi cualquiera ubica (primer duelo del video). */
const CONOCIDOS = new Set('gustavo-cerati andres-calamaro pappo vicentico pedro-aznar sandro diego-torres valeria-lynch wos tini david-lebon alejandro-lerner sandra-mihanovich juanse chano paco-amoroso dillom ricardo-darin norma-aleandro cecilia-roth leonardo-sbaraglia luisana-lopilato china-suarez florencia-pena graciela-alfano soledad-silveyra enrique-pinti tato-bores juan-carlos-calabro minguito ricardo-fort luciana-salazar arturo-puig florencia-bertotti romina-yan araceli-gonzalez gaston-pauls pablo-rago dolores-fonzi andrea-del-boca juana-viale jorge-guinzburg diego-simeone javier-saviola juan-pablo-sorin nicolas-otamendi luis-scola hugo-porta agustin-pichot'.split(' '));

const dia = (fecha) => Math.round(Date.parse(`${fecha}T12:00:00Z`) / 864e5);
/** Sorteo repetible: la misma fecha da siempre la misma pieza. */
export function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mezclar = (xs, r) => { const o = [...xs]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const sinNombre = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const anio = (f) => Number(f.nacio.slice(0, 4));
const mesDe = (f) => MESES[Number(f.nacio.slice(5, 7)) - 1];
const wiki = (f) => HITOS[f.id]?.fuente ?? `https://www.wikidata.org/wiki/${f.wikidata}`;
const lista = (xs) => `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;

/** Pistas que se dicen bien en voz alta: frase entera, corta y sin nombrar a nadie a medias. */
export const pistasAptas = (f) => (HITOS[f.id]?.hitos ?? []).filter((h) => h.length <= 72 && !frasesSueltas([h]).length && !problemasDeTexto([h]).length);

/** Elige famosos: los que hace más que no salen, y a igualdad, sorteo. `usados`: { id: última fecha }. */
export const ordenar = (xs, usados, r) => mezclar(xs, r).sort((a, b) => (usados[a.id] ?? '').localeCompare(usados[b.id] ?? ''));

/** Arma pieza y cola (puro). */
export function armarFamoso({ fecha, hora, stem, usados = {}, musicaUsada = {}, variante = VARIANTES[dia(fecha) % 3] }) {
  const r = azar(dia(fecha) * 7919), v = Math.floor(dia(fecha) / 3);
  const conBarrio = FAMOSOS.filter((f) => f.barrio && f.fuentesBarrio === 2);
  const resto = FAMOSOS.filter((f) => !conBarrio.includes(f)); // cada variante usa los suyos: así nadie vuelve antes del mes
  const barrios = [...new Set(FAMOSOS.filter((f) => f.barrio).map((f) => f.barrio))];
  const segs = [], items = [];
  let elegidos, gancho, titulo, resumen, respuestas;

  if (variante === 'barrio') {
    elegidos = [];
    for (const f of ordenar(conBarrio, usados, r)) if (elegidos.length < 3 && !elegidos.some((e) => e.barrio === f.barrio)) elegidos.push(f);
    elegidos.forEach((f, i) => {
      const [verbo, cartel] = VERBO[f.vinculo ?? 'nacio'];
      const q = `en qué barrio ${verbo} ${f.nombre}?`;
      segs.push({ k: `c${i + 1}`, ...(i ? {} : { at: 0.05 }), gap: PENSAR + 0.1, minBeats: 4, texto: i === 0 ? `¿En${q.slice(2)}` : i === 1 ? `¿Y ${q}` : `La última: ¿${q}` });
      segs.push({ k: `v${i + 1}`, pad: 0.12, gap: 0.4, minBeats: 5, texto: `${verbo[0].toUpperCase()}${verbo.slice(1)} en ${f.barrio}${f.vinculo === 'nacio' ? `, en ${anio(f)}` : ''}.` });
      const opciones = mezclar([f.barrio, ...mezclar(barrios.filter((b) => b !== f.barrio), r).slice(0, 2)], r);
      items.push({ pregunta: `¿EN QUÉ BARRIO ${verbo.toUpperCase()}?`, nombre: f.nombre, sub: f.disciplina, opciones, correcta: opciones.indexOf(f.barrio), geo: f.barrio, etiqueta: cartel, dato: f.vinculo === 'nacio' ? `EN ${anio(f)}` : f.nombre.toUpperCase() });
    });
    gancho = `¿En qué barrio ${VERBO[elegidos[0].vinculo ?? 'nacio'][0]} ${elegidos[0].nombre}?`;
    titulo = gancho;
    resumen = `¿Y ${lista(elegidos.slice(1).map((f) => f.nombre))}? Tres rondas, tres opciones y tres segundos para contestar.`;
    respuestas = elegidos.map((f) => `${f.nombre}: ${VERBO[f.vinculo ?? 'nacio'][0]} en ${f.barrio}`);
  } else if (variante === 'primero') {
    const mes = new Date(Date.parse(`${fecha}T12:00:00Z`) - 30 * 864e5).toISOString().slice(0, 10);
    const pool = ordenar(resto.filter((f) => (usados[f.id] ?? '') < mes), usados, r), pares = [];
    // El primer duelo es el gancho: dos que casi cualquiera ubica. Los otros dos salen de todos.
    for (const a of [...pool.filter((f) => CONOCIDOS.has(f.id)), null, ...pool.filter((f) => !CONOCIDOS.has(f.id)), ...pool]) {
      if (pares.length === 3) break;
      if (!a || (pares.length === 1 && CONOCIDOS.has(a.id) && pool.filter((x) => !CONOCIDOS.has(x.id)).length > 4)) continue; // los conocidos se guardan para otro gancho
      if (pares.flat().includes(a)) continue;
      const b = pool.find((x) => x !== a && (pares.length > 0 || CONOCIDOS.has(x.id)) && !pares.flat().includes(x) && x.categoria === a.categoria && Math.abs(anio(x) - anio(a)) >= 1 && Math.abs(anio(x) - anio(a)) <= 9);
      if (b) pares.push([a, b]);
    }
    elegidos = pares.flat();
    pares.forEach((par, i) => {
      const [gana, otro] = [...par].sort((a, b) => a.nacio.localeCompare(b.nacio));
      const q = `${par[0].nombre} o ${par[1].nombre}?`;
      segs.push({ k: `c${i + 1}`, ...(i ? {} : { at: 0.05 }), gap: PENSAR + 0.1, minBeats: 4, texto: i === 0 ? `¿Quién nació primero, ${q}` : i === 1 ? `¿Y quién nació antes, ${q}` : `La última: ¿${q}` });
      // La voz dice solo quién ganó; los dos meses y años quedan en pantalla (así entran los 3 segundos en el tope de 45).
      const cuenta = [`Nació primero ${gana.nombre}, en ${anio(gana)}.`, `Ganó ${gana.nombre}, que es de ${anio(gana)}.`, `Fue ${gana.nombre}, en ${anio(gana)}.`];
      segs.push({ k: `v${i + 1}`, pad: 0.12, gap: 0.4, minBeats: 5, texto: cuenta[i] });
      items.push({ pregunta: '¿QUIÉN NACIÓ PRIMERO?', opciones: par.map((f) => f.nombre), subs: par.map((f) => `${mesDe(f)} de ${anio(f)}`), correcta: par.indexOf(gana), etiqueta: 'NACIÓ PRIMERO', dato: '' });
    });
    gancho = `¿Quién nació primero, ${pares[0][0].nombre} o ${pares[0][1].nombre}?`;
    titulo = gancho.length <= 66 ? gancho : `¿${pares[0][0].nombre} o ${pares[0][1].nombre}?`;
    resumen = `Después, ${lista(pares.slice(1).map((p) => `${p[0].nombre} contra ${p[1].nombre}`))}. Son tres duelos y tres segundos para contestar.`;
    respuestas = pares.map((p) => [...p].sort((a, b) => a.nacio.localeCompare(b.nacio)).map((f) => `${f.nombre} (${anio(f)})`).join(' nació antes que '));
  } else {
    const f = ordenar(resto.filter((x) => x.barrio && pistasAptas(x).length >= 3), usados, r)[0];
    elegidos = [f];
    const h = pistasAptas(f), tres = [h[0], h[Math.floor((h.length - 1) / 2)], h.at(-1)];
    const primera = { nacio: `Nací en ${f.barrio}, en ${anio(f)}.`, 'se-crio': `Nací en ${anio(f)} y me crié en ${f.barrio}.`, vivio: `Nací en ${anio(f)} y viví en ${f.barrio}.` }[f.vinculo ?? 'nacio'];
    const pistas = [primera, ...tres];
    segs.push({ k: 'c1', at: 0.05, gap: 0.3, texto: '¿Quién soy? Te doy cuatro pistas y me tenés que adivinar.' });
    pistas.forEach((p, i) => segs.push({ k: `p${i + 1}`, pad: 0.1, gap: i === 3 ? PENSAR + 0.1 : 1.1, minBeats: 4, texto: p }));
    segs.push({ k: 'v1', pad: 0.12, gap: 0.5, minBeats: 5, texto: `¡Soy ${f.nombre}!` });
    items.push({ pregunta: '¿QUIÉN SOY?', opciones: [f.nombre], correcta: 0, pistas, tPistas: pistas.map((_, i) => `@p${i + 1}`), geo: f.barrio, etiqueta: 'SOY', dato: `${VERBO[f.vinculo ?? 'nacio'][1]} ${f.barrio.toUpperCase()}` });
    gancho = '¿Quién soy? Cuatro pistas y un famoso porteño para adivinar.';
    titulo = `¿Quién soy? Nací en ${anio(f)}`;
    resumen = `Primera pista: ${primera[0].toLowerCase()}${primera.slice(1)}`;
    respuestas = null; // la respuesta queda en el video: es la gracia
  }

  const n = items.length;
  items.forEach((x, i) => Object.assign(x, { tClaim: `@c${i + 1}`, tCount: `@v${i + 1}-${PENSAR.toFixed(1)}`, tVer: `@v${i + 1}`, tFin: i + 1 < n ? `@c${i + 2}` : '@gratis' }));
  const G = [
    'Esto es Famoso por barrio, un juego totalmente gratis para jugar en familia y con amigos.',
    'Así se juega a Famoso por barrio. Es totalmente gratis y se juega en familia o con amigos.',
    'El juego se llama Famoso por barrio y es totalmente gratis, para jugar en familia o con amigos.',
  ];
  const C = ['Armá los equipos y jugá en chehagamos punto com barra juegos', 'Juntá a los tuyos y jugalo en chehagamos punto com barra juegos', 'Para la próxima sobremesa, está en chehagamos punto com barra juegos'];
  segs.push({ k: 'gratis', pad: 0.12, gap: 0.35, minBeats: 5, texto: G[v % 3] }, { k: 'cierre', cierre: true, pad: 0, texto: C[v % 3] });
  const cambios = (gratis, cierre) => [{ k: 'gratis', texto: gratis }, { k: 'cierre', texto: cierre }];

  const tema = [...MUSICA].sort((a, b) => (musicaUsada[a] ?? '').localeCompare(musicaUsada[b] ?? '') || MUSICA.indexOf(a) - MUSICA.indexOf(b))[0];
  const credito = `Música: «${tema}», Kevin MacLeod (incompetech.com), CC BY 4.0`;
  const pieza = {
    stem, molde: MOLDE, tipo: 'segmentos', componente: 'famoso', variante,
    musica: { fuente: 'incompetech', titulo: tema, credito }, rate: '+18%', zonaAbajo: 420, cola: 1.6,
    fuentes: elegidos.map((f) => `${wiki(f)} (${f.nombre}: datos del juego, cruzados en Wikidata y Wikipedia el 08/12/2026${HITOS[f.id] ? '; hitos leídos el 10/12/2026' : ''})`),
    fotos: {}, segmentos: segs, drop: '@v1',
    corte: { albus: 'gana', items, gratis: { t: '@gratis', chips: ['¡GRATIS!', 'EN FAMILIA', 'CON AMIGOS'], tChips: ['@gratis:gratis', '@gratis:familia', '@gratis:amigos'] },
      web: { voz: '', desde: '@desde', lineas: ['Famoso por barrio', 'Gratis, en familia y con amigos'], marca: '@marca', url: 'chehagamos.com/juegos' } },
    cortes: {
      // TikTok corta a los 45 s: cierre de una sola frase (la del 01/01 dio 45,4).
      tiktok: { rate: '+18%', segmentos: cambios(G[(v + 1) % 3], variante === 'quien' ? 'Hay más pistas en chehagamos punto com barra juegos' : 'Probate en chehagamos punto com barra juegos') },
      youtube: { rate: '+14%', segmentos: cambios('Es una ronda de Famoso por barrio, un juego totalmente gratis para jugar en familia o con amigos. Son de dos a cuatro equipos, con una sola pantalla y sin registrarse.', 'Suscribite y jugalo en chehagamos punto com barra juegos') },
    },
  };

  const promo = 'Es una ronda de Famoso por barrio, nuestro juego totalmente gratis para jugar en familia y con amigos: de 2 a 4 equipos, en el celular o la compu y sin registrarse.';
  const tags = ['#buenosaires #juegos #famosos', '#buenosaires #juegoenfamilia #trivia', '#buenosaires #juegosdemesa #barriosporteños'][v % 3];
  const pregunta = variante === 'quien' ? '¿En qué pista lo sacaste?' : '¿Qué tanta cultura porteña tenés?';
  const cola = {
    date: fecha, publishAt: hora, pillar: 'Juegos', molde: MOLDE, variante, famosos: elegidos.map((f) => f.id), estilo: 'naranja', music: 'ninguna', link: LINK,
    piezaDelDueno: { aprobada: '2026-12-29', que: `Famoso por barrio, una pieza por día (dueño, 29/12/2026). ${gancho}`, musica: credito },
    sources: elegidos.map(wiki),
    slides: [{ kind: 'cover', title: titulo, subtitle: 'Famoso por barrio: gratis, en familia y con amigos' }, { kind: 'closing', title: 'Famoso por barrio', subtitle: 'chehagamos.com/juegos' }],
    youtube: { title: `${variante === 'quien' ? `¿Quién soy? Famoso porteño de ${elegidos[0].barrio} en 4 pistas` : gancho.length <= 78 ? gancho : `¿Quién nació primero? ${elegidos[0].nombre} y otros 5`} #Shorts`, description: `${gancho} ${resumen}\n\n${promo} ${LINK}\n\n${credito}\n\n${tags}` },
    instagram: { format: 'reel', caption: `${gancho}\n\n${resumen}\n\n${promo} Link en el perfil.\n\n${pregunta}${respuestas ? `\n\nRespuestas:\n${respuestas.map((x, i) => `${i + 1}. ${x}`).join('\n')}` : ''}\n\n${credito}\n\n${tags}` },
    facebook: { text: `${gancho} ${resumen} ${promo} ${pregunta} ${LINK}` },
    tiktok: { format: 'video', title: gancho.slice(0, 88), caption: `${gancho}\n\n${pregunta} El juego es gratis, para jugar en familia y con amigos: link en el perfil. ${tags}\n\n${credito}` },
    pinterest: { skip: true }, x: { skip: true },
    revision: { por: 'robot', fecha: fechaBA() },
  };
  return { pieza, cola };
}

/** Última vez de cada famoso y de cada tema de música, y la última variante, según lo ya escrito antes de `fecha`. */
export function historial(fecha, dirCola = COLA, dirPiezas = PIEZAS) {
  const usados = {}, musicaUsada = {};
  let ultima = null;
  const leer = (d) => (existsSync(d) ? readdirSync(d).filter((f) => /^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(f) && f.slice(0, 10) !== fecha).sort() : []);
  for (const f of leer(dirCola)) {
    const p = JSON.parse(readFileSync(`${dirCola}/${f}`, 'utf8'));
    if (p.molde !== MOLDE || p.borrado) continue;
    for (const id of p.famosos ?? []) usados[id] = f.slice(0, 10);
    if (f.slice(0, 10) < fecha) ultima = p.variante;
  }
  for (const f of leer(dirPiezas)) { const t = JSON.parse(readFileSync(`${dirPiezas}/${f}`, 'utf8')).musica?.titulo; if (t) musicaUsada[MUSICA.find((m) => sinNombre(m) === sinNombre(t)) ?? t] = f.slice(0, 10); }
  return { usados, musicaUsada, ultima };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fecha = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')) { console.error('Uso: famoso-del-dia.mjs AAAA-MM-DD [--ver]'); process.exit(2); }
  const turno = JSON.parse(readFileSync('content/social/plan.json', 'utf8')).dias[fecha]?.turnos.find((t) => t.molde === MOLDE);
  if (!turno) { console.error(`El plan del ${fecha} no tiene turno de Famoso por barrio: corré antes node scripts/social/analyze-learnings.mjs`); process.exit(1); }
  const { usados, musicaUsada, ultima } = historial(fecha);
  const variante = VARIANTES[(VARIANTES.indexOf(ultima) + 1) % 3];
  const { pieza, cola } = armarFamoso({ fecha, hora: turno.hora, stem: turno.stem, usados, musicaUsada, variante });
  if (process.argv.includes('--ver')) console.log(pieza.segmentos.map((s) => s.texto).join('\n'));
  else if (existsSync(`${COLA}/${turno.stem}.json`)) console.log(`${turno.stem}: ya está en la cola, no se toca.`);
  else {
    writeFileSync(`${PIEZAS}/${turno.stem}.json`, `${JSON.stringify(pieza, null, 1)}\n`);
    writeFileSync(`${COLA}/${turno.stem}.json`, `${JSON.stringify(cola, null, 2)}\n`);
    console.log(`${turno.stem} (${turno.hora}): Famoso por barrio, «${variante}» · ${cola.famosos.join(', ')}. Falta: validate.mjs ${fecha} --armonizar y render.mjs ${turno.stem}`);
  }
}
