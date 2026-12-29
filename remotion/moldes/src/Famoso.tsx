/**
 * Formato 15, «Famoso por barrio» (dueño, 29/12/2026: «que meta 1 vez por día contenido de Famosos por barrio»): se juega una
 * ronda del juego real en el video. Tres variantes con la misma cara: barrio (3 opciones y mapa), primero (dos famosos, ¿quién
 * nació antes?) y quien (pistas y quién es). Sin fotos de los famosos: tarjetas del juego, mapa real y captura real del juego.
 * Después dice que es gratis, para jugar en familia y con amigos, y la placa final es chehagamos.com/juegos.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing, random } from 'remotion';
import { NAR, TIN, SOL, PAP, F, clamp } from './Comercial2';
import { Linea, Cortina, Subs, Web } from './Ritmo';
import { MapaBarrio } from './Barrio';
import { AlbusAccion, type Accion } from './AlbusAnim';

const M = 72, FPS = 30;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1), REBOTE = Easing.out(Easing.back(1.8));
const fr = (s: number) => Math.round(s * FPS);
const en = (f: number, d: number, dur = 8, ease = EXPO) => interpolate(f, [d, d + dur], [0, 1], { ...clamp, easing: ease });

export type RondaF = {
  pregunta: string; nombre?: string; sub?: string; opciones: string[]; subs?: string[]; correcta: number; pistas?: string[]; tPistas?: number[];
  geo?: string; etiqueta: string; dato: string; tClaim: number; tCount: number; tVer: number; tFin: number;
};
export type CorteF = {
  red: string; zonaAbajo: number; beat: number; segs: { src: string; at: number }[]; palabras: { t: number; d: number; w: string }[];
  items: RondaF[]; gratis: { t: number; chips: string[]; tChips: number[] };
  web: { voz: string; desde: number; lineas: [string, string]; marca: number; url?: string }; fin2: number; albus: Accion;
};

/** Fondo del juego: papel y tinta alternados por ronda, con signos de pregunta que derivan. */
const Fondo: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: i % 2 ? '#241a12' : TIN, overflow: 'hidden' }}>
      {Array.from({ length: 9 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: random(`x${i}${k}`) * 1000 - 60, top: ((random(`y${i}${k}`) * 2200 - f * (1.6 + random(`v${k}`) * 2)) % 2200 + 2200) % 2200 - 260,
          fontFamily: F, fontWeight: 900, fontSize: 200 + random(`s${k}`) * 180, color: k % 3 ? '#fff' : NAR, opacity: k % 3 ? 0.05 : 0.14, transform: `rotate(${random(`r${k}`) * 50 - 25 + Math.sin(f / 20 + k) * 6}deg)` }}>?</div>
      ))}
    </AbsoluteFill>
  );
};

const Reloj: React.FC<{ f: number; cnt: number; ver: number; beat: number; top: number; s: number }> = ({ f, cnt, ver, beat, top, s }) => {
  const paso = (ver - cnt) / 3, n = Math.max(1, 3 - Math.floor((f - cnt) / paso)), lf = (f - cnt) % paso;
  return (
    <div style={{ position: 'absolute', top, right: M, width: s, height: s, transform: `scale(${en(f, cnt, 6, REBOTE)})` }}>
      <svg width={s} height={s} viewBox="0 0 200 200" style={{ position: 'absolute' }}>
        <circle cx={100} cy={100} r={86} fill={NAR} />
        <circle cx={100} cy={100} r={86} fill="none" stroke={SOL} strokeWidth={14} strokeDasharray={540} strokeDashoffset={540 * ((f - cnt) / Math.max(1, ver - cnt))} transform="rotate(-90 100 100)" />
      </svg>
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: s * 0.6, color: '#fff', transform: `scale(${interpolate(lf, [0, 6], [1.4, 1], { ...clamp, easing: EXPO })})` }}>{n}</div>
      <span style={{ display: 'none' }}>{beat}</span>
    </div>
  );
};

