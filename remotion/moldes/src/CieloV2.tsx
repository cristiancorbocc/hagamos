/**
 * Formato 6 v2, "Plan según el cielo" con más energía:
 * - Gancho a contrapelo: "¿LLUEVE?" sobre montaje con lluvia y trueno; "¡MEJOR!" entra con barrido amarillo, flash y sacudida.
 * - House propio a 122 bpm; cortes en cada golpe con destello, separación RGB y empuje.
 * - Cada plan abre con un verbo gigante ("TIRÁ", "TREPÁ", "ESCAPATE") sincronizado con la voz.
 */
import React from 'react';
import { cortinaDe } from './Cortina';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import { NAR, TIN, SOL, F, clamp } from './Comercial2';
import { espaciar } from './ritmoFotos';
import { Linea, Subs, Web } from './Ritmo';
import { Lluvia, Gotas, Relampago, Foto, Limpia, Guarda, Barra, type CorteS, type PlanS } from './Cielo';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const BEAT_H = 60 / 122.4;
const BF = BEAT_H * FPS;
const fr = (s: number) => Math.round(s * FPS);
const AZUL = '#6FA8DC';

export type PlanS2 = PlanS & { verbo: string; tVerbo: number };
/** Variantes por clima (docs/REDES_MOLDES.md): la lluvia aprobada, y calor y frío con la misma estructura. */
export type Clima = 'lluvia' | 'calor' | 'frio';
export type CorteS2 = Omit<CorteS, 'planes'> & { planes: PlanS2[]; musicaDesde: number; tMejor: number; tLlueve: number; pregunta: string; clima?: Clima; pron: { valor?: number; sufijo?: string } };

const FONDO: Record<Clima, string | undefined> = { lluvia: undefined, calor: 'linear-gradient(180deg, #7a2206 0%, #1c0a04 100%)', frio: 'linear-gradient(180deg, #16324a 0%, #0a121c 100%)' };
/** El cielo del día sobre la foto: lluvia en diagonal, sol que gira y aire que hierve, o vaho frío. */
const Ambiente: React.FC<{ clima?: Clima; n?: number; fuerza?: number }> = ({ clima = 'lluvia', n = 45, fuerza = 1 }) => {
  const f = useCurrentFrame();
  if (clima === 'lluvia') return <Lluvia n={n} fuerza={fuerza} />;
  if (clima === 'calor') return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: fuerza }}>
      <AbsoluteFill style={{ background: 'linear-gradient(200deg, rgba(255,150,20,0.42) 0%, rgba(255,74,28,0.12) 45%, rgba(0,0,0,0) 70%)', mixBlendMode: 'screen' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g transform={`translate(1010 90) rotate(${f * 0.5})`}>
          {Array.from({ length: 14 }, (_, i) => <path key={i} d="M-16 190 L16 190 L0 330 Z" fill={SOL} opacity={0.75} transform={`rotate(${(i * 360) / 14}) scale(${1 + 0.05 * Math.sin(f / 6 + i)})`} />)}
          <circle r={150} fill={SOL} />
        </g>
      </svg>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: fuerza }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(120,190,255,0.30) 0%, rgba(120,190,255,0.06) 60%)', mixBlendMode: 'screen' }} />
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: 'absolute', left: ((random('vx' + i) * 1500 + f * (1.5 + i * 0.4)) % 1700) - 500, top: 200 + random('vy' + i) * 1100, width: 620, height: 260, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(235,245,255,0.20), rgba(235,245,255,0) 70%)' }} />)}
    </AbsoluteFill>
  );
};
/** El dibujito de la pastilla: en SVG, porque la máquina del robot no siempre tiene emojis en color. */
const Icono: React.FC<{ clima?: Clima }> = ({ clima = 'lluvia' }) => (
  <svg width={56} height={50} viewBox="0 0 56 50">
    {clima === 'lluvia' ? <><path d="M14 32 A11 11 0 0 1 16 11 A15 15 0 0 1 44 14 A10 10 0 0 1 45 32 Z" fill="#c9d3e0" /><path d="M30 28 L22 41 L29 41 L25 50 L38 36 L31 36 L35 28 Z" fill={SOL} /></>
      : clima === 'calor' ? <><circle cx={28} cy={25} r={11} fill={SOL} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={28} y1={8} x2={28} y2={2} stroke={SOL} strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 45} 28 25)`} />)}</>
        : Array.from({ length: 3 }, (_, i) => <line key={i} x1={28} y1={4} x2={28} y2={46} stroke="#cfe6ff" strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 60} 28 25)`} />)}
  </svg>
);

