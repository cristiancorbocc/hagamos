import React from 'react';
import { Composition } from 'remotion';
import { Comercial2, Corte2, Palabra } from './Comercial2';
import { Gratis, CorteG, Dia } from './Gratis';
import { Senior } from './Senior';
import mapa2 from '../public/mapa2.json';
import mapa3 from '../public/mapa3.json';
import vIg2 from '../public/v-voz-ig.json';
import vTt2 from '../public/v-voz-tt.json';
import vYt2 from '../public/v-voz-yt.json';
import vcIg from '../public/v-cierre-ig.json';
import vcTt from '../public/v-cierre-tt.json';
import vcYt from '../public/v-cierre-yt.json';
import rIg from '../public/r-voz-ig.json';
import rTt from '../public/r-voz-tt.json';
import rYt from '../public/r-voz-yt.json';
import rcIg from '../public/r-cierre-ig.json';
import rcTt from '../public/r-cierre-tt.json';
import rcYt from '../public/r-cierre-yt.json';
import { Ritmo } from './Ritmo';
import { PruebaAlbus } from './PruebaAlbus';
import { Historia, type CorteH } from './Historia';
import hIg from '../public/h-voz-ig.json';
import hTt from '../public/h-voz-tt.json';
import hYt from '../public/h-voz-yt.json';
import hcIg from '../public/h-cierre-ig.json';
import hcTt from '../public/h-cierre-tt.json';
import hcYt from '../public/h-cierre-yt.json';
import gIg from '../public/g-voz-ig.json';
import gTt from '../public/g-voz-tt.json';
import gYt from '../public/g-voz-yt.json';
import gcIg from '../public/g-cierre-ig.json';
import gcTt from '../public/g-cierre-tt.json';
import gcYt from '../public/g-cierre-yt.json';
import mapa from '../public/mapa.json';
import vIg from '../public/voz-ig.json';
import vTt from '../public/voz-tt.json';
import vYt from '../public/voz-yt2.json';
import cIg from '../public/cierre-ig.json';
import cTt from '../public/cierre-tt.json';
import cYt from '../public/cierre-yt.json';

const en = (p: Palabra[], w: string, n = 1) => p.filter((x) => x.w === w)[n - 1].t;
/** Junta la voz principal y el cierre: "chehagamos punto com" se lee chehagamos.com en los subtítulos. */
const unir = (voz: Palabra[], cierre: Palabra[]) => {
  const ult = voz[voz.length - 1];
  const desde = ult.t + ult.d + 0.45;
  const out: Palabra[] = [];
  for (let i = 0; i < cierre.length; i++) {
    const w = cierre[i];
    if (w.w === 'chehagamos' && cierre[i + 2]?.w === 'com') {
      const fin = cierre[i + 2];
      out.push({ w: 'chehagamos.com', t: w.t + desde, d: fin.t + fin.d - w.t });
      i += 2;
    } else out.push({ ...w, t: w.t + desde });
  }
  const marca = out.find((x) => x.w === 'chehagamos.com')!.t;
  return { palabras: [...voz, ...out], desde, marca };
};
const base = (p: Palabra[], fin: number) => ({
  cine: en(p, 'Centro') - 0.62, centro: en(p, 'Centro') - 0.05, cultural: en(p, 'Cultural') - 0.05, recoleta: en(p, 'Recoleta') - 0.05,
  t1: en(p, 'superheroína') - 0.25, setenta: en(p, 'setenta'), anios: en(p, 'años'), t2: en(p, 'documental') - 0.3, abuela: en(p, 'abuela'),
  mapa: en(p, 'Jueves') - 0.12, cierre: en(p, 'Reservá') - 0.1, fin,
});
const MUSICA = { musica: 'groove-house-tiktok-122.mp3', musicaDesde: 1.0384 };
const armar = (red: string, voz: string, v: Palabra[], cierre: string, cv: Palabra[], lineas: [string, string], extra: (p: Palabra[]) => any, resto: any): Corte2 => {
  const u = unir(v, cv);
  const ult = u.palabras[u.palabras.length - 1];
  return { red, voz, palabras: u.palabras, ...MUSICA, a: { ...base(v, ult.t + ult.d + 1.6), ...extra(v) },
    web: { voz: cierre, desde: u.desde, lineas, marca: u.marca }, ...resto };
};

const cortes: Corte2[] = [
  armar('instagram', 'voz-ig.mp3', vIg, 'cierre-ig.mp3', cIg, ['Más planes así,', 'sin vueltas'],
    (v) => ({ slam: en(v, 'sola'), gratis: en(v, 'Y') - 0.1, manda: en(v, 'Mandáselo') - 0.1 }),
    { previa: ['QUEDA', 'UNA'], golpe: { numero: '1', palabra: 'FUNCIÓN' }, tras: 'SE TERMINA EL JUEVES',
      reserva: ['RESERVÁ', 'antes de que se llene.'], manda: ['MANDÁSELO', 'a quien siempre / llega tarde.'], zonaAbajo: 260 }),
  armar('tiktok', 'voz-tt.mp3', vTt, 'cierre-tt.mp3', cTt, ['El próximo plan', 'te lo tiramos'],
    (v) => ({ slam: en(v, 'jueves'), gratis: en(v, 'Y') - 0.1, manda: en(v, 'Comentá') - 0.1 }),
    { previa: ['SI', 'NO', 'VAS', 'EL'], golpe: { numero: '17', palabra: 'JUEVES' }, tras: 'NO LO VES MÁS',
      reserva: ['RESERVÁ', 'ya.'], manda: ['COMENTÁ', 'con quién / vas.'], zonaAbajo: 300 }),
  armar('youtube', 'voz-yt2.mp3', vYt, 'cierre-yt.mp3', cYt, ['Para innovar', 'en tus planes'],
    (v) => ({ slam: en(v, 'sola'), gratis: en(v, 'sola') + 0.85, manda: en(v, 'Guardalo') - 0.1 }),
    { previa: ['CINE', 'GRATIS', 'EN', 'BUENOS', 'AIRES'], golpe: { numero: '1', palabra: 'FUNCIÓN' }, tras: '',
      reserva: ['RESERVÁ', 'antes de que se llene.'], manda: ['GUARDALO', 'para el / jueves.'], zonaAbajo: 220 }),
];

