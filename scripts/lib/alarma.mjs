// Alarma de robots (dueño, 09/12/2026; auditoría AUT-02): reglas puras, sin red, para poder testearlas.
// Un robot está "caído" cuando sus últimas corridas de main terminaron en rojo tantas veces seguidas como su umbral.
// Los que corren muchas veces por día avisan con 2 seguidas para no hacer ruido; los diarios, con la primera.

/** Robots vigilados: archivo del workflow, nombre para el aviso y cuántas corridas seguidas en rojo hacen falta. */
export const ROBOTS = [
  { archivo: 'agenda-diaria.yml', nombre: 'Agenda diaria (03:30)', umbral: 1 },
  { archivo: 'analytics-diario.yml', nombre: 'Analytics diario', umbral: 1 },
  { archivo: 'buscadores.yml', nombre: 'Avisar a buscadores', umbral: 1 },
  { archivo: 'banco-libre.yml', nombre: 'Banco sin créditos', umbral: 1 },
  { archivo: 'videos-banco.yml', nombre: 'Banco de videos', umbral: 2 },
  { archivo: 'ci.yml', nombre: 'CI', umbral: 2 },
  { archivo: 'guardian.yml', nombre: 'Guardián del sitio', umbral: 1 },
  { archivo: 'pistas-redes.yml', nombre: 'Pistas de redes (00:20)', umbral: 1 },
  { archivo: 'redes.yml', nombre: 'Redes', umbral: 2 },
  { archivo: 'reporte-diario.yml', nombre: 'Reporte diario', umbral: 1 },
  { archivo: 'reporte-semanal.yml', nombre: 'Reporte semanal', umbral: 1 },
  { archivo: 'semanal.yml', nombre: 'Resumen semanal', umbral: 1 },
  // Sube el sitio a Cloudflare desde GitHub (10/12/2026). Corre muchas veces por día: avisa con 2 seguidas en rojo.
  { archivo: 'subida-cloudflare.yml', nombre: 'Subida a Cloudflare', umbral: 2 },
  { archivo: 'voces.yml', nombre: 'Voces', umbral: 2 },
];

export const ETIQUETA = 'alarma';
export const marca = (archivo) => `<!-- alarma:${archivo} -->`;

/** Corridas que cuentan: terminadas, de main, que no sean de pull requests ni canceladas o salteadas. */
export function corridasQueCuentan(runs) {
  return runs.filter(
    (r) =>
      r.status === 'completed' &&
      r.head_branch === 'main' &&
      r.event !== 'pull_request' &&
      r.conclusion !== 'cancelled' &&
      r.conclusion !== 'skipped',
  );
}

/** Cuántas corridas seguidas en rojo lleva, de la más nueva hacia atrás (runs ordenadas de nueva a vieja). */
export function rachaRoja(runs) {
  const r = corridasQueCuentan(runs);
  const i = r.findIndex((x) => x.conclusion === 'success');
  return i === -1 ? r.length : i;
}

/**
 * Qué hacer con el aviso de un robot: 'abrir', 'actualizar', 'cerrar' o 'nada'.
 * Si ya hay un aviso abierto y sigue en rojo, se actualiza aunque esté bajo el umbral (no se cierra hasta un verde).
 */
export function decidir(robot, runs, abierto) {
  const cuentan = corridasQueCuentan(runs);
  if (!cuentan.length) return { accion: 'nada', seguidas: 0 };
  const seguidas = rachaRoja(runs);
  if (seguidas === 0) return { accion: abierto ? 'cerrar' : 'nada', seguidas, ultima: cuentan[0] };
  if (abierto) return { accion: 'actualizar', seguidas, ultima: cuentan[0] };
  return { accion: seguidas >= robot.umbral ? 'abrir' : 'nada', seguidas, ultima: cuentan[0] };
}

const horaBA = (iso) =>
  new Date(Date.parse(iso) - 3 * 3600e3).toISOString().replace(/^\d{4}-(\d{2})-(\d{2})T(\d{2}:\d{2}).*$/, '$2/$1 $3');

/** Texto del aviso: sin números del negocio (repo público), con dónde falló y el link a la corrida. */
export function cuerpo(robot, { seguidas, ultima }, pasos = []) {
  const donde = pasos.length ? pasos.map((p) => `- ${p}`).join('\n') : '- (sin detalle de pasos: mirá la corrida)';
  return [
    marca(robot.archivo),
    `**${robot.nombre}** está en rojo: ${seguidas} corrida${seguidas === 1 ? '' : 's'} seguida${seguidas === 1 ? '' : 's'}. ` +
      `Última: ${horaBA(ultima.updated_at ?? ultima.created_at)} (hora de Buenos Aires).`,
    '',
    'Dónde falló:',
    donde,
    '',
    `Corrida: ${ultima.html_url}`,
    '',
    'Lo lee el orquestador en su parte y despacha el arreglo. Este aviso se cierra solo con la próxima corrida verde.',
  ].join('\n');
}

/** Pasos que fallaron en una corrida (respuesta de /actions/runs/{id}/jobs). */
export function pasosFallidos(jobs) {
  return (jobs ?? [])
    .filter((j) => j.conclusion === 'failure' || j.conclusion === 'timed_out')
    .map((j) => {
      const pasos = (j.steps ?? []).filter((s) => s.conclusion === 'failure').map((s) => s.name);
      return pasos.length ? `${j.name}: ${pasos.join(', ')}` : j.name;
    });
}
