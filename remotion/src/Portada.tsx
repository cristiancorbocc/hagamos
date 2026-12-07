// Portada oficial en Remotion (still de 1 cuadro, composición "Portada"): la misma grilla maestra que
// scripts/social/portada.mjs, para previsualizarla en el Studio o sacar una portada a mano
// (npx remotion still Portada out/portada.jpg --props='{"variante":"tipo-papel",…}'). La que publica el robot la dibuja
// portada.mjs con sharp (no necesita Chrome) y video.mjs la antepone al video como primer cuadro.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { ACCENT, BRAND, INK, PAPER, SUN } from './marca';
import { CORTE_C, GRILLA, VARIANTES, type Variante } from './grilla';

export type PortadaProps = { variante: Variante; etiqueta: string; gancho: string; serie?: string; foto?: string };

const FUENTE = 'Archivo, sans-serif';
const texto = (size: number, color: string): React.CSSProperties => ({ fontFamily: FUENTE, fontWeight: 800, fontSize: size, lineHeight: 1.08, color, margin: 0, width: GRILLA.ancho });
const versalitas = (color: string): React.CSSProperties => ({ fontFamily: FUENTE, fontWeight: 800, fontSize: 34, letterSpacing: 3, textTransform: 'uppercase', color });

const Pie: React.FC<{ tinta: string; acento: string; serie?: string }> = ({ tinta, acento, serie }) => (
  <div style={{ position: 'absolute', left: GRILLA.x, top: GRILLA.pie, width: GRILLA.ancho, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 40 }}>
      <span style={{ color: acento }}>che,</span> <span style={{ color: tinta }}>hagamos</span>
    </span>
    {serie ? <span style={{ ...versalitas(tinta), fontSize: 28, fontWeight: 700 }}>{serie}</span> : null}
  </div>
);

/** Bloque de texto anclado abajo: termina siempre en y=1360 (misma línea de base en las tres familias). */
const Ancla: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: GRILLA.x, top: GRILLA.arriba, height: GRILLA.abajo - GRILLA.arriba, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 28 }}>{children}</div>
);

export const Portada: React.FC<PortadaProps> = ({ variante, etiqueta, gancho, serie, foto }) => {
  const { familia } = VARIANTES[variante];
  if (familia === 'A' && foto)
    return (
      <AbsoluteFill style={{ backgroundColor: INK }}>
        <Img src={staticFile(foto)} style={{ width: GRILLA.w, height: GRILLA.h, objectFit: 'cover' }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(18,18,18,0) 33%, rgba(18,18,18,0.8) 74%, rgba(18,18,18,0.92) 100%)` }} />
        <Ancla>
          <span style={{ ...versalitas(INK), alignSelf: 'flex-start', backgroundColor: BRAND, padding: '12px 24px', borderRadius: 12 }}>{etiqueta}</span>
          <p style={texto(104, PAPER)}>{gancho}</p>
        </Ancla>
        <Pie tinta={PAPER} acento={BRAND} serie={serie} />
      </AbsoluteFill>
    );
  if (familia === 'B' || familia === 'A') {
    const papel = variante !== 'tipo-naranja';
    return (
      <AbsoluteFill style={{ backgroundColor: papel ? PAPER : BRAND }}>
        <div style={{ position: 'absolute', left: GRILLA.x, top: GRILLA.arriba, width: 140, height: 14, backgroundColor: papel ? BRAND : INK }} />
        <span style={{ ...versalitas(papel ? ACCENT : INK), position: 'absolute', left: GRILLA.x, top: GRILLA.arriba + 46 }}>{etiqueta}</span>
        <Ancla>
          <p style={texto(148, INK)}>{gancho}</p>
        </Ancla>
        <Pie tinta={INK} acento={papel ? BRAND : PAPER} serie={serie} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {foto ? <Img src={staticFile(foto)} style={{ position: 'absolute', width: GRILLA.w, height: CORTE_C, objectFit: 'cover' }} /> : null}
      <div style={{ position: 'absolute', top: CORTE_C, width: GRILLA.w, height: 12, backgroundColor: BRAND }} />
      <Ancla>
        <span style={{ ...versalitas(INK), fontSize: 32, alignSelf: 'flex-start', backgroundColor: SUN, padding: '11px 22px', borderRadius: 10 }}>{etiqueta}</span>
        <p style={texto(96, PAPER)}>{gancho}</p>
      </Ancla>
      <Pie tinta={PAPER} acento={BRAND} serie={serie} />
    </AbsoluteFill>
  );
};
