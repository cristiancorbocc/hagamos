// Cuentas de la publicidad directa (dueño, 17/12/2026). Funciones puras, sin precios: los valores viven en el archivo
// PRIVADO de contratos (fuera del repo, que es público). Las usa scripts/publicidad/reporte.mjs y las prueba
// src/monetizacion/metricas.test.ts.
//
// Modelo de cobro del dueño (17/12/2026): por día, un valor de lunes a miércoles y otro de jueves a domingo; el video
// vale 3 veces la imagen; cada publicación en las 5 redes se suma aparte.

const DIA_MS = 86_400_000;

/** Días entre desde y hasta (AAAA-MM-DD, ambos incluidos), separados en lunes a miércoles y jueves a domingo. */
export function diasPorTipo(desde, hasta) {
  const a = Date.UTC(+desde.slice(0, 4), +desde.slice(5, 7) - 1, +desde.slice(8, 10));
  const b = Date.UTC(+hasta.slice(0, 4), +hasta.slice(5, 7) - 1, +hasta.slice(8, 10));
  let lunAMie = 0;
  let jueADom = 0;
  for (let t = a; t <= b; t += DIA_MS) {
    const d = new Date(t).getUTCDay(); // 0 domingo … 6 sábado
    if (d >= 1 && d <= 3) lunAMie++;
    else jueADom++;
  }
  return { lunAMie, jueADom, total: lunAMie + jueADom };
}

/**
 * Lo que paga un contrato. `tarifas` = { dia_lun_mie, dia_jue_dom, multiplicador_video, redes_publicacion } (privado).
 * `contrato` = { formato, desde, hasta, redes?: cantidad de publicaciones en las 5 redes, descuento_pct?, monto?: fijo }.
 */
export function costoContrato(contrato, tarifas) {
  if (typeof contrato.monto === 'number') return contrato.monto;
  const { lunAMie, jueADom } = diasPorTipo(contrato.desde, contrato.hasta);
  const mult = contrato.formato === 'video' ? tarifas.multiplicador_video : 1;
  const web = (lunAMie * tarifas.dia_lun_mie + jueADom * tarifas.dia_jue_dom) * mult;
  const redes = (contrato.redes ?? 0) * tarifas.redes_publicacion;
  const descuento = 1 - (contrato.descuento_pct ?? 0) / 100;
  return Math.round((web * descuento + redes) * 100) / 100;
}

const div = (a, b) => (b > 0 ? a / b : null);
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100);

/**
 * Métricas de un anuncio (o de un anuncio en un dispositivo) a partir de los eventos de GA4 y de lo que pagó.
 * Todo sobre impresiones y sobre impresiones visibles (estándar IAB/MRC).
 */
export function metricas({ impresiones = 0, visibles = 0, clics = 0, video = {} }, monto = 0) {
  const noVisibles = Math.max(impresiones - visibles, 0);
  const inicio = video.inicio ?? 0;
  const completos = video['100'] ?? 0;
  return {
    impresiones,
    visibles,
    noVisibles,
    visibilidadPct: r2(div(visibles * 100, impresiones)),
    clics,
    ctrPct: r2(div(clics * 100, impresiones)),
    ctrVisiblePct: r2(div(clics * 100, visibles)),
    cpm: r2(div(monto * 1000, impresiones)),
    vcpm: r2(div(monto * 1000, visibles)),
    cpc: r2(div(monto, clics)),
    video: inicio
      ? {
          inicio,
          p25: video['25'] ?? 0,
          p50: video['50'] ?? 0,
          p75: video['75'] ?? 0,
          completos,
          completoPct: r2(div(completos * 100, inicio)),
          costoPorCompleto: r2(div(monto, completos)),
        }
      : null,
  };
}

/** Prorratea el monto de un contrato a los días que caen dentro de [desde, hasta] (para reportes parciales). */
export function montoEnPeriodo(contrato, tarifas, desde, hasta) {
  const ini = contrato.desde > desde ? contrato.desde : desde;
  const fin = contrato.hasta < hasta ? contrato.hasta : hasta;
  if (ini > fin) return 0;
  const total = costoContrato(contrato, tarifas);
  const dias = diasPorTipo(contrato.desde, contrato.hasta).total;
  return Math.round(((total * diasPorTipo(ini, fin).total) / dias) * 100) / 100;
}
