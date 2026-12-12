// Quality Gate de la curaduría (dueño, 06/12/2026: "autonomía total de publicación").
// Los curadores publican solos, sin borrador ni aprobación humana, pero SOLO lo que pasa las 6 validaciones:
//   1. URL fuente verificada y activa (se chequea en red en scripts/import-events.ts).
//   2. Barrio oficial de la Ciudad, sala y dirección real (calle y altura, o esquina).
//   3. Fechas vigentes y verificación reciente (la hora de inicio, si falta, es aviso desde el 09/12/2026).
//   4. Costo: NO es requisito (dueño, 06/12/2026: "si no sabemos si es gratis o pago, no importa"). `free: true`
//      solo si la fuente dice gratis; si no, `null`. El precio nunca se guarda.
//   5. Escapadas: distancia y tiempo reales ≤ 4 h desde el Obelisco (Nominatim + OSRM, en red, src/escapadas/qualityGate.ts).
//   6. Duplicados contra content/events.json, la propia agenda curada y los lugares del sitio: son AVISO, nunca
//      descarte (dueño, 09/12/2026: "si un plan está dos veces, queda uno solo: el que dura más"). Los dos quedan en
//      los datos y el sitio muestra una sola copia, la que dura más (armarAgenda en importer.ts); la bitácora del
//      curador lo anota (bitacoraConRepetidos). Antes se borraba la curada y así se perdieron Viva Frida y Mafalda.
// Dueño, 06/12/2026: "no quiero descartar ninguna actividad o plan disponible". Solo se DESCARTA lo que ya no está
// disponible: terminado, fuente que ya no existe (404/410) o datos rotos. Todo
// lo demás (sin hora de inicio, dirección sin altura, barrio no oficial, verificación vieja, fuente que bloquea robots, repetido) se PUBLICA igual con un
// aviso para que el curador lo complete. Lo descartado no queda en borrador. Autocontenido con extensiones .ts: lo ejecuta Node directo.

import { addDays, destinosDeAlias, fromIso, ID_AGENDA, titleKey, type AgendaEvent, type AliasAgenda, type CopiaOculta } from './importer.ts';
import { sinHora } from './horario.ts';
import { zoneOfBarrio } from './zones.ts';

/** Desde esta fecha de verificación (`fetchedAt`) rige el gate completo. Lo anterior se re-verifica en ≤14 días. */
export const GATE_DESDE = '2026-12-07';

/** Días que vale una verificación del curador (igual que la caducidad del sitio). */
export const VERIFICACION_DIAS = 14;

/** Una fuente que bloquea robots (401/403/429) o falla un rato solo se acepta si el curador la abrió hace ≤2 días. */
export const TOLERANCIA_BLOQUEO_DIAS = 2;

export type Criterio = 'fuente' | 'ubicacion' | 'fecha' | 'distancia' | 'duplicado';

export interface Falla {
  criterio: Criterio;
  motivo: string;
  /** true = falta un dato pero el plan sigue disponible: se publica igual y el curador lo completa. */
  aviso?: boolean;
}

/** Una falla grave saca el plan; un aviso no. */
export const esGrave = (f: Falla) => !f.aviso;

export interface ContextoGate {
  today: string;
  /** Lo que ya publica el importador de fuentes abiertas (content/events.json). */
  publicados: readonly AgendaEvent[];
  /** Nombres de los lugares del sitio (src/places/places.ts). */
  lugares: readonly string[];
  /** false en los tests sobre datos fijos: la vigencia depende del día en que se corre. */
  vigencia?: boolean;
}

/** El gate completo aplica a lo verificado desde GATE_DESDE (planes nuevos y re-verificados). */
export const aplicaGate = (e: Pick<AgendaEvent, 'fetchedAt'>) => e.fetchedAt >= GATE_DESDE;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Calle y altura ("Corrientes 1530"), esquina ("Av. de Mayo y Perú") o sin número oficial ("Av. Sarmiento s/n"). */
const DIRECCION_REAL = /[a-záéíóúñ.]{2,}\s+\d{1,5}\b|\S\s+y\s+\S|[a-záéíóúñ.]{2,}\s+s\/n\b/i;

