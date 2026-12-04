// Video POV de Che, hagamos (Remotion): gancho con montaje rápido, una parada por bloque de 6 golpes con foto que
// late al compás, recorrido arriba y cierre de marca. Todo sale del guion (remotion/guiones/<nombre>.json).
import React from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { BRAND, FPS, GOLPES, INK, PAPER, SUN, duracion, golpe, type Guion, type Parada } from './marca';
import { Barrio, Flash, FotoViva, Golpe, latido, Logo, Recorrido, Resaltado, Sombra } from './piezas';

const FUENTE = 'Archivo, sans-serif';
const sombraTexto = '0 6px 28px rgba(0,0,0,0.55)';

/** Gancho: montaje de las paradas (una foto por golpe) y la frase POV entrando de a golpes. */
const Gancho: React.FC<{ g: Guion }> = ({ g }) => {
  const frame = useCurrentFrame();
  const bpm = g.musica.bpm;
  const beat = golpe(1, bpm);
  const fotos = g.paradas.map((p) => p.fotos[0]);
  const n = Math.floor(frame / beat);
  return (
    <AbsoluteFill>
      <Sequence key={n} from={n * beat} durationInFrames={beat} layout="none">
        <FotoViva foto={fotos[n % fotos.length]} dur={beat} beat={beat} />
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: 'rgba(18,18,18,0.42)' }} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-start', padding: '0 90px', fontFamily: FUENTE }}>
        <Golpe desde={0}>
          <div style={{ backgroundColor: BRAND, color: PAPER, fontWeight: 900, fontSize: 96, padding: '6px 34px', borderRadius: 18, transform: 'rotate(-4deg)', marginBottom: 34 }}>
            {g.gancho.etiqueta}
          </div>
        </Golpe>
        {g.gancho.lineas.map((l, k) => (
          <Golpe key={l} desde={golpe(1 + k, bpm)}>
            <div style={{ color: PAPER, fontWeight: 900, fontSize: Math.min(132, Math.floor(1500 / l.length)), lineHeight: 1.02, letterSpacing: -3, textShadow: sombraTexto, whiteSpace: 'nowrap' }}>{l}</div>
          </Golpe>
        ))}
        <div style={{ marginTop: 30 }}>
          {g.gancho.remate.map((l, k) => (
            <Golpe key={l} desde={golpe(3 + k * 0.5, bpm)} style={{ marginTop: 10 }}>
              <Resaltado desde={golpe(3 + k * 0.5, bpm) + 3} color={SUN} tinta={INK} tamaño={92}>
                <span style={{ fontWeight: 900 }}>{l}</span>
              </Resaltado>
            </Golpe>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Una parada: foto (o dos, cortadas a mitad de bloque), barrio, "antes" y el nombre grande con resaltado. */
const BloqueParada: React.FC<{ p: Parada; bpm: number }> = ({ p, bpm }) => {
  const beat = golpe(1, bpm);
  const dur = golpe(GOLPES.parada, bpm);
  const mitad = golpe(3, bpm);
  return (
    <AbsoluteFill style={{ fontFamily: FUENTE }}>
      {p.fotos.map((f, k) => {
        const desde = p.fotos.length > 1 ? k * mitad : 0;
        const largo = p.fotos.length > 1 ? (k === 0 ? mitad : dur - mitad) : dur;
        return (
          <Sequence key={k} from={desde} durationInFrames={largo} layout="none">
            <FotoViva foto={f} dur={largo} beat={beat} />
            {k > 0 ? <Flash /> : null}
          </Sequence>
        );
      })}
      <Sombra />
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 90px 380px' }}>
        <div style={{ marginBottom: 36 }}>
          <Barrio desde={golpe(1.5, bpm)} nombre={p.barrio} />
        </div>
        <Golpe desde={golpe(0.5, bpm)}>
          <div style={{ color: PAPER, fontWeight: 700, fontSize: 64, textShadow: sombraTexto, marginBottom: 6 }}>{p.antes}</div>
        </Golpe>
        <Golpe desde={golpe(1, bpm)}>
          <div style={{ fontWeight: 900, letterSpacing: -4, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
            <Resaltado desde={golpe(1, bpm) + 2} tamaño={Math.min(178, Math.floor(1350 / p.nombre.length))}>
              {p.nombre}
            </Resaltado>
          </div>
        </Golpe>
      </AbsoluteFill>
      <Flash />
    </AbsoluteFill>
  );
};

/** Cierre: la pantalla se pinta de naranja de abajo hacia arriba, la frase entra de a golpes y aparece el sitio. */
const Cierre: React.FC<{ g: Guion }> = ({ g }) => {
  const frame = useCurrentFrame();
  const bpm = g.musica.bpm;
  const sube = spring({ frame, fps: FPS, config: { damping: 18, stiffness: 140 } });
  const flecha = interpolate(frame, [golpe(2, bpm), golpe(3, bpm)], [-200, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // Después de entrar, todo late con la música para que la última pantalla no quede quieta.
  const pulso = 1 + 0.035 * latido(frame, golpe(1, bpm));
  const vaiven = Math.sin(frame / 9) * 14;
  return (
    <AbsoluteFill style={{ fontFamily: FUENTE }}>
      <AbsoluteFill style={{ backgroundColor: BRAND, transform: `translateY(${(1 - sube) * 100}%)` }} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 90px', transform: `scale(${pulso})`, transformOrigin: '20% 50%' }}>
        {g.cierre.lineas.map((l, k) => (
          <Golpe key={l} desde={golpe(0.5 + k, bpm)}>
            <div style={{ color: k === 0 ? INK : PAPER, fontWeight: 900, fontSize: 140, lineHeight: 1.02, letterSpacing: -4 }}>{l}</div>
          </Golpe>
        ))}
        <div style={{ marginTop: 40, opacity: frame >= golpe(2, bpm) ? 1 : 0, transform: `translateX(${flecha + (frame > golpe(3, bpm) ? vaiven : 0)}px)` }}>
          <svg width="150" height="90" viewBox="0 0 150 90" aria-hidden>
            <path d="M5 45h120M95 12l35 33-35 33" stroke={PAPER} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 260 }}>
        <Golpe desde={golpe(3, bpm)} style={{ scale: String(pulso) }}>
          <Logo sitio={g.cierre.sitio} />
        </Golpe>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Pov: React.FC<{ g: Guion }> = ({ g }) => {
  const frame = useCurrentFrame();
  const bpm = g.musica.bpm;
  const total = duracion(g);
  const inicioParadas = golpe(GOLPES.gancho, bpm);
  const largoParada = golpe(GOLPES.parada, bpm);
  const inicioCierre = golpe(GOLPES.gancho + GOLPES.parada * g.paradas.length, bpm);
  const actual = Math.min(g.paradas.length - 1, Math.floor((frame - inicioParadas) / largoParada));
  const progreso = ((frame - inicioParadas) % largoParada) / largoParada;
  const cortes = g.paradas.flatMap((p, i) => {
    const b = GOLPES.gancho + GOLPES.parada * i;
    return p.fotos.length > 1 ? [golpe(b, bpm), golpe(b + 3, bpm)] : [golpe(b, bpm)];
  });
  cortes.push(inicioCierre);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence durationInFrames={inicioParadas} name="Gancho">
        <Gancho g={g} />
      </Sequence>
      {g.paradas.map((p, i) => (
        <Sequence key={p.nombre} from={golpe(GOLPES.gancho + GOLPES.parada * i, bpm)} durationInFrames={largoParada} name={p.nombre}>
          <BloqueParada p={p} bpm={bpm} />
        </Sequence>
      ))}
      {frame >= inicioParadas && frame < inicioCierre ? <Recorrido total={g.paradas.length} actual={actual} progreso={progreso} /> : null}
      <Sequence from={inicioCierre} name="Cierre">
        <Cierre g={g} />
      </Sequence>
      <Audio
        src={staticFile(`musica/${g.musica.id}.mp3`)}
        trimBefore={Math.round(g.musica.desde * FPS)}
        volume={(f) => interpolate(f, [0, 3, total - 20, total], [0, 0.9, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
      {cortes.map((c) => (
        <Sequence key={`w${c}`} from={Math.max(0, c - 6)} durationInFrames={20} layout="none">
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
