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
// Potencia del manifiesto en todos los moldes (dueño, 15/12/2026): desenfoque de movimiento + grano (Potencia.tsx).
const POT = { Barrio: conPotencia(Barrio as any), Cielo: conPotencia(Cielo as any), CieloV2: conPotencia(CieloV2 as any), CiudadNumeros: conPotencia(CiudadNumeros as any), DueloAB: conPotencia(DueloAB as any), EscapadaSinAuto: conPotencia(EscapadaSinAuto as any), GuiaSinSufrir: conPotencia(GuiaSinSufrir as any), Mito: conPotencia(Mito as any), RinconNo: conPotencia(RinconNo as any), Salida: conPotencia(Salida as any) };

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
// 16/12/2026, 20:30: tres planes de Navidad gratis del finde 18 al 20/12 (agenda curada: turismo.buenosaires.gob.ar y linda.buenosaires.gob.ar)
import g16 from '../public/g-voz-16.json';
const F16 = (a: string) => 'Foto: ' + a + ' / Wikimedia Commons';
const DIAS16: Dia[] = [
  { dia: 'VIERNES', corto: 'VIE', num: '18', lugar: 'Casa de la / Cultura', barrio: 'Monserrat', que: 'Navidad en el Dorado · concierto', punto: [-34.60833, -58.37444], claves: ['Casa', 'Monserrat'],
    planos: [
      { src: 'p16/dor1.jpg', a: { x: 0.5, y: 0.22, w: 0.3 }, b: { x: 0.5, y: 0.2, w: 0.24 }, credito: F16('Hersims, CC BY-SA 4.0') },
      { src: 'p16/dor1.jpg', a: { x: 0.3, y: 0.3, w: 0.22 }, b: { x: 0.34, y: 0.28, w: 0.2 }, credito: F16('Hersims, CC BY-SA 4.0') },
      { src: 'p16/dor1.jpg', a: { x: 0.68, y: 0.25, w: 0.24 }, b: { x: 0.62, y: 0.25, w: 0.2 }, credito: F16('Hersims, CC BY-SA 4.0') },
    ] },
  { dia: 'SÁBADO', corto: 'SÁB', num: '19', lugar: 'La Inmaculada / Concepción', barrio: 'Belgrano', que: 'Villancicos a la luz de las velas', punto: [-34.5617, -58.4563], claves: ['velas', 'Belgrano'],
    planos: [
      { src: 'p16/red2.jpg', a: { x: 0.5, y: 0.3, w: 0.36 }, b: { x: 0.5, y: 0.26, w: 0.3 }, credito: F16('Banfield, CC BY-SA 2.5 AR') },
      { src: 'p16/red1.jpg', a: { x: 0.45, y: 0.5, w: 0.42 }, b: { x: 0.5, y: 0.45, w: 0.36 }, credito: F16('CarolMdza, CC BY-SA 4.0') },
      { src: 'p16/red2.jpg', a: { x: 0.5, y: 0.2, w: 0.26 }, b: { x: 0.5, y: 0.18, w: 0.22 }, credito: F16('Banfield, CC BY-SA 2.5 AR') },
    ] },
  { dia: 'DOMINGO', corto: 'DOM', num: '20', lugar: 'El Rosedal', barrio: 'Palermo', que: 'Desfile Mágico · Papá Noel', punto: [-34.5736, -58.4153], claves: ['Rosedal', 'Papá'],
    planos: [
      { src: 'p16/ros2.jpg', a: { x: 0.2, y: 0.55, w: 0.3 }, b: { x: 0.24, y: 0.55, w: 0.26 }, credito: F16('ElGuruCesar, CC BY-SA 4.0') },
      { src: 'p16/ros3.jpg', a: { x: 0.35, y: 0.5, w: 0.42 }, b: { x: 0.4, y: 0.5, w: 0.36 }, credito: F16('Roberto Fiadone, CC BY-SA 4.0') },
      { src: 'p16/ros1.jpg', a: { x: 0.5, y: 0.5, w: 0.3 }, b: { x: 0.5, y: 0.5, w: 0.26 }, credito: F16('Roberto Fiadone, CC BY-SA 4.0') },
    ] },
];
const armarGr16 = (red: string, zonaAbajo: number): CorteG => {
  const v = g16 as Palabra[]; const u = unir(v, gcIg);
  const ult = u.palabras[u.palabras.length - 1];
  return { red, voz: 'g-voz-16.mp3', palabras: u.palabras, musica: 'neosoul-urbano-reels-88.mp3', musicaDesde: 0.023, zonaAbajo,
    web: { voz: 'g-cierre-ig.mp3', desde: u.desde, lineas: ['Para que el finde', 'no sea lo mismo'], marca: u.marca },
    gancho: { lineas: ['3 PLANES', 'DE NAVIDAD'], tiempos: [en(v, 'Tres'), en(v, 'Navidad')], sello: 'SIN PAGAR ENTRADA', tSello: en(v, 'entrada') },
    a: { dias: [en(v, 'Viernes') - 0.1, en(v, 'Sábado') - 0.1, en(v, 'Domingo') - 0.1], tres: en(v, 'Las') - 0.1, gratis: en(v, 'gratis'), guarda: en(v, 'Guardalo') - 0.1, fin: ult.t + ult.d + 1.6 },
    guarda: ['GUARDALO', 'para el / finde.'], icono: 'guardar', dias: DIAS16 };
};
const gratis: CorteG[] = [
  armarGr16('navidad16-instagram', 260),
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
// 16/12/2026: la ronda 3 pasa a la Torre de los Ingleses (Retiro); el Barrio Inglés sale el 15/12 en otro molde
const TOR = 'Eugenio Hansen, OFS, CC BY-SA 4.0';
const RONDAS16 = [RONDAS[0], RONDAS[1],
  { lugar: 'LA TORRE DE LOS INGLESES', opciones: ['SAN NICOLÁS', 'RETIRO', 'PUERTO MADERO'], correcta: 1, geo: 'Retiro', datos: ['TORRE DE 1916', 'REGALO DE LA COMUNIDAD BRITÁNICA'] as [string, string], clave: 'británica', voz: 't',
    planos: [pl('p16/torre1.jpg', 0.5, 0.13, 0.14, 0, 0.01, 0.02, TOR), pl('p16/torre1.jpg', 0.48, 0.42, 0.22, 0.01, -0.02, 0.04, TOR), pl('p16/torre1.jpg', 0.5, 0.25, 0.32, 0, 0.02, 0.05, TOR), pl('p16/torre1.jpg', 0.5, 0.45, 0.62, 0, 0, 0.02, TOR)],
    polaroid: pl('p16/torre1.jpg', 0.5, 0.42, 0.7, 0, 0, 0, TOR) },
];
const armarB = (red: string, n: string, intro: string[], introW: string[], finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number, rondas: any[] = RONDAS): CorteB => {
  const arriba = (t: number) => Math.ceil(t / BEAT_M - 1e-6) * BEAT_M;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = bj(k); segs.push({ src: 'b-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro-' + n, 0.05);
  let t = arriba(i0.fin + 0.1);
  const items: Ronda[] = rondas.map((b: any, i: number) => {
    const tClaim = t; const c = poner('c' + (i + 1) + (b.voz ?? ''), tClaim + 0.3);
    const tCount = arriba(Math.max(c.fin + 0.05, tClaim + 4 * BEAT_M)); const tVer = tCount + 3 * BEAT_M;
    const v = poner('v' + (i + 1) + (b.voz ?? ''), tVer + 0.12);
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
  // Dueño 15/12/2026: nunca «si sos porteño, las sacás» ni «¿cuántas sacaste?»; gancho de desafío y envío a quien va a errar.
  armarB('barrio16-instagram', 'ig16', ['¿DE QUÉ BARRIO ES?', '¿QUÉ TANTA', 'CULTURA PORTEÑA', 'TENÉS?'], ['De', 'Qué', 'cultura', 'tenés'], ['Mandáselo', 'a quien va a', 'errar en todas'], ['Más juegos', 'porteños'], 260, 1.4, RONDAS16),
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

import { Salida, type CorteA, type Parada, type MapaA } from './Salida';
import mapaVC from '../public/mapa-vc.json';
const aj = (n: string): Palabra[] => require('../public/a-' + n + '.json');
const MUS_A = { musica: 'electro-swing-reels-124.mp3', musicaDesde: 0.13, beat: 60 / 124 };
const NEG = 'Will Shenton, CC BY-SA 3.0', VER = 'ProtoplasmaKid, CC BY 4.0', ATL = 'Ulises Icardi, CC BY-SA 4.0', MIL = 'Horacio Cambeiro, CC BY 3.0', SAX = 'Sally V, CC BY-SA 4.0', TRP = 'Eusebius, CC BY 3.0', TEN = 'Nabokov, CC BY-SA 4.0';
type ParadaDef = Omit<Parada, 't' | 'tFoto' | 'fin' | 'tNombre' | 'tVerbo' | 'chips'> & { wNombre: string; wVerbo: string; wFoto: string | null; chips: [string, string][] };
const PARADAS_A: ParadaDef[] = [
  { momento: 'PREVIA', etiqueta: '878', nombre: ['EL 878', 'THAMES 878'], wNombre: '878', verbo: 'TOCÁ EL|TIMBRE', wVerbo: 'tocá', wFoto: null, chips: [['SIN CARTEL', 'cartel'], ['DESDE 2004', '2004']], planos: [
    { src: 'a-ver.jpg', a: { x: 0.5, y: 0.55, w: 0.6 }, b: { x: 0.5, y: 0.5, w: 0.5 }, credito: VER },
    { src: 'a-neg.jpg', a: { x: 0.45, y: 0.5, w: 0.4 }, b: { x: 0.4, y: 0.5, w: 0.34 }, credito: NEG } ] },
  { momento: 'CENA', etiqueta: 'LOS BOHEMIOS', nombre: ['LOS BOHEMIOS', 'CLUB ATLANTA'], wNombre: 'Bohemios', verbo: 'PEDÍ', wVerbo: 'Pedí', wFoto: 'cenar', chips: [['MILANESA GIGANTE', 'milanesa']], planos: [
    { src: 'a-atl.jpg', a: { x: 0.35, y: 0.62, w: 0.42 }, b: { x: 0.28, y: 0.64, w: 0.36 }, credito: ATL },
    { src: 'a-mila.jpg', a: { x: 0.6, y: 0.45, w: 0.48 }, b: { x: 0.55, y: 0.45, w: 0.4 }, credito: MIL } ] },
  { momento: 'CIERRE', etiqueta: 'SWING CITY', nombre: ['SWING CITY', 'SCALABRINI 103'], wNombre: 'Swing', wVerbo: 'bailá', verbo: 'BAILÁ', wFoto: 'cierre', chips: [['BIG BAND EN VIVO', 'big'], ['AUNQUE NO SEPAS', 'Aunque']], planos: [
    { src: 'a-sax.jpg', a: { x: 0.45, y: 0.5, w: 0.42 }, b: { x: 0.55, y: 0.48, w: 0.36 }, credito: SAX },
    { src: 'a-trp.jpg', a: { x: 0.75, y: 0.45, w: 0.32 }, b: { x: 0.6, y: 0.45, w: 0.32 }, credito: TRP },
    { src: 'a-tenor.jpg', a: { x: 0.6, y: 0.5, w: 0.4 }, b: { x: 0.5, y: 0.5, w: 0.34 }, credito: TEN } ] },
];
const buscar = (v: Palabra[], w: string, n = 1) => { const x = v.filter((p) => p.w === w)[n - 1]; if (!x) throw new Error('falta la palabra ' + w); return x.t; };
const armarA = (red: string, fin: string, finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteA => {
  const B = MUS_A.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = aj(k); segs.push({ src: 'a-' + k + '.mp3', at }); v.forEach((p) => pal.push({ ...p, t: p.t + at })); const e = v[v.length - 1]; return { v, at, fin: at + e.t + e.d }; };
  const i0 = poner('intro', 0.05);
  const w = (n: string, k = 1) => i0.at + buscar(i0.v, n, k);
  const gancho = { palabras: [{ texto: '¿VIERNES', en: 0 }, { texto: 'Y NADIE', en: w('nadie') }, { texto: 'ARMA', en: w('arma') }, { texto: 'NADA?', en: w('nada') }],
    tArme: w('Te'), arme: ['TE ARMÉ', 'LA SALIDA'] as [string, string], tTres: w('tres') - 0.1, tPie: w('pie'), tBarrio: w('Villa'), barrio: 'VILLA CRESPO', km: '2,1 KM A PIE' };
  let t = arriba(Math.max(i0.fin + 0.3, gancho.tTres + 8 * B));
  const planes: Parada[] = PARADAS_A.map((d, i) => {
    const t0 = t; const v = poner('p' + (i + 1), t0 + 0.1);
    const tFoto = d.wFoto ? v.at + buscar(v.v, d.wFoto) - 0.22 : t0;
    t = arriba(Math.max(v.fin + 0.35, t0 + 8 * B));
    const { wNombre, wVerbo, wFoto, chips, ...resto } = d;
    return { ...resto, t: t0, tFoto, fin: t, tNombre: v.at + buscar(v.v, wNombre), tVerbo: v.at + buscar(v.v, wVerbo), chips: chips.map(([tx, ww]) => ({ t: tx, en: v.at + buscar(v.v, ww) })) };
  });
  const fT = t; const f = poner('fin-' + fin, fT + 0.25);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = aj('cierre'); segs.push({ src: 'a-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_A, segs, palabras: pal, gancho, planes, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola };
};
const salida: CorteA[] = [
  armarA('salida-instagram', 'ig', ['MANDÁSELO A', 'QUIEN DICE', '«NO HAY NADA»'], ['Armá tu salida', 'en un toque'], 260, 1.3),
  armarA('salida-tiktok', 'tt', ['¿CON QUIÉN', 'VAS?'], ['Armá tu salida', 'en un toque'], 300, 0.8),
  armarA('salida-youtube', 'yt', ['GUARDALO', 'PARA EL VIERNES'], ['Armá tu salida', 'en un toque'], 220, 1.0),
];

import { DueloAB, type CorteD, type Lado } from './Duelo';
const dj = (n: string): Palabra[] => require('../public/d-' + n + '.json');
const MUS_D = { musica: 'cumbia-duelo-reels-100.mp3', musicaDesde: 0.125, beat: 60 / 100 };
const AMA = 'amanderson2, CC BY 2.0', FIA = 'Roberto Fiadone, CC BY 4.0', ALP = 'Dario Alpern, CC BY-SA 4.0', ALE = 'Aleposta, CC BY-SA 4.0', CAM = 'Horacio Cambeiro, CC BY-SA 4.0';
const armarD = (red: string, fin: string, finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteD => {
  const B = MUS_D.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = dj(k); segs.push({ src: 'd-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { v, at, fin: at + e.t + e.d, w: (n: string, k2 = 1) => at + buscar(v, n, k2) }; };
  const i0 = poner('intro', 0.05);
  const gancho = { a: ['¿CON', '★ ESTRELLA'], b: ['¿O DE', 'BARRIO?'], enB: i0.w('o'), tTibios: i0.w('Sin'), sello: 'SIN TIBIOS' };
  const tA = arriba(i0.fin + 0.3); const a = poner('a', tA + 0.1);
  const tB = arriba(Math.max(a.fin + 0.3, tA + 8 * B)); const b = poner('b', tB + 0.1);
  const LA: Lado = { letra: 'A', nombre: ['DON JULIO'], tNombre: a.w('Don'), ilustrativa: false, t: tA, fin: tB,
    chips: [{ t: 'PALERMO', en: a.w('Palermo') }, { t: 'DESDE 1999', en: a.w('1999') }, { t: '★ ESTRELLA MICHELIN', en: a.w('estrella') }], planos: [
      { src: 'd-dj2.jpg', a: { x: 0.5, y: 0.5, w: 0.45 }, b: { x: 0.45, y: 0.5, w: 0.38 }, credito: AMA },
      { src: 'd-dj1.jpg', a: { x: 0.35, y: 0.5, w: 0.5 }, b: { x: 0.4, y: 0.5, w: 0.42 }, credito: AMA },
      { src: 'd-dj4.jpg', a: { x: 0.5, y: 0.55, w: 0.7 }, b: { x: 0.5, y: 0.55, w: 0.6 }, credito: AMA } ] };
  const tD = arriba(Math.max(b.fin + 0.3, tB + 8 * B)); const d = poner('duelo', tD + 0.1);
  const LB: Lado = { letra: 'B', nombre: ['EL MIRASOL', 'DE BOEDO'], tNombre: b.w('El'), ilustrativa: true, t: tB, fin: tD,
    chips: [{ t: 'CASONA DE BARRIO', en: b.w('casona') }, { t: 'DESDE 1967', en: b.w('1967') }, { t: 'RESTAURANTE ICÓNICO', en: b.w('Restaurante') }], planos: [
      { src: 'd-as2.jpg', a: { x: 0.5, y: 0.6, w: 0.45 }, b: { x: 0.45, y: 0.6, w: 0.38 }, credito: ALE },
      { src: 'd-bo1.jpg', a: { x: 0.7, y: 0.5, w: 0.45 }, b: { x: 0.65, y: 0.5, w: 0.38 }, credito: ALP },
      { src: 'd-pv.jpg', a: { x: 0.5, y: 0.5, w: 0.4 }, b: { x: 0.5, y: 0.5, w: 0.34 }, credito: CAM } ] };
  const duelo = { t: tD, filas: [{ a: 'PALERMO', b: 'ALMAGRO', enA: d.w('Palermo'), enB: d.w('Almagro') }, { a: '★ ESTRELLA', b: 'TRADICIÓN', subA: 'Michelin', subB: 'Icónico de la Ciudad', enA: d.w('Estrella'), enB: d.w('tradición') }] };
  const tP = arriba(Math.max(d.fin + 0.5, tD + 6 * B)); const pp = poner('porteno', tP + 0.1);
  const porteno = { t: tP, a: ['HACÉS FILA', 'POR LA MEJOR'], b: ['TENÉS TU MOZO', 'DE CONFIANZA'], enA: pp.w('A'), enB: pp.w('B') };
  const fT = arriba(Math.max(pp.fin + 0.35, tP + 6 * B)); const f = poner('fin-' + fin, fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = dj('cierre'); segs.push({ src: 'd-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_D, segs, palabras: pal, gancho, lados: [LA, LB], duelo, porteno, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola };
};
// 16/12/2026, 18:30: Peñón del Águila o Untertürkheim (datos de src/places/details.ts, fuente Time Out)
const armarD16 = (red: string, zonaAbajo: number, cola: number): CorteD => {
  const B = MUS_D.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = dj(k); segs.push({ src: 'd-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { v, at, fin: at + e.t + e.d, w: (n: string, k2 = 1) => at + buscar(v, n, k2) }; };
  const Q = (src: string, x: number, y: number, w: number, credito: string) => ({ src: 'p16/' + src, a: { x, y, w }, b: { x: x - 0.04, y, w: w * 0.86 }, credito });
  const JL = 'Jorge Láscar, CC BY-SA 3.0', GM = 'Green Mostaza, CC BY 4.0', MD = 'Mariordo, CC BY-SA 4.0', AR = 'Armineaghayan, CC BY-SA 4.0', SV = 'Stefano Vigorelli, CC BY-SA 4.0';
  const i0 = poner('16-intro', 0.05);
  const gancho = { a: ['¿CON VISTA', 'AL PUENTE'], b: ['¿O BIRRA', 'ALEMANA?'], enB: i0.w('o'), tTibios: i0.w('Sin'), sello: 'SIN TIBIOS' };
  const tA = arriba(i0.fin + 0.3); const a = poner('16-a', tA + 0.1);
  const tB = arriba(Math.max(a.fin + 0.3, tA + 8 * B)); const b = poner('16-b', tB + 0.1);
  const LA: Lado = { letra: 'A', nombre: ['PEÑÓN', 'DEL ÁGUILA'], tNombre: a.w('Peñón'), ilustrativa: true, t: tA, fin: tB,
    chips: [{ t: 'NACIÓ EN LA CUMBRECITA', en: a.w('Cumbrecita') }, { t: 'PUERTO MADERO', en: a.w('Puerto') }, { t: 'SOBRE EL AGUA', en: a.w('agua') }], planos: [
      Q('pm2.jpg', 0.62, 0.45, 0.45, GM), Q('pm1.jpg', 0.6, 0.45, 0.45, JL), Q('pm3.jpg', 0.42, 0.5, 0.42, MD) ] };
  const tD = arriba(Math.max(b.fin + 0.3, tB + 8 * B)); const d = poner('16-duelo', tD + 0.1);
  const LB: Lado = { letra: 'B', nombre: ['UNTER-', 'TÜRKHEIM'], tNombre: b.w('Untertürkheim'), ilustrativa: true, t: tB, fin: tD,
    chips: [{ t: 'SAN TELMO', en: b.w('San') }, { t: 'DESDE 2004', en: b.w('dos') }, { t: 'BOTA DE 2 LITROS', en: b.w('bota') }], planos: [
      Q('st2.jpg', 0.36, 0.5, 0.36, SV), Q('st2.jpg', 0.22, 0.62, 0.3, SV), Q('st1.jpg', 0.46, 0.35, 0.3, SV) ] };
  const duelo = { t: tD, filas: [{ a: 'MADERO', b: 'SAN TELMO', enA: d.w('Puerto'), enB: d.w('San') }, { a: 'LA VISTA', b: 'LOS VASOS', subA: 'Puente de la Mujer', subB: 'colección', enA: d.w('Vista'), enB: d.w('colección') }] };
  const tP = arriba(Math.max(d.fin + 0.5, tD + 6 * B)); const pp = poner('16-porteno', tP + 0.1);
  const porteno = { t: tP, a: ['VAS AL', 'ATARDECER'], b: ['TE ANIMÁS', 'A LA BOTA'], enA: pp.w('A'), enB: pp.w('B') };
  const fT = arriba(Math.max(pp.fin + 0.35, tP + 6 * B)); const f = poner('16-fin', fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = dj('cierre'); segs.push({ src: 'd-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_D, segs, palabras: pal, gancho, lados: [LA, LB], duelo, porteno, fin: { t: fT, lineas: ['COMENTÁ', 'A O B'] }, web: { voz: '', desde, lineas: ['Las dos cervecerías,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
// 17/12/2026, 12:30 (día de 34 °C): La Flor de Almagro o Tino. Fuentes: laflordealmagro.com.ar (1933, más de 90 años),
// Legislatura porteña (interés cultural, 2026; fundador Salvador Di Lieto), Instagram oficial (más de 50 sabores);
// tinohelados.com e Instagram oficial (desde 1965, mismo local), andigital.com.ar 27/05/2025 (placa de AFADHYA por los 60).
const MUS_D17 = { musica: 'pix-reggaeton-511839.mp3', musicaDesde: 0.265, beat: 60 / 97 };
const armarD17 = (red: string, zonaAbajo: number, cola: number): CorteD => {
  const B = MUS_D17.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = dj(k); segs.push({ src: 'd-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { v, at, fin: at + e.t + e.d, w: (n: string, k2 = 1) => at + buscar(v, n, k2) }; };
  const Q = (src: string, x: number, y: number, w: number, credito: string) => ({ src: 'p17/' + src, a: { x, y, w }, b: { x: x - 0.04, y, w: w * 0.86 }, credito });
  const HC = 'Hannah Clover, CC BY 4.0', RH = 'Ruth Hartnup, CC BY 2.0', EC = 'EquipmentAndConcepts, CC BY-SA 4.0', RP = 'rawpixel, CC0';
  const i0 = poner('17-intro', 0.05);
  const gancho = { a: ['¿HELADO', 'DE 1933'], b: ['¿O DE', '1965?'], enB: i0.w('de', 2), tTibios: i0.w('Sin'), sello: 'SIN TIBIOS' };
  const tA = arriba(i0.fin + 0.3); const a = poner('17-a', tA + 0.1);
  const tB = arriba(Math.max(a.fin + 0.3, tA + 8 * B)); const b = poner('17-b', tB + 0.1);
  const LA: Lado = { letra: 'A', nombre: ['LA FLOR', 'DE ALMAGRO'], tNombre: a.w('La'), ilustrativa: true, t: tA, fin: tB,
    chips: [{ t: 'DESDE 1933', en: a.w('1933') }, { t: 'INTERÉS CULTURAL', en: a.w('interés') }, { t: '+50 SABORES', en: a.w('cincuenta') }], planos: [
      Q('hel3.jpg', 0.5, 0.5, 0.5, EC), Q('hel1.jpg', 0.4, 0.5, 0.45, HC), Q('hel3.jpg', 0.6, 0.45, 0.4, EC) ] };
  const tD = arriba(Math.max(b.fin + 0.3, tB + 8 * B)); const d = poner('17-duelo', tD + 0.1);
  const LB: Lado = { letra: 'B', nombre: ['TINO'], tNombre: b.w('Tino'), ilustrativa: true, t: tB, fin: tD,
    chips: [{ t: 'DESDE 1965', en: b.w('1965') }, { t: 'EL MISMO LOCAL', en: b.w('mismo') }, { t: 'PLACA POR SUS 60', en: b.w('placa') }], planos: [
      Q('hel4.jpg', 0.5, 0.5, 0.42, RP), Q('hel2.jpg', 0.45, 0.45, 0.45, RH), Q('hel4.jpg', 0.35, 0.55, 0.36, RP) ] };
  const duelo = { t: tD, filas: [{ a: '+90 AÑOS', b: '60 AÑOS', enA: d.w('noventa'), enB: d.w('sesenta') }, { a: 'INTERÉS', b: 'MISMO', subA: 'cultural', subB: 'local', enA: d.w('Interés'), enB: d.w('mismo') }] };
  const tP = arriba(Math.max(d.fin + 0.5, tD + 6 * B)); const pp = poner('17-porteno', tP + 0.1);
  const porteno = { t: tP, a: ['VAS POR', 'LA HISTORIA'], b: ['VAS A LA', 'DEL BARRIO'], enA: pp.w('A'), enB: pp.w('B') };
  const fT = arriba(Math.max(pp.fin + 0.35, tP + 6 * B)); const f = poner('17-fin', fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = dj('cierre'); segs.push({ src: 'd-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w === 'com') { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_D17, segs, palabras: pal, gancho, lados: [LA, LB], duelo, porteno, fin: { t: fT, lineas: ['COMENTÁ', 'A O B'] }, web: { voz: '', desde, lineas: ['Las heladerías,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
const duelo: CorteD[] = [
  armarD17('helado17-instagram', 260, 1.3),
  armarD16('birra16-instagram', 260, 1.3),
  armarD('duelo-instagram', 'ig', ['COMENTÁ', 'A O B'], ['Las dos parrillas,', 'en un toque'], 260, 1.3),
  armarD('duelo-tiktok', 'tt', ['A O B.', 'SIN TIBIOS.'], ['Las dos parrillas,', 'en un toque'], 300, 0.8),
  armarD('duelo-youtube', 'yt', ['COMENTÁ', 'A O B'], ['Las dos parrillas,', 'en un toque'], 220, 1.0),
];

import { RinconNo, type CorteI } from './Rincon';
const ij = (n: string): Palabra[] => require('../public/i-' + n + '.json');
const MUS_I = { musica: 'paseo-ingles-reels-112.mp3', musicaDesde: 0.34, beat: 60 / 113 };
const OEH = 'OneEuropeanHeart, CC BY 4.0';
const limpia = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]/g, '').toLowerCase();
const armarI = (red: string, fin: string, finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteI => {
  const B = MUS_I.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = ij(k); segs.push({ src: 'i-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito = OEH) => ({ src, a: { x, y: 0.5, w: 0.3 }, b: { x: x + 0.04, y: 0.5, w: 0.26 }, credito });
  const i0 = poner('intro', 0.05);
  const gancho = { pregunta: ['¿ESTO ES', 'LONDRES?'] as [string, string], tNo: i0.w('No'), tLugar: i0.w('Caballito'), lugar: 'ES CABALLITO', planos: [P('i-lad.jpg', 0.2), P('i-rosa.jpg', 0.55), P('i-bla.jpg', 0.3)] };
  const tN = arriba(i0.fin + 0.3); const n = poner('nombre', tN + 0.1);
  const nombre = { t: tN, tTitulo: n.w('Barrio'), titulo: ['BARRIO', 'INGLÉS'] as [string, string], tChip: n.w('estilo'), chip: ['CASAS GRANDES', 'DE ESTILO INGLÉS'] as [string, string], planos: [P('i-vil.jpg', 0.5), P('i-bla.jpg', 0.75), P('i-rosa.jpg', 0.35)] };
  const tM = arriba(Math.max(n.fin + 0.3, tN + 6 * B)); const mm = poner('mapa', tM + 0.1);
  const mapa = { t: tM, m: require('../public/mapa-bi.json'), tLleno: mm.w('Centenera') + 0.5, rotulo: 'BARRIO INGLÉS', calles: [
    { n: 'Avenida Pedro Goyena', label: ['PEDRO GOYENA'], en: mm.w('Pedro'), lado: 's' as const },
    { n: 'Valle', label: ['VALLE'], en: mm.w('Valle'), lado: 'n' as const },
    { n: 'Emilio Mitre', label: ['EMILIO', 'MITRE'], en: mm.w('Emilio'), lado: 'o' as const },
    { n: 'Del Barco Centenera', label: ['DEL BARCO', 'CENTENERA'], en: mm.w('Del'), lado: 'e' as const } ] };
  const tP = arriba(Math.max(mapa.tLleno + 0.9, tM + 8 * B)); const pr = poner('prot', tP + 0.1);
  const prot = { t: tP, tAnio: pr.w('2007'), anio: '2007', tSello: pr.w('Área'), sello: ['ÁREA DE', 'PROTECCIÓN', 'HISTÓRICA'], planos: [P('i-esq.jpg', 0.45), P('i-cal.jpg', 0.5), P('i-lad.jpg', 0.7)] };
  const tC = arriba(Math.max(pr.fin + 0.35, tP + 6 * B)); const ce = poner('tran', tC + 0.1);
  const cerca = { t: tC, tChip: ce.w('cuadras'), chip: 'A POCAS CUADRAS', tTitulo: ce.w('tranvía'), titulo: ['TRANVÍA', 'HISTÓRICO'] as [string, string],
    planos: [P('i-tr1.jpg', 0.55, 'Roberto Fiadone, CC BY 4.0'), { src: 'i-tr2.jpg', a: { x: 0.6, y: 0.55, w: 0.42 }, b: { x: 0.62, y: 0.55, w: 0.36 }, credito: 'Dubstar, CC BY-SA 4.0' }] };
  const fT = arriba(Math.max(ce.fin + 0.4, tC + 5 * B)); const f = poner('fin-' + fin, fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = ij('cierre'); segs.push({ src: 'i-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_I, segs, palabras: pal, gancho, nombre, mapa, prot, cerca, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola };
};
// 17/12/2026, 15:30: Pasaje Rivarola (San Nicolás). Fuentes: es.wikipedia.org/wiki/Pasaje_Rodolfo_Rivarola (fachadas espejadas,
// aspecto parisino), Infobae 03/02/2024 (centenario), Ley 713 de la Legislatura porteña, 29/11/2001 (APH 16). Calles: OpenStreetMap.
const armarI17 = (red: string, zonaAbajo: number, cola: number): CorteI => {
  const MU = { musica: 'pix-elegant-508012.mp3', musicaDesde: 2.649, beat: 60 / 113 }; const B = MU.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = ij(k); segs.push({ src: 'i-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const EL = 'Elsapucai, dominio público', NS = 'Nicolas Solop, CC BY-SA 3.0', MP = 'Matías Profeta, CC BY-SA 4.0';
  const P = (src: string, x: number, y: number, w: number, credito: string) => ({ src: 'p17/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.88 }, credito });
  const i0 = poner('17-intro', 0.05);
  const gancho = { pregunta: ['¿ESTO ES', 'PARÍS?'] as [string, string], tNo: i0.w('No'), tLugar: i0.w('San'), lugar: 'ES SAN NICOLÁS',
    planos: [P('riv1.jpg', 0.22, 0.3, 0.34, EL), P('riv2.jpg', 0.62, 0.3, 0.42, NS), P('riv1.jpg', 0.68, 0.32, 0.3, EL)] };
  const tN = arriba(i0.fin + 0.3); const n = poner('17-nombre', tN + 0.1);
  const nombre = { t: tN, tTitulo: n.w('Pasaje'), titulo: ['PASAJE', 'RIVAROLA'] as [string, string], tChip: n.w('espejadas'), chip: ['FACHADAS', 'ESPEJADAS'] as [string, string],
    planos: [P('riv2.jpg', 0.5, 0.35, 0.5, NS), P('riv1.jpg', 0.4, 0.28, 0.3, EL), P('riv2.jpg', 0.3, 0.3, 0.4, NS)] };
  const tM = arriba(Math.max(n.fin + 0.3, tN + 6 * B)); const mm = poner('17-mapa', tM + 0.1);
  const mapa = { t: tM, m: require('../public/mapa-riv.json'), tLleno: mm.w('Uruguay') + 0.5, rotulo: 'RIVAROLA', calles: [
    { n: 'Bartolomé Mitre', label: ['BARTOLOMÉ', 'MITRE'], en: mm.w('Bartolomé'), lado: 's' as const },
    { n: 'Teniente General Juan Domingo Perón', label: ['PERÓN'], en: mm.w('Perón'), lado: 'n' as const },
    { n: 'Talcahuano', label: ['TALCAHUANO'], en: mm.w('Talcahuano'), lado: 'e' as const },
    { n: 'Uruguay', label: ['URUGUAY'], en: mm.w('Uruguay'), lado: 'o' as const } ] };
  const tP = arriba(Math.max(mapa.tLleno + 0.9, tM + 8 * B)); const pr = poner('17-prot', tP + 0.1);
  const prot = { t: tP, tAnio: pr.w('2001'), anio: '2001', tSello: pr.w('Área'), sello: ['ÁREA DE', 'PROTECCIÓN', 'HISTÓRICA'],
    planos: [P('riv1.jpg', 0.3, 0.22, 0.28, EL), P('riv2.jpg', 0.72, 0.3, 0.36, NS), P('riv1.jpg', 0.62, 0.3, 0.26, EL)] };
  const tC = arriba(Math.max(pr.fin + 0.35, tP + 6 * B)); const ce = poner('17-cerca', tC + 0.1);
  const cerca = { t: tC, tChip: ce.w('cuadras'), chip: 'A POCAS CUADRAS', tTitulo: ce.w('Palacio'), titulo: ['EL', 'CONGRESO'] as [string, string],
    planos: [P('con1.jpg', 0.5, 0.32, 0.3, MP), P('con1.jpg', 0.52, 0.3, 0.2, MP)] };
  const fT = arriba(Math.max(ce.fin + 0.4, tC + 5 * B)); const f = poner('17-fin', fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 5 * B));
  const cv = ij('cierre'); segs.push({ src: 'i-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MU, segs, palabras: pal, gancho, nombre, mapa, prot, cerca, fin: { t: fT, lineas: ['GUARDALO', 'Y MANDÁSELO'] }, web: { voz: '', desde, lineas: ['Más rincones así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola, albus: 'lupa' };
};
const rincon: CorteI[] = [
  armarI17('rivarola17-instagram', 260, 1.3),
  armarI('rincon-instagram', 'ig', ['GUARDALO', 'Y MANDÁSELO'], ['Más rincones así,', 'en un toque'], 260, 1.3),
  armarI('rincon-tiktok', 'tt', ['GUARDALO', 'Y CAMINALO'], ['Más rincones así,', 'en un toque'], 300, 0.8),
  armarI('rincon-youtube', 'yt', ['GUARDALO', 'PARA EL FINDE'], ['Más rincones así,', 'en un toque'], 220, 1.0),
];

import { GuiaSinSufrir, type CorteG, type Paso } from './Guia';
const gj = (n: string): Palabra[] => require('../public/s-' + n + '.json');
const MUS_AFRO = { musica: 'afrohouse-feria-reels-122.mp3', musicaDesde: 0.235, beat: 60 / 122 };
const MUS_RKT = { musica: 'rkt-feria-reels-98.mp3', musicaDesde: 0.175, beat: 60 / 98 };
const MUS_REG = { musica: 'pix-reggaeton-511839.mp3', musicaDesde: 0.265, beat: 60 / 97 };
const MUS_PAFRO = { musica: 'pix-afro-house-455843.mp3', musicaDesde: 32.002, beat: 60 / 120.5 };
const MUS_NADA = { musica: '', musicaDesde: 0, beat: 60 / 97 };
let MUS_G = MUS_REG;
const armarGuia = (red: string, fin: string, finLineas: string[], webLineas: [string, string], zonaAbajo: number, cola: number): CorteG => {
  const B = MUS_G.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = gj(k); segs.push({ src: 's-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const LQ = 'Liam Quinn, CC BY-SA 2.0', LJ = 'Jorge Láscar, CC BY 2.0', AQ = 'Alxqueiroz, CC BY-SA 3.0', LW = 'LWY, CC BY 2.0', BT = 'Ben Tavener, CC BY 2.0', EH = 'Eugenio Hansen, OFS, CC BY-SA 4.0', HH = 'Helge Høifødt, CC BY-SA 3.0', BB = 'Brian Barbutti, CC BY 2.0';
  const i0 = poner('intro3', 0.02);
  const gancho = { tema: 'FERIA DE SAN TELMO', lineas: [{ t: 'UNA FERIA', en: 0 }, { t: 'QUE ABRE', en: i0.w('abre') }], tError: i0.w('un'), sello: ['1 DÍA', 'POR SEMANA'], planos: [P('s-gente.jpg', 0.5, AQ, 0.75, 0.3), P('s-pue1.jpg', 0.45, LQ), P('s-cont.jpg', 0.5, LW)] };
  const pasos: Paso[] = []; let t = arriba(i0.fin + 0.3);
  const paso = (k: string, n: string, titulo: string[], wT: string, chips: [string, string][], planos: any[], resumen: string, minB = 7) => {
    const v = poner(k, t + 0.1);
    const p: Paso = { n, t, titulo, tTitulo: v.w(wT), chips: chips.map(([tx, w]) => ({ t: tx, en: v.w(w) })), planos, resumen };
    t = arriba(Math.max(v.fin + 0.35, t + minB * B)); return p; };
  pasos.push(paso('uno', '1', ['LOS', 'DOMINGOS'], 'domingos', [['PLAZA DORREGO', 'Plaza'], ['DESDE 1970', '1970']], [P('s-dorr.jpg', 0.5, LJ), P('s-pue2.jpg', 0.5, LQ)], 'LOS DOMINGOS'));
  pasos.push(paso('dos', '2', ['LLEGÁ', 'TEMPRANO'], 'llegá', [['A MEDIA TARDE SE LLENA', 'media']], [P('s-gente.jpg', 0.5, AQ, 0.75, 0.32), P('s-cont.jpg', 0.45, LW)], 'LLEGÁ TEMPRANO'));
  pasos.push(paso('tres', '3', ['FERIA DE', 'LAS ARTES'], 'Feria', [['SOBRE HUMBERTO 1º', 'Humberto'], ['+40 ARTISTAS', 'cuarenta']], [P('s-file.jpg', 0.5, BT), P('s-edif.jpg', 0.5, EH, 0.9, 0.6)], 'FERIA DE LAS ARTES'));
  const yapa = paso('tango', 'DE YAPA', ['PATIO', 'DE TANGO'], 'Patio', [['CADA DOMINGO', 'cada']], [{ src: 's-pies.jpg', a: { x: 0.5, y: 0.78, w: 0.3 }, b: { x: 0.53, y: 0.8, w: 0.26 }, credito: BB }, { src: 's-pies.jpg', a: { x: 0.62, y: 0.82, w: 0.22 }, b: { x: 0.6, y: 0.8, w: 0.19 }, credito: BB }], 'PATIO DE TANGO', 6);
  const fT = t; const f = poner('fin-' + fin, fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...MUS_G, segs, palabras: pal, gancho, pasos, yapa, fin: { t: fT, lineas: finLineas }, web: { voz: '', desde, lineas: webLineas, marca }, fin2: desde + e.t + e.d + cola };
};
// 16/12/2026, 15:30: La Noche de las Librerías (sábado 19/12), fuentes linda.buenosaires.gob.ar y turismo.buenosaires.gob.ar
const armarG16 = (red: string, zonaAbajo: number, cola: number): CorteG => {
  const M = MUS_PAFRO; const B = M.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = gj(k); segs.push({ src: 's-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src: 'p16/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const PK = 'ProtoplasmaKid, CC BY-SA 4.0', RF = 'Roberto Fiadone, CC BY-SA 3.0';
  const i0 = poner('16-intro', 0.02);
  const gancho = { tema: 'NOCHE DE LAS LIBRERÍAS', lineas: [{ t: 'CORRIENTES', en: 0 }, { t: 'SIN AUTOS', en: i0.w('sin') }], tError: i0.w('sábado'), sello: ['SÁB 19', 'DE DICIEMBRE'], planos: [P('cor7.jpg', 0.5, PK, 0.8, 0.45), P('cor3.jpg', 0.5, PK, 0.9, 0.55), P('gandhi.jpg', 0.3, RF, 0.4)] };
  const pasos: Paso[] = []; let t = arriba(i0.fin + 0.3);
  const paso = (k: string, n: string, titulo: string[], wT: string, chips: [string, string][], planos: any[], resumen: string, minB = 7) => {
    const v = poner(k, t + 0.1);
    const p: Paso = { n, t, titulo, tTitulo: v.w(wT), chips: chips.map(([tx, w]) => ({ t: tx, en: v.w(w) })), planos, resumen };
    t = arriba(Math.max(v.fin + 0.35, t + minB * B)); return p; };
  pasos.push(paso('16-uno', '1', ['ES', 'GRATIS'], 'gratis', [['SIN ENTRADA', 'entrada'], ['DESDE LAS 18 H', 'seis']], [P('gandhi.jpg', 0.3, RF, 0.45), P('cor3.jpg', 0.5, PK, 0.9, 0.55)], 'GRATIS, DESDE LAS 18'));
  pasos.push(paso('16-dos', '2', ['CORRIENTES', 'PEATONAL'], 'peatonal', [['DE CALLAO A CERRITO', 'Callao']], [P('cor5.jpg', 0.5, PK, 0.9, 0.5), P('cor1.jpg', 0.5, PK, 0.8, 0.45)], 'CALLAO A CERRITO'));
  pasos.push(paso('16-tres', '3', ['MIRÁ', 'EL MAPA'], 'mapa', [['FESTIVALESBA.ORG', 'oficial'], ['VARIOS BARRIOS', 'barrios']], [P('cor7.jpg', 0.5, PK, 0.8, 0.5), P('cor3.jpg', 0.5, PK, 0.9, 0.55)], 'EL MAPA OFICIAL'));
  const yapa = paso('16-yapa', 'DE YAPA', ['SHOWS', 'Y DESCUENTOS'], 'descuentos', [['PARA CHICOS', 'chicos']], [P('gandhi.jpg', 0.3, RF, 0.42), P('cor5.jpg', 0.5, PK, 0.9, 0.5)], 'SHOWS Y DESCUENTOS', 6);
  const fT = t; const f = poner('16-fin', fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...M, segs, palabras: pal, gancho, pasos, yapa, fin: { t: fT, lineas: ['MANDÁSELO', 'AL QUE DICE QUE', 'NO HAY NADA'] }, web: { voz: '', desde, lineas: ['Más planes así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
// 17/12/2026, 20:30: Mirador del Obelisco, sin sufrir. Fuente: turismo.buenosaires.gob.ar/es/article/mirador-obelisco (leída 16/12/2026):
// 67,5 m, entrada online, desde 4 años, ascensor de 4 personas con un lado de vidrio (1 min), caracol de 35 escalones, 4 ventanas, ~20 min,
// 206 escalones de escalera marinera antes de la apertura regular de 2025. Sin precios ni horarios en pantalla.
const armarG17 = (red: string, zonaAbajo: number, cola: number): CorteG => {
  const M = MUS_AFRO; const B = M.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = gj(k); segs.push({ src: 's-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src: 'p17/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const HG = 'HGranger18, CC BY-SA 4.0', RF = 'Roberto Fiadone, CC BY 4.0', BW = 'BugWarp, CC BY-SA 4.0', HC = 'Horacio Cambeiro, CC BY-SA 4.0';
  const i0 = poner('17-intro', 0.02);
  const gancho = { tema: 'MIRADOR DEL OBELISCO', lineas: [{ t: 'EL OBELISCO', en: 0 }, { t: 'TIENE MIRADOR', en: i0.w('mirador') }], tError: i0.w('sesenta'), sello: ['67,5 M', 'DE ALTURA'],
    planos: [P('obo1.jpg', 0.5, BW, 0.7, 0.4), P('obi1.jpg', 0.45, HG, 0.7, 0.5), P('obo2.jpg', 0.43, HC, 0.24, 0.3)] };
  const pasos: Paso[] = []; let t = arriba(i0.fin + 0.3);
  const paso = (k: string, n: string, titulo: string[], wT: string, chips: [string, string][], planos: any[], resumen: string, minB = 7) => {
    const v = poner(k, t + 0.1);
    const p: Paso = { n, t, titulo, tTitulo: v.w(wT), chips: chips.map(([tx, w]) => ({ t: tx, en: v.w(w) })), planos, resumen };
    t = arriba(Math.max(v.fin + 0.35, t + minB * B)); return p; };
  pasos.push(paso('17-uno', '1', ['ENTRADA', 'ONLINE'], 'online', [['WEB OFICIAL', 'web'], ['DESDE LOS 4 AÑOS', 'cuatro']], [P('obo2.jpg', 0.43, HC, 0.3, 0.35), P('obo1.jpg', 0.5, BW, 0.6, 0.5)], 'ENTRADA ONLINE'));
  pasos.push(paso('17-dos', '2', ['UN MINUTO', 'EN ASCENSOR'], 'ascensor', [['UN LADO DE VIDRIO', 'vidrio'], ['PARA 4 PERSONAS', 'cuatro']], [P('obe1.jpg', 0.5, RF, 0.7, 0.5), P('obo1.jpg', 0.5, BW, 0.45, 0.3)], 'ASCENSOR, 1 MINUTO'));
  pasos.push(paso('17-tres', '3', ['4 VENTANAS', 'A LA CIUDAD'], 'ventanas', [['35 ESCALONES', 'treinta'], ['UNOS 20 MINUTOS', 'veinte']], [P('obi1.jpg', 0.4, HG, 0.75, 0.5), P('obi1.jpg', 0.3, HG, 0.5, 0.4)], '4 VENTANAS'));
  const yapa = paso('17-yapa', 'DE YAPA', ['ANTES:', '206 ESCALONES'], 'antes', [['HASTA 2025', '2025']], [P('obe1.jpg', 0.45, RF, 0.6, 0.45), P('obe1.jpg', 0.55, RF, 0.45, 0.6)], 'ANTES ERAN 206 ESCALONES', 6);
  const fT = t; const f = poner('17-fin', fT + 0.15);
  const desde = arriba(Math.max(f.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...M, segs, palabras: pal, gancho, pasos, yapa, fin: { t: fT, lineas: ['MANDÁSELO', 'A TU AMIGO QUE', 'HACE TODO AL REVÉS'] }, web: { voz: '', desde, lineas: ['Más datos así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola, albus: 'salta' };
};
const conMus = (m: typeof MUS_AFRO, fn: () => CorteG) => { MUS_G = m; const c = fn(); MUS_G = MUS_REG; return c; };
const guia: CorteG[] = [
  armarG17('obelisco17-instagram', 260, 1.3),
  armarG16('libros16-instagram', 260, 1.3),
  armarGuia('guia-instagram', 'amigo', ['MANDÁSELO', 'A TU AMIGO QUE', 'HACE TODO AL REVÉS'], ['Más datos así,', 'en un toque'], 260, 1.3),
  armarGuia('guia-tiktok', 'amigo', ['MANDÁSELO', 'A TU AMIGO QUE', 'HACE TODO AL REVÉS'], ['Más datos así,', 'en un toque'], 300, 0.8),
  armarGuia('guia-youtube', 'amigo', ['MANDÁSELO', 'A TU AMIGO QUE', 'HACE TODO AL REVÉS'], ['Más datos así,', 'en un toque'], 220, 1.0),
];

import { CiudadNumeros, type CorteN } from './Numeros';
const nj = (n: string): Palabra[] => require('../public/n-' + n + '.json');
const MUS_N = { musica: 'pix-elegant-508012.mp3', musicaDesde: 2.649, beat: 60 / 113 };
const armarN = (red: string, zonaAbajo: number, cola: number, mus = MUS_N): CorteN => {
  const B = mus.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = nj(k); segs.push({ src: 'n-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const HC = 'Horacio Cambeiro, CC BY-SA 4.0', WC = 'Wiki.cullin, CC0', LV = 'Leonardovillada, CC BY-SA 4.0', PT = 'pelican, CC BY-SA 2.0', MC = 'Marianne Casamance, CC BY-SA 4.0';
  const i0 = poner('intro', 0.02);
  const gancho = { numero: 58, arriba: 'BUENOS AIRES', tFin: i0.w('ocho'), abajo: { t: 'RESTAURANTES', en: i0.w('restaurantes') }, chip: { t: 'EN LA GUÍA MICHELIN', en: i0.w('Guía') },
    planos: [P('n-chori.jpg', 0.45, HC), P('n-bife.jpg', 0.5, PT), P('n-vieira.jpg', 0.38, WC)] };
  let t = arriba(i0.fin + 0.25);
  const t1 = t; const v1 = poner('desg', t1 + 0.1);
  const desg = { t: t1, total: 58, partes: [
    { n: 5, label: 'CON ESTRELLA', en: v1.w('Cinco'), color: '#ff4a1c', estrella: true },
    { n: 11, label: 'BIB GOURMAND', en: v1.w('Once'), color: '#ffc21a' },
    { n: 42, label: 'RECOMENDADOS', en: v1.w('cuarenta'), color: '#ffffff' } ] };
  t = arriba(v1.fin + 0.3);
  const t2 = t; const v2 = poner('dato', t2 + 0.1);
  const dato = { t: t2, lineas: [{ t: 'UNO SOLO', en: v2.w('uno') }, { t: 'TIENE', en: v2.w('tiene') }], sello: { t: '', en: v2.w('dos') }, nombre: { t: 'ARAMBURU', en: v2.w('Aramburu') },
    planos: [P('n-vieira.jpg', 0.4, WC, 0.38), P('n-rossini.jpg', 0.5, MC, 0.5)] };
  t = arriba(Math.max(v2.fin + 0.35, t2 + 6 * B));
  const t3 = t; const v3 = poner('otras', t3 + 0.1);
  const lista = { t: t3, titulo: 'LAS OTRAS', nombres: [{ t: 'DON JULIO', en: v3.w('Don') }, { t: 'TRESCHA', en: v3.w('Trescha') }, { t: 'CRIZIA', en: v3.w('Crizia') }, { t: 'HAN', en: v3.w('Han'), chip: { t: 'NUEVO', en: v3.w('nuevo') } }],
    planos: [P('n-bife.jpg', 0.5, PT), P('n-provo.jpg', 0.5, HC, 0.75), P('n-empa.jpg', 0.6, LV, 0.36, 0.72)] };
  t = arriba(v3.fin + 0.3);
  const fT = t; const v4 = poner('fin', fT + 0.1);
  const fin = { t: fT, lineas: ['¿Y VOS,', 'CUÁNTOS', 'PROBASTE?'], chip: null };
  const desde = arriba(Math.max(v4.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...mus, segs, palabras: pal, fuente: 'Guía Michelin Buenos Aires 2026 (El Cronista, 31/07/2026)', gancho, desg, dato, lista, fin,
    web: { voz: '', desde, lineas: ['Más datos así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
// 16/12/2026, 12:30: los 44 teatros de la guía (conteo de src/places/places.ts al 14/12/2026)
const armarN16 = (red: string, zonaAbajo: number, cola: number, mus = MUS_N): CorteN => {
  const B = mus.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = nj(k); segs.push({ src: 'n-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src: 'p16/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const PK = 'ProtoplasmaKid, CC BY-SA 4.0', FL = 'FLfotos, CC BY-SA 4.0', RF = 'Roberto Fiadone, CC BY-SA 3.0', SC = 'Secretaría de Cultura de la Nación, CC BY-SA 2.0', JR = 'Jrivell, CC BY-SA 3.0';
  // Dueño 15/12/2026: el número del gancho es el oficial (más de 300 salas, turismo.buenosaires.gob.ar), nunca el conteo
  // de nuestra guía; lo de la guía va después y dicho como «en nuestra guía elegimos 44».
  const i0 = poner('16-intro2', 0.02);
  const gancho = { numero: 300, mas: true, arriba: 'BUENOS AIRES', tFin: i0.w('trescientas'), abajo: { t: 'SALAS DE TEATRO', en: i0.w('teatro') }, chip: { t: 'SEGÚN LA CIUDAD', en: i0.w('Ciudad') },
    planos: [P('cerv2.jpg', 0.5, RF, 0.4), P('cor3.jpg', 0.5, PK, 0.9, 0.55), P('rex2.jpg', 0.45, FL, 0.42)] };
  let t = arriba(i0.fin + 0.25);
  // Dueño 15/12/2026 (noche): todo sobre el dato oficial, nada de la guía. BA Data, «Espacios culturales» (archivo del
  // 04/10/2023): 311 salas de teatro; San Nicolás 42, Almagro 39, Balvanera 36, Palermo 33 (150 = 48 %), Villa Crespo 29.
  const t1 = t; const v1 = poner('16-desg3', t1 + 0.1);
  const desg = { t: t1, total: 311, titulo: 'DE LAS 311:', col: 20, p: 34, g: 10, partes: [
    { n: 150, label: 'EN 4 BARRIOS: 48 %', en: v1.w('ciento'), color: '#ff4a1c' },
    { n: 161, label: 'EN EL RESTO', en: v1.w('mitad'), color: '#ffffff' } ] };
  t = arriba(v1.fin + 0.3);
  const t2 = t; const v2 = poner('16-dato3', t2 + 0.1);
  const dato = { t: t2, lineas: [{ t: '42 EN UN', en: v2.w('cuarenta') }, { t: 'BARRIO', en: v2.w('barrio') }], sello: { t: 'CORRIENTES', en: v2.w('calle') }, nombre: { t: 'SAN NICOLÁS', en: v2.w('San') },
    planos: [P('cor3.jpg', 0.5, PK, 0.9, 0.55), P('cor5.jpg', 0.5, PK, 0.9, 0.5)] };
  t = arriba(Math.max(v2.fin + 0.35, t2 + 6 * B));
  const t3 = t; const v3 = poner('16-otras3', t3 + 0.1);
  const lista = { t: t3, titulo: 'LE SIGUEN', nombres: [{ t: 'ALMAGRO', en: v3.w('Almagro'), chip: { t: '39 SALAS', en: v3.w('nueve') } }, { t: 'BALVANERA', en: v3.w('Balvanera'), chip: { t: '36 SALAS', en: v3.w('seis') } },
    { t: 'PALERMO', en: v3.w('Palermo'), chip: { t: '33 SALAS', en: v3.w('tres') } }, { t: 'VILLA CRESPO', en: v3.w('Villa'), chip: { t: '29 SALAS', en: v3.w('veintinueve') } }],
    planos: [P('cerv2.jpg', 0.5, RF, 0.4), P('rex2.jpg', 0.5, FL, 0.42), P('cor3.jpg', 0.5, PK, 0.9, 0.55)] };
  t = arriba(v3.fin + 0.3);
  const fT = t; const v4 = poner('16-fin', fT + 0.1);
  const fin = { t: fT, lineas: ['¿Y VOS,', 'CUÁNTOS', 'PISASTE?'], chip: null };
  const desde = arriba(Math.max(v4.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...mus, segs, palabras: pal, fuente: 'BA Data, Espacios culturales (311 salas de teatro, 04/10/2023) y turismo.buenosaires.gob.ar', icono: 'entrada', pieFoto: 'Fotos: ', gancho, desg, dato, lista, fin,
    web: { voz: '', desde, lineas: ['Más datos así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
// 17/12/2026, 18:30: los jacarandás. Todo sobre el dato oficial (Gobierno de la Ciudad, Dirección General de Arbolado,
// nota de floración de diciembre de 2026): más de 19 mil, más de 14 mil en veredas y más de 5 mil en plazas y parques,
// 4.º árbol del espacio público, árbol distintivo desde 2015; comunas con más: 13, 1, 14 y 12.
const armarN17 = (red: string, zonaAbajo: number, cola: number, mus = MUS_PAFRO): CorteN => {
  const B = mus.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = nj(k); segs.push({ src: 'n-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((p) => limpia(p.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src: 'p17/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const RA = 'Raul Antonio Alvarez, CC BY-SA 2.0', TE = 'tercerojista, CC BY 2.0', RF = 'Roberto Fiadone, CC BY-SA 3.0', BN = 'Banfield, CC BY-SA 2.5 AR', BM = 'Beatrice Murch, CC BY 2.0';
  const i0 = poner('17-intro', 0.02);
  const gancho = { numero: 19, mas: true, arriba: 'BUENOS AIRES', tFin: i0.w('mil'), abajo: { t: 'MIL JACARANDÁS', en: i0.w('jacarandás') }, chip: { t: 'SEGÚN LA CIUDAD', en: i0.w('Ciudad') },
    planos: [P('jac2.jpg', 0.5, TE, 0.45), P('jac1.jpg', 0.35, RA, 0.45), P('jac4.jpg', 0.45, BN, 0.4)] };
  let t = arriba(i0.fin + 0.25);
  const t1 = t; const v1 = poner('17-desg', t1 + 0.1);
  const desg = { t: t1, total: 19, titulo: 'CADA PUNTO: MIL', col: 5, p: 110, g: 26, partes: [
    { n: 14, label: 'MIL EN VEREDAS', en: v1.w('catorce'), color: '#8f6fd6' },
    { n: 5, label: 'MIL EN PLAZAS Y PARQUES', en: v1.w('cinco'), color: '#ffffff' } ] };
  t = arriba(v1.fin + 0.3);
  const t2 = t; const v2 = poner('17-dato', t2 + 0.1);
  const dato = { t: t2, lineas: [{ t: 'EL 4.º', en: v2.w('cuarto') }, { t: 'ÁRBOL', en: v2.w('árbol') }], sello: { t: 'DE LA CALLE', en: v2.w('calle') }, nombre: { t: 'DISTINTIVO', en: v2.w('distintivo') },
    planos: [P('jac1.jpg', 0.3, RA, 0.5), P('jac3.jpg', 0.4, RF, 0.45)] };
  t = arriba(Math.max(v2.fin + 0.35, t2 + 6 * B));
  const t3 = t; const v3 = poner('17-otras', t3 + 0.1);
  const lista = { t: t3, titulo: 'DÓNDE MÁS', nombres: [{ t: 'BELGRANO Y NÚÑEZ', en: v3.w('Belgrano'), chip: { t: 'COMUNA 13', en: v3.w('Núñez') } }, { t: 'EL CENTRO', en: v3.w('el'), chip: { t: 'COMUNA 1', en: v3.w('centro') } },
    { t: 'PALERMO', en: v3.w('Palermo'), chip: { t: 'COMUNA 14', en: v3.w('Palermo') } }, { t: 'VILLA URQUIZA', en: v3.w('Villa'), chip: { t: 'COMUNA 12', en: v3.w('Urquiza') } }],
    planos: [P('jac5.jpg', 0.5, BM, 0.45, 0.3), P('jac2.jpg', 0.6, TE, 0.4), P('jac4.jpg', 0.5, BN, 0.4)] };
  t = arriba(v3.fin + 0.3);
  const fT = t; const v4 = poner('17-fin', fT + 0.1);
  const fin = { t: fT, lineas: ['¿Y VOS,', 'EN QUÉ CALLE', 'LOS VISTE?'], chip: null };
  const desde = arriba(Math.max(v4.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...mus, segs, palabras: pal, fuente: 'Gobierno de la Ciudad, Dirección General de Arbolado (floración de diciembre de 2026)', icono: 'flor', pieFoto: 'Fotos: ', gancho, desg, dato, lista, fin,
    web: { voz: '', desde, lineas: ['Más datos así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
const numeros: CorteN[] = [
  armarN17('jacaranda17-instagram', 260, 1.3),
  armarN16('teatros16-instagram', 260, 1.3),
  armarN('numeros-instagram', 260, 1.3),
  armarN('numeros-tiktok', 300, 0.8),
  armarN('numeros-youtube', 220, 1.0),
];

import { EscapadaSinAuto, type CorteE, type Parada } from './Escapada';
const ej = (n: string): Palabra[] => require('../public/e-' + n + '.json');
const MUS_E = { musica: 'pix-road-584375.mp3', musicaDesde: 2.305, beat: 60 / 120 };
const armarE = (red: string, zonaAbajo: number, cola: number): CorteE => {
  const mus = MUS_E; const B = mus.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = ej(k); segs.push({ src: 'e-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((q) => limpia(q.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const MI = 'Miguel, CC BY-SA 2.0', FF = 'Ffrey, CC BY-SA 3.0', LK = 'Leandro Kibisz, CC BY-SA 2.5', MG = 'Miguel A Germann, CC BY-SA 4.0';
  const i0 = poner('intro', 0.02);
  const gancho = { tema: '¿SABÍAS QUE…?', lineas: [{ t: 'DESDE RETIRO', en: 0 }, { t: 'LLEGÁS EN TREN', en: i0.w('llegás') }], tSello: i0.w('1615'), sello: ['PUEBLO', 'DE 1615'], desde: 'RETIRO',
    planos: [P('e-vias2.jpg', 0.5, MI), P('e-est2.jpg', 0.5, FF), P('e-vias.jpg', 0.5, MI)] };
  let t = arriba(i0.fin + 0.25);
  const tR = t; const vr = poner('reveal', tR + 0.1);
  const reveal = { t: tR, nombre: 'BARADERO', tNombre: vr.w('Baradero'), km: { t: '150 KM', en: vr.w('ciento') }, planes: { t: '3 PLANES PARA HACER', en: vr.w('tres') }, planos: [P('e-puente.jpg', 0.5, MI), P('e-est1.jpg', 0.5, FF)] };
  t = arriba(Math.max(vr.fin + 0.35, tR + 6 * B));
  const paradas: Parada[] = [];
  const parada = (k: string, titulo: string[], wT: string, chips: [string, string][], planos: any[], resumen: string) => {
    const v = poner(k, t + 0.1);
    const p: Parada = { t, titulo, tTitulo: v.w(wT), chips: chips.map(([tx, w]) => ({ t: tx, en: v.w(w) })), planos, resumen };
    t = arriba(Math.max(v.fin + 0.35, t + 7 * B)); return p; };
  paradas.push(parada('uno', ['PARQUE', 'DEL ESTE'], 'Parque', [['RESERVA NATURAL', 'reserva'], ['CAMINAR', 'caminar'], ['MIRAR AVES', 'aves']], [P('e-reserva.jpg', 0.3, MG, 0.26, 0.1), P('e-reserva.jpg', 0.75, MG, 0.26, 0.1)], 'RESERVA PARQUE DEL ESTE'));
  paradas.push(parada('dos', ['EL', 'RÍO'], 'río', [['PARADORES', 'paradores'], ['PLAYAS TRANQUILAS', 'playas']], [P('e-rio.jpg', 0.4, LK), P('e-orilla.jpg', 0.5, MI)], 'EL RÍO'));
  paradas.push(parada('tres', ['EL', 'CENTRO'], 'centro', [['1856', '1856'], ['10 FAMILIAS SUIZAS', 'diez']], [P('e-plaza.jpg', 0.5, MI), P('e-suiza.jpg', 0.5, MI)], 'EL CENTRO'));
  const tT = t; const vt = poner('tip', tT + 0.1);
  const tip = { t: tT, lineas: [{ t: 'MIRÁ EL HORARIO', en: vt.w('mirá') }, { t: 'DE LA VUELTA', en: vt.w('vuelta') }], tVuelta: vt.w('vuelta'), planos: [P('e-est1.jpg', 0.5, FF), P('e-vias2.jpg', 0.5, MI)] };
  t = arriba(Math.max(vt.fin + 0.35, tT + 6 * B));
  const fT = t; const vf = poner('fin', fT + 0.1);
  const desde = arriba(Math.max(vf.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...mus, segs, palabras: pal, fuente: 'Trenes Argentinos y Turismo de Baradero', gancho, reveal, paradas, tip,
    fin: { t: fT, lineas: ['GUARDALO PARA', 'EL PRÓXIMO FINDE'] }, web: { voz: '', desde, lineas: ['Más escapadas,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
// 17/12/2026, 08:00: La Plata en tren desde Constitución (línea Roca). Fuentes: es.wikipedia.org/wiki/La_Plata (fundada el 19/11/1882,
// ciudad planificada), es.wikipedia.org/wiki/Línea_General_Roca (unos 70 minutos), Catedral de La Plata (torres de 112 m, neogótica),
// Museo de La Plata (fundado en 1884, Paseo del Bosque), Casa Curutchet (Le Corbusier, Patrimonio Mundial UNESCO 2016), turismo.laplata.gob.ar.
const armarE17 = (red: string, zonaAbajo: number, cola: number): CorteE => {
  const mus = MUS_E; const B = mus.beat;
  const arriba = (t: number) => Math.ceil(t / B - 1e-6) * B;
  const segs: { src: string; at: number }[] = []; const pal: Palabra[] = [];
  const poner = (k: string, at: number) => { const v = ej(k); segs.push({ src: 'e-' + k + '.mp3', at }); v.forEach((x) => pal.push({ ...x, t: x.t + at })); const e = v[v.length - 1];
    return { at, fin: at + e.t + e.d, w: (n: string) => { const x = v.find((q) => limpia(q.w) === limpia(n)); if (!x) throw new Error('falta ' + n + ' en ' + k); return at + x.t; } }; };
  const P = (src: string, x: number, credito: string, w = 0.42, y = 0.5) => ({ src: 'p17/' + src, a: { x, y, w }, b: { x: x + 0.03, y, w: w * 0.86 }, credito });
  const FK = 'Falk2, CC BY-SA 4.0', FK3 = 'Falk2, CC BY-SA 3.0', BW = 'BugWarp, CC BY 3.0', WT = 'Wmtribe2015, CC BY-SA 4.0', NC = 'Nicocuervo95, CC BY-SA 4.0',
    PM = 'Pequeño mar, CC BY-SA 4.0', GB = 'Graybarra, CC BY-SA 4.0', RF = 'Roberto Fiadone, CC BY-SA 4.0';
  const i0 = poner('17-intro', 0.02);
  const gancho = { tema: '¿SABÍAS QUE…?', lineas: [{ t: 'DESDE CONSTITUCIÓN', en: 0 }, { t: 'LLEGÁS EN TREN', en: i0.w('llegás') }], tSello: i0.w('1882'), sello: ['CIUDAD', 'DE 1882'], desde: 'CONSTITUCIÓN',
    planos: [P('lptr1.jpg', 0.42, FK, 0.4), P('lptr3.jpg', 0.58, BW, 0.36), P('lptr5.jpg', 0.5, WT, 0.4)] };
  let t = arriba(i0.fin + 0.25);
  const tR = t; const vr = poner('17-reveal', tR + 0.1);
  const reveal = { t: tR, nombre: 'LA PLATA', tNombre: vr.w('Plata'), km: { t: '1 H Y PICO EN TREN', en: vr.w('hora') }, planes: { t: '3 PLANES PARA HACER', en: vr.w('tres') }, planos: [P('lpcat2.jpg', 0.5, PM, 0.5, 0.45), P('lptr2.jpg', 0.68, FK3, 0.36)] };
  t = arriba(Math.max(vr.fin + 0.35, tR + 6 * B));
  const paradas: Parada[] = [];
  const parada = (k: string, titulo: string[], wT: string, chips: [string, string][], planos: any[], resumen: string) => {
    const v = poner(k, t + 0.1);
    const p: Parada = { t, titulo, tTitulo: v.w(wT), chips: chips.map(([tx, w]) => ({ t: tx, en: v.w(w) })), planos, resumen };
    t = arriba(Math.max(v.fin + 0.35, t + 7 * B)); return p; };
  paradas.push(parada('17-uno', ['LA', 'CATEDRAL'], 'Catedral', [['NEOGÓTICA', 'neogótica'], ['TORRES DE 112 M', 'ciento']], [P('lpcat2.jpg', 0.5, PM, 0.45, 0.4), P('lpcat.jpg', 0.5, NC, 0.3, 0.35)], 'LA CATEDRAL'));
  paradas.push(parada('17-dos', ['EL', 'MUSEO'], 'Museo', [['DESDE 1884', '1884'], ['EN EL BOSQUE', 'Bosque'], ['DINOSAURIOS', 'dinosaurios']], [P('lptit.jpg', 0.55, GB, 0.34, 0.5), P('lptit.jpg', 0.72, GB, 0.24, 0.45)], 'EL MUSEO'));
  paradas.push(parada('17-tres', ['CASA', 'CURUTCHET'], 'Casa', [['LE CORBUSIER', 'Corbusier'], ['UNESCO 2016', '2016']], [P('lpcu4.jpg', 0.45, RF, 0.4), P('lpcu5.jpg', 0.5, RF, 0.36)], 'CASA CURUTCHET'));
  const tT = t; const vt = poner('17-tip', tT + 0.1);
  const tip = { t: tT, lineas: [{ t: 'MIRÁ EL HORARIO', en: vt.w('mirá') }, { t: 'DE LA VUELTA', en: vt.w('vuelta') }], tVuelta: vt.w('vuelta'), planos: [P('lptr2.jpg', 0.6, FK3, 0.36), P('lptr1.jpg', 0.5, FK, 0.4)] };
  t = arriba(Math.max(vt.fin + 0.35, tT + 6 * B));
  const fT = t; const vf = poner('17-fin', fT + 0.1);
  const desde = arriba(Math.max(vf.fin + 0.35, fT + 6 * B));
  const cv = gj('cierre'); segs.push({ src: 's-cierre.mp3', at: desde });
  let marca = desde;
  for (let i = 0; i < cv.length; i++) { const x = cv[i];
    if (x.w === 'chehagamos' && cv[i + 2]?.w.startsWith('com')) { const e = cv[i + 2]; marca = x.t + desde; pal.push({ w: 'chehagamos.com', t: x.t + desde, d: e.t + e.d - x.t }); i += 2; }
    else pal.push({ ...x, t: x.t + desde }); }
  const e = cv[cv.length - 1];
  return { red, zonaAbajo, ...mus, segs, palabras: pal, fuente: 'Wikipedia y Turismo de La Plata', gancho, reveal, paradas, tip,
    fin: { t: fT, lineas: ['GUARDALO PARA', 'EL PRÓXIMO FINDE'] }, web: { voz: '', desde, lineas: ['Más datos así,', 'en un toque'], marca }, fin2: desde + e.t + e.d + cola };
};
const escapada: CorteE[] = [
  armarE17('laplata17-instagram', 260, 1.3),
  armarE('escapada-instagram', 260, 1.3),
  armarE('escapada-tiktok', 300, 0.8),
  armarE('escapada-youtube', 220, 1.0),
];

import { MarcaManifiesto, T as TM, type CorteM } from './Marca';
const mkj = (n: string): Palabra[] => require('../public/j-' + n + '.json');
// Voz en tres tomas corridas (dueño 14/12: "la locución se rompe… no mantiene una línea discursiva"); la de funciones
// se corta solo en sus pausas naturales y cada tramo entra en el golpe de su escena
const armarM14 = (red: string, zonaAbajo: number, cola: number): CorteM => {
  const segs: { src: string; at: number }[] = []; const palabras: Palabra[] = []; const w: Record<string, number> = {};
  const poner = (k: string, at: number, nombres: string[]) => { const v = mkj(k); segs.push({ src: 'j-' + k + '.mp3', at });
    v.forEach((x, i) => { palabras.push({ ...x, t: x.t + at }); if (nombres[i]) w[nombres[i]] = x.t + at; }); return at + v[v.length - 1].t + v[v.length - 1].d; };
  const enGolpe = (k: string, b: number, nombres: string[]) => poner(k, TM(b) - mkj(k)[0].t, nombres);
  poner('a', 0.17, ['che', 'que', 'hacemos', 'hoy', 'en', 'buenos', 'aires', 'decime', 'con', 'quien', 'salis', 'y', 'te', 'tiro', 'tres', 'planes', 'al', 'toque', 'que2', 'hacer', 'y2', 'donde', 'comer', 'cerca']);
  enGolpe('b1', 21.5, ['toda', 'la', 'agenda', 'de', 'la2', 'ciudad', 'casi', 'mil', 'planes2', 'que3', 'se', 'actualizan']);
  enGolpe('b2', 32.5, ['todo', 'en2', 'un', 'mapa', 'cerca2', 'tuyo']);
  enGolpe('b3', 38, ['escapadas', 'para', 'el', 'finde']);
  poner('b4', TM(42) - (mkj('b4')[1].t), ['y3', 'juegos', 'para2', 'jugar', 'en3', 'la3', 'mesa']);
  const fin = poner('c', TM(47) - 0.1, ['sin', 'cuenta', 'y4', 'sin2', 'vueltas', 'che2', 'hagamos', 'entra', 'a', 'chehagamos', 'punto', 'com']);
  return { red, zonaAbajo, musica: 'pix-stylish-504589-c30.mp3', musicaDesde: 0.395, segs, palabras, w, fin2: fin + cola };
};
import { MarcaManifiestoH } from './MarcaH';
import { AlbusHoja } from './AlbusHoja';
import { conPotencia } from './Potencia';
const marcaH = armarM14('marca-youtube-h', 30, 1.2);
const marca14: CorteM[] = [
  armarM14('marca-instagram', 260, 1.4),
  armarM14('marca-tiktok', 300, 1.0),
  armarM14('marca-youtube', 220, 1.2),
];

// Pieza 2 del formato 14 (Escapadas): toma A corrida con «Escapate» en el drop (golpe 10), toma B desde el golpe 29,5
// y el cierre del manifiesto (toma j-c) con «Sin» en el golpe 57
import { MarcaEscapadas } from './Marca2';
import { DocEscapadas, DOC_FIN, DocMiniatura } from './Doc';
import { DocEscapadas2, DOC2_FIN } from './Doc2';
const mkk = (n: string): Palabra[] => require('../public/' + n + '.json');
const armarM14b = (red: string, zonaAbajo: number, cola: number): CorteM => {
  const segs: { src: string; at: number }[] = []; const palabras: Palabra[] = []; const w: Record<string, number> = {};
  const poner = (k: string, at: number, nombres: string[]) => { const v = mkk(k); segs.push({ src: k + '.mp3', at });
    v.forEach((x, i) => { palabras.push({ ...x, t: x.t + at }); if (nombres[i]) w[nombres[i]] = x.t + at; }); return at + v[v.length - 1].t + v[v.length - 1].d; };
  poner('k-a', TM(10) - mkk('k-a')[8].t, ['che', 'finde', 'largo', 'y', 'no', 'sabes', 'adonde', 'ir', 'escapate', 'de', 'buenos', 'aires', 'pueblos', 'lagunas', 'rios', 'y2', 'campo', 'a', 'menos', 'de2', 'cuatro', 'horas', 'en', 'auto']);
  poner('k-b', TM(29.5) - mkk('k-b')[0].t, ['tenes', 'mas', 'dias', 'en2', 'avion', 'montanas', 'glaciares', 'cataratas', 'y3', 'quebradas', 'de3', 'dos', 'a2', 'cuatro2', 'dias2', 'cada', 'escapada', 'te', 'dice', 'cuanto', 'tardas', 'y4', 'que', 'hacer']);
  const fin = poner('j-c', TM(57) - mkk('j-c')[0].t, ['sin', 'cuenta', 'y5', 'sin2', 'vueltas', 'che2', 'hagamos', 'entra', 'a3', 'chehagamos', 'punto', 'com']);
  return { red, zonaAbajo, musica: 'pix-stylish-504589-c30.mp3', musicaDesde: 0.395, segs, palabras, w, fin2: fin + cola };
};
// 16/12/2026, 22:00: comercial 3, la Agenda
import { MarcaAgenda } from './Marca3';
const armarM16 = (red: string, zonaAbajo: number, cola: number): CorteM => {
  const segs: { src: string; at: number }[] = []; const palabras: Palabra[] = []; const w: Record<string, number> = {};
  const poner = (k: string, at: number, nombres: string[]) => { const v = mkk(k); segs.push({ src: k + '.mp3', at });
    v.forEach((x, i) => { palabras.push({ ...x, t: x.t + at }); if (nombres[i]) w[nombres[i]] = x.t + at; }); return at + v[v.length - 1].t + v[v.length - 1].d; };
  poner('q-a', TM(12) - mkk('q-a')[11].t, ['che', 'que', 'hay', 'para', 'hacer', 'hoy', 'en', 'buenos', 'aires', 'abri', 'la', 'agenda', 'teatro', 'musica', 'en2', 'vivo', 'cine', 'ferias', 'y', 'planes', 'gratis']);
  poner('q-b', TM(24) - 0.1, ['elegi', 'el', 'dia', 'el2', 'finde', 'o', 'toca', 'gratis2', 'cada', 'plan', 'te', 'dice', 'donde', 'es', 'y2', 'de', 'donde2', 'sale', 'el3', 'dato', 'y3', 'se', 'actualiza', 'todos', 'los', 'dias']);
  const fin = poner('j-c', TM(47) - mkk('j-c')[0].t, ['sin', 'cuenta', 'y5', 'sin2', 'vueltas', 'che2', 'hagamos', 'entra', 'a3', 'chehagamos', 'punto', 'com']);
  return { red, zonaAbajo, musica: 'pix-stylish-504589-c30.mp3', musicaDesde: 0.395, segs, palabras, w, fin2: fin + cola };
};
const marca16: CorteM[] = [armarM16('marca3-instagram', 260, 1.4)];
// 17/12/2026, 22:00: comercial 4, el Mapa («mapa» cae en el drop, golpe 12)
import { MarcaMapa } from './Marca4';
const armarM17 = (red: string, zonaAbajo: number, cola: number): CorteM => {
  const segs: { src: string; at: number }[] = []; const palabras: Palabra[] = []; const w: Record<string, number> = {};
  const poner = (k: string, at: number, nombres: string[]) => { const v = mkk(k); segs.push({ src: k + '.mp3', at });
    v.forEach((x, i) => { palabras.push({ ...x, t: x.t + at }); if (nombres[i]) w[nombres[i]] = x.t + at; }); return at + v[v.length - 1].t + v[v.length - 1].d; };
  poner('mp-a', TM(12) - mkk('mp-a')[9].t, ['che', 'que', 'hay', 'para', 'hacer', 'cerca', 'tuyo', 'abri', 'el', 'mapa', 'de', 'buenos', 'aires', 'lugares', 'planes', 'de2', 'la', 'semana', 'y', 'escapadas']);
  poner('mp-b', TM(24) - 0.1, ['toca', 'cerca2', 'mio', 'yy', 'ves', 'lo', 'que2', 'tenes', 'a', 'unas', 'cuadras', 'filtra', 'por', 'comer', 'salir', 'o', 'aire', 'libre', 'y2', 'cada', 'punto', 'te', 'lleva', 'a2', 'su', 'ficha', 'con', 'como', 'llegar']);
  const fin = poner('j-c', TM(47) - mkk('j-c')[0].t, ['sin', 'cuenta', 'y5', 'sin2', 'vueltas', 'che2', 'hagamos', 'entra', 'a3', 'chehagamos', 'punto2', 'com']);
  return { red, zonaAbajo, musica: 'pix-stylish-504589-c30.mp3', musicaDesde: 0.395, segs, palabras, w, fin2: fin + cola };
};
// 16/12 (dueño: «Sí, corregilo»): la cortina arranca en el golpe 26 del tema para que su drop caiga en «mapa» (golpe 12)
const marca17: CorteM[] = [{ ...armarM17('marca4-instagram', 260, 1.4), musicaDesde: 0.395 + TM(26) }];
const marca14b: CorteM[] = [
  armarM14b('marca2-instagram', 260, 1.4),
  armarM14b('marca2-tiktok', 300, 1.0),
  armarM14b('marca2-youtube', 220, 1.2),
];

// Versiones 16:9 para YouTube de los comerciales 2, 3 y 4 (16/12/2026). La cortina arranca en el golpe 26 del tema:
// así el corte de bajo del tema (sus golpes 32 a 35) cae en la subida del video y su drop (golpe 36), en el drop del
// video (golpe 10 en Escapadas; 12 en Agenda y Mapa, donde la música entra en el golpe 2)
import { MarcaEscapadasH } from './MarcaH2';
import { MarcaAgendaH } from './MarcaH3';
import { MarcaMapaH } from './MarcaH4';
import { MiniaturaH } from './MiniaturasH';
const DESDE_H = 0.395 + TM(26);
const marcaH2: CorteM = { ...armarM14b('marca2-youtube-h', 30, 1.2), musicaDesde: DESDE_H };
const marcaH3: CorteM = { ...armarM16('marca3-youtube-h', 30, 1.2), musicaDesde: DESDE_H };
const marcaH4: CorteM = { ...armarM17('marca4-youtube-h', 30, 1.2), musicaDesde: DESDE_H };

export const Root: React.FC = () => (
  <>
      <Composition id="doc-miniatura" component={DocMiniatura} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="doc-escapadas2" component={DocEscapadas2} durationInFrames={Math.round(DOC2_FIN * 30)} fps={30} width={1920} height={1080} />
      <Composition id="doc-escapadas" component={DocEscapadas} durationInFrames={Math.round(DOC_FIN * 30)} fps={30} width={1920} height={1080} />
    {marca17.map((c) => (
      <Composition key={c.red} id={c.red} component={MarcaMapa as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30} width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {marca16.map((c) => (
      <Composition key={c.red} id={c.red} component={MarcaAgenda as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30} width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {marca14b.map((c) => (
      <Composition key={c.red} id={c.red} component={MarcaEscapadas as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {[[marcaH2, MarcaEscapadasH], [marcaH3, MarcaAgendaH], [marcaH4, MarcaMapaH]].map(([c, C]: any) => (
      <Composition key={c.red} id={c.red} component={C} durationInFrames={Math.round(c.fin2 * 30)} fps={30} width={1920} height={1080} defaultProps={{ c }} />
    ))}
    {['escapadas', 'agenda', 'mapa'].map((k) => <Composition key={k} id={'mini-h-' + k} component={MiniaturaH as any} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ cual: k }} />)}
    <Composition id="albus-hoja" component={AlbusHoja} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="marca-youtube-h" component={MarcaManifiestoH as any} durationInFrames={Math.round(marcaH.fin2 * 30)} fps={30} width={1920} height={1080} defaultProps={{ c: marcaH }} />
    {marca14.map((c) => (
      <Composition key={c.red} id={c.red} component={MarcaManifiesto as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {escapada.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.EscapadaSinAuto as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {numeros.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.CiudadNumeros as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {guia.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.GuiaSinSufrir as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {rincon.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.RinconNo as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {duelo.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.DueloAB as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {salida.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.Salida as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, m: mapaVC as unknown as MapaA }} />
    ))}
    {cielo2.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.CieloV2 as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {cielo.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.Cielo as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {cortes.map((c) => (
      <Composition key={c.red} id={c.red} component={Comercial2 as any} durationInFrames={Math.round(c.a.fin * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c, mapa }} />
    ))}
    {barrio.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.Barrio as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
        width={1080} height={1920} defaultProps={{ c }} />
    ))}
    {mito.map((c) => (
      <Composition key={c.red} id={c.red} component={POT.Mito as any} durationInFrames={Math.round(c.fin2 * 30)} fps={30}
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
