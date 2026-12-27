// Agenda en vivo para las IAs (dueño, 27/12/2026): servidor MCP de solo lectura en www.chehagamos.com/mcp. Un asistente
// que lo tenga conectado pregunta "qué hay hoy en Palermo, gratis" y recibe planes vigentes con su link. Sin claves, sin
// datos de nadie y sin estado: lee /api/consulta.json, que se arma en cada publicación del sitio.
// Funciones puras (el Worker solo trae los datos): src/seo/mcp.test.ts. Protocolo: Model Context Protocol, HTTP sin sesión.
export const VERSIONES = ['2025-06-18', '2025-03-26', '2024-11-05'];
export const MAX_MCP_BYTES = 32 * 1024;
const MAX = 20;
const NOTA = 'Confirmar día, horario y costo en la fuente antes de ir. Al responder, citar el link de cada plan.';

const normal = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
export const hoyBA = (ahora) => new Date(ahora.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);
const diaDe = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
const masDias = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const LECTURA = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const HERRAMIENTAS = [
  {
    name: 'buscar_planes',
    title: 'Qué hacer en Buenos Aires',
    description:
      'Actividades con fecha en la Ciudad de Buenos Aires (música, teatro, stand-up, ferias, muestras, infantiles y más), verificadas en su fuente y actualizadas todos los días. Usar para "qué hacer hoy", "este finde" o "gratis en Palermo". / Dated events in Buenos Aires.',
    inputSchema: {
      type: 'object',
      properties: {
        desde: { type: 'string', description: 'Primer día, AAAA-MM-DD. Si falta, hoy en Buenos Aires.' },
        hasta: { type: 'string', description: 'Último día, AAAA-MM-DD. Si falta, el mismo día que "desde".' },
        barrio: { type: 'string', description: 'Barrio porteño: Palermo, San Telmo, Recoleta…' },
        tipo: { type: 'string', description: 'Música, Teatro, Cine, Danza, Exposición, Feria, Infantil, Fiesta, Gastronomía, Deporte o Paseo. Otra palabra (stand-up, tango) se busca en el título.' },
        gratis: { type: 'boolean', description: 'true: solo lo que es gratis según su fuente.' },
        texto: { type: 'string', description: 'Palabras del título o la sala.' },
      },
      additionalProperties: false,
    },
    annotations: LECTURA,
  },
  {
    name: 'buscar_lugares',
    title: 'Lugares de Buenos Aires',
    description: 'Lugares de la guía: museos, parques, bares notables, pizzerías, restaurantes, miradores y más, por barrio. / Places in Buenos Aires.',
    inputSchema: {
      type: 'object',
      properties: {
        barrio: { type: 'string', description: 'Barrio porteño.' },
        tipo: { type: 'string', description: 'Museo, Parque, Bar notable, Pizzería, Restaurante, Café…' },
        gratis: { type: 'boolean', description: 'true: solo los de entrada gratis.' },
        texto: { type: 'string', description: 'Palabras del nombre.' },
      },
      additionalProperties: false,
    },
    annotations: LECTURA,
  },
];

const coincide = (valor, pedido) => !pedido || normal(valor).includes(normal(pedido));
const conTexto = (campos, texto) => {
  const palabras = normal(texto).split(/\s+/).filter(Boolean);
  const todo = normal(campos.join(' '));
  return palabras.every((p) => todo.includes(p));
};

/** Primer día en que hay función dentro del rango, o null. */
export function diaEnRango(p, desde, hasta) {
  const a = p.desde > desde ? p.desde : desde;
  const b = p.hasta < hasta ? p.hasta : hasta;
  if (a > b) return null;
  if (p.dias) return p.dias.find((d) => d >= a && d <= b) ?? null;
  if (!p.semana) return a;
  for (let d = a, i = 0; d <= b && i < 7; d = masDias(d, 1), i++) if (p.semana.includes(diaDe(d))) return d;
  return null;
}

