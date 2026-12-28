import React from 'react';
import { Composition } from 'remotion';
import { Barrio } from './Barrio';
import type { Palabra, Paso } from './Barrio';
import dig from '../public/doc/w-dig.json';
import dtt from '../public/doc/w-dtt.json';
const en = (W: Palabra[], w: string, n = 1) => { const r = W.filter((p) => p.w.toLowerCase().replace(/[¿¡.,:?!]/g, '') === w)[n - 1]; if (!r) throw new Error(`falta «${w}» ${n}`); return r.t - 0.12; };
const D = (w: string, n = 1) => en(dig, w, n), Q = (w: string, n = 1) => en(dtt, w, n);
const FD = dig[dig.length - 1].t + 2.2, FQ = dtt[dtt.length - 1].t + 2.2;
const QUI = { l1: 'Hacia 1838', l2: 'La quinta de Rosas' }, BAR = { l1: 'El barco varado', l2: 'Era salón de baile' }, CAS = { l1: '1852', l2: 'Rosas pierde en Caseros' }, NOC = { l1: '1899', l2: 'La noche de la dinamita' }, EST = { l1: '1900', l2: 'Donde estaba su dormitorio' }, CIM = { l1: 'Bajo el pasto', l2: 'Todavía están los cimientos' }, MAP = { l1: 'Al norte', l2: 'El barrio más grande' };
const PI: Paso[] = [
  { a: 0, e: 'noche', k: D('dinamita') + 0.1, l1: 'Palermo, 1899', l2: '¿Quién la voló?' }, { a: D('hoy') - 0.1, e: 'bosque' }, { a: D('rema') - 0.4, e: 'lago', l1: 'El Rosedal', l2: 'Se rema entre rosas' }, { a: D('cúpula') - 0.4, e: 'nave', l1: 'El Planetario', l2: 'Una cúpula de estrellas' }, { a: D('palermo', 2), e: 'mapa', ...MAP }, { a: D('nombre') - 0.3, e: 'nombre', l1: 'El nombre', l2: 'Tiene dos versiones' },
  { a: D('hacia'), e: 'quinta', k: D('caserón'), ...QUI }, { a: D('barco') - 0.5, e: 'barco', k: D('bailaba') - 0.2, ...BAR }, { a: D('1852') - 0.4, e: 'mar', ...CAS }, { a: D('1875') - 0.4, e: 'parque', k: D('abrió'), l1: '1875', l2: 'La quinta se abre como parque' },
  { a: D('noche') - 0.4, e: 'noche', k: D('dinamita', 2) + 0.1, ...NOC }, { a: D('qué') - 0.2, e: 'estatua', k: D('sarmiento', 2) + 0.1, ...EST }, { a: D('abajo') - 0.2, e: 'cimientos', ...CIM }, { a: D('hoy', 2), e: 'planes' }, { a: D('fue', 3), e: 'fin', k: D('hoy', 3) }, { a: D('capítulo') - 0.35, e: 'cierre', k: D('más', 2) - 0.1 }];
const PT: Paso[] = [
  { a: 0, e: 'noche', k: Q('dinamita') + 0.1, l1: 'Palermo, 1899', l2: '¿Por qué la volaron?', cap: true }, { a: Q('historia') - 0.2, e: 'quinta', k: Q('caserón'), ...QUI }, { a: Q('barco') - 0.5, e: 'barco', k: Q('bailaba') - 0.2, ...BAR }, { a: Q('palermo', 2), e: 'mapa', ...MAP }, { a: Q('nombre') - 0.3, e: 'nombre', l1: 'El nombre', l2: 'Tiene dos versiones' },
  { a: Q('1852') - 0.3, e: 'mar', ...CAS }, { a: Q('gran') - 0.2, e: 'parque', k: Q('parque'), l1: 'Sarmiento', l2: 'Quiere un parque en la quinta' }, { a: Q('tres') - 0.2, e: 'parque', l1: '3 de Febrero', l2: 'El día de la derrota' }, { a: Q('pero'), e: 'noche', k: Q('dinamita', 2) + 0.1, ...NOC }, { a: Q('al', 2), e: 'asado', l1: 'Al amanecer', l2: 'Asado para los obreros' },
  { a: Q('qué', 3) - 0.2, e: 'estatua', k: Q('sarmiento', 2) + 0.1, ...EST }, { a: Q('abajo') - 0.2, e: 'cimientos', ...CIM }, { a: Q('hoy'), e: 'planes' }, { a: Q('fue', 2), e: 'fin', k: Q('hoy', 2) }, { a: Q('capítulo') - 0.35, e: 'cierre', k: Q('más', 2) - 0.1 }];
const pl = (F: typeof D) => [F('rosedal'), F('japonés'), F('planetario'), F('soho')];
const Ig = () => <Barrio red="dig" W={dig} fin={FD} tTitulo={D('hoy') + 0.9} tNombre={D('oratorio') - 0.2} tPlanes={pl(D)} P={PI} />;
const Tt = () => <Barrio red="dtt" W={dtt} fin={FQ} tNombre={Q('oratorio') - 0.2} tPlanes={pl(Q)} P={PT} />;
const Portada = () => <Barrio portada red="dig" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: 0, e: 'noche', k: -0.2 }]} fin={9} tNombre={9} tPlanes={[]} />;
export const Root: React.FC = () => <>
  <Composition id="dig" component={Ig} durationInFrames={Math.round(FD * 30)} fps={30} width={1080} height={1920} />
  <Composition id="dtt" component={Tt} durationInFrames={Math.round(FQ * 30)} fps={30} width={1080} height={1920} />
  <Composition id="pbarrio" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
