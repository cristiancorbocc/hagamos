// Lo puro del reporte de Bing Webmaster (dueño, 23/12/2026: «que baje también de Bing»). Lo usa scripts/bing-report.mjs.

/** Bing manda las fechas como "/Date(1316156400000-0700)/": medianoche en su huso. Devuelve AAAA-MM-DD de ese huso. */
export function fechaBing(texto) {
  const m = /Date\((-?\d+)(?:([+-])(\d{2})(\d{2}))?\)/.exec(texto ?? '');
  if (!m) return null;
  const corrimiento = m[2] ? (m[2] === '-' ? -1 : 1) * (Number(m[3]) * 60 + Number(m[4])) * 60_000 : 0;
  return new Date(Number(m[1]) + corrimiento).toISOString().slice(0, 10);
}

/** Dirección del sitio tal como está dada de alta en Bing (con o sin www, con barra). */
export function sitioDeBing(sitios, dominio = 'chehagamos.com') {
  const propios = (sitios ?? []).filter((s) => {
    try {
      const host = new URL(s.Url).hostname;
      return s.IsVerified !== false && (host === dominio || host === `www.${dominio}`);
    } catch {
      return false;
    }
  });
  return (propios.find((s) => s.Url.includes('//www.')) ?? propios[0])?.Url ?? null;
}

/** Impresiones y clics por día, del más viejo al más nuevo, desde `desde`. */
export function porDia(filas, desde) {
  return (filas ?? [])
    .map((f) => ({ dia: fechaBing(f.Date), impresiones: f.Impressions ?? 0, clics: f.Clicks ?? 0 }))
    .filter((f) => f.dia && f.dia >= desde)
    .sort((a, b) => a.dia.localeCompare(b.dia));
}

/** Búsquedas o páginas: Bing da una fila por semana; acá se juntan, con la posición pesada por impresiones. */
export function agrupar(filas, desde, tope = 100) {
  const mapa = new Map();
  for (const f of filas ?? []) {
    const dia = fechaBing(f.Date);
    if (!dia || dia < desde || !f.Query) continue;
    const x = mapa.get(f.Query) ?? { clave: f.Query, impresiones: 0, clics: 0, suma: 0, peso: 0 };
    x.impresiones += f.Impressions ?? 0;
    x.clics += f.Clicks ?? 0;
    if (f.AvgImpressionPosition > 0) {
      x.suma += f.AvgImpressionPosition * (f.Impressions ?? 0);
      x.peso += f.Impressions ?? 0;
    }
    mapa.set(f.Query, x);
  }
  return [...mapa.values()]
    .sort((a, b) => b.clics - a.clics || b.impresiones - a.impresiones || a.clave.localeCompare(b.clave))
    .slice(0, tope)
    .map(({ clave, impresiones, clics, suma, peso }) => ({ clave, impresiones, clics, posicion: peso ? Math.round((suma / peso) * 10) / 10 : null }));
}