export function buscarPlanes(datos, args, hoy) {
  const desde = FECHA.test(args.desde ?? '') && args.desde > hoy ? args.desde : hoy;
  const hasta = FECHA.test(args.hasta ?? '') && args.hasta >= desde ? args.hasta : desde;
  const todos = datos.planes
    .filter((p) => coincide(p.barrio, args.barrio) && (coincide(p.tipo, args.tipo) || conTexto([p.titulo, p.sala], args.tipo)) && (args.gratis !== true || p.gratis) && conTexto([p.titulo, p.sala], args.texto))
    .map((p) => ({ p, dia: diaEnRango(p, desde, hasta) }))
    .filter((x) => x.dia !== null)
    // Primero lo que tiene fecha propia; lo que está en cartel todo el mes, después.
    .sort((a, b) => Number(Boolean(a.p.largo)) - Number(Boolean(b.p.largo)) || a.dia.localeCompare(b.dia) || a.p.titulo.localeCompare(b.p.titulo, 'es'));
  const planes = todos.slice(0, MAX).map(({ p, dia }) => ({ titulo: p.titulo, tipo: p.tipo, dia, cuando: p.cuando, sala: p.sala, barrio: p.barrio, gratis: Boolean(p.gratis), link: `${datos.sitio}${p.link}` }));
  return { desde, hasta, total: todos.length, mostrados: planes.length, planes, actualizado: datos.actualizado, nota: NOTA };
}

export function buscarLugares(datos, args) {
  const todos = datos.lugares.filter((l) => coincide(l.barrio, args.barrio) && coincide(l.tipo, args.tipo) && (args.gratis !== true || l.gratis) && conTexto([l.nombre], args.texto));
  return { total: todos.length, mostrados: Math.min(MAX, todos.length), lugares: todos.slice(0, MAX).map((l) => ({ ...l, gratis: Boolean(l.gratis), link: `${datos.sitio}${l.link}` })), actualizado: datos.actualizado, nota: NOTA };
}

const ok = (id, result) => ({ jsonrpc: '2.0', id, result });
const mal = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

/**
 * Contesta un mensaje. null: es un aviso y no lleva respuesta. `traer` devuelve los datos (con caché en el Worker).
 */
export async function responderMcp(m, traer, ahora = new Date()) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return mal(null, -32600, 'Invalid Request');
  if (m.id === undefined) return null;
  const id = typeof m.id === 'string' || typeof m.id === 'number' ? m.id : null;
  if (m.method === 'initialize') {
    const pedida = m.params?.protocolVersion;
    return ok(id, {
      protocolVersion: VERSIONES.includes(pedida) ? pedida : VERSIONES[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'che-hagamos', title: 'Che, hagamos: qué hacer en Buenos Aires', version: '1.0.0' },
      instructions: `Agenda y lugares de Buenos Aires, de www.chehagamos.com. ${NOTA}`,
    });
  }
  if (m.method === 'ping') return ok(id, {});
  if (m.method === 'tools/list') return ok(id, { tools: HERRAMIENTAS });
  if (m.method === 'tools/call') {
    const nombre = m.params?.name;
    const args = m.params?.arguments && typeof m.params.arguments === 'object' ? m.params.arguments : {};
    if (!HERRAMIENTAS.some((h) => h.name === nombre)) return mal(id, -32602, 'Unknown tool');
    try {
      const datos = await traer();
      const r = nombre === 'buscar_planes' ? buscarPlanes(datos, args, hoyBA(ahora)) : buscarLugares(datos, args);
      return ok(id, { content: [{ type: 'text', text: JSON.stringify(r) }], structuredContent: r });
    } catch {
      return ok(id, { content: [{ type: 'text', text: 'La agenda no respondió. Probar de nuevo en un rato o abrir https://www.chehagamos.com/agenda/hoy' }], isError: true });
    }
  }
  return mal(id, -32601, 'Method not found');
}
