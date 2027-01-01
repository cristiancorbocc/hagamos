// Resumen de las páginas de fechas especiales (/agenda/<fecha>; SEO-01, 09/12/2026): respuesta directa, descripción
// para buscadores y preguntas frecuentes, con la agenda verificada del día del build. Va aparte de landingSummary.ts
// para no sumar peso a la primera visita: en el navegador lo baja solo una página de fecha (components/ResumenLanding.tsx).
import { filterEvents, formatLongDay, whenRange } from './agenda';
import { CATEGORY_INFO } from './categories';
import type { AgendaEvent, Category } from './importer';
import { FERIADOS_FUENTE, conDia, diaLargo, enFecha, fechaChip, fechaConDia, fechasQueSiguen, proximaFecha, type FechaEspecial } from './fechas';
import type { Landing } from './landings';
import { monthName, monthPath, monthSummary } from './month';
import { preguntasDelDia, queAbre, queAbreTexto } from './queAbre31';
import { join, label, plural, specific, type LandingSummary } from './landingSummary';
import { visperasDeReyes } from './reyes';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Fecha que ya pasó (SEO-01, 09/12/2026): la misma URL sigue sirviendo. Dice cuándo vuelve y deriva a las fechas que
 * siguen (la del 8/12 manda a Nochebuena, Navidad, el 31, Año Nuevo y Reyes); abajo, la agenda de los próximos 7 días.
 */
function pasadaSummary(landing: Landing, f: FechaEspecial, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const ultima = landing.pasada;
  const proxima = proximaFecha(f, today);
  if (!ultima || !proxima) return null;
  const siguen = fechasQueSiguen(today, f.slug, 5);
  const semana = filterEvents(events, 'week', today);
  const yaPaso = `${capital(f.name)} de ${ultima.slice(0, 4)} ya pasó. La próxima vez es el ${diaLargo(proxima)} de ${proxima.slice(0, 4)}${f.feriado ? ' (feriado nacional)' : ''}.`;
  const sigue = siguen.length > 0 ? ` Lo que sigue en Buenos Aires: ${join(siguen.slice(0, 3).map((x) => fechaConDia(x.fecha, x.date)))}.` : '';
  // Quien llega a una fecha vencida (sobre todo desde una IA) busca lo que sigue: la semana, lo gratis y el mes.
  const gratis = semana.filter((e) => e.free === true).length;
  const ym = today.slice(0, 7);
  const mes = monthSummary(events, ym, today);
  const text = `${yaPaso}${sigue} Abajo, ${plural(semana.length, 'actividad', 'actividades')} de los próximos 7 días${gratis > 0 ? ` (${plural(gratis, 'gratis', 'gratis')})` : ''}, con horario, lugar y enlace a la fuente oficial.`;
  const description = `${capital(f.name)} de ${ultima.slice(0, 4)} ya pasó; vuelve el ${diaLargo(proxima)} de ${proxima.slice(0, 4)}.${siguen.length > 0 ? ` Lo que sigue: ${join(siguen.map((x) => fechaChip(x.fecha)))}.` : ''}`;
  const faq: LandingSummary['faq'] = [
    {
      q: `¿Qué día cae ${f.name} ${/\d/.test(f.name) ? 'de' : 'en'} ${proxima.slice(0, 4)}?`,
      a: `El ${diaLargo(proxima)} de ${proxima.slice(0, 4)}.${f.feriado ? ` Es feriado nacional por ${f.motivo}, según el calendario oficial (${FERIADOS_FUENTE}).` : ''} Unas semanas antes, esta página vuelve a mostrar los planes de ese día.`,
    },
  ];
  if (siguen.length > 0)
    faq.push({
      q: '¿Qué fechas especiales vienen en Buenos Aires?',
      a: `${join(siguen.map((x) => `${fechaChip(x.fecha)}, el ${diaLargo(x.date)} (/agenda/${x.fecha.slug})`))}. Cada página muestra los planes de ese día con su fuente oficial.`,
    });
  if (semana.length > 0)
    faq.push({
      q: '¿Qué hacer ahora en Buenos Aires?',
      a: `${plural(semana.length, 'actividad', 'actividades')} en los próximos 7 días${gratis > 0 ? `, ${plural(gratis, 'gratis', 'gratis')} (/agenda/gratis)` : ''}. El fin de semana, en /agenda/este-finde${mes ? `; todo ${monthName(ym)}, con ${plural(mes.count, 'actividad', 'actividades')}, en ${monthPath(ym)}` : ''}.`,
    });
  faq.push({
    q: '¿De dónde salen estas actividades?',
    a: 'De fuentes oficiales: Turismo BA, el Complejo Teatral de Buenos Aires y el Palacio Libertad, entre otras, y de la agenda que verificamos en la página de cada sala. Se actualiza todos los días; antes de ir, confirmá el horario en la fuente.',
  });
  return { text, description, faq };
}

