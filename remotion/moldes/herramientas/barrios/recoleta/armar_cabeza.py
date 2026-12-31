import re
s=open('../youtube-05-palermo/partes/cabeza.tsx',encoding='utf8').read()
def cab(ini,fin,nuevo,incl=False):
    global s
    i=s.index(ini);j=s.index(fin,i)+(len(fin) if incl else 0);s=s[:i]+nuevo+s[j:]
def r(a,b):
    global s
    assert a in s,a[:80];s=s.replace(a,b)
cab('/**','import React',"""/**
 * Formato 15, n.º 6 — YouTube horizontal «Recoleta», capítulo 4 de «Buenos Aires, barrio por barrio».
 * Hilo conductor: la huerta de los frailes (se planta en 1732, en 1822 es cementerio) y un barrio que nació para estar lejos de todos.
 * Datos y fuentes: remotion/moldes/piezas/youtube-06-recoleta.md.
 */
""")
r("import { AperturaPalermo } from './AperturaPalermo';","import { AperturaRecoleta } from './AperturaRecoleta';")
cab("import { Agua, Vapor","import { albus2 }","""import { Agua, G, ROJO, AZUL, VERDE, CREMA } from './Boca';
import { Persona, Casa, CALLE, Farol } from './Dibujos';
import { Arboleda, Gente, Pasto } from './Palermo';
import { Barco, Boveda, Convento, Escenario, Flor, Fondo, Fraile, Huerta, ICONOS_RECOLETA, Palacio, Petalo, Pilar, Portico, Repollo } from './Recoleta';
""")
for k,v in {'donde':0.6,'h1':1.45,'h2':1.45,'h3':0.7,'h4':0.7,'h5':0.6}.items():
    s,n=re.subn(r"(\{ k: '"+k+r"', v: \w+, antes: )[\d.]+",r"\g<1>"+str(v),s);assert n==1,k
