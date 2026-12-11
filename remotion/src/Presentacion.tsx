// Video de presentación de Che, hagamos (dueño, 11/12/2026; skill hagamos-redes-alcance §5).
// Dos cortes del mismo material: 9x16 (fijado en los perfiles) y 16x9 (tráiler del canal de YouTube).
// Capturas reales del sitio en un celular, voz de Elena, subtítulos siempre y música propia por debajo.
import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Audio } from '@remotion/media';
import { BRAND, FPS, INK, PAPER } from './marca';
import { Logo } from './piezas';

export type Escena = {
  tipo: 'foto' | 'pantalla' | 'marca';
  img?: string;
  /** Alto de la captura en px de CSS (ancho 390): para saber cuánto se puede "scrollear". */
  alto?: number;
  /** Cuánto baja la página, en pantallas (0 = queda arriba, donde está lo importante). */
  scroll?: number;
  etiqueta?: string;
  credito?: string;
  desde: number;
  hasta: number;
};
export type Frase = { desde: number; hasta: number; texto: string };
export type PresentacionProps = { formato: '9x16' | '16x9'; escenas: Escena[]; frases: Frase[]; voz: string; musica: string; total: number };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const VIEW_W = 390;
const VIEW_H = 844;

/** Medidas del lienzo. 9x16: todo lo importante dentro de la zona segura común (arriba 290, abajo 560, izq 60, der 192). */
const medidas = (formato: PresentacionProps['formato']) =>
  formato === '9x16'
    ? { phoneH: 1180, phoneX: 474 - 1180 * (VIEW_W / VIEW_H) / 2, phoneY: 360, pillX: 474, pillY: 296, subX: 474, subY: 1290, subW: 780, tituloX: 0 }
    : { phoneH: 940, phoneX: 300, phoneY: 70, pillX: 0, pillY: 0, subX: 1290, subY: 720, subW: 900, tituloX: 840 };

const Celular: React.FC<{ e: Escena; dur: number; formato: PresentacionProps['formato'] }> = ({ e, dur, formato }) => {
  const f = useCurrentFrame();
  const m = medidas(formato);
  const w = m.phoneH * (VIEW_W / VIEW_H);
  const escala = w / VIEW_W;
  const recorrido = Math.max(0, Math.min((e.alto ?? VIEW_H) - VIEW_H, VIEW_H * (e.scroll ?? 0)));
  const y = interpolate(f, [dur * 0.35, dur * 0.95], [0, -recorrido], { ...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1) });
  const entra = interpolate(f, [0, 8], [40, 0], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  return (
    <div
      style={{
        position: 'absolute',
        left: m.phoneX,
        top: m.phoneY + entra,
        width: w,
        height: m.phoneH,
        borderRadius: 64 * (m.phoneH / 1180),
        border: `${14 * (m.phoneH / 1180)}px solid ${INK}`,
        overflow: 'hidden',
        background: PAPER,
        boxShadow: '0 30px 80px rgb(0 0 0 / 35%)',
      }}
    >
      <Img src={staticFile(e.img!)} style={{ position: 'absolute', left: 0, top: y * escala, width: '100%' }} />
    </div>
  );
};

const Etiqueta: React.FC<{ texto: string; formato: PresentacionProps['formato']; tinta: string }> = ({ texto, formato, tinta }) => {
  const f = useCurrentFrame();
  const m = medidas(formato);
  const o = interpolate(f, [2, 10], [0, 1], clamp);
  if (formato === '16x9') {
    return (
      <div style={{ position: 'absolute', left: m.tituloX, top: 300, width: 980, opacity: o }}>
        <div style={{ width: 120, height: 18, background: BRAND, marginBottom: 36 }} />
        <div style={{ fontSize: 110, fontWeight: 800, color: tinta, letterSpacing: -3, lineHeight: 1.02 }}>{texto}</div>
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', left: 0, width: m.pillX * 2, top: m.pillY, display: 'flex', justifyContent: 'center', opacity: o, zIndex: 3 }}>
      <div style={{ background: BRAND, color: INK, fontSize: 46, fontWeight: 800, padding: '12px 30px', borderRadius: 999, letterSpacing: -1 }}>{texto}</div>
    </div>
  );
};

const Subtitulos: React.FC<{ frases: Frase[]; formato: PresentacionProps['formato'] }> = ({ frases, formato }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const m = medidas(formato);
  const fr = frases.find((x) => t >= x.desde && t < x.hasta + 0.15);
  if (!fr) return null;
  return (
    <div style={{ position: 'absolute', left: m.subX - m.subW / 2, width: m.subW, top: m.subY - 60, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4 }}>
      <div style={{ background: 'rgb(18 18 18 / 88%)', color: '#fff', fontSize: formato === '9x16' ? 54 : 58, fontWeight: 700, padding: '10px 26px', borderRadius: 18, textAlign: 'center', lineHeight: 1.15 }}>
        {fr.texto}
      </div>
    </div>
  );
};

const Foto: React.FC<{ e: Escena; dur: number }> = ({ e, dur }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [1.04, 1.14], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile(e.img!)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgb(0 0 0 / 25%), rgb(0 0 0 / 0%) 40%, rgb(0 0 0 / 45%))' }} />
      {e.credito ? <div style={{ position: 'absolute', right: 210, top: 300, fontSize: 18, color: 'rgb(255 255 255 / 70%)' }}>{e.credito}</div> : null}
    </AbsoluteFill>
  );
};

const Marca: React.FC<{ formato: PresentacionProps['formato'] }> = ({ formato }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 10], [0.92, 1], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  return (
    <AbsoluteFill style={{ background: BRAND, alignItems: 'center', justifyContent: 'center', paddingRight: formato === '9x16' ? 132 : 0, paddingBottom: formato === '9x16' ? 270 : 0 }}>
      <div style={{ transform: `scale(${s * (formato === '9x16' ? 1.1 : 1.5)})` }}>
        <Logo sitio="chehagamos.com" tinta={INK} globo={PAPER} puntos={INK} />
      </div>
    </AbsoluteFill>
  );
};

export const Presentacion: React.FC<PresentacionProps> = ({ formato, escenas, frases, voz, musica }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: 'Archivo, sans-serif' }}>
      {escenas.map((e, i) => {
        const from = Math.round(e.desde * FPS);
        const dur = Math.max(1, Math.round((e.hasta - e.desde) * FPS));
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            {e.tipo === 'foto' ? <Foto e={e} dur={dur} /> : null}
            {e.tipo === 'marca' ? <Marca formato={formato} /> : null}
            {e.tipo === 'pantalla' ? (
              <AbsoluteFill style={{ background: i % 2 ? PAPER : '#FFE6DE' }}>
                <Celular e={e} dur={dur} formato={formato} />
                {e.etiqueta ? <Etiqueta texto={e.etiqueta} formato={formato} tinta={INK} /> : null}
              </AbsoluteFill>
            ) : null}
          </Sequence>
        );
      })}
      <Subtitulos frases={frases} formato={formato} />
      <Audio src={staticFile(voz)} volume={1} />
      <Audio
        src={staticFile(musica)}
        volume={(f) => interpolate(f, [0, 15, durationInFrames - 45, durationInFrames], [0, 0.16, 0.16, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
