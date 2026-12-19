// Mezcla de audio de los videos (skill local-audio-engineer): música + voz en off + efectos.
// - Música con fundidos. Si hay voz, la música es una CORTINA fija: siempre ~22 dB debajo de la voz, sin subir ni bajar
//   cuando habla (dueño, 13/12/2026: "La música tiene que ser una cortina… que no vuelva a ocurrir en ningún video").
// - Voz con 0,3 s de entrada para que el primer cuadro respire.
// - Efectos (assets/sfx): pop en el gancho y whoosh en cada cambio de plan, a volumen bajo.
// - Todo termina en -14 LUFS (LOUDNORM), el volumen que esperan las redes.
export const LOUDNORM = 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100';
/** Voz y música se nivelan antes de mezclar: voz a -20 LUFS y música a -39 LUFS (cortina, ~19 dB abajo; dueño 13/12: "subile levemente"), siempre la misma distancia. */
export const VOZ_NIVEL = 'loudnorm=I=-20:TP=-2:LRA=11';
export const CORTINA = 'loudnorm=I=-39:TP=-9:LRA=7';
export const VOICE_DELAY = 0.3;

/**
 * n = cantidad de entradas de video que ya hay (la primera de audio es la número n).
 * Devuelve { input, filter, map } para sumar a la línea de ffmpeg.
 */
export function mixAudio(n, total, { music = null, voice = null, sfx = [] } = {}) {
  const T = Number(total);
  if (!music && !voice && !sfx.length) return { input: ['-f', 'lavfi', '-t', String(total), '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100'], filter: '', map: `${n}:a` };
  const input = [];
  const parts = [];
  const mix = [];
  let k = n;
  const fades = `afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, T - 1.5).toFixed(2)}:d=1.5`;
  const fit = `apad,atrim=0:${total},asetpts=N/SR/TB`;
  if (!voice && !sfx.length) {
    input.push('-stream_loop', '-1', '-i', music);
    return { input, filter: `;[${n}:a]atrim=0:${total},asetpts=N/SR/TB,${fades},${LOUDNORM}[aud]`, map: '[aud]' };
  }
  let mus = null;
  if (music) {
    input.push('-stream_loop', '-1', '-i', music);
    parts.push(`[${k}:a]atrim=0:${total},asetpts=N/SR/TB,aformat=sample_rates=44100:channel_layouts=stereo,${fades}[mus]`);
    mus = 'mus';
    k++;
  }
  if (voice) {
    input.push('-i', voice);
    const ms = Math.round(VOICE_DELAY * 1000);
    parts.push(`[${k}:a]aformat=sample_rates=44100:channel_layouts=stereo,${VOZ_NIVEL},aresample=44100,adelay=${ms}|${ms},${fit}[vox]`);
    k++;
    if (mus) {
      parts.push(`[mus]${CORTINA},aresample=44100[musd]`);
      mix.push('[musd]');
    }
    mix.push('[vox]');
  } else if (mus) mix.push('[mus]');
  sfx.forEach((s, i) => {
    input.push('-i', s.file);
    const ms = Math.max(0, Math.round(s.at * 1000));
    parts.push(`[${k}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${ms}|${ms},volume=${s.volume ?? 0.35},${fit}[fx${i}]`);
    mix.push(`[fx${i}]`);
    k++;
  });
  parts.push(`${mix.join('')}amix=inputs=${mix.length}:duration=first:normalize=0,${LOUDNORM}[aud]`);
  return { input, filter: `;${parts.join(';')}`, map: '[aud]' };
}

/** Dónde van los efectos: pop a 0,15 s (gancho) y whoosh un poco antes de cada cambio de plan. */
export function sfxCues(cuts, files, max = 6) {
  if (!files) return [];
  return [{ file: files.pop, at: 0.15, volume: 0.15 }, ...cuts.slice(0, max).map((t) => ({ file: files.whoosh, at: Math.max(0, t - 0.15), volume: 0.12 }))];
}