const overlaps = (a: AgendaEvent, b: AgendaEvent) => a.start <= b.end && b.start <= a.end;

/** Validaciones 2, 3, 4 y 6 (todo lo que no necesita red). Devuelve las fallas; vacío = pasa. */
export function revisarPlan(e: AgendaEvent, otrosCurados: readonly AgendaEvent[], ctx: ContextoGate): Falla[] {
  const f: Falla[] = [];

  // 1 (parte sin red): la fuente es una página exacta en https.
  if (!/^https:\/\/[^\s/]+\.[^\s/]+\/?\S*$/.test(e.sourceUrl)) f.push({ criterio: 'fuente', motivo: 'sourceUrl debería ser una página https', aviso: true });
  if (!e.sourceName.trim()) f.push({ criterio: 'fuente', motivo: 'falta sourceName (sala u organizador)', aviso: true });

  // 2. Ubicación exacta.
  if (!zoneOfBarrio(e.barrio)) f.push({ criterio: 'ubicacion', motivo: `"${e.barrio}" no es un barrio oficial de la Ciudad`, aviso: true });
  if (!e.venue.trim()) f.push({ criterio: 'ubicacion', motivo: 'falta la sala o el lugar (venue)', aviso: true });
  if (!DIRECCION_REAL.test(e.address)) f.push({ criterio: 'ubicacion', motivo: `dirección sin calle y altura: "${e.address}"`, aviso: true });

  // 3. Fecha, días y horario vigentes y confirmados.
  if (!ISO.test(e.start) || !ISO.test(e.end) || e.end < e.start) f.push({ criterio: 'fecha', motivo: 'start/end inválidos' });
  if (!ISO.test(e.fetchedAt) || e.fetchedAt > ctx.today) f.push({ criterio: 'fecha', motivo: 'fetchedAt inválido o en el futuro' });
  else if (e.fetchedAt < addDays(ctx.today, -VERIFICACION_DIAS) && ctx.vigencia !== false)
    f.push({ criterio: 'fecha', motivo: `verificado hace más de ${VERIFICACION_DIAS} días: re-verificar`, aviso: true });
  if (ctx.vigencia !== false && ISO.test(e.end) && e.end < ctx.today) f.push({ criterio: 'fecha', motivo: 'ya terminó' });
  // Sin hora de inicio se publica igual con el día (dueño, 09/12/2026: "no puede quedar afuera el plan"): el curador
  // la busca en redes y foros del organizador o la sala y, si no aparece, la ficha dice "hora a confirmar en la fuente".
  if (sinHora(e))
    f.push({ criterio: 'fecha', motivo: `sin hora de inicio: buscarla en redes o foros ("${e.schedule}")`, aviso: true });
  if (e.recurring && !(e.weekdays && e.weekdays.length > 0)) f.push({ criterio: 'fecha', motivo: 'cartelera sin días de la semana', aviso: true });
  if (e.days?.some((d) => d < e.start || d > e.end)) f.push({ criterio: 'fecha', motivo: 'days fuera de start/end' });

  // 6. Duplicados: aviso, nunca descarte (dueño, 09/12/2026). El sitio muestra una sola copia, la que dura más.
  const key = titleKey(e.title);
  const dupPublicado = ctx.publicados.find((p) => titleKey(p.title) === key && overlaps(p, e));
  if (dupPublicado)
    f.push({ criterio: 'duplicado', motivo: `también está en events.json (${dupPublicado.id}): se ve la copia que dura más`, aviso: true });
  const dupCurado = otrosCurados.find((o) => o.id === e.id || (titleKey(o.title) === key && overlaps(o, e)));
  if (dupCurado) f.push({ criterio: 'duplicado', motivo: `repetido en la agenda curada (${dupCurado.id}): se ve la copia que dura más`, aviso: true });
  if (ctx.lugares.some((n) => titleKey(n) === key))
    f.push({ criterio: 'duplicado', motivo: 'se llama igual que un lugar del sitio: que el título diga qué actividad es', aviso: true });

  return f;
}

