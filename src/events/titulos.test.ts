import { describe, expect, it } from 'vitest';
import { completarTitulo, sinGritos } from './titulos';

describe('títulos sin gritos', () => {
  it.each([
    ['24.12 WASABI FEST en CHIVILCOY', '24.12 Wasabi Fest en Chivilcoy'],
    ['BEBOP R&B COLLECTIVE', 'Bebop R&B Collective'],
    ['EL CLUB DE LA SERPIENTE - OASIS, CABA', 'El Club de la Serpiente - Oasis, CABA'],
    ['FIESTA FOREVER 90s – Edición LA ISLA DEL SOL', 'Fiesta Forever 90s – Edición La Isla del Sol'],
    ['2GTHR Pres: ELI NISSAN, KEVIN DI SERNA', '2GTHR Pres: Eli Nissan, Kevin Di Serna'],
    ['O´CONNOR & DARLO TODO', 'O´Connor & Darlo Todo'],
    ['SELF-TITLED SUNSET FESTIVAL en Niceto Bar', 'Self-Titled Sunset Festival en Niceto Bar'],
    ['ROCKY IV EN CONCIERTO', 'Rocky IV en Concierto'],
    ['Fiesta BRESH en Palermo', 'Fiesta BRESH en Palermo'],
    ['FIBA', 'FIBA'],
  ])('%s → %s', (raw, ok) => expect(sinGritos(raw)).toBe(ok));
});

describe('títulos cortos', () => {
  const e = { title: 'Rip', category: 'Música', venue: 'Strummer Bar', description: '' };
  it.each([
    [{}, 'Rip: música en Strummer Bar'],
    [{ title: '22/12', category: 'Fiesta', venue: 'LA YERRA' }, 'Fiesta en La Yerra'],
    [{ title: 'LS83', category: 'Cine', venue: 'Malba Cine' }, 'LS83 en Malba Cine'],
    [{ title: 'MIJU', category: 'Infantil', venue: 'MIJU' }, 'MIJU: plan para chicos'],
    [{ title: '45 y 15', venue: 'Espacio Riobamba', description: 'Milonga para bailar tango.' }, '45 y 15: milonga en Espacio Riobamba'],
    [{ venue: 'Aráoz 2424' }, 'Rip: música'],
    [{ title: '22/12', venue: '' }, '22/12'],
    [{ title: 'Esperando a Godot' }, 'Esperando a Godot'],
  ])('%o → %s', (cambio, ok) => expect(completarTitulo({ ...e, ...cambio })).toBe(ok));
});
