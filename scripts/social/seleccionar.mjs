// Selector de candidatos de redes con contexto calendario (dueño, 06/12/2026): primer paso obligatorio del guionista,
// antes de elegir tema, formato o lugares y antes de escribir hook, guion o copys (Instagram, Facebook, TikTok, YouTube
// y Threads). Por cada turno da:
//   - "contexto": el contexto_temporal del turno, que se copia tal cual en la pieza (validate.mjs lo exige desde el
//     08/12 y frena lo que lo contradiga: after office en finde o feriado, "mañana se labura" en víspera de feriado,
//     lugares sin apertura confirmada el feriado, aire libre con lluvia);
//   - el formato de la grilla editorial 70/20/10;
//   - lugares candidatos del sitio que encajan: de porteños, con foto real libre en 45 días, abiertos ese día (si es
//     feriado, solo espacios públicos gratis; el resto necesita "abreFeriado" con fuente), bajo techo si llueve a esa
//     hora y del tipo que pide la franja.
//   node scripts/social/seleccionar.mjs [AAAA-MM-DD] [--turno HH:MM] [--json]
//   - armonía de feed (06/12/2026): la "portada" (familia A/B/C y variante) que respeta la secuencia del perfil y el
//     "hilo" del día (serie Finde en CABA / Radar de Barrio / Sin Auto, posición y turno ancla para retomar);
//   node scripts/social/seleccionar.mjs --simular <pieza.json>   → valida la pieza y muestra el copy de las 5 redes
//   node scripts/social/seleccionar.mjs --simular [AAAA-MM-DD]   → simulación de feed: 8 turnos seguidos con sus
//     portadas dibujadas y la hoja del perfil (grilla 3×N) en reports/feed-armonia/<fecha>/
import { existsSync, readFileSync } from 'node:fs';
import { ABIERTO_SIEMPRE, AIRE_LIBRE, LLUVIA_BLOQUEA, ahoraBA, calendarioProblems, contextoMd, contextoTemporal, leerFeriados, tiposDeLugar } from './contexto-temporal.mjs';

/** Tipos de lugar que encajan con cada franja (de día: parques, museos y cafés; de noche: música, teatro y comida). Sin coctelerías, cervecerías ni boliches: nada de alcohol en redes (dueño, 02/01/2027). */
export const TIPOS_POR_FRANJA = {
  madrugada: ['Bar notable', 'Música en vivo'],
  mañana: ['Café y bar', 'Café de especialidad', 'Parque', 'Paseo', 'Museo', 'Feria y mercado', 'Mirador'],
  tarde: ['Parque', 'Paseo', 'Museo', 'Cultura', 'Feria y mercado', 'Heladería', 'Café de especialidad', 'Experiencia', 'Mirador', 'Terraza'],
  noche: ['Bodegón', 'Pizzería', 'Bar notable', 'Música en vivo', 'Peña', 'Milonga', 'Stand-up', 'Teatro', 'Cultura', 'Parrilla', 'Terraza'],
};

/** Lo que va en la pieza como "contexto" (prueba de que se escribió mirando el calendario y el clima del turno). */
export function contextoParaPieza(c) {
  return {
    dia_semana: c.dia_semana,
    franja: c.franja,
    es_feriado: c.es_feriado,
    vispera_feriado: c.vispera_feriado,
    finde_largo: c.finde_largo,
    finde_xl: c.finde_xl,
    dias_libres_restantes: c.dias_libres_restantes,
    after_office_ok: c.after_office_ok,
    clima_caba: c.clima_caba,
    mood_calendario: c.mood_calendario,
    angulo: c.angulo,
    serie: c.serie,
  };
}