const DIAS: Dia[] = [
  { dia: 'VIERNES', corto: 'VIE', num: '18', lugar: 'Usina del Arte', barrio: 'La Boca', que: 'Banda Sinfónica · Navidad', punto: [-34.62856, -58.35696], claves: ['Banda', 'Usina'],
    planos: [
      { src: 'usina.jpg', a: { x: 0.5, y: 0.5, w: 0.42 }, b: { x: 0.58, y: 0.4, w: 0.3 }, credito: 'Foto: Gelpgim22 / Wikimedia Commons, CC BY-SA 4.0' },
      { src: 'usina.jpg', a: { x: 0.42, y: 0.62, w: 0.2 }, b: { x: 0.42, y: 0.58, w: 0.26 }, credito: 'Foto: Gelpgim22 / Wikimedia Commons, CC BY-SA 4.0' },
      { src: 'usina.jpg', a: { x: 0.6, y: 0.36, w: 0.16 }, b: { x: 0.55, y: 0.45, w: 0.34 }, credito: 'Foto: Gelpgim22 / Wikimedia Commons, CC BY-SA 4.0' },
    ] },
  { dia: 'SÁBADO', corto: 'SÁB', num: '19', lugar: 'Floralis Genérica', barrio: 'Recoleta', que: 'Concierto + El cascanueces', punto: [-34.58155, -58.39297], claves: ['Floralis', 'cascanueces'],
    planos: [
      { src: 'floralis.jpg', a: { x: 0.42, y: 0.32, w: 0.58 }, b: { x: 0.56, y: 0.62, w: 0.36 }, credito: 'Foto: Deensel / Wikimedia Commons, CC BY 2.0', oscuro: 0.2 },
      { src: 'calmo.jpg', a: { x: 0.25, y: 0.35, w: 0.32 }, b: { x: 0.3, y: 0.4, w: 0.24 }, credito: 'Foto: Ivana Bernardos / Wikimedia Commons, CC BY-SA 4.0', oscuro: 0.2 },
      { src: 'floralis.jpg', a: { x: 0.56, y: 0.66, w: 0.3 }, b: { x: 0.5, y: 0.5, w: 0.58 }, credito: 'Foto: Deensel / Wikimedia Commons, CC BY 2.0', oscuro: 0.2 },
    ] },
  { dia: 'DOMINGO', corto: 'DOM', num: '20', lugar: 'Feria de Mataderos', barrio: 'Mataderos', que: 'Música y comida criolla', nota: 'si llueve, se suspende', punto: [-34.66246, -58.50003], claves: ['Mataderos', 'música'],
    planos: [
      { src: 'feria.jpg', a: { x: 0.22, y: 0.7, w: 0.27 }, b: { x: 0.26, y: 0.68, w: 0.316 }, credito: 'Foto: CamilaMazza / Wikimedia Commons, CC BY-SA 4.0' },
      { src: 'feria.jpg', a: { x: 0.43, y: 0.55, w: 0.27 }, b: { x: 0.45, y: 0.55, w: 0.3 }, credito: 'Foto: CamilaMazza / Wikimedia Commons, CC BY-SA 4.0' },
      { src: 'feria.jpg', a: { x: 0.25, y: 0.78, w: 0.26 }, b: { x: 0.5, y: 0.55, w: 0.316 }, credito: 'Foto: CamilaMazza / Wikimedia Commons, CC BY-SA 4.0' },
    ] },
];
const armarG = (red: string, n: string, v: Palabra[], cv: Palabra[], lineas: [string, string], gancho: CorteG['gancho'], guarda: [string, string], icono: CorteG['icono'], fin: string, zonaAbajo: number): CorteG => {
  const u = unir(v, cv);
  const ult = u.palabras[u.palabras.length - 1];
  return { red, voz: 'g-voz-' + n + '.mp3', palabras: u.palabras, musica: 'neosoul-urbano-reels-88.mp3', musicaDesde: 0.023, zonaAbajo,
    web: { voz: 'g-cierre-' + n + '.mp3', desde: u.desde, lineas, marca: u.marca }, gancho,
    a: { dias: [en(v, 'Viernes') - 0.1, en(v, 'Sábado') - 0.1, en(v, 'Domingo') - 0.1], tres: en(v, 'Las') - 0.1, gratis: en(v, 'gratis', v.filter((x) => x.w === 'gratis').length), guarda: en(v, fin) - 0.1, fin: ult.t + ult.d + 1.6 },
    guarda, icono, dias: DIAS };
};
const gratis: CorteG[] = [
  armarG('gratis-instagram', 'ig', gIg, gcIg, ['Para que el finde', 'no sea lo mismo'], { lineas: ['ESTE FINDE', 'SALÍS 3 VECES'], tiempos: [en(gIg, 'Este'), en(gIg, 'salís')], sello: 'SIN PAGAR ENTRADA', tSello: en(gIg, 'entrada') }, ['GUARDALO', 'para el / finde.'], 'guardar', 'Guardalo', 260),
  armarG('gratis-tiktok', 'tt', gTt, gcTt, ['Para innovar', 'en tus planes'], { lineas: ['LO PAGAN', 'TUS IMPUESTOS'], tiempos: [en(gTt, 'Lo'), en(gTt, 'tus')], sello: 'USALO.', tSello: en(gTt, 'usalo') }, ['COMENTÁ', 'a cuál vas / primero.'], 'comentar', 'Comentá', 300),
  armarG('gratis-youtube', 'yt', gYt, gcYt, ['Más planes así,', 'sin vueltas'], { lineas: ['3 PLANES', 'GRATIS EN', 'BUENOS AIRES'], tiempos: [en(gYt, 'Tres'), en(gYt, 'gratis'), en(gYt, 'Buenos')], sello: 'ESTE FINDE', tSello: en(gYt, 'finde') }, ['GUARDALO', 'para el / finde.'], 'guardar', 'Guardalo', 220),
];

