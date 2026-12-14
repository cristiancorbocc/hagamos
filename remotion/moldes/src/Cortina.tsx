/**
 * Música como cortina (dueño, 13/12/2026: "La música tiene que ser una cortina… que no vuelva a ocurrir en ningún video").
 * Siempre el mismo nivel, bien por debajo de la voz, sin subir ni bajar cuando habla: el archivo se normaliza
 * a CORTINA_LUFS con `herramientas/cortina.mjs` (queda como <nombre>-cortina.mp3) y acá solo hay fundido de entrada y salida.
 */
import React from 'react';
import { Audio, staticFile } from 'remotion';

export const CORTINA_LUFS = -39; // la voz queda cerca de -20: la música va ~22 dB abajo, siempre igual
export const cortinaDe = (musica: string) => musica.replace(/(-cortina)?\.mp3$/, '-cortina.mp3');

export const Cortina: React.FC<{ musica: string; desde?: number; fin: number; fps?: number }> = ({ musica, desde = 0, fin, fps = 30 }) => {
  if (!musica) return null;
  return <Audio src={staticFile(cortinaDe(musica))} startFrom={Math.round(desde * fps)} volume={(x) => {
    const t = x / fps;
    return Math.min(1, t / 0.4) * (t > fin - 1 ? Math.max(0, fin - t) : 1);
  }} />;
};
