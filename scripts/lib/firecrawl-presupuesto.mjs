// Presupuesto de Firecrawl (dueño, 14/12/2026: "optimizar Firecrawl para no quedarnos sin créditos pero tener la agenda
// más que completa"). El plan trae 1000 créditos por período mensual y el 14/12 ya se habían gastado 546 en 8 días.
//
// Regla, sin estado ni bitácora: el saldo real (la API lo da gratis) se compara con un ritmo parejo hasta el fin del
// período. Si los curadores van por encima del ritmo, esperan; el gasto se reparte solo, día por día.
//   - Base del ritmo: el saldo y la fecha de content/curaduria/firecrawl-presupuesto.json (se fijó el 14/12 a mitad de
//     período). Cuando empieza un período nuevo, la base pasa a ser el plan completo al inicio del período.
//   - Ritmo ideal ahora = base.saldo × (tiempo que falta / tiempo entre la base y el fin del período).
//   - Curador (prioridad normal): lee si saldo − 1 ≥ ritmo ideal − holgura (la holgura deja gastar un día por adelantado).
//   - Robot de agenda (prioridad alta, fuentes que dan 403): no mira el ritmo pero tiene su tope diario propio
//     (altaPorcentaje del ritmo por día, mínimo altaMinimo; 18/12/2026: antes era ilimitado y ayudó a vaciar los 1000).
//   - Sin saldo legible: como mucho `sinDatoPorDia` créditos por día, contados en el libro (firecrawl-gasto.mjs).
import { existsSync, readFileSync } from 'node:fs';

export const USO = 'https://api.firecrawl.dev/v2/team/credit-usage';
export const CONFIG = 'content/curaduria/firecrawl-presupuesto.json';
export const PISO_PRIORIDAD = 5;

export function leerConfig(file = CONFIG) {
  const base = { holgura: 25, base: null, altaPorcentaje: 0.4, altaMinimo: 3, sinDatoPorDia: 3 };
  if (!existsSync(file)) return base;
  try {
    return { ...base, ...JSON.parse(readFileSync(file, 'utf8')) };
  } catch {
    return base;
  }
}

/** Saldo del período (no gasta créditos). Devuelve null si la API no responde: en ese caso rige el cupo chico `sinDatoPorDia`. */
export async function saldoFirecrawl(key, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(USO, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    const d = (await res.json())?.data;
    if (!d || typeof d.remainingCredits !== 'number') return null;
    return { restante: d.remainingCredits, plan: Number(d.planCredits) || 0, inicio: d.billingPeriodStart, fin: d.billingPeriodEnd };
  } catch {
    return null;
  }
}

/** Saldo que debería quedar ahora si el gasto fuera parejo hasta el fin del período. */
export function ritmoIdeal(saldo, config, ahora = Date.now()) {
  const fin = Date.parse(saldo.fin);
  const inicio = Date.parse(saldo.inicio);
  const b = config.base;
  const desdeBase = b && Date.parse(b.desde) >= inicio && Date.parse(b.desde) < fin;
  const desde = desdeBase ? Date.parse(b.desde) : inicio;
  const total = desdeBase ? Number(b.saldo) : saldo.plan;
  const falta = Math.max(0, fin - ahora) / Math.max(1, fin - desde);
  return Math.round(total * Math.min(1, falta));
}

/**
 * ¿Se puede gastar un crédito ahora? `gasto` = { alta, total }: créditos ya gastados HOY por la prioridad alta y por
 * todos (del libro). `prioridad: 'alta'` (robot de agenda) tiene su tope diario; sin saldo legible hay un cupo fijo chico.
 * Devuelve { ok, motivo, restante, ideal, porDia }.
 */
export function decidir(saldo, config, { prioridad = 'normal', ahora = Date.now(), gasto = {} } = {}) {
  const alta = Number(gasto.alta ?? 0);
  const total = Number(gasto.total ?? 0);
  if (!saldo) {
    const cupo = Number(config.sinDatoPorDia ?? 3);
    const ok = total < cupo;
    return { ok, motivo: ok ? `sin dato de saldo: cupo chico de ${cupo} por día` : `sin dato de saldo y ya se gastaron ${total} hoy (cupo ${cupo})`, restante: null, ideal: null, porDia: null };
  }
  const ideal = ritmoIdeal(saldo, config, ahora);
  const dias = Math.max(1, (Date.parse(saldo.fin) - ahora) / 86_400_000);
  const porDia = Math.floor(saldo.restante / dias);
  const base = { restante: saldo.restante, ideal, porDia };
  if (saldo.restante <= PISO_PRIORIDAD) return { ok: false, motivo: `quedan ${saldo.restante} créditos: se guardan`, ...base };
  if (prioridad === 'alta') {
    const tope = Math.max(Number(config.altaMinimo ?? 3), Math.floor(porDia * Number(config.altaPorcentaje ?? 0.4)));
    const ok = alta < tope;
    return { ok, motivo: ok ? `prioridad alta (${alta} de ${tope} hoy)` : `la prioridad alta ya gastó ${alta} hoy (tope ${tope})`, ...base };
  }
  const ok = saldo.restante - 1 >= ideal - Number(config.holgura ?? 25);
  return {
    ok,
    motivo: ok ? 'dentro del ritmo' : `el gasto va adelantado (quedan ${saldo.restante}, el ritmo pide ${ideal}): hoy no hay más lecturas por Firecrawl`,
    ...base,
  };
}