export interface ResultadoGate {
  aprobados: AgendaEvent[];
  descartados: Array<{ event: AgendaEvent; fallas: Falla[] }>;
  /** Publicados igual, con datos a completar por el curador. */
  avisos: Array<{ event: AgendaEvent; fallas: Falla[] }>;
}

/**
 * Pasa toda la agenda curada por el gate (sin red). Lo verificado antes de GATE_DESDE solo se controla en lo
 * básico (vigencia y duplicados) hasta su próxima re-verificación; `todo` aplica el gate completo a todo (pruebas).
 * Un duplicado nunca saca un plan: queda como aviso y el sitio muestra una sola copia, la que dura más.
 */
export function filtrarCurados(curados: readonly AgendaEvent[], ctx: ContextoGate, todo = false): ResultadoGate {
  const aprobados: AgendaEvent[] = [];
  const descartados: ResultadoGate['descartados'] = [];
  const avisos: ResultadoGate['avisos'] = [];
  for (const e of curados) {
    const todas = revisarPlan(e, aprobados, ctx);
    const fallas = todo || aplicaGate(e) ? todas : todas.filter((x) => x.criterio === 'duplicado' || x.motivo === 'ya terminó');
    const graves = fallas.filter(esGrave);
    if (graves.length > 0) {
      descartados.push({ event: e, fallas: graves });
      continue;
    }
    aprobados.push(e);
    if (fallas.length > 0) avisos.push({ event: e, fallas });
  }
  return { aprobados, descartados, avisos };
}

// Bitácora de repetidos (dueño, 09/12/2026). Va en la bitácora del curador (content/agenda/bitacora.md), entre dos
// marcas, con un encabezado "## " SIN fecha: el parte del orquestador toma el "## " fechado más nuevo como la última
// corrida del curador, y el robot no tiene que hacerse pasar por él. Va debajo del título, lejos del final, donde el
// curador suma sus entradas (así un push de cada uno no choca con el del otro).
const INICIO_REPETIDOS = '<!-- repetidos: lo escribe el robot de la agenda (scripts/import-events.ts) -->';
const FIN_REPETIDOS = '<!-- /repetidos -->';
const dmy = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/**
 * Pone en la bitácora del curador la lista de planes repetidos: cuál se ve y cuál queda oculta (sin borrarse). Solo
 * cambia el texto si cambió la lista, así no hay un commit por día con lo mismo.
 */
export function bitacoraConRepetidos(texto: string, ocultas: readonly CopiaOculta[], today: string): string {
  const lista = ocultas.map(
    ({ oculta, visible }) =>
      `- ${visible.title}: se ve \`${visible.id}\` (hasta el ${dmy(visible.end)}); queda oculta \`${oculta.id}\` (hasta el ${dmy(oculta.end)}).`,
  );
  const bloque = [
    INICIO_REPETIDOS,
    '## Planes repetidos: se ve una sola copia (robot de la agenda)',
    '',
    'Si un plan está dos veces, el sitio muestra una sola copia: la que dura más. La otra no se borra: sigue en los datos y vuelve sola si la que se ve termina o sale (dueño, 09/12/2026). El robot de las 03:30 reescribe este bloque cuando cambia la lista; no hace falta tocarlo.',
    '',
    lista.length > 0 ? `Desde el ${dmy(today)}:` : `Desde el ${dmy(today)} no hay planes repetidos.`,
    ...(lista.length > 0 ? ['', ...lista] : []),
    FIN_REPETIDOS,
  ].join('\n');
  const base = texto || '# Bitácora del curador de la agenda\n';
  const i = base.indexOf(INICIO_REPETIDOS);
  const f = i >= 0 ? base.indexOf(FIN_REPETIDOS, i) : -1;
  if (i >= 0 && f >= 0) {
    const anterior = base.slice(i, f).split('\n').filter((l) => l.startsWith('- '));
    if (anterior.join('\n') === lista.join('\n')) return base;
    return `${base.slice(0, i)}${bloque}${base.slice(f + FIN_REPETIDOS.length)}`;
  }
  const despuesDelTitulo = base.startsWith('# ') ? base.indexOf('\n') + 1 || base.length : 0;
  return `${base.slice(0, despuesDelTitulo)}\n${bloque}\n${base.slice(despuesDelTitulo)}`;
}

