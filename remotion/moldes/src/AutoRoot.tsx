/**
 * Moldes automáticos (dueño, 18/12/2026: «Es un proceso que tiene que estar automatizado. No debe depender de mí»).
 * La pieza la arma remotion/moldes/herramientas/auto-pieza.mjs en GitHub Actions: baja las fotos de Commons, graba la voz
 * de Elena por partes (cada parte arranca en un golpe de la música) y deja public/auto/corte.json.
 * Acá se monta el molde aprobado con ese contenido y la vara manifiesto (dueño, 15/12 y 18/12: «todos los moldes deberían
 * tener la personalidad de los videos comerciales sin repetir la música»): potencia del comercial (conPotencia), música
 * al golpe y un drop hacia el 40 % (la música se corta medio golpe y vuelve con un recurso visual que rota: Drops.tsx).
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FOTOS } from './Comercial2';
import { cortinaDe } from './Cortina';
import { conPotencia } from './Potencia';
import { Senior } from './Senior';
import { Gratis } from './Gratis';
import { DueloAB } from './Duelo';
import { GuiaSinSufrir } from './Guia';
import { CiudadNumeros } from './Numeros';
import { Mito, FOTOS_M } from './Mito';
import { EscapadaSinAuto } from './Escapada';
import { Barrio } from './Barrio';
import { RinconNo } from './Rincon';
import { Salida } from './Salida';
import { Detras } from './Detras';
import { DirectorEfectos } from './Efectos';
import { dropDe, semillaDe } from './directorEfectos';
import { DropVisual, movimientoDelDrop } from './Drops';
import { Famoso } from './Famoso';
import { CieloV2 } from './CieloV2';
import { FOTOS16 } from './fotos16';
import mapa2 from '../datos/mapa2.json';
import pieza from '../public/auto/corte.json';

Object.assign(FOTOS, (pieza as any).medidas);
Object.assign(FOTOS_M, (pieza as any).medidas);
Object.assign(FOTOS16, (pieza as any).medidas);
const COMPONENTES: Record<string, React.ComponentType<any>> = {
  senior: conPotencia(Senior as any), gratis: conPotencia(Gratis as any), duelo: conPotencia(DueloAB as any), guia: conPotencia(GuiaSinSufrir as any),
  numeros: conPotencia(CiudadNumeros as any), mito: conPotencia(Mito as any), escapada: conPotencia(EscapadaSinAuto as any),
  salida: conPotencia(Salida as any), // 28/12/2026, dueño: «Dale, conectalo»
  historia: conPotencia(Detras as any), cielo: conPotencia(CieloV2 as any), // 28/12/2026, dueño: «conectá también los dos moldes que faltan»
  famoso: conPotencia(Famoso as any), // 29/12/2026, dueño: una pieza por día de Famoso por barrio
  barrio: conPotencia(Barrio as any), rincon: conPotencia(RinconNo as any), // 21/12/2026, dueño: «Dale»
};

/** Música y drop por fuera del molde: el molde recibe una cortina muda y su diseño no se toca. */
const ConDrop: React.FC<{ p: any }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const M = COMPONENTES[p.componente];
  const { drop, beat, musica, musicaDesde, fin } = p.audio;
  const fd = Math.round(drop * fps), corte = Math.round((drop - beat / 2) * fps);
  const semilla = semillaDe(p.stem ?? '');
  const visual = dropDe(semilla); // 29/12/2026, dueño: «una rotación de recursos para llamar la atención»
  const contexto = useMemo(() => ({ drop: fd, semilla }), [fd, semilla]);
  return (
    <AbsoluteFill style={{ background: '#121212' }}>
      <AbsoluteFill style={{ transform: movimientoDelDrop(visual.tipo, f - fd, f) }}>
        <DirectorEfectos.Provider value={contexto}><M c={p.c} mapa={mapa2} m={p.c.mapa} /></DirectorEfectos.Provider>
      </AbsoluteFill>
      <DropVisual tipo={visual.tipo} f={f - fd} />
      <Audio src={staticFile(cortinaDe(musica))} startFrom={Math.round(musicaDesde * fps)} loop
        volume={(x) => {
          if (x >= corte && x < fd) return 0; // el drop: medio golpe de silencio
          const s = x / fps;
          return Math.min(1, s / 0.4) * (s > fin - 1 ? Math.max(0, fin - s) : 1);
        }} />
      <Sequence from={fd}><Audio src={staticFile(`${visual.s}.wav`)} volume={visual.v} /></Sequence>
    </AbsoluteFill>
  );
};

export const AutoRoot: React.FC = () => {
  const p = pieza as any;
  return (
    <Composition id="auto" component={ConDrop as any} durationInFrames={Math.round(p.fin * 30)} fps={30}
      width={1080} height={1920} defaultProps={{ p }} />
  );
};