const SM = 'Foto: Martin St-Amant / Wikimedia Commons, CC BY-SA 3.0', AO = 'Foto: Andrzej Otrębski / Wikimedia Commons, CC BY-SA 4.0';
const PI = 'Foto: Pinpa82 / Wikimedia Commons, CC BY-SA 4.0', FR = 'Foto: Francabrini / Wikimedia Commons, CC BY-SA 4.0', KP = 'Foto: Keila Paterno / Wikimedia Commons, CC BY-SA 4.0';
const VISITAS: Dia[] = [
  { dia: 'MARTES', corto: 'MAR', num: '15', lugar: 'Galerías / Pacífico', barrio: 'San Nicolás', que: 'Visita guiada a la cúpula', nota: 'con inscripción', punto: [-34.599, -58.3748], claves: ['cúpula', 'guía'],
    planos: [
      { src: 'cupula2.jpg', a: { x: 0.5, y: 0.2, w: 0.8 }, b: { x: 0.5, y: 0.17, w: 0.62 }, credito: AO },
      { src: 'cupula.jpg', a: { x: 0.5, y: 0.26, w: 0.78 }, b: { x: 0.5, y: 0.24, w: 0.58 }, credito: SM },
      { src: 'cupula.jpg', a: { x: 0.22, y: 0.36, w: 0.4 }, b: { x: 0.26, y: 0.36, w: 0.33 }, credito: SM },
      { src: 'cupula.jpg', a: { x: 0.5, y: 0.3, w: 0.42 }, b: { x: 0.5, y: 0.27, w: 0.36 }, credito: SM },
      { src: 'cupula2.jpg', a: { x: 0.78, y: 0.2, w: 0.42 }, b: { x: 0.72, y: 0.2, w: 0.36 }, credito: AO },
    ] },
  { dia: 'JUEVES', corto: 'JUE', num: '17', lugar: 'Puerto / Madero', barrio: 'Puerto Madero', que: 'Al atardecer, hasta el Puente de la Mujer', nota: 'con inscripción', punto: [-34.608, -58.3651], claves: ['atardecer', 'Puente'],
    planos: [
      { src: 'madero.jpg', a: { x: 0.36, y: 0.42, w: 0.375 }, b: { x: 0.33, y: 0.4, w: 0.3 }, credito: PI },
      { src: 'madero.jpg', a: { x: 0.82, y: 0.4, w: 0.2 }, b: { x: 0.8, y: 0.38, w: 0.24 }, credito: PI },
      { src: 'madero.jpg', a: { x: 0.52, y: 0.62, w: 0.2 }, b: { x: 0.5, y: 0.55, w: 0.34 }, credito: PI },
      { src: 'madero.jpg', a: { x: 0.42, y: 0.25, w: 0.3 }, b: { x: 0.46, y: 0.3, w: 0.26 }, credito: PI },
      { src: 'madero.jpg', a: { x: 0.55, y: 0.6, w: 0.36 }, b: { x: 0.58, y: 0.58, w: 0.3 }, credito: PI },
    ] },
  { dia: 'VIERNES', corto: 'VIE', num: '18', lugar: 'Casa de / la Ciudad', barrio: 'Parque Patricios', que: 'El edificio de Norman Foster, por dentro', nota: 'con inscripción', punto: [-34.6407, -58.4071], claves: ['edificio', 'dentro'],
    planos: [
      { src: 'casa.jpg', a: { x: 0.5, y: 0.5, w: 0.42 }, b: { x: 0.56, y: 0.45, w: 0.32 }, credito: FR },
      { src: 'casa2.jpg', a: { x: 0.5, y: 0.45, w: 0.42 }, b: { x: 0.5, y: 0.4, w: 0.3 }, credito: FR },
      { src: 'terraza.jpg', a: { x: 0.5, y: 0.45, w: 0.85 }, b: { x: 0.5, y: 0.42, w: 0.68 }, credito: KP },
      { src: 'casa.jpg', a: { x: 0.74, y: 0.35, w: 0.28 }, b: { x: 0.7, y: 0.4, w: 0.25 }, credito: FR },
      { src: 'casa2.jpg', a: { x: 0.5, y: 0.75, w: 0.36 }, b: { x: 0.5, y: 0.6, w: 0.3 }, credito: FR },
    ] },
];
const armarV = (red: string, n: string, v: Palabra[], cv: Palabra[], lineas: [string, string], gancho: CorteG['gancho'], guarda: [string, string], icono: CorteG['icono'], fin: string, zonaAbajo: number, pre = 'v', mus = 'neosoul-urbano-reels-88.mp3', mDesde = 0.023): CorteG => {
  const u = unir(v, cv);
  const ult = u.palabras[u.palabras.length - 1];
  const g = v.filter((x) => x.w === 'gratis');
  return { red, voz: pre + '-voz-' + n + '.mp3', palabras: u.palabras, musica: mus, musicaDesde: mDesde, zonaAbajo,
    web: { voz: pre + '-cierre-' + n + '.mp3', desde: u.desde, lineas, marca: u.marca }, gancho: { ...gancho, fecha: 'SEMANA · 15 AL 18 DE DICIEMBRE' },
    a: { dias: [en(v, 'Martes') - 0.1, en(v, 'Jueves') - 0.1, en(v, 'Viernes') - 0.1], tres: en(v, 'Las') - 0.1, gratis: g[g.length - 1].t, guarda: en(v, fin) - 0.1, fin: ult.t + ult.d + 1.6 },
    guarda, icono, dias: VISITAS };
};
const visitas: CorteG[] = [
  armarV('visitas-instagram', 'ig', vIg2, vcIg, ['Para innovar', 'en tus planes'], { lineas: ['3 VISITAS GUIADAS', 'QUE PARECEN PAGAS'], tiempos: [en(vIg2, 'Tres'), en(vIg2, 'parecen')], sello: 'NO PAGÁS NADA', tSello: en(vIg2, 'nada') }, ['GUARDALO', 'para esta / semana.'], 'guardar', 'Guardalo', 260),
  armarV('visitas-tiktok', 'tt', vTt2, vcTt, ['El próximo plan', 'te lo tiramos'], { lineas: ['EN OTRO PAÍS', 'LO COBRAN'], tiempos: [en(vTt2, 'otro'), en(vTt2, 'cobran')], sello: 'ACÁ, GRATIS', tSello: en(vTt2, 'gratis') }, ['COMENTÁ', 'a cuál / vas.'], 'comentar', 'Comentá', 300),
  armarV('visitas-youtube', 'yt', vYt2, vcYt, ['Más planes así,', 'sin vueltas'], { lineas: ['3 VISITAS GUIADAS', 'GRATIS'], tiempos: [en(vYt2, 'Tres'), en(vYt2, 'gratis')], sello: 'ESTA SEMANA', tSello: en(vYt2, 'semana') }, ['GUARDALO', 'para esta / semana.'], 'guardar', 'Guardalo', 220),
];

