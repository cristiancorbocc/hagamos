// Rearma docs/RUTINAS_NUBE.md con los prompts textuales de las rutinas de Claude en la nube (dueño, 17/12/2026).
// Uso: node scripts/respaldo/rutinas-nube.mjs <listado.json> [docs/RUTINAS_NUBE.md]
//   <listado.json> = la respuesta de RemoteTrigger "list" guardada en un archivo (puede traer "HTTP 200" arriba).
// Solo entran las rutinas activas y recurrentes. Reemplaza el usuario de GitHub por uno genérico (repo público).
// Sale con código 3 si encuentra algo que parezca un mail o una clave: en ese caso no escribe nada.
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const [entrada, salida = 'docs/RUTINAS_NUBE.md'] = process.argv.slice(2);
if (!entrada) { console.error('falta el listado'); process.exit(1); }
const raw = fs.readFileSync(entrada, 'utf8');
const j = JSON.parse(raw.slice(raw.indexOf('{')));

const rutinas = j.data
  .filter((t) => t.enabled && t.cron_expression)
  .map((t) => ({
    id: t.id,
    nombre: String(t.name || '').replace(/^Che, hagamos: /, ''),
    cron: t.cron_expression,
    modelo: t.derived_state?.model || t.job_config?.ccr?.session_context?.model || '',
    prompt: (t.derived_state?.prompt || t.job_config?.ccr?.events?.[0]?.data?.message?.content || '').trim(),
  }));

const horaArt = (cron) => {
  const [m, h] = cron.split(' ');
  return h.split(',').map((x) => `${String((+x + 21) % 24).padStart(2, '0')}:${m.padStart(2, '0')}`).join(' y ');
};
rutinas.sort((a, b) => horaArt(a.cron).localeCompare(horaArt(b.cron)));

const hoy = new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric' });
let s = `# Rutinas de Claude en la nube: instrucciones completas

> Copia textual de las instrucciones (prompts) de las rutinas que corren en la nube de Claude (claude.ai → Code →
> Rutinas / tareas programadas). Última actualización: ${hoy}. La rearma sola cada lunes la tarea de la compu
> "che-hagamos-rutinas-nube" con \`scripts/respaldo/rutinas-nube.mjs\` (dueño, 17/12/2026). Para replicar el proyecto
> en otra cuenta o ciudad (ver \`INSTRUCTIVO_LLM.md\`), creá una rutina por sección con el mismo horario, el repo propio
> conectado y el prompt de abajo, cambiando lo que sea de Buenos Aires.
>
> Horarios: el cron está en UTC; la hora de Argentina (UTC−3) va al lado. Los IDs \`trig_…\` son de la cuenta original y
> no sirven en otra.

| Hora ART | Rutina | Cron (UTC) | ID |
|---|---|---|---|
`;
for (const r of rutinas) s += `| ${horaArt(r.cron)} | ${r.nombre} | \`${r.cron}\` | \`${r.id}\` |\n`;
for (const r of rutinas) {
  s += `\n## ${horaArt(r.cron)} — ${r.nombre}\n\nCron \`${r.cron}\` (UTC)${r.modelo ? ` · modelo \`${r.modelo}\`` : ''} · \`${r.id}\`\n\n\`\`\`\`text\n${r.prompt}\n\`\`\`\`\n`;
}
s += `
## Tareas programadas de la compu (no están acá)

Además de estas rutinas, la app de escritorio de Claude corre tareas en la compu del dueño (mails de propuestas y de
contactos comerciales, pedido de fotos a lugares, citas en IAs, mejora semanal). Sus instrucciones leen el Gmail del
proyecto y datos privados, así que **no van al repo público**: quedan en \`C:\\Users\\ACER\\.claude\\scheduled-tasks\\\` y se
respaldan todas las noches en el Drive del proyecto (carpeta \`tareas-programadas-claude\`).
`;

// Repo público: sacar el usuario de GitHub y frenar si aparece algo privado.
let usuario = '';
try {
  const url = execSync('git remote get-url origin', { encoding: 'utf8' }).trim();
  usuario = url.match(/github\.com[/:]([^/]+)\//)?.[1] ?? '';
} catch { /* sin git: no hay usuario que tapar */ }
if (usuario) s = s.split(`${usuario}/`).join('<usuario-de-GitHub>/');
const sospechoso = s.match(/[A-Za-z0-9._%+-]+@(?!anthropic\.com)[A-Za-z0-9.-]+\.[a-z]{2,}|\b(ghp|gho|github_pat|sk|xox[bp])_[A-Za-z0-9_]{10,}|EAA[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}/);
if (sospechoso) {
  console.error(`posible dato privado: "${sospechoso[0].slice(0, 6)}…" — no se escribe el archivo`);
  process.exit(3);
}

const anterior = fs.existsSync(salida) ? fs.readFileSync(salida, 'utf8') : '';
const sinFecha = (t) => t.replace(/Última actualización: [0-9/]+\./, '');
if (sinFecha(anterior) === sinFecha(s)) { console.log(`sin cambios (${rutinas.length} rutinas)`); process.exit(0); }
fs.writeFileSync(salida, s);
console.log(`actualizado: ${rutinas.length} rutinas`);
