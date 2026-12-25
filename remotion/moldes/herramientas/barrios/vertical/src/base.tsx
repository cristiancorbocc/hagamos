import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { albus2 } from './albusCanchero';
import { Cortina } from './Cortina';
for (const w of [700, 800, 900]) loadFont({ family: 'Archivo', url: staticFile(`archivo-${w}.woff2`), weight: String(w) });
export const Albus: React.FC<{ x: number; y: number; S: number; f: number; p?: Record<string, unknown> }> = ({ x, y, S, f, p }) => (
  <svg x={x - S / 2} y={y} width={S} height={S} viewBox="0 0 400 400" style={{ overflow: 'visible' }} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.55 + 0.4 * Math.sin(f / 4), cola: 14 * Math.sin(f / 6), brazos: 'cruzados', ...p }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} />
);
export const Sonido: React.FC<{ red: string; cortes: number[]; dig: number; fin: number }> = ({ red, cortes, dig, fin }) => {
  const s = (t: number, src: string, v: number) => <Sequence key={src + t} from={Math.max(0, Math.round(t * 30))}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  return <><Audio src={staticFile(`doc/w-${red}.mp3`)} /><Cortina musica="pix-road-584375.mp3" fin={fin} />{cortes.map((c) => s(c, 'barrido.wav', 0.05))}{s(dig, 'golpe.wav', 0.09)}{s(dig + 1.8, 'pop.wav', 0.1)}</>;
};
void interpolate;