const H = 'groove-house-tiktok-122.mp3', HD = 0.132;
const ritmo: CorteG[] = [
  armarV('ritmo-instagram', 'ig', rIg, rcIg, ['Para innovar', 'en tus planes'], { lineas: ['3 VISITAS GUIADAS', 'QUE PARECEN PAGAS'], tiempos: [en(rIg, 'Tres'), en(rIg, 'parecen')], sello: 'NO PAGÁS NADA', tSello: en(rIg, 'nada') }, ['GUARDALO', 'para esta / semana.'], 'guardar', 'Guardalo', 260, 'r', H, HD),
  armarV('ritmo-tiktok', 'tt', rTt, rcTt, ['El próximo plan', 'te lo tiramos'], { lineas: ['EN OTRO PAÍS', 'LO COBRAN'], tiempos: [en(rTt, 'otro'), en(rTt, 'cobran')], sello: 'ACÁ, GRATIS', tSello: en(rTt, 'gratis') }, ['COMENTÁ', 'a cuál / vas.'], 'comentar', 'Comentá', 300, 'r', H, HD),
  armarV('ritmo-youtube', 'yt', rYt, rcYt, ['Más planes así,', 'sin vueltas'], { lineas: ['3 VISITAS GUIADAS', 'GRATIS'], tiempos: [en(rYt, 'Tres'), en(rYt, 'gratis')], sello: 'ESTA SEMANA', tSello: en(rYt, 'semana') }, ['GUARDALO', 'para esta / semana.'], 'guardar', 'Guardalo', 220, 'r', H, HD),
];

const armarH = (red: string, n: string, v: Palabra[], cv: Palabra[], lineas: [string, string], gancho: CorteH['gancho'], once: string, cinco: string, guarda: [string, string], icono: CorteH['icono'], finW: string, zonaAbajo: number): CorteH => {
  const u = unir(v, cv);
  const ult = u.palabras[u.palabras.length - 1];
  const ultima = (w: string) => { const x = v.filter((p) => p.w === w); return x[x.length - 1].t; };
  return { red, voz: 'h-voz-' + n + '.mp3', palabras: u.palabras, musica: 'cama-lofi-voz-82.mp3', zonaAbajo,
    web: { voz: 'h-cierre-' + n + '.mp3', desde: u.desde, lineas, marca: u.marca }, gancho,
    t: { once: en(v, once), cinco: en(v, cinco), carcel: en(v, 'Fue'), anios: en(v, 'años'), cuarto: en(v, 'A'), pagaron: en(v, 'pagaron'), chocolate: en(v, 'chocolate'),
      rayo: en(v, 'rayo'), dicen: en(v, 'Dicen'), jus: en(v, 'jus'), quinto: en(v, 'En'), cortaron: en(v, 'cortaron'), arcos1: en(v, 'cortaron'), otros: en(v, 'otros'), ultimo: en(v, 'Sur'),
      guarda: en(v, finW), fin: ult.t + ult.d + 1.6 },
    guarda, icono, albus: 'mariposa' };
};
const historia: CorteH[] = [
  armarH('historia-instagram', 'ig', hIg, hcIg, ['La historia', 'completa'], { lineas: ['EL CABILDO QUE VES', 'ESTÁ INCOMPLETO'], tiempos: [en(hIg, 'El'), en(hIg, 'incompleto')] }, 'once', 'cinco', ['GUARDALO', 'para cuando pases / por Plaza de Mayo.'], 'guardar', 'Guardalo', 260),
  armarH('historia-tiktok', 'tt', hTt, hcTt, ['Más historias', 'así'], { lineas: ['AL CABILDO LE', 'FALTAN 6 ARCOS'], tiempos: [en(hTt, 'Al'), en(hTt, 'faltan')] }, 'seis', 'cortaron', ['COMENTÁ', 'qué dato / no sabías.'], 'comentar', 'Comentá', 300),
  armarH('historia-youtube', 'yt', hYt, hcYt, ['Para conocer', 'tu ciudad'], { lineas: ['DEL CABILDO', 'DE BUENOS AIRES'], tiempos: [en(hYt, 'Cabildo'), en(hYt, 'Aires')] }, 'once', 'cinco', ['GUARDALO', 'para tu próxima / visita.'], 'guardar', 'Guardalo', 220),
];

