import React from 'react';
import { Composition } from 'remotion';
import { PortadaVertical, Vertical } from './Vertical';
import type { Palabra } from './Vertical';
import ig from '../entregado-zanjon/w-ig.json';
import tt from '../entregado-zanjon/w-tt.json';
import { Barrio } from './Barrio';
import dig from '../public/doc/w-dig.json';
import dtt from '../public/doc/w-dtt.json';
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
const D = (w: string, n = 1) => en(dig, w, n), Q = (w: string, n = 1) => en(dtt, w, n);
const FD = dig[dig.length - 1].t + 2.2, FQ = dtt[dtt.length - 1].t + 2.2;
const NOMBRE = { l1: 'San Pedro González Telmo', l2: 'Patrono de los navegantes' }, PC = { l1: 'Paseo Colón', l2: 'Hasta acá llegaba el río' }, I16 = { l1: 'Plaza Dorrego', l2: 'Septiembre de 1816' };
const BarrioIg = () => <Barrio red="dig" W={dig} fin={FD} tTitulo={D('san')} tMapa={{ sur: D('sur') - 0.2, chico: D('chico') }} tPlanes={[D('mafalda'), D('mercado'), D('federal'), D('parque')]} P={[
  { a: 0, e: 'calle' }, { a: D('donde'), e: 'tango', l1: 'Plaza Dorrego', l2: 'Tango a la vista de todos' }, { a: D('está'), e: 'mapa', l1: 'Al sur del centro', l2: 'El barrio más chico de la Ciudad' }, { a: D('su'), e: 'rio', ...NOMBRE }, { a: D('porque'), e: 'rio', ...PC },
  { a: D('1816') - 0.5, e: 'colonia', ...I16 }, { a: D('sus') - 0.4, e: 'rica', l1: 'Las casonas', l2: 'De las familias más ricas' }, { a: D('hasta', 2), e: 'fiebre', l1: '1871', l2: 'Fiebre amarilla' }, { a: D('mudaron') - 0.4, e: 'mudanza', l1: '1871', l2: 'Los ricos se van al norte' },
  { a: D('sus', 2), e: 'conventillo', l1: 'Los conventillos', l2: 'Una familia por pieza' }, { a: D('1970') - 0.3, e: 'feria', l1: '1970', l2: 'Nace la Feria de San Telmo' }, { a: D('hoy', 2), e: 'planes', l1: '' }, { a: D('lezama') + 1.1, e: 'fin' }, { a: D('más', 3) - 0.1, e: 'cierre' }]} />;
const BarrioTt = () => <Barrio red="dtt" W={dtt} fin={FQ} tMapa={{ sur: Q('es') + 0.4, chico: Q('chico') }} tPlanes={[Q('mafalda'), Q('mercado'), Q('federal'), Q('parque')]} P={[
  { a: 0, e: 'mudanza', l1: 'San Telmo', l2: '¿Por qué se fueron?' }, { a: Q('es'), e: 'mapa', l1: 'San Telmo', l2: 'El barrio más chico de la Ciudad' }, { a: Q('todavía') - 0.3, e: 'calle', l1: 'San Telmo', l2: 'Todavía con adoquines' }, { a: Q('su'), e: 'rio', ...NOMBRE }, { a: Q('porque'), e: 'rio', ...PC },
  { a: Q('1816') - 0.5, e: 'colonia', ...I16 }, { a: Q('sus') - 0.4, e: 'rica', l1: 'Las casonas', l2: 'De las familias más ricas' }, { a: Q('hasta', 2), e: 'fiebre', l1: '1871', l2: 'Fiebre amarilla' }, { a: Q('murieron'), e: 'mosquito', l1: '14 mil muertes', l2: 'En Buenos Aires' }, { a: Q('los', 2), e: 'mudanza', l1: '1871', l2: 'Los ricos se van al norte' },
  { a: Q('sus', 2) - 0.2, e: 'conventillo', l1: 'Los conventillos', l2: 'Una familia por pieza' }, { a: Q('1970') - 0.3, e: 'feria', l1: '1970', l2: 'Nace la Feria de San Telmo' }, { a: Q('hoy', 2), e: 'planes', l1: '' }, { a: Q('lezama') + 1.1, e: 'fin' }, { a: Q('más', 4) - 0.1, e: 'cierre' }]} />;
const PortadaBarrio = () => <Barrio portada red="dig" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: 0, e: 'tango' }]} fin={9} tMapa={{ sur: 9, chico: 9 }} tPlanes={[]} />;
export const Root: React.FC = () => <>
  <Composition id="dig" component={BarrioIg} durationInFrames={Math.round(FD * 30)} fps={30} width={1080} height={1920} />
  <Composition id="dtt" component={BarrioTt} durationInFrames={Math.round(FQ * 30)} fps={30} width={1080} height={1920} />
  <Composition id="pbarrio" component={PortadaBarrio} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="ig" component={Ig} durationInFrames={Math.round(FI * 30)} fps={30} width={1080} height={1920} />
  <Composition id="tt" component={Tt} durationInFrames={Math.round(FT * 30)} fps={30} width={1080} height={1920} />
  <Composition id="portada" component={PortadaVertical} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
