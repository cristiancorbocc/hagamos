import React from 'react';
import { Composition } from 'remotion';
import { Barrio } from './BarrioBoca';
import type { Palabra } from './BarrioBoca';
import dig from '../public/doc/w-dig.json';
import dtt from '../public/doc/w-dtt.json';
const en = (W: Palabra[], w: string, n = 1) => { const r = W.filter((p) => p.w.toLowerCase().replace(/[¿¡.,:?!]/g, '') === w)[n - 1]; if (!r) throw new Error(`falta «${w}» ${n}`); return r.t - 0.12; };
const D = (w: string, n = 1) => en(dig, w, n), Q = (w: string, n = 1) => en(dtt, w, n);
const FD = dig[dig.length - 1].t + 2.2, FQ = dtt[dtt.length - 1].t + 1.9;
const PTO = { l1: 'Siglo XIX', l2: 'Miles de inmigrantes, muchos genoveses' }, CHA = { l1: 'Casas de chapa', l2: 'Con pintura de los astilleros' }, BOM = { l1: '1884', l2: 'Bomberos Voluntarios, los primeros' }, BJ = { l1: '1905', l2: 'Nace Boca Juniors' }, ORF = { l1: '1890', l2: 'Un bebé en un orfanato' }, CAR = { l1: 'La carbonería', l2: 'Dibujaba con carbón' }, CAM = { l1: '1959', l2: 'Caminito, calle museo' };
const Ig = () => <Barrio red="dig" W={dig} fin={FD} tTitulo={D('boca') - 0.3} tMapa={{ rio: D('riachuelo'), boca: D('desemboca') }} tPlanes={[D('recorrerla'), D('museo', 3), D('bombonera'), D('fugazzeta')]} P={[
  { a: 0, e: 'panuelo', l1: 'Medio pañuelo', l2: '¿Qué tiene que ver?' }, { a: D('colores') - 0.4, e: 'colores' }, { a: D('suena') - 0.2, e: 'tango', l1: 'El tango', l2: 'Junto al Riachuelo' }, { a: D('fútbol') - 0.3, e: 'futbol', l1: 'El fútbol', l2: 'En cada esquina' }, { a: D('está'), e: 'mapa', l1: 'La boca del río', l2: 'De ahí viene el nombre' },
  { a: D('siglo') - 0.35, e: 'puerto', ...PTO }, { a: D('hicieron'), e: 'chapa', k: D('pintaron'), ...CHA }, { a: D('1884') - 0.4, e: 'fuego', k: D('vecinos'), ...BOM }, { a: D('1905') - 0.4, e: 'plaza', k: D('juniors'), ...BJ },
  { a: D('pañuelo', 2) - 0.5, e: 'panuelo' }, { a: D('1890') - 0.3, e: 'orfanato', ...ORF }, { a: D('mitad') - 0.4, e: 'panuelo' }, { a: D('lo'), e: 'carbon', k: D('carbón', 2), ...CAR }, { a: D('era') - 0.1, e: 'regala', k: D('escuela'), l1: 'Quinquela', l2: 'Benito Quinquela Martín, pintor' },
  { a: D('1959') - 0.4, e: 'caminito', k: D('convirtió'), ...CAM }, { a: D('hoy'), e: 'planes' }, { a: D('quinquela', 3), e: 'fin', k: D('dejó') }, { a: D('capítulo') - 0.35, e: 'cierre', k: D('más') - 0.1 }]} />;
const Tt = () => <Barrio red="dtt" W={dtt} fin={FQ} tOtra={Q('nunca') - 0.4} tMapa={{ rio: Q('riachuelo'), boca: Q('desemboca') }} tPlanes={[Q('recorrerla'), Q('museo', 3), Q('bombonera'), Q('fugazzeta')]} P={[
  { a: 0, e: 'colores', l1: 'La Boca', l2: '¿Quién la pintó?', cap: true }, { a: Q('este') - 0.3, e: 'mapa', l1: 'La boca del río', l2: 'De ahí viene el nombre' }, { a: Q('eran') - 0.2, e: 'puerto', ...PTO }, { a: Q('hicieron'), e: 'chapa', k: Q('pintaron'), ...CHA },
  { a: Q('1884') - 0.4, e: 'fuego', k: Q('vecinos'), ...BOM }, { a: Q('1905') - 0.4, e: 'plaza', k: Q('juniors'), ...BJ }, { a: Q('pero') - 0.1, e: 'orfanato' }, { a: Q('1890') - 0.3, e: 'orfanato', ...ORF }, { a: Q('medio') - 0.4, e: 'panuelo' }, { a: Q('adoptó') - 0.3, e: 'carbon', k: Q('carbón', 2), ...CAR },
  { a: Q('chico', 2) - 0.3, e: 'regala', k: Q('escuela'), l1: 'Quinquela', l2: 'Benito Quinquela Martín, pintor' }, { a: Q('1959') - 0.4, e: 'caminito', k: Q('convirtió'), ...CAM }, { a: Q('hoy'), e: 'planes' }, { a: Q('quinquela', 3), e: 'fin', k: Q('dejó') }, { a: Q('capítulo') - 0.35, e: 'cierre', k: Q('más') - 0.1 }]} />;
const Portada = () => <Barrio portada red="dig" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: 0, e: 'colores' }]} fin={9} tMapa={{ rio: 9, boca: 9 }} tPlanes={[]} />;
export const Root: React.FC = () => <>
  <Composition id="dig" component={Ig} durationInFrames={Math.round(FD * 30)} fps={30} width={1080} height={1920} />
  <Composition id="dtt" component={Tt} durationInFrames={Math.round(FQ * 30)} fps={30} width={1080} height={1920} />
  <Composition id="pbarrio" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
