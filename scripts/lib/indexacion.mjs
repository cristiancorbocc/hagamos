// Alarma de páginas que dejan de aparecer en Google (auditoría SEO/AEO 22/12/2026, SA-02). Reglas puras, sin red.
// El caso que la motivó: /agenda/fin-de-ano pasó de 18 impresiones el 14/12 a 0 desde el 15/12 y el acumulado de 28 días
// (siempre 121) lo escondió una semana. Acá se mira día por día y la fecha en que Google leyó la página por última vez.

export const ROJO = '🔴';
export const AMARILLO = '🟡';
export const VERDE = '🟢';

/** Días seguidos sin aparecer para dar la alarma. */
export const DIAS_CORTE = 3;
/** Antes del corte tenía que aparecer de verdad: promedio de impresiones por día en los 7 días previos. */
export const MIN_IMPRESIONES_DIA = 5;
/** Una página de fecha que Google no relee hace más de esto muestra una copia vieja. */
export const DIAS_SIN_RELEER = 10;

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const sumar = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const diasEntre = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Páginas de los dos meses con agenda propia (el actual y el que sigue). */
export function rutasDeMes(hoy) {
  const [y, m] = hoy.split('-').map(Number);
  return [`/agenda/${MESES[m - 1]}-${y}`, `/agenda/${MESES[m % 12]}-${m === 12 ? y + 1 : y}`];
}

/** Las que tienen que existir siempre. */
export const rutasFijas = (hoy) => ['/', '/agenda', '/agenda/hoy', '/agenda/este-finde', '/agenda/gratis', ...rutasDeMes(hoy)];

/** Las páginas clave: las fijas, las fechas que vienen y, hasta completar `max`, las que más clics traen. */
export function paginasClave({ fechas, hoy, porClics, max = 30 }) {
  const fijas = rutasFijas(hoy);
  return [...new Set([...fijas, ...fechas, ...porClics])].slice(0, Math.max(max, fijas.length + fechas.length));
}

/**
 * Corte de impresiones: apareció en promedio MIN_IMPRESIONES_DIA o más en los 7 días previos y nada en los últimos
 * DIAS_CORTE días con datos. `dias` = { 'AAAA-MM-DD': impresiones }; `hasta` = último día con datos en Search Console.
 */
export function detectarCorte(dias, hasta) {
  let sin = 0;
  while (sin < 60 && !(dias[sumar(hasta, -sin)] > 0)) sin++;
  if (sin < DIAS_CORTE || sin >= 60) return null;
  const ultimo = sumar(hasta, -sin);
  let total = 0;
  for (let i = 0; i < 7; i++) total += dias[sumar(ultimo, -i)] ?? 0;
  const promedio = total / 7;
  return promedio >= MIN_IMPRESIONES_DIA ? { ultimo, sin, promedio: Math.round(promedio) } : null;
}

/** Código HTTP de una página que ya no existe a propósito (plan terminado que el sitio retiró). */
export const RETIRADA = [404, 410];

/**
 * Semáforo de cada página. `esFecha`: página de una fecha que viene, la que más sufre una copia vieja. `esFija`: página
 * que tiene que existir siempre (portada, agenda, meses, fechas). `http`: código que devuelve hoy en producción.
 * Un plan terminado deja de existir (404) y pierde las impresiones: es lo esperado, no una alarma (orquestador
 * 01/01/2027: la Feria de Mataderos del 27/12 y el Mercado Navideño daban rojo). Una fija que da 404 sí es rojo.
 */
export function evaluarPagina({ ruta, dias, inspeccion, esFecha, esFija = false, http = null }, { hasta, hoy }) {
  if (RETIRADA.includes(http)) {
    return esFija
      ? { ruta, estado: ROJO, motivos: [`la página da ${http} en producción`] }
      : { ruta, estado: VERDE, motivos: [`ya no existe (${http}): plan terminado o retirado, no es alarma`], retirada: true };
  }
  const motivos = [];
  let estado = VERDE;
  const corte = detectarCorte(dias ?? {}, hasta);
  if (corte) {
    estado = ROJO;
    motivos.push(`sin impresiones desde el ${dm(sumar(corte.ultimo, 1))} (antes, ${corte.promedio} por día)`);
  }
  if (inspeccion && inspeccion.veredicto !== 'PASS') {
    // NEUTRAL = excluida; una página nueva puede tardar: rojo solo si ya aparecía.
    const aparecia = Object.values(dias ?? {}).some((n) => n > 0);
    estado = aparecia ? ROJO : estado === ROJO ? ROJO : AMARILLO;
    motivos.push(`Google no la tiene indexada (${inspeccion.cobertura ?? 'sin detalle'})`);
  }
  if (esFecha && inspeccion?.ultimoRastreo) {
    const viejo = diasEntre(inspeccion.ultimoRastreo.slice(0, 10), hoy);
    if (viejo > DIAS_SIN_RELEER) {
      if (estado === VERDE) estado = AMARILLO;
      motivos.push(`Google no la relee desde el ${dm(inspeccion.ultimoRastreo)}`);
    }
  }
  return { ruta, estado, motivos };
}

/** Línea para el parte del orquestador. Sin archivo, amarillo (todavía no corrió); con más de 2 días, rojo: la alarma no está mirando. */
export function lineaIndexacion(reporte, hoy) {
  if (!reporte) return { estado: AMARILLO, nota: 'sin medir todavía (content/analytics/indexacion.json, workflow "Analytics diario")' };
  const viejo = diasEntre(reporte.generado.slice(0, 10), hoy);
  if (viejo > 2) return { estado: ROJO, nota: `la medición tiene ${viejo} días: revisar scripts/indexacion.mjs en "Analytics diario"` };
  const malas = reporte.paginas.filter((p) => p.estado !== VERDE).sort((a, b) => (a.estado === ROJO ? 0 : 1) - (b.estado === ROJO ? 0 : 1));
  const cola = reporte.sinInspeccion ? ' · sin la inspección de URLs (permiso o cupo): solo se miran impresiones' : '';
  if (!malas.length) return { estado: reporte.sinInspeccion ? AMARILLO : VERDE, nota: `${reporte.paginas.length} páginas clave aparecen bien${cola}` };
  const detalle = malas.slice(0, 6).map((p) => `${p.estado} \`${p.ruta}\`: ${p.motivos.join('; ')}`).join(' · ');
  return {
    estado: malas.some((p) => p.estado === ROJO) ? ROJO : AMARILLO,
    nota: `${malas.length} de ${reporte.paginas.length} páginas clave para mirar: ${detalle}${malas.length > 6 ? ` · y ${malas.length - 6} más` : ''}${cola}. Qué hacer: docs/SEO_GEO.md § Alarma de indexación`,
  };
}
