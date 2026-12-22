// Normaliza cada música a la cortina (-39 LUFS, la voz queda cerca de -20; dueño 13/12: "subile levemente") -> <nombre>-cortina.mp3.
// Uso: node herramientas-cortina.mjs <carpeta> [archivos...]   (FFMPEG=<ruta> si ffmpeg no está en el PATH)
import { spawnSync, execFileSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const FF = process.env.FFMPEG || 'ffmpeg';
const LUFS = -39;
const [dir, ...lista] = process.argv.slice(2);
const files = lista.length ? lista : readdirSync(dir).filter((f) => f.endsWith('.mp3') && !f.endsWith('-cortina.mp3'));
for (const f of files) {
  const src = join(dir, f), out = join(dir, f.replace(/\.mp3$/, '-cortina.mp3'));
  if (existsSync(out) && !process.env.FORZAR) continue; // FORZAR=1 rehace todas (al cambiar el nivel)
  const r = spawnSync(FF, ['-hide_banner', '-nostats', '-i', src, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  const e = r.stderr || '';
  const j = JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1));
  const gain = (LUFS - Number(j.input_i)).toFixed(2);
  execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-vn', '-af', `volume=${gain}dB`, '-b:a', '192k', out]);
  console.log(f, j.input_i, 'LUFS ->', LUFS, `(${gain} dB)`);
}
