// Panel de citas en IAs (GEO-03, 12/12/2026). Lógica pura: la usan scripts/geo/citas.mjs y src/geo/citas.test.ts.
// Cada celda de la tabla vale: L = nos linkea, N = nos nombra sin link, no = no aparecemos, vacío o "-" = sin medir.

export const CODIGOS = { L: 'linkea', N: 'nombra', no: 'no' };

/** Normaliza lo que anotó la persona en una celda. Devuelve 'L' | 'N' | 'no' | null (sin medir) | undefined (inválido). */
export function leerCelda(texto) {
  const t = String(texto ?? '').trim().toLowerCase();
  if (t === '' || t === '-' || t === '—' || t === 'sin medir') return null;
  if (t === 'l' || t === 'link' || t === 'linkea') return 'L';
  if (t === 'n' || t === 'nombra') return 'N';
  if (t === 'no' || t === 'x') return 'no';
  return undefined;
}

export function plantillaMarkdown(fecha, preguntas, ias) {
  const cab = ['#', 'Pregunta', 'URL nuestra que debería citarse', ...ias, 'Cita a otros en lugar nuestro (IA: sitio)'];
  const filas = preguntas.map((p) => `| ${p.n} | ${p.pregunta} | ${p.url.replace('https://www.chehagamos.com', '')} | ${ias.map(() => ' ').join(' | ')} | |`);
  return [
    `# Citas en IAs: medición del ${fecha}`,
    '',
    'Cómo se llena (15 minutos, desde el celular): hacé cada pregunta tal cual en cada IA, sin sesión iniciada si se puede y en una conversación nueva. En cada celda anotá:',
    '',
    '- `L` si la respuesta linkea a chehagamos.com;',
    '- `N` si nombra a Che, hagamos sin link;',
    '- `no` si no aparecemos;',
    '- vacío o `-` si no pudiste medirla (sin cuenta, 403, sin respuesta). Nunca inventes una cita.',
    '',
    'En la última columna, a quién cita en lugar nuestro, con el formato `ChatGPT: sitio.com; Gemini: otro.com`. Después corré `node scripts/geo/citas.mjs --sumar`.',
    '',
    `| ${cab.join(' | ')} |`,
    `| ${cab.map(() => '---').join(' | ')} |`,
    ...filas,
    '',
  ].join('\n');
}

/** Lee una tabla completada. Devuelve { fecha, filas: [{ n, celdas: {IA: código|null}, otros }], errores }. */
export function leerPlantilla(texto, nombreArchivo, ias) {
  const m = /citas-(\d{4}-\d{2}-\d{2})/.exec(nombreArchivo);
  const errores = [];
  const filas = [];
  for (const linea of texto.split(/\r?\n/)) {
    if (!/^\|\s*\d+\s*\|/.test(linea)) continue;
    const c = linea.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((x) => x.trim());
    const n = Number(c[0]);
    const celdas = {};
    ias.forEach((ia, i) => {
      const v = leerCelda(c[3 + i]);
      if (v === undefined) errores.push(`${nombreArchivo} fila ${n}, ${ia}: "${c[3 + i]}" no es L, N, no ni vacío`);
      else celdas[ia] = v;
    });
    filas.push({ n, celdas, otros: c[3 + ias.length] || '' });
  }
  return { fecha: m ? m[1] : null, filas, errores };
}

/** Junta varias mediciones por mes (la última del mes manda) y calcula % por IA. */
export function sumar(mediciones, ias) {
  const porMes = {};
  for (const med of [...mediciones].filter((x) => x.fecha).sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    porMes[med.fecha.slice(0, 7)] = med;
  }
  const meses = {};
  for (const [mes, med] of Object.entries(porMes)) {
    const porIa = {};
    let medidasT = 0, citadasT = 0;
    for (const ia of ias) {
      const vals = med.filas.map((f) => f.celdas[ia]).filter((v) => v !== null && v !== undefined);
      const nombra = vals.filter((v) => v === 'N' || v === 'L').length;
      const linkea = vals.filter((v) => v === 'L').length;
      porIa[ia] = { medidas: vals.length, nombra, linkea, pct_citadas: vals.length ? Math.round((nombra / vals.length) * 1000) / 10 : null, pct_con_link: vals.length ? Math.round((linkea / vals.length) * 1000) / 10 : null };
      medidasT += vals.length;
      citadasT += nombra;
    }
    const preguntasCitadas = med.filas.filter((f) => ias.some((ia) => f.celdas[ia] === 'N' || f.celdas[ia] === 'L')).length;
    meses[mes] = {
      medicion: med.fecha,
      preguntas: med.filas.length,
      preguntas_citadas_en_alguna_ia: preguntasCitadas,
      pct_preguntas_citadas: medidasT && med.filas.length ? Math.round((preguntasCitadas / med.filas.length) * 1000) / 10 : null,
      pct_respuestas_citadas: medidasT ? Math.round((citadasT / medidasT) * 1000) / 10 : null,
      ias: porIa,
      quien_gana_en_su_lugar: med.filas.filter((f) => f.otros && f.otros !== '-').map((f) => ({ n: f.n, texto: f.otros })),
    };
  }
  return meses;
}