/** Filtra lugares (de lugaresPortenos) por el contexto del turno. Devuelve { ok, descartados: [{ id, motivo }] }. */
export function filtrarPorContexto(lugares, c, { tipos = tiposDeLugar(), feriados = leerFeriados() } = {}) {
  const feriado = Boolean(feriados[c.fecha]);
  const llueve = c.clima_caba && (c.clima_caba.lluvia >= LLUVIA_BLOQUEA || c.clima_caba.tormenta);
  const encaja = TIPOS_POR_FRANJA[c.franja] ?? [];
  const ok = [];
  const descartados = [];
  for (const l of lugares) {
    if (feriado && !(ABIERTO_SIEMPRE.includes(l.kind) && tipos.gratis?.has(l.id))) descartados.push({ id: l.id, motivo: 'feriado: abre solo con "abreFeriado" y fuente' });
    else if (llueve && AIRE_LIBRE.includes(l.kind)) descartados.push({ id: l.id, motivo: `lluvia ${c.clima_caba.lluvia} % a las ${c.hora}` });
    else if (!encaja.includes(l.kind)) descartados.push({ id: l.id, motivo: `no encaja con la ${c.franja}` });
    else ok.push(l);
  }
  return { ok, descartados };
}

/** Mezcla reproducible por semilla (para no proponer siempre los mismos). */
function mezclar(xs, semilla) {
  let h = 2166136261;
  for (const ch of String(semilla)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return [...xs].map((x, i) => ({ x, k: Math.imul(h ^ (i * 2654435761), 2246822519) >>> 0 })).sort((a, b) => a.k - b.k).map((o) => o.x);
}

export async function seleccionar(fecha, { turnos = null, n = 8 } = {}) {
  const { slotsFor } = await import('./validate.mjs');
  const { grillaEditorial } = await import('./formatos-editoriales.mjs');
  const { lugaresPortenos } = await import('./anti-turista.mjs');
  const horas = turnos ?? slotsFor(fecha);
  const grilla = Object.fromEntries(grillaEditorial(fecha, horas.length).map((g) => [g.hora, g]));
  const lugares = await lugaresPortenos({ fecha });
  const { SERIES, familiaDeFormato, planHilo, planPortadas } = await import('./feed-armonia.mjs');
  const { leerRegistro } = await import('./formatos-editoriales.mjs');
  const reg = Object.fromEntries(leerRegistro().formatos.map((f) => [f.id, f]));
  const base = horas.map((hora) => {
    const c = contextoTemporal({ fecha, hora });
    const formato = grilla[hora] ?? null;
    const serie = formato?.formato === 'micro-itinerario' ? 'sin-auto' : c.serie;
    return { hora, c, formato, familia: formato ? (formato.familia ?? familiaDeFormato(reg[formato.formato])) : 'A', serie };
  });
  const portadas = planPortadas(fecha, base);
  const hilos = planHilo(base);
  return base.map(({ hora, c, formato }, i) => {
    const { ok, descartados } = filtrarPorContexto(lugares, c);
    const { natural, cambio } = portadas[i];
    const portada = { familia: portadas[i].familia, variante: portadas[i].variante };
    const hilo = { ...hilos[i] };
    delete hilo.hora;
    return { hora, contexto: contextoParaPieza(c), ctx: c, formato, portada, portadaCambio: cambio ? `la familia natural del formato era ${natural}` : null, hilo: { ...hilo, nombre: SERIES[hilo.serie] }, candidatos: mezclar(ok, `${fecha}${hora}`).slice(0, n), descartados: descartados.length };
  });
}

/** Gancho de prueba por formato (solo para la simulación de feed: nunca se publica). */
const GANCHO_SIM = {
  duelo: (l, o) => `¿${l.barrio} o ${o.barrio}?`,
  'mapa-barrio': (l) => `${l.barrio} en 5 paradas`,
  'micro-itinerario': (l) => `${l.barrio} a pie, en orden`,
  'anti-plan': (l) => `${l.barrio}: lo que conviene esquivar`,
  zoom: (l) => `${l.name}, de cerca`,
  clima: () => 'Un plan para el clima de hoy',
};

/**
 * Simulación de feed: 8 turnos seguidos con el plan de portadas e hilo, cada portada dibujada con un lugar candidato
 * (de porteños, foto real libre) y la hoja del perfil. No escribe la cola ni la secuencia.
 */
export async function simularFeed(fecha, { out = `reports/feed-armonia/${fecha}` } = {}) {
  const { mkdirSync, writeFileSync } = await import('node:fs');
  const { portadaBuffer, hojaPerfil } = await import('./portada.mjs');
  const { armoniaProblems, perfilVisual, secuenciaFeed } = await import('./feed-armonia.mjs');
  const { cabeceraBitacora } = await import('./threads.mjs');
  const turnos = await seleccionar(fecha);
  mkdirSync(out, { recursive: true });
  const usados = new Set();
  const archivos = [];
  const filas = [];
  const sec = secuenciaFeed().filter((e) => e.date < fecha);
  for (const [i, t] of turnos.entries()) {
    const pool = t.candidatos.length ? t.candidatos : turnos.flatMap((x) => x.candidatos);
    const l = pool.find((x) => !usados.has(x.id)) ?? pool[0];
    if (!l) throw new Error(`${t.hora}: sin lugares candidatos para simular`);
    usados.add(l.id);
    const otro = pool.find((x) => x.barrio !== l.barrio) ?? l;
    const id = t.formato?.formato ?? 'zoom';
    const ancla = t.hilo.anclaTurno ? filas.find((f) => f.hora === t.hilo.anclaTurno) : null;
    const post = {
      date: fecha,
      publishAt: t.hora,
      barrio: l.barrio,
      formatoEditorial: id,
      contexto: t.contexto,
      portada: { familia: t.portada.familia, variante: t.portada.variante },
      hilo: { ...t.hilo, ...(ancla ? { ancla: { stem: `sim-${ancla.hora}`, publishAt: ancla.hora, barrio: ancla.barrio } } : {}) },
      slides: [{ kind: 'cover', title: (GANCHO_SIM[id] ?? GANCHO_SIM.zoom)(l, otro), photo: `/lugares/${l.id}.webp` }],
    };
    const file = `${out}/${String(i + 1).padStart(2, '0')}-${t.hora.replace(':', '')}.jpg`;
    // Si la foto del candidato no aguanta 1080×1920 (sin estirar), se prueba con el siguiente; la familia no cambia.
    let buf = null;
    for (const cand of [l, ...pool.filter((x) => x !== l && !usados.has(x.id))]) {
      post.barrio = cand.barrio;
      post.slides[0] = { kind: 'cover', title: (GANCHO_SIM[id] ?? GANCHO_SIM.zoom)(cand, otro), photo: `/lugares/${cand.id}.webp` };
      try {
        buf = await portadaBuffer(post);
        usados.add(cand.id);
        Object.assign(l, { simulado: cand });
        break;
      } catch (e) {
        if (!/Foto chica|No existe/.test(e.message)) throw e;
      }
    }
    if (!buf) buf = await portadaBuffer({ ...post, _sinFoto: true });
    writeFileSync(file, buf);
    archivos.push(file);
    const perfil = perfilVisual(post);
    const prev = [...sec, ...filas.map((f) => f.entrada)].slice(-2).reverse();
    const problemas = armoniaProblems(perfil, prev);
    const lugar = l.simulado ?? l;
    filas.push({ hora: t.hora, barrio: lugar.barrio, entrada: { stem: `sim-${t.hora}`, date: fecha, publishAt: t.hora, ...perfil }, md: `| ${t.hora} | ${id} | ${perfil.familia} · ${perfil.variante} | ${lugar.name} (${lugar.barrio}) | ${(cabeceraBitacora(post.hilo) ?? '').replace(/\n/g, ' — ')} | ${problemas.length ? `✗ ${problemas.join('; ')}` : '✓'} |` });
  }
  const hoja = await hojaPerfil(archivos, `${out}/hoja-perfil.jpg`);
  const md = [`# Simulación de feed ${fecha} (8 turnos)`, '', `Hoja del perfil (lo más nuevo arriba a la izquierda, recorte 3:4): \`${hoja}\``, '', '| Turno | Formato | Portada | Lugar de prueba | Bitácora (Threads) | Armonía |', '|---|---|---|---|---|---|', ...filas.map((f) => f.md)].join('\n');
  writeFileSync(`${out}/README.md`, `${md}\n`);
  return { md, hoja, ok: filas.every((f) => f.md.endsWith('✓ |')) };
}

/** Simulación: valida una pieza y muestra lo que sale en cada red, con el contexto del turno. */
export async function simular(file) {
  const post = JSON.parse(readFileSync(file, 'utf8'));
  const { validatePost } = await import('./validate.mjs');
  const { threadsText } = await import('./threads.mjs');
  const c = contextoTemporal({ fecha: post.date, hora: post.publishAt });
  const th = post.threads?.skip ? '(sin Threads)' : threadsText(post);
  // La simulación fuerza el control de calendario aunque la pieza sea anterior a CALENDARIO_DESDE.
  const problemas = validatePost(post, { calendario: { siempre: true } });
  const L = [`# Simulación (dry-run): ${file}`, '', '## Contexto del turno', contextoMd(c), ''];
  L.push('## Copy por red', `- **Instagram:** ${post.instagram?.caption ?? '—'}`, `- **Facebook:** ${post.facebook?.text ?? '—'}`, `- **TikTok:** ${post.tiktok?.title ?? ''} — ${post.tiktok?.caption ?? '—'}`, `- **YouTube:** ${post.youtube?.title ?? ''} — ${post.youtube?.description ?? '—'}`, `- **Threads:** ${th}`, '');
  L.push('## Control de calendario', ...(calendarioProblems(post, { siempre: true }).map((x) => `- ✗ ${x}`) || []), '');
  L.push('## validate.mjs', problemas.length ? problemas.map((x) => `- ✗ ${x}`).join('\n') : '- ✓ pasa todos los controles (la pieza puede salir)');
  return { ok: !problemas.length, md: L.join('\n').replace(/\n## Control de calendario\n\n/, '\n## Control de calendario\n- ✓ coherente con el calendario y el clima\n\n') };
}

if (process.argv[1]?.endsWith('seleccionar.mjs')) {
  const is = process.argv.indexOf('--simular');
  if (is > 0 && !/\.json$/.test(process.argv[is + 1] ?? '')) {
    const r = await simularFeed(/^\d{4}-\d{2}-\d{2}$/.test(process.argv[is + 1] ?? '') ? process.argv[is + 1] : ahoraBA().fecha);
    console.log(r.md);
    process.exit(r.ok ? 0 : 1);
  }
  if (is > 0) {
    const r = await simular(process.argv[is + 1]);
    console.log(r.md);
    process.exit(r.ok ? 0 : 1);
  }
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(process.argv[2] ?? '') ? process.argv[2] : ahoraBA().fecha;
  const it = process.argv.indexOf('--turno');
  const r = await seleccionar(fecha, { turnos: it > 0 ? [process.argv[it + 1]] : null });
  if (process.argv.includes('--json')) console.log(JSON.stringify(r.map((x) => ({ ...x, ctx: undefined })), null, 2));
  else {
    const L = [`# Selección de ${fecha} con contexto calendario (copiá "contexto" en cada pieza)`, ''];
    for (const t of r) {
      L.push(`## ${t.hora} · ${t.formato ? `${t.formato.formato} (${t.formato.modo})` : 'sin grilla'}`, contextoMd(t.ctx), '', '```json', `"contexto": ${JSON.stringify(t.contexto)},`, `"portada": ${JSON.stringify(t.portada)}`, '```');
      L.push(`Portada ${t.portada.familia} (${t.portada.variante})${t.portadaCambio ? `: ${t.portadaCambio}, cambia por la secuencia del feed` : ''} · hilo ${t.hilo.nombre} ${t.hilo.posicion}/${t.hilo.total} (${t.hilo.rol}${t.hilo.anclaTurno ? `, retomá la pieza de las ${t.hilo.anclaTurno} con su barrio` : ''}).`);
      L.push(`Candidatos (${t.candidatos.length}; ${t.descartados} descartados por feriado, clima o franja): ${t.candidatos.map((l) => `${l.id} (${l.kind}, ${l.barrio})`).join(' · ') || 'ninguno: usá la agenda del día o un lugar con "abreFeriado"'}`, '');
    }
    console.log(L.join('\n'));
  }
  if (!existsSync('content/social/radar')) console.warn('Aviso: sin radar del día no hay clima por hora; corré node scripts/social/radar.mjs');
}
