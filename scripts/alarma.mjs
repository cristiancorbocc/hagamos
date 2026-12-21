// Alarma de robots (dueño, 09/12/2026; auditoría AUT-02). Lo corre .github/workflows/alarma.yml cada 15 minutos.
// Mira las últimas corridas de cada robot y abre UN aviso por robot caído (etiqueta "alarma"), con mención al dueño para
// que GitHub le mande un mail (al mail de avisos de la cuenta: chehagamos@gmail.com). Mientras sigue en rojo, actualiza
// el mismo aviso (editar no manda mail). Con la próxima corrida verde, lo cierra solo. El orquestador lee los avisos
// abiertos en cada parte y despacha el arreglo.
// Uso: GITHUB_TOKEN=… GITHUB_REPOSITORY=dueño/repo node scripts/alarma.mjs [--prueba]  (--prueba no escribe nada)
import {
  ETIQUETA,
  RELOJ,
  ROBOTS,
  SEMANALES,
  cuerpo,
  cuerpoReloj,
  decidir,
  decidirReloj,
  marca,
  pasosFallidos,
  semanalPendiente,
} from './lib/alarma.mjs';

const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_REPOSITORY_OWNER: dueno } = process.env;
const prueba = process.argv.includes('--prueba');
if (!repo) {
  console.log('::notice::Falta GITHUB_REPOSITORY: no se revisa nada.');
  process.exit(0);
}

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}

const abiertos = ((await api(`/issues?labels=${ETIQUETA}&state=open&per_page=100`)) ?? []).filter((i) => !i.pull_request);
if (!prueba && token) {
  await api('/labels', {
    method: 'POST',
    body: { name: ETIQUETA, color: 'B60205', description: 'Robot caído (se cierra solo cuando vuelve a andar)' },
  }).catch(() => {}); // ya existe
}

let problemas = 0;
for (const robot of ROBOTS) {
  try {
    const datos = await api(`/actions/workflows/${robot.archivo}/runs?branch=main&status=completed&per_page=20`);
    if (!datos) continue; // el workflow ya no existe en este repo
    const aviso = abiertos.find((i) => (i.body ?? '').includes(marca(robot.archivo)));
    const d = decidir(robot, datos.workflow_runs ?? [], Boolean(aviso));
    if (d.accion === 'nada') continue;
    console.log(`${robot.nombre}: ${d.accion} (${d.seguidas} en rojo)`);
    if (prueba || !token) continue;
    if (d.accion === 'cerrar') {
      await api(`/issues/${aviso.number}/comments`, { method: 'POST', body: { body: `Volvió a andar: ${d.ultima.html_url}` } });
      await api(`/issues/${aviso.number}`, { method: 'PATCH', body: { state: 'closed', state_reason: 'completed' } });
      continue;
    }
    const jobs = await api(`/actions/runs/${d.ultima.id}/jobs?per_page=50`);
    const texto = cuerpo(robot, d, pasosFallidos(jobs?.jobs));
    if (d.accion === 'actualizar') {
      if (aviso.body !== texto) await api(`/issues/${aviso.number}`, { method: 'PATCH', body: { body: texto } });
    } else {
      await api('/issues', {
        method: 'POST',
        body: { title: `🚨 Robot caído: ${robot.nombre}`, labels: [ETIQUETA], body: `${texto}\n\n@${dueno ?? repo.split('/')[0]}` },
      });
    }
  } catch (e) {
    problemas++;
    console.log(`::warning::${robot.nombre}: ${String(e.message).slice(0, 160)}`);
  }
}
// Latido del reloj de redes (RED-10): el Worker tiene que haber disparado (workflow_dispatch) cada turno.
try {
  const datos = await api('/actions/workflows/redes.yml/runs?event=workflow_dispatch&per_page=30');
  if (datos) {
    const aviso = abiertos.find((i) => (i.body ?? '').includes(marca(RELOJ.archivo)));
    const d = decidirReloj(Date.now(), datos.workflow_runs ?? [], Boolean(aviso));
    if (d.accion !== 'nada') {
      console.log(`${RELOJ.nombre}: ${d.accion} (turno ${d.turno.hora})`);
      if (!prueba && token) {
        if (d.accion === 'cerrar') {
          await api(`/issues/${aviso.number}/comments`, { method: 'POST', body: { body: 'El Worker volvió a disparar los turnos.' } });
          await api(`/issues/${aviso.number}`, { method: 'PATCH', body: { state: 'closed', state_reason: 'completed' } });
        } else if (d.accion === 'actualizar') {
          const texto = cuerpoReloj(d.turno);
          if (aviso.body !== texto) await api(`/issues/${aviso.number}`, { method: 'PATCH', body: { body: texto } });
        } else {
          await api('/issues', {
            method: 'POST',
            body: { title: `🚨 Robot caído: ${RELOJ.nombre}`, labels: [ETIQUETA], body: `${cuerpoReloj(d.turno)}\n\n@${dueno ?? repo.split('/')[0]}` },
          });
        }
      }
    }
  }
} catch (e) {
  problemas++;
  console.log(`::warning::${RELOJ.nombre}: ${String(e.message).slice(0, 160)}`);
}
// Respaldo de los robots semanales (21/12/2026): los lunes pide el reporte y el resumen si GitHub todavía no los largó.
for (const robot of SEMANALES) {
  try {
    const datos = await api(`/actions/workflows/${robot.archivo}/runs?per_page=10`);
    if (!datos || !semanalPendiente(Date.now(), robot, datos.workflow_runs)) continue;
    console.log(`${robot.nombre}: GitHub no lo largó desde las ${robot.desde} UTC, lo pido.`);
    if (!prueba && token) await api(`/actions/workflows/${robot.archivo}/dispatches`, { method: 'POST', body: { ref: 'main' } });
  } catch (e) {
    problemas++;
    console.log(`::warning::${robot.nombre} (respaldo): ${String(e.message).slice(0, 160)}`);
  }
}
console.log(`Alarma revisada: ${ROBOTS.length} robots, ${abiertos.length} avisos abiertos antes de revisar, ${problemas} sin dato.`);
