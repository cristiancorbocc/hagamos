import React from 'react';
import { Composition } from 'remotion';
import { Barrio } from './Barrio';
import type { Palabra, Paso } from './Barrio';
import dig from '../public/doc/w-dig.json';
import dtt from '../public/doc/w-dtt.json';
const en = (W: Palabra[], w: string, n = 1) => { const r = W.filter((p) => p.w.toLowerCase().replace(/[¿¡.,:?!]/g, '') === w)[n - 1]; if (!r) throw new Error(`falta «${w}» ${n}`); return r.t - 0.12; };
const D = (w: string, n = 1) => en(dig, w, n), Q = (w: string, n = 1) => en(dtt, w, n);
const FD = dig[dig.length - 1].t + 2.2, FQ = dtt[dtt.length - 1].t + 2.2;
const MAP = { l1: 'Al norte', l2: 'Entre Retiro y Palermo' }, HUE = { l1: '1732', l2: 'La iglesia del Pilar y su huerta' }, CEM = { l1: '1822', l2: 'La huerta se vuelve cementerio' }, FIE = { l1: '1871', l2: 'Lo vimos en el capítulo 1: San Telmo' }, BOV = { l1: 'La competencia', l2: 'Por la bóveda más lujosa' };
const TUMBA = { l1: 'Cementerio de la Recoleta', l2: '¿Quién está en esta tumba?' };
const PI: Paso[] = [
  { a: 0, e: 'duarte', ...TUMBA }, { a: D('respuesta') - 0.3, e: 'avenida' }, { a: D('recoleta', 2) + 0.2, e: 'mapa', ...MAP }, { a: D('llama') - 0.3, e: 'nombre', l1: 'El nombre', l2: 'Por los frailes recoletos' }, { a: D('1732') - 0.3, e: 'frailes', ...HUE },
  { a: D('1822') - 0.4, e: 'frailes', l1: '1822', l2: 'El gobierno cierra el convento' }, { a: D('convirtió') - 0.3, e: 'baldio', k: D('vecinos') - 0.1, ...CEM }, { a: D('fiebre') - 0.5, e: 'mudanza', k: D('mudaron') - 0.2, ...FIE }, { a: D('competir') - 0.6, e: 'bovedas', ...BOV },
  { a: D('principio') - 0.9, e: 'duarte', l1: 'Evita', l2: 'La bóveda de su familia' }, { a: D('desapareció') - 1.1, e: 'mar', l1: 'Milán, 1957', l2: 'Enterrada con otro nombre' }, { a: D('1976') - 0.4, e: 'duarte', l1: '1976', l2: 'Llega a Recoleta' }, { a: D('hoy'), e: 'planes' }, { a: D('huerta', 4) - 0.3, e: 'portico', l1: 'Hoy', l2: 'El cementerio más visitado' }, { a: D('mandáselo') - 0.4, e: 'fin', k: D('mandáselo') - 0.1 }, { a: D('capítulo', 2) - 0.35, e: 'cierre', k: D('más', 4) - 0.1 }];
const PT: Paso[] = [
  { a: 0, e: 'baldio', k: -3, l1: 'Cementerio de la Recoleta', l2: '¿Por qué lo querían cerrar?', cap: true }, { a: Q('volver') - 0.4, e: 'frailes', l1: 'Al principio', l2: 'Era la huerta de unos frailes' }, { a: Q('ellos') - 0.2, e: 'nombre', l1: 'El nombre', l2: 'Por los frailes recoletos' }, { a: Q('está') - 0.3, e: 'mapa', ...MAP }, { a: Q('elegido') - 0.6, e: 'frailes', ...HUE },
  { a: Q('1822') - 0.4, e: 'frailes', l1: '1822', l2: 'El gobierno cierra el convento' }, { a: Q('hizo') - 0.4, e: 'baldio', k: Q('vecinos', 2) - 0.1, l1: '1822', l2: 'Primer cementerio público' }, { a: Q('salvó') + 0.35, e: 'mudanza', k: Q('mudaron') - 0.2, ...FIE }, { a: Q('compitieron') - 0.4, e: 'bovedas', ...BOV }, { a: Q('tumba') - 0.5, e: 'duarte', l1: 'Evita', l2: 'La bóveda de su familia' },
  { a: Q('hoy', 2), e: 'planes' }, { a: Q('vos') - 0.3, e: 'fin', k: Q('vos') }, { a: Q('capítulo', 2) - 0.35, e: 'cierre', k: Q('más', 4) - 0.1 }];
const pl = (F: typeof D, n: number) => [F('hoy', n) + 0.5, F('bellas'), F('floralis'), F('ateneo')];
const Ig = () => <Barrio red="dig" W={dig} fin={FD} tTitulo={D('respuesta') + 0.3} tNombre={D('silencio') - 0.2} tPlanes={pl(D, 1)} P={PI} />;
const Tt = () => <Barrio red="dtt" W={dtt} fin={FQ} tNombre={Q('nombre')} tPlanes={pl(Q, 2)} P={PT} />;
const Portada = () => <Barrio portada red="dtt" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: 0, e: 'baldio', k: -3 }]} fin={9} tNombre={9} tPlanes={[]} />;
const PortadaIg = () => <Barrio portada red="dig" W={[{ t: 0, d: 0, w: '' }]} P={[{ a: -3, e: 'duarte' }]} fin={9} tNombre={9} tPlanes={[]} />;
export const Root: React.FC = () => <>
  <Composition id="dig" component={Ig} durationInFrames={Math.round(FD * 30)} fps={30} width={1080} height={1920} />
  <Composition id="dtt" component={Tt} durationInFrames={Math.round(FQ * 30)} fps={30} width={1080} height={1920} />
  <Composition id="pig" component={PortadaIg} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="pbarrio" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