const RondaV: React.FC<{ c: CorteF; r: RondaF; i: number }> = ({ c, r, i }) => {
  const f = useCurrentFrame();
  const cnt = fr(r.tCount - r.tClaim), ver = fr(r.tVer - r.tClaim), dv = f - ver, listo = dv >= 0;
  const piso = 1920 - c.zonaAbajo - 170; // todo arriba del subtítulo de cada red
  const conMapa = Boolean(r.geo) && dv >= 16;
  const shake = listo ? interpolate(dv, [0, 12], [20, 0], clamp) : 0;
  const gana = r.opciones[r.correcta], n = r.opciones.length;
  const ruleta = f >= cnt && !listo ? Math.floor((f - cnt) / 5) % n : -1;
  const pistas = r.pistas ?? [];
  const alto = n === 2 ? 210 : 122, topOp = piso - n * alto - (n - 1) * 20;
  const grande = r.nombre ? Math.min(150, Math.floor(1560 / Math.max(...r.nombre.split(' ').map((w) => w.length)))) : 0;
  const duelo = !r.nombre && n === 2, tamDuelo = Math.min(158, Math.floor((topOp - 390) / 3)); // «¿Quién nació primero?» va gigante
  const tamPista = piso < 1250 ? 46 : 54;
  return (
    <AbsoluteFill style={{ transform: `translate(${(random('fx' + f) - 0.5) * shake}px, ${(random('fy' + f) - 0.5) * shake}px)` }}>
      <Fondo i={i} />
      <div style={{ position: 'absolute', top: 250, left: M, right: M }}>
        <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 40, letterSpacing: 1, color: TIN, background: SOL, padding: '8px 20px 12px', borderRadius: 12, transform: `rotate(-2deg) scale(${0.6 + 0.4 * en(f, -3, 8, REBOTE)})`, transformOrigin: 'left center' }}>
          {listo && dv >= 16 ? r.etiqueta : duelo ? 'FAMOSO POR BARRIO' : r.pregunta}
        </span>
        {duelo && (
          <div style={{ marginTop: 24 }}>
            {r.pregunta.split(' ').map((w, k) => (
              <Linea key={k} desde={k * 4 - 6}><div style={{ fontFamily: F, fontWeight: 900, fontSize: tamDuelo, lineHeight: 0.98, letterSpacing: -5, color: k === 2 ? SOL : '#fff', whiteSpace: 'nowrap' }}>{w}</div></Linea>
            ))}
          </div>
        )}
        {r.nombre && !conMapa && (
          <div style={{ marginTop: 24 }}>
            {r.nombre.split(' ').map((w, k) => (
              <Linea key={k} desde={k * 4 - 6}><div style={{ fontFamily: F, fontWeight: 900, fontSize: grande, lineHeight: 0.98, letterSpacing: -5, color: '#fff', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{w}</div></Linea>
            ))}
            {r.sub && <Linea desde={12}><div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, color: SOL, marginTop: 10 }}>{r.sub}</div></Linea>}
          </div>
        )}
      </div>
      {/* pistas de «¿Quién soy?» */}
      {pistas.length > 0 && !(listo && dv >= 16) && (
        <div style={{ position: 'absolute', top: 350, left: M, right: M }}>
          {pistas.map((p, k) => {
            const d = fr(r.tPistas![k] - r.tClaim), a = en(f, d - 2, 9, REBOTE), vieja = k < pistas.length - 1 && f >= fr(r.tPistas![k + 1] - r.tClaim);
            return f < d - 2 ? null : (
              <div key={k} style={{ display: 'flex', gap: 22, alignItems: 'flex-start', marginBottom: 18, padding: '18px 24px 22px', borderRadius: 24, background: vieja ? 'rgba(255,255,255,0.10)' : PAP, transform: `translateX(${(1 - a) * (k % 2 ? 500 : -500)}px) rotate(${(1 - a) * 6}deg)`, opacity: Math.min(1, a * 2) }}>
                <div style={{ flex: '0 0 auto', width: 62, height: 62, borderRadius: 62, background: vieja ? SOL : NAR, color: vieja ? TIN : '#fff', fontFamily: F, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>
                <div style={{ fontFamily: F, fontWeight: 800, fontSize: vieja ? tamPista - 12 : tamPista, lineHeight: 1.12, letterSpacing: -1, color: vieja ? '#fff' : TIN }}>{p}</div>
              </div>
            );
          })}
        </div>
      )}
      {/* opciones */}
      {n > 1 && !conMapa && r.opciones.map((o, j) => {
        const a = en(f, Math.min(10, Math.max(4, cnt - 30)) + j * 6, 9, REBOTE), ok = j === r.correcta, on = ruleta === j;
        const bg = listo ? (ok ? SOL : 'rgba(255,255,255,0.08)') : on ? '#fff' : 'rgba(255,255,255,0.14)';
        const col = listo ? (ok ? TIN : 'rgba(255,255,255,0.4)') : on ? TIN : '#fff';
        const partes = o.toUpperCase();
        return (
          <div key={o} style={{ position: 'absolute', left: M, right: M, top: topOp + j * (alto + 20), height: alto, borderRadius: 28, background: bg, border: `5px solid ${listo && ok ? SOL : 'rgba(255,255,255,0.7)'}`, display: 'flex', alignItems: 'center', padding: '0 32px', opacity: a,
            transform: `translateX(${(1 - a) * (j % 2 ? 700 : -700)}px) scale(${listo && ok ? interpolate(dv, [0, 6], [1.14, 1.03], { ...clamp, easing: EXPO }) : 1})` }}>
            <div style={{ width: 78, flexShrink: 0, fontFamily: F, fontWeight: 900, fontSize: 56, color: listo && ok ? TIN : NAR }}>{'ABC'[j]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(66, Math.round((n === 2 ? 1060 : 1180) / partes.length)), letterSpacing: -1.5, color: col, whiteSpace: 'nowrap' }}>{partes}</div>
              {r.subs?.[j] && <div style={{ fontFamily: F, fontWeight: 700, fontSize: 36, color: col, opacity: 0.85 }}>{listo && dv >= 8 ? r.subs[j] : '¿?'}</div>}
            </div>
            {listo && ok && <div style={{ fontFamily: F, fontWeight: 900, fontSize: 80, color: TIN, transform: `scale(${en(dv, 2, 7, REBOTE)})` }}>✓</div>}
          </div>
        );
      })}
      {f >= cnt && !listo && <Reloj f={f} cnt={cnt} ver={ver} beat={c.beat} top={pistas.length ? piso - 200 : 225} s={190} />}
      {/* respuesta con el mapa real */}
      {conMapa && r.geo && (
        <>
          <div style={{ position: 'absolute', top: 345, left: M, right: M }}>
            <div style={{ fontFamily: F, fontWeight: 900, fontSize: Math.min(130, Math.round(1400 / gana.length)), lineHeight: 1, letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap', textTransform: 'uppercase', transformOrigin: 'left', transform: `scale(${interpolate(dv, [16, 23], [1.5, 1], { ...clamp, easing: EXPO })})` }}>{gana}</div>
            <span style={{ display: 'inline-block', marginTop: 14, fontFamily: F, fontWeight: 900, fontSize: 38, color: '#fff', background: NAR, padding: '6px 18px 10px', borderRadius: 10, opacity: en(dv, 24, 6), transform: `translateX(${(1 - en(dv, 24, 6)) * -40}px)` }}>{r.dato}</span>
          </div>
          <MapaBarrio geo={r.geo} f={dv - 16} nombre={r.geo.toUpperCase()} VH={Math.min(860, piso - 600)} />
        </>
      )}
      {listo && <AbsoluteFill style={{ background: '#fff', opacity: interpolate(dv, [0, 1, 5], [0, 0.85, 0], clamp) }} />}
      {conMapa && <div style={{ position: 'absolute', left: M, bottom: c.zonaAbajo + 12, fontFamily: F, fontWeight: 700, fontSize: 18, color: '#fff', opacity: 0.55 }}>Mapa: BA Data, CC BY 2.5 AR</div>}
    </AbsoluteFill>
  );
};

/** «Es gratis, para jugar en familia y con amigos»: la captura real del juego y los tres carteles con la voz. */
const Gratis: React.FC<{ c: CorteF; dur: number }> = ({ c, dur }) => {
  const f = useCurrentFrame();
  const piso = 1920 - c.zonaAbajo - 170, alto = piso - 260, e = en(f, 0, 12, REBOTE);
  return (
    <AbsoluteFill style={{ background: TIN, overflow: 'hidden' }}>
      {/* el círculo termina arriba del subtítulo: amarillo sobre amarillo no se leía */}
      <div style={{ position: 'absolute', width: piso - 190, height: piso - 190, left: (1080 - piso + 190) / 2, top: 190, borderRadius: 1300, background: SOL, transform: `scale(${en(f, 0, 14)})` }} />
      {/* el nombre del juego llena la columna hasta que la voz dice «gratis» */}
      <div style={{ position: 'absolute', right: 56, width: 1080 - 116 - alto * 0.5, top: 400, textAlign: 'center', opacity: 1 - en(f, fr(c.gratis.tChips[0] - c.gratis.t) - 5, 5), fontFamily: F, fontWeight: 900, fontSize: 84, lineHeight: 1, letterSpacing: -3, color: TIN }}>
        {['FAMOSO', 'POR', 'BARRIO'].map((w, k) => <div key={w} style={{ transform: `scale(${en(f, 8 + k * 5, 8, REBOTE)})` }}>{w}</div>)}
      </div>
      <div style={{ position: 'absolute', top: 250, left: 40, width: alto * 0.5, height: alto, borderRadius: 48, border: `12px solid ${TIN}`, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', transform: `translateY(${(1 - e) * 900}px) rotate(${-4 + 2 * Math.sin(f / 22)}deg)` }}>
        <Img src={staticFile('famoso-juego.png')} style={{ width: '100%', transform: `translateY(${interpolate(f, [15, dur], [0, -4], clamp)}%)` }} />
      </div>
      {c.gratis.chips.map((x, k) => {
        const d = fr(c.gratis.tChips[k] - c.gratis.t), z = interpolate(f, [d, d + 6], [1.9, 1], { ...clamp, easing: EXPO });
        return f < d ? null : (
          <div key={x} style={{ position: 'absolute', right: 56, width: 1080 - 116 - alto * 0.5 + 60, top: 300 + k * Math.min(230, alto / 3.4), textAlign: 'center', transform: `rotate(${k % 2 ? 3 : -4}deg) scale(${z})` }}>
            <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: k ? 62 : 100, lineHeight: 1, letterSpacing: -2, color: k ? '#fff' : TIN, background: k === 0 ? '#fff' : k === 1 ? NAR : TIN, padding: '14px 26px 20px', borderRadius: 20, whiteSpace: 'nowrap', boxShadow: '0 14px 34px rgba(0,0,0,0.25)' }}>{x}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Famoso: React.FC<{ c: CorteF }> = ({ c }) => {
  const f = useCurrentFrame(), its = c.items;
  const bordes = [0, ...its.slice(1).map((x) => x.tClaim), c.gratis.t, c.web.desde - 0.1, c.fin2];
  const escenas = [
    ...its.map((r, i) => <RondaV c={c} r={{ ...r, tClaim: bordes[i] }} i={i} />),
    <Gratis c={c} dur={fr(bordes[its.length + 1]) - fr(bordes[its.length])} />,
    <><Web c={c as any} dur={fr(c.fin2) - fr(bordes[its.length + 1])} /><div style={{ position: 'absolute', left: 0, top: 210 }}><AlbusAccion accion={c.albus} W={1080} H={420} S={300} desde={4} /></div></>,
  ];
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {escenas.map((el, i) => <Sequence key={i} from={fr(bordes[i])} durationInFrames={Math.max(1, fr(bordes[i + 1]) - fr(bordes[i]))}>{el}</Sequence>)}
      {bordes.slice(1, -1).map((x, i) => <Sequence key={'k' + i} from={fr(x) - 6} durationInFrames={12}><Cortina color={i % 2 ? SOL : NAR} /></Sequence>)}
      {its.length > 1 && t < c.gratis.t && (
        <div style={{ position: 'absolute', top: 185, left: M, right: M, display: 'flex', gap: 12 }}>
          {its.map((r, i) => <div key={i} style={{ flex: 1, height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.28)', overflow: 'hidden' }}><div style={{ height: '100%', background: SOL, width: `${interpolate(t, [r.tClaim, r.tFin], [0, 100], clamp)}%` }} /></div>)}
        </div>
      )}
      <Subs c={c as any} naranja={[0, 0]} />
      {c.segs.map((s, i) => <Sequence key={'v' + i} from={fr(s.at)}><Audio src={staticFile(s.src)} /></Sequence>)}
      {its.map((r, i) => (
        <React.Fragment key={'s' + i}>
          <Sequence from={Math.max(0, fr(r.tClaim) - 5)}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>
          {(r.tPistas ?? []).map((x, k) => <Sequence key={'p' + k} from={fr(x)}><Audio src={staticFile('pop.wav')} volume={0.6} /></Sequence>)}
          {[0, 1, 2].map((b) => <Sequence key={b} from={fr(r.tCount + (b * (r.tVer - r.tCount)) / 3)}><Audio src={staticFile('tic.wav')} volume={0.75} /></Sequence>)}
          <Sequence from={fr(r.tVer) - 1}><Audio src={staticFile('sello.wav')} volume={1} /></Sequence>
          <Sequence from={fr(r.tVer)}><Audio src={staticFile('golpe.wav')} volume={0.7} /></Sequence>
        </React.Fragment>
      ))}
      {c.gratis.tChips.map((x, i) => <Sequence key={'g' + i} from={fr(x)}><Audio src={staticFile('golpe.wav')} volume={0.5} /></Sequence>)}
      <Sequence from={fr(c.web.marca)}><Audio src={staticFile('golpe.wav')} volume={0.55} /></Sequence>
    </AbsoluteFill>
  );
};
