import React from 'react';
import { Composition } from 'remotion';
import { PortadaVertical, Vertical } from './Vertical';
import type { Palabra } from './Vertical';
import ig from '../public/doc/w-ig.json';
import tt from '../public/doc/w-tt.json';
const en = (W: Palabra[], w: string, n = 1) => { const r = W.filter((p) => p.w.toLowerCase().replace(/[¿¡.,?!]/g, '') === w)[n - 1]; if (!r) throw new Error(w); return r.t - 0.12; };
const I = (w: string, n = 1) => en(ig, w, n), T = (w: string, n = 1) => en(tt, w, n);
const FI = 65.4, FT = 60.6;
const Ig = () => <Vertical red="ig" W={ig} fin={FI} dig={I('sacó')} seAsoma={I('secreto')} P={[
  { a: 0, e: 'noche', grande: 'SAN TELMO', chico: 'BUENOS AIRES' }, { a: 1.9, e: 'ojos', grande: 'SAN TELMO', chico: 'BUENOS AIRES' },
  { a: I('hacia'), e: 'rica', grande: '1830', chico: 'UNA FAMILIA RICA' }, { a: I('acá'), e: 'rio', grande: 'EL RÍO', chico: 'LLEGABA A PASEO COLÓN' }, { a: I('pero'), e: 'fiebre', grande: '1871', chico: 'FIEBRE AMARILLA' }, { a: I('murieron'), e: 'mosquito', grande: '14 MIL', chico: 'MUERTES EN BUENOS AIRES' },
  { a: I('las', 1), e: 'mudanza', grande: 'SE VAN', chico: 'LAS FAMILIAS MÁS RICAS' }, { a: I('casonas'), e: 'conventillo', grande: '1 CASA', chico: 'ALQUILADA POR CUARTO' }, { a: I('enteras') - 0.5, e: 'conventillo', grande: '1 PIEZA', chico: 'POR FAMILIA' }, { a: I('después'), e: 'sola', grande: 'VACÍA', chico: 'QUEDÓ ABANDONADA' },
  { a: I('hasta', 2), e: 'compra', grande: '1985', chico: 'IBA A SER UN RESTAURANTE' }, { a: I('sacó'), e: 'excava', grande: '¿QUÉ HAY ABAJO?' }, { a: I('túneles'), e: 'excava', grande: 'TÚNELES' },
  { a: I('por', 2), e: 'agua', grande: 'UN ARROYO', chico: 'PASABA POR AHÍ' }, { a: I('mismo'), e: 'cruce', grande: 'EL ARROYO', chico: 'CAMINO AL CENTRO' }, { a: I('hoy', 2), e: 'hoy', grande: 'EL ZANJÓN', chico: 'DE GRANADOS · DEFENSA' }, { a: I('guardalo'), e: 'fin', grande: 'SAN TELMO', chico: 'HISTORIA COMPLETA EN YOUTUBE' }]} />;
const Tt = () => <Vertical red="tt" W={tt} fin={FT} dig={T('sacó')} seAsoma={T('túneles')} P={[
  { a: 0, e: 'compra', grande: 'SAN TELMO', chico: 'UNA CASA ABANDONADA' }, { a: T('sacó'), e: 'excava', grande: '¿QUÉ HAY ABAJO?' }, { a: T('túneles'), e: 'excava', grande: 'TÚNELES' }, { a: T('1985'), e: 'excava', grande: '1985' }, { a: T('y', 2), e: 'sola', grande: '¿DE QUIÉN ERA?' },
  { a: T('la'), e: 'rica', grande: '1830', chico: 'UNA FAMILIA RICA' }, { a: T('acá'), e: 'rio', grande: 'EL RÍO', chico: 'LLEGABA A PASEO COLÓN' }, { a: T('pero'), e: 'fiebre', grande: '1871', chico: 'FIEBRE AMARILLA' }, { a: T('murieron'), e: 'mosquito', grande: '14 MIL', chico: 'MUERTES EN BUENOS AIRES' },
  { a: T('las', 1), e: 'mudanza', grande: 'SE VAN', chico: 'LAS FAMILIAS MÁS RICAS' }, { a: T('casonas'), e: 'conventillo', grande: '1 CASA', chico: 'ALQUILADA POR CUARTO' }, { a: T('enteras') - 0.5, e: 'conventillo', grande: '1 PIEZA', chico: 'POR FAMILIA' }, { a: T('túneles', 2) - 0.5, e: 'excava', grande: '¿Y LOS TÚNELES?' },
  { a: T('por', 2), e: 'agua', grande: 'UN ARROYO', chico: 'PASABA POR AHÍ' }, { a: T('mismo'), e: 'cruce', grande: 'EL ARROYO', chico: 'CAMINO AL CENTRO' }, { a: T('hoy', 2), e: 'hoy', grande: 'EL ZANJÓN', chico: 'DE GRANADOS · DEFENSA' }, { a: T('qué'), e: 'fin', grande: '¿QUÉ MÁS HAY?', chico: 'HISTORIA COMPLETA EN YOUTUBE' }]} />;
export const Root: React.FC = () => <>
  <Composition id="ig" component={Ig} durationInFrames={Math.round(FI * 30)} fps={30} width={1080} height={1920} />
  <Composition id="tt" component={Tt} durationInFrames={Math.round(FT * 30)} fps={30} width={1080} height={1920} />
  <Composition id="portada" component={PortadaVertical} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