import { Mito, BEAT_M, type CorteM, type Item } from './Mito';
const mj = (n: string): Palabra[] => require('../public/m-' + n + '.json');
const RO1 = 'Felipe Restrepo Acosta, CC BY-SA 4.0', RO2 = 'Karen Arévalo Calle, CC0', PU1 = 'Green Mostaza, CC BY 4.0', PU2 = 'Stch2022, CC0', BA1 = 'Tadeo GV, CC BY-SA 4.0', BA2 = 'Eugenio Hansen, OFS, CC BY-SA 4.0';
const pl = (src: string, x: number, y: number, w: number, dx: number, dy: number, dw: number, credito: string) => ({ src, a: { x, y, w }, b: { x: x + dx, y: y + dy, w: w + dw }, credito });
const DATOS = [
  { titular: ['¿BLANCO + ROJO', '= ROSA?'], veredicto: 'MITO' as const, prueba: 'colores' as const, clave: 'celeste',
    planos: [pl('rosada2.jpg', 0.55, 0.45, 0.6, 0.04, 0, -0.06, RO2), pl('rosada1.jpg', 0.62, 0.35, 0.4, -0.03, 0.02, -0.04, RO1), pl('rosada1.jpg', 0.45, 0.1, 0.32, 0.03, 0.04, -0.03, RO1), pl('rosada2.jpg', 0.8, 0.55, 0.35, -0.05, 0, -0.03, RO2), pl('rosada1.jpg', 0.5, 0.6, 0.8, 0, -0.03, -0.08, RO1)] },
  { titular: ['¿EL PUENTE', 'GIRA?'], veredicto: 'VERDAD' as const, prueba: 'puente' as const, clave: 'menos',
    planos: [pl('puente2.jpg', 0.8, 0.5, 0.3, -0.05, 0, -0.03, PU2), pl('puente.jpg', 0.82, 0.45, 0.28, -0.04, 0.03, -0.03, PU1), pl('puente2.jpg', 0.25, 0.75, 0.28, 0.05, 0, -0.03, PU2), pl('puente.jpg', 0.4, 0.62, 0.3, 0.06, 0, -0.03, PU1)] },
  { titular: ['¿EL BAROLO', '= DANTE?'], veredicto: 'NI UNO NI OTRO' as const, prueba: 'dante' as const, clave: 'duda',
    planos: [pl('barolo.jpg', 0.45, 0.3, 0.8, 0, 0.08, -0.08, BA1), pl('barolo2.jpg', 0.45, 0.45, 0.4, 0.02, 0, -0.06, BA2), pl('barolo.jpg', 0.5, 0.12, 0.45, -0.02, 0.04, -0.05, BA1), pl('barolo3.jpg', 0.55, 0.5, 0.38, -0.04, 0.02, -0.04, BA2), pl('barolo2.jpg', 0.42, 0.4, 0.28, 0.02, 0.02, -0.03, BA2)] },
];
const armarM = (red: string, n: string, intro: string[], introW: string[], finLineas: string[], webLineas: [string, string], zonaAbajo: number, albus: CorteM['albus'], cola: number): CorteM => {
  const arriba = (t: number) => Math.ceil(t / BEAT_M - 1e-6) * BEAT_M;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = mj(k); segs.push({ src: 'm-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro-' + n, 0.05);
  let t = arriba(i0.fin + 0.1);
  const items: Item[] = DATOS.map((b, i) => {
    const tClaim = t; const c = poner('c' + (i + 1), tClaim + 0.08);
    const tCount = arriba(c.fin + 0.05); const tVer = tCount + 3 * BEAT_M;
    const v = poner('v' + (i + 1), tVer + 0.12);
    const tClave = v.at + v.v.find((p) => p.w === b.clave)!.t;
    t = arriba(v.fin + 0.3);
    return { titular: b.titular, veredicto: b.veredicto, prueba: b.prueba, planos: b.planos, tClaim, tCount, tVer, tClave, tFin: t };
  });
  const f = poner('fin-' + n, t + 0.15);
  const desde = arriba(f.fin + 0.3);
  const cv = mj('cierre-' + n); segs.push({ src: 'm-cierre-' + n + '.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const w = cv[i];
    if (w.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = w.t + desde; pal.push({ w: 'chehagamos.com', t: w.t + desde, d: e.t + e.d - w.t }); i += 2; }
    else pal.push({ ...w, t: w.t + desde }); }
  const e = cv[cv.length - 1];
  const tiempos = introW.map((w) => i0.v.find((p) => p.w === w)!.t + 0.05);
  return { red, zonaAbajo, musica: 'afro-groove-reels-100.mp3', musicaDesde: 0.51, loop: 16 * BEAT_M, segs, palabras: pal,
    intro: { lineas: intro, tiempos }, items, fin: { t, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola, albus };
};
const mito: CorteM[] = [
  armarM('mito-instagram', 'ig', ['3 DATOS PORTEÑOS', '¿CUÁNTAS ACERTÁS?'], ['Tres', 'Contá'], ['¿Cuántas', 'acertaste?'], ['Más datos', 'así'], 260, 'salta', 1.4),
  armarM('mito-tiktok', 'tt', ['UNA DE ESTAS', 'LA CONTASTE MAL'], ['Te', 'contaste'], ['Comentá', 'tu puntaje'], ['El próximo', 'dato'], 300, 'salta', 0.9),
  armarM('mito-youtube', 'yt', ['¿MITO O VERDAD?', 'BUENOS AIRES'], ['Mito', 'Tres'], ['¿Cuántas', 'sacaste?'], ['Para sorprender', 'en la mesa'], 220, 'salta', 1.1),
];

import { Barrio, type CorteB, type Ronda } from './Barrio';
const bj = (n: string): Palabra[] => require('../public/b-' + n + '.json');
const LI1 = 'María Costa, CC BY-SA 4.0', LI2 = 'Mpz89, CC BY-SA 4.0', AB1 = 'Nsimean, CC BY-SA 3.0', AB45 = 'Archivo General de la Nación, ca. 1945, dominio público', IN = 'OneEuropeanHeart, CC BY 4.0';
const RONDAS = [
  { lugar: 'EL EX CORREO CENTRAL', opciones: ['PUERTO MADERO', 'SAN NICOLÁS', 'MONSERRAT'], correcta: 1, geo: 'San Nicolas', datos: ['EX CORREO CENTRAL', 'HOY: PALACIO LIBERTAD'] as [string, string], clave: 'Libertad',
    planos: [pl('libertad1.jpg', 0.64, 0.2, 0.12, 0, 0.01, 0.02, LI1), pl('libertad1.jpg', 0.3, 0.8, 0.2, 0.03, -0.02, 0.04, LI1), pl('libertad1.jpg', 0.64, 0.32, 0.24, 0, 0.02, 0.04, LI1), pl('libertad1.jpg', 0.6, 0.45, 0.36, 0, 0, 0.01, LI1)],
    polaroid: pl('libertad1.jpg', 0.6, 0.4, 0.37, 0, 0, 0, LI1) },
  { lugar: 'EL ABASTO', opciones: ['ALMAGRO', 'ABASTO', 'BALVANERA'], correcta: 2, geo: 'Balvanera', datos: ['ABASTO NO ES UN BARRIO', 'ES UNA ZONA DE BALVANERA'] as [string, string], clave: 'oficial',
    planos: [pl('abasto1.jpg', 0.37, 0.42, 0.1, 0.01, 0.01, 0.02, AB1), pl('abasto45.jpg', 0.55, 0.4, 0.3, 0.02, 0.02, 0.05, AB45), pl('abasto1.jpg', 0.5, 0.45, 0.22, 0.02, 0, 0.05, AB1), pl('abasto1.jpg', 0.4, 0.5, 0.42, 0, 0, 0, AB1)],
    polaroid: pl('abasto45.jpg', 0.6, 0.4, 0.6, 0, 0, 0, AB45) },
  { lugar: 'EL BARRIO INGLÉS', opciones: ['CABALLITO', 'BELGRANO', 'FLORES'], correcta: 0, geo: 'Caballito', datos: ['CASAS DE ESTILO INGLÉS', 'PARA TRABAJADORES BRITÁNICOS'] as [string, string], clave: 'británicos',
    planos: [pl('ingles5.jpg', 0.35, 0.35, 0.08, 0.01, 0, 0.02, IN), pl('ingles2.jpg', 0.3, 0.45, 0.16, 0.02, 0, 0.03, IN), pl('ingles7.jpg', 0.6, 0.5, 0.25, -0.02, 0, 0.03, IN), pl('ingles5.jpg', 0.45, 0.5, 0.31, 0, 0, 0, IN)],
    polaroid: pl('ingles5.jpg', 0.45, 0.45, 0.3, 0, 0, 0, IN) },
];
const armarB = (red: string, n: string, intro: string[], introW: string[], finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteB => {
  const arriba = (t: number) => Math.ceil(t / BEAT_M - 1e-6) * BEAT_M;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = bj(k); segs.push({ src: 'b-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro-' + n, 0.05);
  let t = arriba(i0.fin + 0.1);
  const items: Ronda[] = RONDAS.map((b, i) => {
    const tClaim = t; const c = poner('c' + (i + 1), tClaim + 0.3);
    const tCount = arriba(Math.max(c.fin + 0.05, tClaim + 4 * BEAT_M)); const tVer = tCount + 3 * BEAT_M;
    const v = poner('v' + (i + 1), tVer + 0.12);
    const tClave = v.at + v.v.find((p) => p.w === b.clave)!.t;
    t = arriba(Math.max(v.fin + 0.3, tVer + 4.2));
    return { ...b, tClaim, tCount, tVer, tClave, tFin: t, veredicto: 'VERDAD' as const, titular: [b.lugar], prueba: 'colores' as const };
  });
  const f = poner('fin-' + n, t + 0.15);
  const desde = arriba(f.fin + 0.3);
  const cv = bj('cierre-' + n); segs.push({ src: 'b-cierre-' + n + '.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const w = cv[i];
    if (w.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = w.t + desde; pal.push({ w: 'chehagamos.com', t: w.t + desde, d: e.t + e.d - w.t }); i += 2; }
    else pal.push({ ...w, t: w.t + desde }); }
  const e = cv[cv.length - 1];
  const tiempos = introW.map((w) => i0.v.find((p) => p.w === w)!.t + 0.05);
  return { red, zonaAbajo, musica: 'afro-groove-reels-100.mp3', musicaDesde: 0.51, loop: 16 * BEAT_M, segs, palabras: pal,
    intro: { lineas: intro, tiempos }, items, fin: { t, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola, albus: 'lupa' };
};
const barrio: CorteB[] = [
  armarB('barrio-instagram', 'ig', ['¿DE QUÉ BARRIO ES?', 'SI SOS PORTEÑO, LAS SACÁS'], ['De', 'Si'], ['¿Cuántas', 'sacaste?'], ['Más juegos', 'porteños'], 260, 1.4),
  armarB('barrio-tiktok', 'tt', ['SI SOS PORTEÑO', 'LA SACÁS EN 3 SEGUNDOS'], ['Si', 'sacás'], ['Comentá', 'tu puntaje'], ['Seguí', 'jugando'], 300, 0.9),
  armarB('barrio-youtube', 'yt', ['¿DE QUÉ BARRIO ES?', '3 LUGARES DE BA'], ['De', 'Tres'], ['¿Cuántas', 'sacaste?'], ['Más juegos', 'porteños'], 220, 1.1),
];

import { Cielo, BEAT_S, type CorteS, type PlanS } from './Cielo';
const sj = (n: string): Palabra[] => require('../public/s-' + n + '.json');
const BW1 = 'TenPinGeek, CC BY-SA 3.0', BW2 = 'Atomic Taco, CC BY-SA 2.0', CL1 = 'Ka23 13, CC BY-SA 4.0', CL2 = 'Vatealyo, CC0', ES1 = 'Hudson Bloom, CC BY-SA 4.0';
const PLANES_S: Omit<PlanS, 't' | 'fin'>[] = [
  { n: '01', nombre: ['BOWLING', 'EN PALOKO'], chips: ['BAJO TECHO', 'DE LUNES A LUNES'], planos: [
    { src: 'bowl1.jpg', a: { x: 0.45, y: 0.55, w: 0.5 }, b: { x: 0.55, y: 0.55, w: 0.42 }, credito: BW1 },
    { src: 'bowl2.jpg', a: { x: 0.25, y: 0.6, w: 0.4 }, b: { x: 0.3, y: 0.62, w: 0.34 }, credito: BW2 } ] },
  { n: '02', nombre: ['BOULDER', 'EN V_ONCE'], chips: ['BAJO TECHO', 'CLASES LOS LUNES'], planos: [
    { src: 'climb2.jpg', a: { x: 0.45, y: 0.5, w: 0.42 }, b: { x: 0.55, y: 0.5, w: 0.36 }, credito: CL2 },
    { src: 'climb1.jpg', a: { x: 0.7, y: 0.5, w: 0.4 }, b: { x: 0.62, y: 0.45, w: 0.32 }, credito: CL1 } ] },
  { n: '03', nombre: ['ESCAPE ROOM', 'EN GAME HOUSE'], chips: ['BAJO TECHO', 'ABRE LOS LUNES'], planos: [
    { src: 'esc1.jpg', a: { x: 0.5, y: 0.5, w: 0.45 }, b: { x: 0.45, y: 0.5, w: 0.38 }, credito: ES1 },
    { src: 'esc2.jpg', a: { x: 0.6, y: 0.4, w: 0.4 }, b: { x: 0.6, y: 0.42, w: 0.33 }, credito: ES1 } ] },
];
const armarS = (red: string, n: string, intro: string[], introW: string[], finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteS => {
  const arriba = (t: number) => Math.ceil(t / BEAT_S - 1e-6) * BEAT_S;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = sj(k); segs.push({ src: 's-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro-' + n, 0.1);
  let t = arriba(Math.max(i0.fin + 0.5, 5 * BEAT_S));
  const planes: PlanS[] = PLANES_S.map((p, i) => {
    const t0 = t; const v = poner('p' + (i + 1), t0 + 0.35);
    t = arriba(Math.max(v.fin + 0.45, t0 + 6 * BEAT_S));
    return { ...p, t: t0, fin: t };
  });
  const fT = t; const f = poner('fin-' + n, fT + 0.3);
  const desde = arriba(Math.max(f.fin + 0.4, fT + 4 * BEAT_S));
  const cv = sj('cierre-' + n); segs.push({ src: 's-cierre-' + n + '.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const w = cv[i];
    if (w.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = w.t + desde; pal.push({ w: 'chehagamos.com', t: w.t + desde, d: e.t + e.d - w.t }); i += 2; }
    else pal.push({ ...w, t: w.t + desde }); }
  const e = cv[cv.length - 1];
  const tiempos = introW.map((w) => i0.v.find((p) => p.w === w)!.t + 0.1);
  return { red, zonaAbajo, musica: 'cama-lofi-voz-82.mp3', loop: 15, segs, palabras: pal,
    pron: { dia: 'LUNES 14/12 · CABA', prob: 76, mm: 14, fuente: 'Pronóstico: Open-Meteo, consultado el 13/12' },
    intro: { lineas: intro, tiempos }, planes, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola, albus: 'charco' };
};
const cielo: CorteS[] = [
  armarS('cielo-instagram', 'ig', ['MAÑANA LLUEVE', '3 PLANES BAJO TECHO'], ['Mañana', 'Tres'], ['MANDÁSELO', 'A TU PLAN B'], ['Más planes', 'para hoy'], 260, 1.4),
  armarS('cielo-tiktok', 'tt', ['¿LUNES CON', 'TORMENTA?'], ['Lunes', 'tormenta'], ['¿CUÁL', 'ELEGÍS?'], ['El plan', 'de mañana'], 300, 0.9),
  armarS('cielo-youtube', 'yt', ['LUNES DE TORMENTA', '3 PLANES BAJO TECHO'], ['Lunes', 'tres'], ['GUARDALO', 'PARA LA LLUVIA'], ['Planes según', 'el clima'], 220, 1.1),
];

import { CieloV2, BEAT_H, type CorteS2, type PlanS2 } from './CieloV2';
const s2 = (n: string): Palabra[] => require('../public/s2-' + n + '.json');
const VERBOS: [string, string][] = [['TIRÁ', 'tirá'], ['TREPÁ', 'trepá'], ['ESCAPATE', 'escapate']];
const armarS2 = (red: string, n: string, pregunta: string, intro: string[], introW: string[], finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteS2 => {
  const arriba = (t: number) => Math.ceil((t - 0.07) / BEAT_H - 1e-6) * BEAT_H + 0.07;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = s2(k); segs.push({ src: 's2-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro-' + n, 0.05);
  const tMejor = i0.at + i0.v.find((p) => p.w === 'Mejor')!.t;
  const tLlueve = i0.at + i0.v[1].t;
  let t = arriba(i0.fin + 0.35);
  const planes: PlanS2[] = PLANES_S.map((p, i) => {
    const t0 = t; const v = poner('p' + (i + 1), t0 + 0.12);
    const tVerbo = v.at + v.v.find((w) => w.w === VERBOS[i][1])!.t;
    t = arriba(Math.max(v.fin + 0.3, t0 + 6 * BEAT_H));
    return { ...p, t: t0, fin: t, verbo: VERBOS[i][0], tVerbo };
  });
  const fT = t; const f = poner('fin-' + n, fT + 0.25);
  const desde = arriba(Math.max(f.fin + 0.3, fT + 5 * BEAT_H));
  const cv = s2('cierre-' + n); segs.push({ src: 's2-cierre-' + n + '.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const w = cv[i];
    if (w.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = w.t + desde; pal.push({ w: 'chehagamos.com', t: w.t + desde, d: e.t + e.d - w.t }); i += 2; }
    else pal.push({ ...w, t: w.t + desde }); }
  const e = cv[cv.length - 1];
  const tiempos = introW.map((w) => i0.at + i0.v.find((p) => p.w === w)!.t);
  return { red, zonaAbajo, musica: 'groove-house-tiktok-122.mp3', musicaDesde: 1.0384, loop: 60, segs, palabras: pal, tMejor, tLlueve, pregunta,
    pron: { dia: 'LUNES 14/12', prob: 76, mm: 14, fuente: 'Pronóstico CABA: Open-Meteo, consultado el 13/12' },
    intro: { lineas: intro, tiempos }, planes, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola, albus: 'charco' };
};
const cielo2: CorteS2[] = [
  armarS2('cielo2-instagram', 'ig', '¿LLUEVE?', ['3 PLANES', 'A PRUEBA DE LLUVIA'], ['Tres', 'lluvia'], ['MANDÁSELO', 'A TU PLAN B'], ['Más planes', 'para hoy'], 260, 1.3),
  armarS2('cielo2-tiktok', 'tt', '¿LLUEVE?', ['3 PLANES', 'BAJO TECHO'], ['Tres', 'bajo'], ['¿CUÁL', 'ELEGÍS?'], ['El plan', 'de mañana'], 300, 0.8),
  armarS2('cielo2-youtube', 'yt', '¿TORMENTA?', ['3 PLANES', 'BAJO TECHO'], ['Tres', 'bajo'], ['GUARDALO', 'PARA LA LLUVIA'], ['Planes según', 'el clima'], 220, 1.0),
];

export const Root: React.FC = () => (
  <>
    {cielo2.map((c) => (
      <Composition key={c.red} id={c.red} component={CieloV2 as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {cielo.map((c) => (
      <Composition key={c.red} id={c.red} component={Cielo as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {cortes.map((c) => (
      <Composition key={c.red} id={c.red} component={Comercial2 as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, mapa }} />
    ))}
    {barrio.map((c) => (
      <Composition key={c.red} id={c.red} component={Barrio as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {mito.map((c) => (
      <Composition key={c.red} id={c.red} component={Mito as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {historia.map((c) => (
      <Composition key={c.red} id={c.red} component={Historia as any} durationInFrames={Math.round(c.t.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    <Composition id="albus-prueba" component={PruebaAlbus} durationInFrames={160} fps={30} width={1080} height={1920} />
    {ritmo.map((c) => (
      <Composition key={c.red} id={c.red} component={Ritmo as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, mapa: mapa3 }} />
    ))}
    {visitas.map((c) => (
      <Composition key={c.red} id={c.red} component={Senior as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, mapa: mapa3 }} />
    ))}
    {gratis.map((c) => (
      <Composition key={'s' + c.red} id={'senior-' + c.red} component={Senior as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c: { ...c, gancho: { ...c.gancho, fecha: 'FINDE · 18 AL 20 DE DICIEMBRE' } }, mapa: mapa2 }} />
    ))}
    {gratis.map((c) => (
      <Composition key={c.red} id={c.red} component={Gratis as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, mapa: mapa2 }} />
    ))}
  </>
);