// Alias de la agenda (dueño, 09/12/2026: "que los ids viejos redirijan en vez de dar 404"). Un link compartido o
// indexado de /agenda/<id> no se pierde si el plan sigue con otro id: functions/_middleware.ts lo redirige con 301 a la
// ficha que se ve (agendaConPagina en importer.ts sigue la cadena). El robot de las 03:30 compara la foto de la corrida
// anterior (content/curaduria/fichas-agenda.json) con la agenda de hoy y suma los alias a
// content/curaduria/alias-agenda.json, un alias por línea.

/** Una ficha que tenía página en la corrida anterior: título y fechas, para reconocer el mismo plan con otro id. */
export interface FichaAnterior {
  titulo: string;
  start: string;
  end: string;
}

/** Los alias de content/curaduria/alias-agenda.json: solo los bien formados (`destinosDeAlias`); lo demás se ignora. */
export function aliasDeArchivo(json: unknown): Record<string, AliasAgenda> {
  const entradas = json as Record<string, { desde?: unknown; motivo?: unknown }>;
  const texto = (v: unknown) => (typeof v === 'string' ? v : '');
  return Object.fromEntries(
    [...destinosDeAlias(json)].map(([viejo, destino]) => [viejo, { destino, desde: texto(entradas[viejo]?.desde), motivo: texto(entradas[viejo]?.motivo) }]),
  );
}

/** La foto de content/curaduria/fichas-agenda.json: solo las fichas con id válido, título y fechas. */
export function fichasDeArchivo(json: unknown): Record<string, FichaAnterior> {
  const fichas: unknown = typeof json === 'object' && json !== null ? (json as { fichas?: unknown }).fichas : undefined;
  if (typeof fichas !== 'object' || fichas === null || Array.isArray(fichas)) return {};
  const validas: Record<string, FichaAnterior> = {};
  for (const [id, f] of Object.entries(fichas as Record<string, unknown>)) {
    const { titulo, start, end } = (typeof f === 'object' && f !== null ? f : {}) as Partial<Record<keyof FichaAnterior, unknown>>;
    if (ID_AGENDA.test(id) && typeof titulo === 'string' && typeof start === 'string' && typeof end === 'string') validas[id] = { titulo, start, end };
  }
  return validas;
}

/** La foto de hoy: cada ficha con página, con su título y fechas. */
export function fichasDe(eventos: readonly AgendaEvent[]): Record<string, FichaAnterior> {
  return Object.fromEntries(eventos.map((e) => [e.id, { titulo: e.title, start: e.start, end: e.end }]));
}

/**
 * Los alias del día, sin borrar ninguno:
 * - cada copia oculta de hoy → la que se ve (cuando la oculta salga de los datos, su link sigue andando); si la que se
 *   ve cambió, el alias se actualiza;
 * - cada ficha que tenía página en la corrida anterior y hoy no, si el mismo plan (mismo título, fechas que se
 *   superponen) sigue con otro id: una fuente cambió un detalle del horario, el gate sacó una copia o un curador la
 *   cargó de nuevo. Si ese id ya tenía alias (por ejemplo, uno puesto a mano), se respeta.
 * Lo que terminó sin otra copia no suma nada: su link da 404, como corresponde.
 * `hoy` es `agendaConPagina(raw, curated, today)` SIN alias: sus redirecciones son solo las copias ocultas de hoy.
 */