/* Cortes en cada golpe, con destello y empuje alterno */
export const Golpes: React.FC<{ planos: PlanS['planos']; dur: number; paso?: number; oscuro?: number }> = ({ planos, dur, paso = BF, oscuro = 0.15 }) => {
  const f = useCurrentFrame();
  const cortes: number[] = [];
  for (let x = 0; x < dur; x += paso) cortes.push(Math.round(x));
  cortes.splice(0, cortes.length, ...espaciar(cortes));
  let k = 0; cortes.forEach((x, j) => { if (f >= x) k = j; });
  const largo = (cortes[k + 1] ?? dur) - cortes[k];
  const lf = f - cortes[k];
  const flash = interpolate(lf, [0, 3], [0.28, 0], clamp);
  const rot = (k % 2 ? 1 : -1) * interpolate(lf, [0, 6], [1.2, 0], { ...clamp, easing: EXPO });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `rotate(${rot}deg) scale(1.03)` }}>
        <Sequence from={cortes[k]} key={k}><Foto p={planos[k % planos.length]} dur={largo + 4} oscuro={oscuro} /></Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: flash, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};

export const Sacudir: React.FC<{ en: number; fuerza?: number; children: React.ReactNode }> = ({ en, fuerza = 28, children }) => {
  const f = useCurrentFrame() - en;
  const s = f >= 0 && f < 10 ? fuerza * (1 - f / 10) : 0;
  return <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 2.9) * s}px, ${Math.cos(f * 3.7) * s}px)` }}>{children}</AbsoluteFill>;
};

/* Texto gigante con separación RGB */
export const RGB: React.FC<{ texto: string; tam: number; color: string; desde: number; rot?: number }> = ({ texto, tam, color, desde, rot = 0 }) => {
  const f = useCurrentFrame() - desde;
  const s = interpolate(f, [0, 6], [desde === 0 ? 1.15 : 1.5, 1], { ...clamp, easing: EXPO });
  const d = interpolate(f, [0, 8], [16, 3], clamp);
  return (
    <div style={{ textAlign: 'center', transform: `scale(${s}) rotate(${rot}deg)`, opacity: f >= 0 ? 1 : 0 }}>
      <span style={{ fontFamily: F, fontWeight: 900, fontSize: tam, lineHeight: 0.9, letterSpacing: -tam * 0.05, color, whiteSpace: 'nowrap',
        textShadow: `${d}px 0 0 rgba(255,74,28,0.55), ${-d}px 0 0 rgba(111,168,220,0.55), 0 18px 60px rgba(0,0,0,0.5)` }}>{texto}</span>
    </div>
  );
};

/* ---------- Gancho ---------- */
const Gancho: React.FC<{ c: CorteS2; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const todos = c.planes.flatMap((p) => p.planos);
  const fm = fr(c.tMejor);
  const barrido = interpolate(f, [fm - 3, fm + 4], [0, 1], { ...clamp, easing: EXPO });
  const sale = interpolate(f, [fm + BF * 2, fm + BF * 2 + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const enMejor = f >= fm - 3 && sale < 1;
  const k = Math.floor(f / (BF / 2));
  const tamL = Math.min(118, Math.round(1250 / Math.max(...c.intro.lineas.map((l) => l.length))));
  const prob = Math.round(interpolate(f, [fm + BF * 2 + 6, fm + BF * 2 + 24], [0, c.pron.valor ?? c.pron.prob], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Sacudir en={0} fuerza={22}>
        <Golpes planos={todos} dur={dur} paso={BF / 2} oscuro={0.45} />
      </Sacudir>
      <Ambiente clima={c.clima} n={130} />
      {(c.clima ?? 'lluvia') === 'lluvia' && <Relampago en={[0, 7, fr(c.tLlueve) + 2]} />}
      {/* ¿LLUEVE? desde el cuadro 0 */}
      {f < fm && (
        <Sacudir en={fr(c.tLlueve)} fuerza={20}>
          <div style={{ position: 'absolute', top: 700, width: '100%' }}>
            <RGB texto={c.pregunta} tam={Math.min(205, Math.round(1350 / c.pregunta.length))} color="#fff" desde={0} rot={k % 2 ? 2 : -2} />
          </div>
        </Sacudir>
      )}
      {/* ¡MEJOR!: barrido circular amarillo */}
      {enMejor && (
        <AbsoluteFill style={{ clipPath: `circle(${barrido * 150}% at 50% 55%)`, transform: `translateY(${-sale * 1920}px)` }}>
          <AbsoluteFill style={{ background: SOL }} />
          <Sacudir en={fm} fuerza={34}>
            <div style={{ position: 'absolute', top: 690, width: '100%' }}>
              <RGB texto="¡MEJOR!" tam={200} color={TIN} desde={fm} rot={-4} />
            </div>
          </Sacudir>
        </AbsoluteFill>
      )}
      {/* Después: titular y pronóstico */}
      {sale > 0 && (
        <>
          <div style={{ position: 'absolute', top: 260, left: M, right: M }}>
            {c.intro.lineas.map((l, i) => (
              <div key={i} style={{ opacity: f >= fr(c.intro.tiempos[i]) - 2 ? 1 : 0, transform: `translateX(${interpolate(f, [fr(c.intro.tiempos[i]) - 2, fr(c.intro.tiempos[i]) + 4], [-60, 0], { ...clamp, easing: EXPO })}px)` }}>
                <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: tamL, lineHeight: 1, letterSpacing: -3, color: i ? TIN : '#fff', background: i ? SOL : NAR, padding: '8px 20px 14px', marginBottom: 10, whiteSpace: 'nowrap' }}>{l}</span>
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', left: M, top: 640, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 30px', borderRadius: 999, background: 'rgba(10,14,22,0.75)', border: '2px solid rgba(255,255,255,0.25)',
            transform: `scale(${interpolate(f, [fm + BF * 2 + 4, fm + BF * 2 + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`, transformOrigin: 'left center' }}>
            <Icono clima={c.clima} />
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: '#fff' }}>{c.pron.dia}</span>
            <span style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: SOL }}>{prob} {c.pron.sufijo ?? '% LLUVIA'}</span>
          </div>
          <div style={{ position: 'absolute', left: M, top: 740, fontFamily: F, fontWeight: 700, fontSize: 22, color: '#fff', opacity: 0.6 }}>{c.pron.fuente}</div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Un plan ---------- */
const Plan2: React.FC<{ c: CorteS2; p: PlanS2; dur: number; i: number }> = ({ c, p, dur, i }) => {
  const f = useCurrentFrame();
  const fv = fr(p.tVerbo - p.t);
  const verboSale = interpolate(f, [fv + BF * 2, fv + BF * 2 + 5], [1, 0], clamp);
  const fn = fv + Math.round(BF * 2);
  const num = interpolate(f, [0, 6], [2.2, 1], { ...clamp, easing: EXPO });
  const tamN = Math.min(124, Math.round(1300 / Math.max(...p.nombre.map((l) => l.length))));
  const tamV = Math.min(240, Math.round(1400 / p.verbo.length));
  return (
    <AbsoluteFill>
      <Sacudir en={fv} fuerza={26}>
        <Golpes planos={p.planos} dur={dur} oscuro={f < fn ? 0.45 : 0.15} />
      </Sacudir>
      <Ambiente clima={c.clima} n={45} fuerza={0.55} />
      {(c.clima ?? 'lluvia') === 'lluvia' && <Gotas semilla={'q' + i} n={18} />}
      <div style={{ position: 'absolute', top: 210, left: M, right: M }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 210, lineHeight: 0.85, color: 'transparent', WebkitTextStroke: `5px ${SOL}`, transform: `scale(${num})`, transformOrigin: 'left top' }}>{p.n}</div>
      </div>
      {/* Verbo gigante */}
      {f >= fv && verboSale > 0 && (
        <div style={{ position: 'absolute', top: 760, width: '100%', opacity: verboSale, transform: `translateY(${(1 - verboSale) * -80}px)` }}>
          <RGB texto={p.verbo} tam={tamV} color={i % 2 ? NAR : SOL} desde={fv} rot={i % 2 ? 3 : -3} />
        </div>
      )}
      {/* Nombre y chips */}
      {f >= fn - 2 && (
        <div style={{ position: 'absolute', top: 410, left: M, right: M }}>
          {p.nombre.map((l, j) => (
            <Linea key={j} desde={fn + j * 3}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamN, lineHeight: 1, letterSpacing: -4, color: j ? SOL : '#fff', whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>{l}</div></Linea>
          ))}
          <div style={{ display: 'flex', gap: 14, marginTop: 26 }}>
            {p.chips.map((ch, j) => {
              const d = fn + 8 + j * Math.round(BF / 2);
              const a = interpolate(f, [d, d + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
              return <span key={ch} style={{ fontFamily: F, fontWeight: 900, fontSize: 38, color: j ? TIN : '#fff', background: j ? SOL : AZUL, padding: '8px 20px 12px', borderRadius: 14, transform: `scale(${a}) rotate(${j ? 2 : -2}deg)`, opacity: a, whiteSpace: 'nowrap' }}>{ch}</span>;
            })}
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', left: M, right: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.6 }}>
        Foto ilustrativa: {Array.from(new Set(p.planos.map((x) => x.credito))).join(' · ')}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Montaje ---------- */
export const CieloV2: React.FC<{ c: CorteS2 }> = ({ c }) => {
  const pl = c.planes;
  const llueve = (c.clima ?? 'lluvia') === 'lluvia';
  // Albus termina arriba de los subtítulos, también en YouTube (franja de abajo más alta).
  const topAlbus = Math.min(480, 1920 - c.zonaAbajo - 130 - 820);
  const bordes = [0, ...pl.map((p) => p.t), c.fin.t, c.web.desde - 0.1, c.fin2];
  const escenas: React.ReactNode[] = [
    <Gancho c={c} dur={fr(bordes[1]) + 14} />,
    ...pl.map((p, i) => <Limpia escobilla={llueve}><Plan2 c={c} p={p} i={i} dur={fr(bordes[i + 2]) - fr(bordes[i + 1]) + 14} /></Limpia>),
    <Limpia escobilla={llueve}><Guarda c={c as any} top={topAlbus} fondo={FONDO[c.clima ?? 'lluvia']} ambiente={llueve ? undefined : <Ambiente clima={c.clima} fuerza={0.8} />} dur={fr(bordes[pl.length + 2]) - fr(bordes[pl.length + 1])} /></Limpia>,
    <Web c={c as any} dur={fr(c.fin2) - fr(bordes[pl.length + 2])} />,
  ];
  const hablando = (x: number) => c.palabras.some((p) => x >= p.t - 0.12 && x <= p.t + p.d + 0.12);
  const fm = fr(c.tMejor);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(bordes[i])} durationInFrames={Math.max(1, fr(bordes[i + 1]) - fr(bordes[i])) + (i < escenas.length - 1 ? 14 : 0)}>{el}</Sequence>)}
      <Barra c={c as any} />
      <Subs c={c as any} naranja={[c.tMejor - 0.1, c.tMejor + BEAT_H * 2]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {/* Música: arranca con la cama baja bajo el trueno y entra completa en "¡MEJOR!" */}
      <Audio src={staticFile(cortinaDe(c.musica))} startFrom={fr(c.musicaDesde)} volume={(x) => {
        const tt = x / FPS;
        const base = 1; /* cortina fija (dueño 13/12) */
        const fin = tt > c.fin2 - 1 ? Math.max(0, c.fin2 - tt) : 1;
        return base * fin;
      }} />
      <Sequence from={0}><Audio src={staticFile('golpe.wav')} volume={0.8} /></Sequence>
      <Sequence from={fr(c.tLlueve)}><Audio src={staticFile('golpe.wav')} volume={0.5} /></Sequence>
      <Sequence from={fm - 3}><Audio src={staticFile('barrido.wav')} volume={0.6} /></Sequence>
      <Sequence from={fm}><Audio src={staticFile('golpe.wav')} volume={0.9} /></Sequence>
      <Sequence from={fm + Math.round(BF * 2)}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>
      {bordes.slice(1, pl.length + 2).map((t, i) => <Sequence key={'w' + i} from={fr(t)}><Audio src={staticFile('whoosh.wav')} volume={0.5} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'g' + i} from={fr(p.tVerbo)}><Audio src={staticFile('golpe.wav')} volume={0.8} /></Sequence>)}
      {pl.map((p, i) => <Sequence key={'s' + i} from={fr(p.tVerbo) + Math.round(BF * 2)}><Audio src={staticFile('subida.wav')} volume={0.35} /></Sequence>)}
      <Sequence from={fr(c.fin.t) + 32}><Audio src={staticFile('whoosh.wav')} volume={0.35} /></Sequence>
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