/**
 * Finde de enero (#23, 11/12/2026): "El finde del 2 y 3 de enero de 2027 (sábado y domingo) trae N planes con función
 * confirmada por su fuente". Solo cuenta lo que la agenda verificada tiene para esos dos días: nada inventado.
 */
function findeSummary(landing: Landing, f: FechaEspecial, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const [sab, dom] = whenRange(landing.when, today);
  const list = filterEvents(events, landing.when, today);
  if (list.length === 0 || !dom) return null;
  const year = sab.slice(0, 4);
  const free = list.filter((e) => e.free === true);
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const topCats = (n: number) =>
    join(
      [...byCat.entries()]
        .filter(([c]) => specific(c))
        .sort((a, b) => b[1] - a[1])
        .slice(0, n)
        .map(([c, k]) => `${k} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`),
    );
  const cats = topCats(3);
  const cats2 = topCats(2);
  const Name = capital(f.name);
  const fechas = `${Name} de ${year} (sábado ${sab.slice(8).replace(/^0/, '')} y domingo ${dom.slice(8).replace(/^0/, '')})`;
  const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}, por ejemplo ${join(free.slice(0, 3).map(label))}.` : '';
  const text = `${fechas} trae ${plural(list.length, 'plan', 'planes')} con función confirmada por su fuente en la Ciudad de Buenos Aires${cats ? `, entre ellos ${cats}` : ''}.${freeText} Abajo están todos, con horario, lugar y enlace a la fuente oficial.`;
  const base = `${Name} de ${year} en Buenos Aires: ${plural(list.length, 'plan', 'planes')} con función confirmada por su fuente${cats2 ? `, entre ellos ${cats2}` : ''}.`;
  // Dato que se cliquea (31/12/2026): cuántos son gratis, solo si entra en los 160 caracteres de la descripción.
  const gratisDato = free.length > 0 ? ` ${free.length} ${free.length === 1 ? 'es gratis' : 'son gratis'}.` : '';
  const description = base.length + gratisDato.length <= 160 ? base + gratisDato : base;
  const en = enFecha(f);
  const faq: LandingSummary['faq'] = [
    {
      q: `¿Qué hacer ${en} en Buenos Aires?`,
      a: `${plural(list.length, 'plan', 'planes')} con función confirmada por su fuente para el sábado ${formatLongDay(sab).split(' ').slice(1).join(' ')} y el domingo ${formatLongDay(dom).split(' ').slice(1).join(' ')}${cats ? `: ${cats}` : ''}. Algunos: ${join(list.slice(0, 4).map(label))}.`,
    },
  ];
  if (free.length > 0)
    faq.push({ q: `¿Qué hay gratis ${en} en Buenos Aires?`, a: gratisTexto(free) });
  faq.push({
    q: '¿De dónde salen estas actividades?',
    a: 'De fuentes oficiales: Turismo BA, el Complejo Teatral de Buenos Aires y el Palacio Libertad, entre otras, y de la agenda que verificamos en la página de cada sala. Se actualiza todos los días; antes de ir, confirmá el horario en la fuente.',
  });
  return { text, description, faq };
}

/** "Un plan gratis…: X" con uno solo, "3 actividades gratis, entre ellas…" con más. */
const gratisTexto = (free: readonly AgendaEvent[]) =>
  free.length === 1 ? `Un plan gratis confirmado por su fuente: ${label(free[0]!)}.` : `${free.length} actividades gratis, entre ellas ${join(free.slice(0, 5).map(label))}.`;

/** Página de una fecha especial: respuesta directa arriba (qué es ese día y qué hay), para Google y las IA. */
export function fechaSummary(landing: Landing, events: readonly AgendaEvent[], today: string): LandingSummary | null {
  const f = landing.fecha;
  if (!f) return null;
  if (landing.pasada) return pasadaSummary(landing, f, events, today);
  if (f.finde) return findeSummary(landing, f, events, today);
  const day = landing.when;
  const list = filterEvents(events, day, today);
  if (list.length === 0) return null;
  const year = day.slice(0, 4);
  const fecha = `${formatLongDay(day)} de ${year}`;
  const free = list.filter((e) => e.free === true);
  const byCat = new Map<Category, number>();
  for (const e of list) byCat.set(e.category as Category, (byCat.get(e.category as Category) ?? 0) + 1);
  const cats = join(
    [...byCat.entries()]
      .filter(([c]) => specific(c))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`),
  );
  const what = f.feriado ? `es feriado nacional por ${f.motivo}` : `es ${f.motivo}`;
  const Name = capital(f.name);
  const en = enFecha(f);
  // "El 31 de diciembre de 2026 (jueves)" y no "El 31 de diciembre (jueves 31 de diciembre de 2026)": sin repetir el día.
  const diaSemana = formatLongDay(day).split(' ')[0];
  const cuando = conDia(f) ? `${Name} de ${year} (${diaSemana})` : `${Name} (${fecha})`;
  const cuandoCorto = conDia(f) ? `${Name} (${diaSemana})` : `${Name} (${formatLongDay(day)})`;
  const cats2 = join(
    [...byCat.entries()]
      .filter(([c]) => specific(c))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([c, n]) => `${n} de ${(CATEGORY_INFO[c]?.label ?? c).toLowerCase()}`),
  );
  const faq: LandingSummary['faq'] = [];
  let text: string;
  let description: string;
  if (f.estricta) {
    // Noches y feriados de fin de año (09/12/2026): solo lo que la fuente confirma para ese día, y se dice así.
    description = `${cuandoCorto} en Buenos Aires: ${plural(list.length, 'plan', 'planes')} con función confirmada por su fuente${cats2 ? `, entre ellos ${cats2}` : ''}. Qué abre y qué cierra ese día, con fuente.`;
    const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}: ${join(free.slice(0, 3).map(label))}.` : '';
    text = `${cuando} ${what}. Muchos museos, teatros y salas cierran o cambian el horario, así que acá van solo los planes que su fuente confirma para ese día: ${list.length}${cats ? `, entre ellos ${cats}` : ''}.${freeText} Abajo están todos, con horario, lugar y enlace a la fuente oficial.`;
    // El 31 se busca por el año que llega ("Año Nuevo 2027"): se nombra en la primera frase (SA-01, 23/12/2026).
    if (f.slug === 'fin-de-ano') {
      const nuevo = Number(year) + 1;
      text = `${cuando} ${what}. Para recibir el Año Nuevo ${nuevo} en Buenos Aires hay ${plural(list.length, 'plan confirmado', 'planes confirmados')} por su fuente${cats ? `, entre ellos ${cats}` : ''}.${freeText} Acá van por hora; más abajo, con filtros por barrio.`;
      const conGratis = free.length > 0 ? `, ${plural(free.length, 'gratis', 'gratis')}` : '';
      const larga = `Planes para el 31 de diciembre (Año Nuevo ${nuevo}) en Buenos Aires: ${plural(list.length, 'plan', 'planes')} por hora${conGratis}, con fuente oficial${cats2 ? `: ${cats2}` : ''}.`;
      description = larga.length <= 160 ? larga : `Planes para el 31 de diciembre (Año Nuevo ${nuevo}) en Buenos Aires: ${plural(list.length, 'plan', 'planes')} por hora${conGratis}, con fuente oficial.`;
    }
    // De ejemplo, primero lo que es solo de esa fecha (una muestra en cartelera no es "el plan" del 31).
    const ejemplos = [...list.filter((e) => e.start === e.end), ...list.filter((e) => e.start !== e.end)];
    faq.push(
      {
        q: `¿Qué hacer ${en} en Buenos Aires?`,
        a: `${plural(list.length, 'plan', 'planes')} con función confirmada por su fuente para el ${formatLongDay(day)}${cats ? `: ${cats}` : ''}. Algunos: ${join(ejemplos.slice(0, 4).map(label))}.`,
      },
      {
        q: queAbre(day).length > 0 ? `¿Qué abre y qué cierra ${en} en Buenos Aires?` : `¿Qué abre ${en} en Buenos Aires?`,
        a: `${queAbre(day).length > 0 ? queAbreTexto(day) : `Lo que su fuente confirma para ese día: ${join(ejemplos.slice(0, 6).map(label))}.`} Si un museo o una sala no está en esta página, no confirmamos que abra: consultá su página oficial antes de ir.`,
      },
      ...preguntasDelDia(day),
    );
  } else {
    const freeText = free.length > 0 ? ` ${plural(free.length, 'es gratis', 'son gratis')}, por ejemplo ${join(free.slice(0, 3).map(label))}.` : '';
    // Descripción armada (no el texto recortado): entra entera en 160 caracteres, sin "…".
    description = `${cuandoCorto} en Buenos Aires: ${plural(list.length, 'actividad', 'actividades')} con fecha ese día${cats2 ? `, entre ellas ${cats2}` : ''}${free.length > 0 ? `; ${plural(free.length, 'es gratis', 'son gratis')}` : ''}.`;
    text = `${cuando} ${what}. Ese día hay ${plural(list.length, 'actividad', 'actividades')} en la Ciudad de Buenos Aires${cats ? `, entre ellas ${cats}` : ''}.${freeText} Abajo están todas, con horario, lugar y enlace a la fuente oficial.`;
    faq.push({
      q: `¿Qué hacer ${en} en Buenos Aires?`,
      a: `${plural(list.length, 'actividad', 'actividades')} con fecha ese día en la agenda verificada${cats ? `: ${cats}` : ''}. Algunas: ${join(list.slice(0, 4).map(label))}.`,
    });
    // Lo propio de Reyes es antes del 6 (29/12/2026): la página lo dice mientras todavía se llega.
    const visperas = f.slug === 'dia-de-reyes' ? visperasDeReyes(day, today) : null;
    if (visperas) {
      text = `${text} ${visperas.texto}`;
      description = `${cuandoCorto} en Buenos Aires: ${plural(list.length, 'actividad', 'actividades')}, dónde dejar la carta a los Reyes y qué hay para chicos en la víspera.`;
      faq.push(...visperas.faq);
    }
  }
  if (free.length > 0)
    faq.push({ q: `¿Qué hay gratis ${en} en Buenos Aires?`, a: gratisTexto(free) });
  const aviso = f.estricta
    ? 'Muchos museos, teatros y salas cierran o cambian el horario: en esta página van solo los planes que su fuente confirma para ese día.'
    : f.feriado
      ? 'Muchos museos y teatros abren igual; confirmá el horario en la fuente de cada actividad.'
      : 'Muchos lugares cambian el horario ese día; confirmá en la fuente de cada actividad.';
  faq.push({
    q: `¿${Name} de ${year} es feriado?`,
    a: f.feriado
      ? `Sí: es feriado nacional por ${f.motivo}, según el calendario oficial (${FERIADOS_FUENTE}). ${aviso}`
      : `No es feriado nacional: es ${f.motivo}. ${aviso}`,
  });
  return { text, description, faq };
}