export function aliasDelDia(
  alias: Readonly<Record<string, AliasAgenda>>,
  antes: Readonly<Record<string, FichaAnterior>>,
  hoy: { eventos: readonly AgendaEvent[]; redirecciones: Readonly<Record<string, string>> },
  today: string,
): { alias: Record<string, AliasAgenda>; nuevos: Array<AliasAgenda & { viejo: string }> } {
  const resultado: Record<string, AliasAgenda> = { ...alias };
  const nuevos: Array<AliasAgenda & { viejo: string }> = [];
  const sumar = (viejo: string, destino: string, motivo: string) => {
    if (Object.hasOwn(resultado, viejo) && resultado[viejo]!.destino === destino) return;
    resultado[viejo] = { destino, desde: today, motivo };
    nuevos.push({ viejo, destino, desde: today, motivo });
  };
  for (const [oculta, visible] of Object.entries(hoy.redirecciones)) sumar(oculta, visible, 'copia repetida: se ve la que dura más');
  const conPagina = new Set(hoy.eventos.map((e) => e.id));
  for (const [id, ficha] of Object.entries(antes)) {
    if (!ID_AGENDA.test(id) || conPagina.has(id) || Object.hasOwn(hoy.redirecciones, id) || Object.hasOwn(resultado, id)) continue;
    const sigue = hoy.eventos.find((e) => titleKey(e.title) === titleKey(ficha.titulo) && ficha.start <= e.end && e.start <= ficha.end);
    if (sigue) sumar(id, sigue.id, `el mismo plan sigue como ${sigue.id}`);
  }
  return { alias: resultado, nuevos };
}

/** content/curaduria/alias-agenda.json: un alias por línea, ordenados por id (así cada cambio es una línea del diff). */
export function textoAlias(alias: Readonly<Record<string, AliasAgenda>>): string {
  const lineas = Object.keys(alias)
    .sort()
    .map((id) => {
      const { destino, desde, motivo } = alias[id]!;
      return `  ${JSON.stringify(id)}: ${JSON.stringify({ destino, desde, motivo })}`;
    });
  return lineas.length > 0 ? `{\n${lineas.join(',\n')}\n}\n` : '{}\n';
}