r('DOC5_FIN','DOC6_FIN')
cab('const VIAJES = [','];',"""const VIAJES = [
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1732, txt: 'LOS FRAILES', bg: TIN },
  { t: INICIO.h2 - 1.3, fin: INICIO.h2 + 0.3, de: 1732, a: 1822, txt: 'EL CEMENTERIO', bg: TIN },
  { t: en('h3', 'en') - 0.95, fin: en('h3', 'la', 2) - 0.1, de: 1822, a: 1871, txt: 'EL AÑO QUE CAMBIÓ TODO', bg: TIN },
  { t: en('h4', 'en') - 0.95, fin: en('h4', 'eva') - 0.1, de: 1871, a: 1952, txt: 'EVITA', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1976, a: 2026, txt: '5 PLANES', bg: NAR },
""")
cab('const CAP = [','] as const;',"""const CAP = [
  { k: 'p1', n: 1, nombre: 'EL CEMENTERIO', sub: 'LA CIUDAD EN MINIATURA', w: 'cementerio' },
  { k: 'p2', n: 2, nombre: 'BELLAS ARTES', sub: 'MUSEO NACIONAL', w: 'museo' },
  { k: 'p3', n: 3, nombre: 'FLORALIS', sub: 'LA FLOR DE ACERO', w: 'floralis' },
  { k: 'p4', n: 4, nombre: 'EL ATENEO', sub: 'GRAND SPLENDID', w: 'el' },
  { k: 'p5', n: 5, nombre: 'LA BIELA', sub: 'BAR NOTABLE', w: 'la' },
""")
cab("const TOMAS: Toma[] = [","].sort(","""const TOMAS: Toma[] = [
  { t: 0, src: 'cc13', borrosa: true },
  T('h1', 'tambien', 'pi2', { borrosa: true }),
  T('h4', 'y', 'hd6', { borrosa: true }),
  { t: INICIO.h5 - 0.3, src: 'bn15', borrosa: true },
  { t: INICIO.p3 - 0.1, src: 'mb1', borrosa: true },
  T('p5', 'se', 'bi5', { borrosa: true }),
  T('p5', 'mesa', 'bi12', { borrosa: true }),
  T('h1', '1732', 'pi18', { foco: '50% 50%' }),
  T('h1', 'sigue', 'pi2', { foco: '50% 55%' }),
  T('h3', 'palacios', 'pa4', { foco: '50% 50%' }),
  T('h3', 'estilo', 'av2', { foco: '40% 45%' }),
  T('h3', 'diez', 'av2', { borrosa: true }),
  T('h3', 'adentro', 'cv14', { foco: '50% 55%' }),
  T('h3', 'esquinas', 'cv3', { foco: '50% 50%' }),
  T('h3', 'templos', 'cv15', { foco: '50% 45%' }),
  T('h3', 'lo', 'ae1', { foco: '50% 50%' }, 2),
  T('h4', 'pero', 'hm14', { foco: '50% 55%' }),
  T('h4', 'eva', 'hu2', { foco: '42% 42%', zoom: 1.5 }),
  T('h4', 'residencia', 'hu3', { foco: '55% 55%' }),
  T('h4', 'tres', 'hd6', { foco: '50% 60%' }),
  T('h4', 'llega', 'hm17', { foco: '50% 75%' }),
  T('h4', 'aca', 'hm10', { foco: '50% 30%' }),
  T('h5', 'residencia', 'hu8', { foco: '50% 45%' }),
  T('h5', 'demolieron', 'hu11', { foco: '50% 60%' }),
  T('h5', 'hoy', 'bn15', { foco: '50% 45%' }),
  T('h5', 'nacional', 'bn3', { foco: '60% 40%', zoom: 1.12 }),
  T('h5', 'convento', 'cc13', { foco: '50% 40%' }),
  T('h5', '1980', 'cc9', { foco: '45% 50%' }),
  T('h5', 'casa', 'hb4', { foco: '50% 50%' }),
  T('h5', 'agua', 'hb1', { foco: '50% 50%' }),
  T('h5', '1933', 'mb4', { foco: '50% 55%' }),
  T('p1', 'cementerio', 'me16', { foco: '50% 45%' }),
  T('p1', 'busca', 'hm7', { foco: '50% 50%' }),
  T('p1', 'pedi', 'ae2', { foco: '50% 50%' }),
  T('p1', 'calles', 'cv9', { foco: '45% 55%' }),
  T('p2', 'museo', 'mb2', { foco: '50% 45%' }),
  T('p2', 'van', 'mb2', { borrosa: true }),
  T('p2', 'tiene', 'mb1', { foco: '50% 50%' }),
  T('p4', 'el', 'at1', { foco: '50% 45%' }),
  T('p4', 'libreria', 'ai8', { foco: '50% 60%' }),
  T('p4', 'palcos', 'ai3', { foco: '50% 50%' }),
  T('p4', 'telon', 'ai11', { foco: '50% 45%' }),
  T('p4', 'cupula', 'ai7', { foco: '50% 50%' }),
  T('p4', 'escenario', 'ai6', { foco: '50% 45%', zoom: 1.25 }),
  T('p5', 'la', 'bi10', { foco: '50% 70%' }),
  T('p5', 'bar', 'bi5', { foco: '45% 70%' }),
  T('p5', 'adentro', 'bi12', { foco: '50% 45%' }),
  { t: finBloque('p5') + 0.35, src: 'bi13', borrosa: true },
""")
cab("const NUMS: Num[] = [","];","""const NUMS: Num[] = [
  N('h5', '1980', { valor: 1980, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'der', ano: true, dur: 1.5 }),
  N('h5', '1933', { valor: 1933, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.5 }),
""")
cab("  ...L('h2', [['domingo'","];","""  ...L('h5', [['cuartel', 'CUARTEL'], ['hospital', 'HOSPITAL'], ['asilo', 'ASILO']], en('h5', 'desde') - 0.1),
""")
cab("const SELLOS:","];","""const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('h1', 'sigue')), txt: 'SIGUE EN PIE', fin: en('h1', 'tambien') - 0.4, bg: SOL, fg: TIN },
  { t: alPulso(en('h3', 'frances')), txt: 'ESTILO FRANCÉS', fin: en('h3', 'diez') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h3', 'ciudad')), txt: 'UNA CIUDAD EN MINIATURA', fin: finBloque('h3') + 0.45, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'visitada')), txt: 'LA MÁS VISITADA', fin: en('h4', 'en') - 1.0, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'residencia')), txt: 'RESIDENCIA PRESIDENCIAL', fin: en('h4', 'tres') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h4', 'golpe')), txt: 'GOLPE DE ESTADO', fin: en('h4', 'y', 1) - 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'demolieron')), txt: 'LA DEMOLIERON', fin: en('h5', 'hoy') - 0.1, bg: NAR, fg: TIN },
  { t: alPulso(en('h5', 'biblioteca')), txt: 'BIBLIOTECA NACIONAL', fin: en('h5', 'convento') - 0.2, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'cultural')) - 0.1, txt: 'CENTRO CULTURAL RECOLETA', fin: en('h5', 'casa') - 0.3, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'bombas')), txt: 'LA CASA DE BOMBAS', fin: en('h5', 'agua') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'bellas')), txt: 'MUSEO DE BELLAS ARTES', fin: en('h5', 'ahora') - 0.2, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'duarte')), txt: 'BÓVEDA DUARTE', fin: en('p1', 'pedi') - 0.3, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p1', 'plano')), txt: 'PEDÍ UN PLANO', fin: en('p1', 'calles') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'mayor')), txt: 'LA MAYOR DE ARTE ARGENTINO', fin: finBloque('p2') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p4', 'cupula')), txt: 'LA CÚPULA PINTADA', fin: en('p4', 'escenario') - 0.2, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p4', 'cafe')) - 0.2, txt: 'CAFÉ EN EL ESCENARIO', fin: finBloque('p4') + 0.4, bg: SOL, fg: TIN },
""")
cab("const Apertura: React.FC","));\n","""const Apertura: React.FC<{ t: number }> = ({ t }) => (t > INICIO.donde + 0.25 ? null : (
  <AperturaRecoleta t={t} nombre="RECOLETA" capitulo={4} T={{ flor: en('intro', 'flor'), frailes: en('intro', 'pero'), huerta: en('intro', 'frailes'), cementerio: en('intro', 'cementerio'), vecinos: en('intro', 'vecinos'), hasta: en('intro', 'hoy'),
    titulo: en('intro', 'esto'), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
""",False)
cab("  const txt = plan ?","  return (\n","  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 1.3 ? '1732' : t < en('h3', 'en') - 0.95 ? '1822' : t < en('h3', 'diez') - 0.1 ? '1871' : t < INICIO.h4 - 0.1 ? '1881' : t < en('h4', 'en') - 0.95 ? 'HOY' : t < en('h4', 'tres') - 0.1 ? '1952' : t < en('h4', 'lo') - 0.1 ? '1955' : t < en('h4', 'en', 6) - 0.1 ? '1957' : t < en('h4', 'y', 3) - 0.1 ? '1971' : '1976';\n")
r("t < INICIO.h1 + 0.35 || (t > en('h5', 'ahora') - 0.1 && t < INICIO.p1)","t < INICIO.h1 + 0.35 || (t > INICIO.h5 - 0.2 && t < INICIO.p1)")
r('>PALERMO</span>','>RECOLETA</span>')
i=s.index("/** Remate: qué plan");s=s[:i]
open('partes/cabeza.tsx','w',encoding='utf8',newline='\n').write(s+open('partes/remate.tsx',encoding='utf8').read())