/** content/curaduria/fichas-agenda.json: la foto de la corrida, una ficha por línea y ordenadas por id. */
export function textoFichas(fecha: string, fichas: Readonly<Record<string, FichaAnterior>>): string {
  const lineas = Object.keys(fichas)
    .sort()
    .map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(fichas[id])}`);
  return `{\n  "fecha": ${JSON.stringify(fecha)},\n  "fichas": {${lineas.length > 0 ? `\n${lineas.join(',\n')}\n  ` : ''}}\n}\n`;
}

/**
 * Estado de una fuente tras mirarla en red:
 *  - activa: 2xx/3xx con contenido real.
 *  - caida: 404/410, la página ya no existe (definitivo).
 *  - dudosa: no resuelve el dominio (DNS). Puede ser una falla puntual de red: recién cuenta si se repite.
 *  - estacionada: el dominio responde pero es una página de dominio a la venta o estacionado. Igual que "dudosa".
 *  - bloqueada: 401/403/429/5xx o timeout: el sitio puede estar bien, solo no deja entrar al robot.
 */
export type EstadoUrl = 'activa' | 'caida' | 'dudosa' | 'estacionada' | 'bloqueada';

/** Corridas distintas (días) en que una fuente "dudosa" o "estacionada" tiene que fallar antes de sacar el plan (CUR-09). */
export const CORRIDAS_PARA_CAIDA = 2;

/** Cómo leer la respuesta de una fuente. Una falla de DNS ya no es "caída" sola: 'dudosa' (hace falta repetirla). */
export function estadoDeRespuesta(status: number | 'sin-dominio' | 'error' | 'estacionada'): EstadoUrl {
  if (status === 'sin-dominio') return 'dudosa';
  if (status === 'estacionada') return 'estacionada';
  if (status === 'error') return 'bloqueada';
  if (status >= 200 && status < 400) return 'activa';
  if (status === 404 || status === 410) return 'caida';
  return 'bloqueada';
}

const sinTildes = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Frases típicas de una página de dominio estacionado o a la venta (inglés y castellano). */
const FRASES_ESTACIONADO = [
  'this domain is for sale',
  'this domain may be for sale',
  'domain is for sale',
  'domain for sale',
  'domain parking',
  'parked domain',
  'parked free',
  'this domain is parked',
  'buy this domain',
  'make an offer on this domain',
  'the domain name is for sale',
  'this domain has expired',
  'compra este dominio',
  'comprar este dominio',
  'este dominio esta a la venta',
  'dominio a la venta',
  'dominio en venta',
  'dominio estacionado',
  'este dominio esta en venta',
  'sedoparking',
];

/** Dominios de mercados de dominios y estacionamiento: si una fuente termina redirigiendo ahí, ya no es la fuente. */
const HOSTS_ESTACIONAMIENTO = [
  'sedo.com',
  'sedoparking.com',
  'dan.com',
  'afternic.com',
  'hugedomains.com',
  'parkingcrew.net',
  'bodis.com',
  'above.com',
  'undeveloped.com',
  'uniregistry.com',
  'domainmarket.com',
  'parklogic.com',
  'godaddy.com',
  'dominios.com',
];

const hostDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

/**
 * ¿La página que respondió es de un dominio estacionado o a la venta? Mira el texto (primeros 30 KB), y si la fuente
 * terminó en otro dominio, si ese es un mercado de dominios. Prudente: una página real de un plan casi nunca dice estas frases.
 */
export function esDominioEstacionado(cuerpo: string, urlFinal: string, urlOriginal: string): boolean {
  const host = hostDe(urlFinal);
  if (host && host !== hostDe(urlOriginal) && HOSTS_ESTACIONAMIENTO.some((h) => host === h || host.endsWith(`.${h}`))) return true;
  const texto = sinTildes(cuerpo.slice(0, 30_000));
  return FRASES_ESTACIONADO.some((frase) => texto.includes(frase));
}

/** Registro de fuentes con falla no definitiva (content/curaduria/fuentes-dudosas.json): url → días en que falló. */
export type RegistroFuentes = Record<string, { estado: EstadoUrl; dias: string[] }>;

/**
 * Suma la corrida de hoy al registro. Una fuente que vuelve a estar activa se borra del registro (la falla era
 * puntual); una dudosa/estacionada suma el día (una sola vez por día, así correr dos veces el mismo día no cuenta doble).
 * Devuelve el registro nuevo y, por URL, cuántas corridas distintas lleva fallando (incluida la de hoy).
 */
export function registrarFuentes(
  previo: Readonly<RegistroFuentes>,
  estados: ReadonlyMap<string, EstadoUrl>,
  today: string,
): { registro: RegistroFuentes; corridas: Map<string, number> } {
  const registro: RegistroFuentes = {};
  const corridas = new Map<string, number>();
  for (const [url, ant] of Object.entries(previo)) if (!estados.has(url)) registro[url] = ant; // no se miró hoy: se conserva
  for (const [url, estado] of estados) {
    if (estado !== 'dudosa' && estado !== 'estacionada') continue;
    const dias = [...new Set([...(previo[url]?.dias ?? []), today])].sort().slice(-10);
    registro[url] = { estado, dias };
    corridas.set(url, dias.length);
  }
  return { registro, corridas };
}

/** Lee el registro tolerando archivos rotos: lo que no tiene forma de registro se ignora (nunca tira la corrida). */
export function registroDeArchivo(json: unknown): RegistroFuentes {
  const out: RegistroFuentes = {};
  if (!json || typeof json !== 'object' || Array.isArray(json)) return out;
  for (const [url, v] of Object.entries(json as Record<string, unknown>)) {
    const dias = (v as { dias?: unknown })?.dias;
    const estado = (v as { estado?: unknown })?.estado;
    if (!Array.isArray(dias) || (estado !== 'dudosa' && estado !== 'estacionada')) continue;
    out[url] = { estado, dias: dias.filter((d): d is string => typeof d === 'string' && ISO.test(d)) };
  }
  return out;
}

/**
 * Validación 1 con el resultado de red. 404/410 = el plan ya no se puede confirmar: grave. Dominio sin resolver o
 * estacionado = grave solo si falló en `corridas` (≥ CORRIDAS_PARA_CAIDA) corridas distintas; antes, aviso (una falla de
 * DNS o un timeout puntual no borra nada). Fuente que bloquea robots = el plan sigue disponible: aviso si la
 * verificación pasó la tolerancia.
 */
export function fallaDeFuente(estado: EstadoUrl, fetchedAt: string, today: string, corridas = 1): Falla | null {
  if (estado === 'activa') return null;
  if (estado === 'caida') return { criterio: 'fuente', motivo: 'la fuente ya no existe (404/410)' };
  if (estado === 'dudosa' || estado === 'estacionada') {
    const que = estado === 'dudosa' ? 'el dominio no responde' : 'el dominio está estacionado o a la venta';
    return corridas >= CORRIDAS_PARA_CAIDA
      ? { criterio: 'fuente', motivo: `la fuente ya no existe (${que} en ${corridas} corridas distintas)` }
      : { criterio: 'fuente', motivo: `${que}: se reintenta en la próxima corrida antes de sacar el plan`, aviso: true };
  }
  const dias = Math.round((fromIso(today).getTime() - fromIso(fetchedAt).getTime()) / 86400000);
  return dias <= TOLERANCIA_BLOQUEO_DIAS
    ? null
    : { criterio: 'fuente', motivo: `la fuente no responde al robot y la verificación tiene ${dias} días: re-verificar a mano`, aviso: true };
}

/** Un plan sacado por fuente caída: se guarda entero (no se borra el dato) para volver si la fuente revive. */
export interface PlanFueraDeLinea {
  event: AgendaEvent;
  motivo: string;
  desde: string;
}

/** Lee el archivo de planes fuera de línea ignorando lo que no tiene forma de plan. */
export function fueraDeLineaDeArchivo(json: unknown): PlanFueraDeLinea[] {
  if (!Array.isArray(json)) return [];
  return json.filter(
    (x): x is PlanFueraDeLinea =>
      !!x && typeof x === 'object' && typeof (x as PlanFueraDeLinea).event?.id === 'string' && typeof (x as PlanFueraDeLinea).event?.sourceUrl === 'string' && typeof (x as PlanFueraDeLinea).desde === 'string',
  );
}

/** Los que vuelven: la fuente está activa otra vez y el plan todavía no terminó. El resto sigue fuera de línea (sin perderse). */
export function volverDeFueraDeLinea(
  fuera: readonly PlanFueraDeLinea[],
  estados: ReadonlyMap<string, EstadoUrl>,
  today: string,
): { vuelven: AgendaEvent[]; siguenFuera: PlanFueraDeLinea[] } {
  const vuelven: AgendaEvent[] = [];
  const siguenFuera: PlanFueraDeLinea[] = [];
  for (const p of fuera) {
    if (p.event.end < today) continue; // terminó mientras estaba fuera: ya no hay nada que mostrar
    if (estados.get(p.event.sourceUrl) === 'activa') vuelven.push(p.event);
    else siguenFuera.push(p);
  }
  return { vuelven, siguenFuera };
}
