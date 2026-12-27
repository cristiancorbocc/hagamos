s=open('../youtube-04-la-boca/partes/cabeza.tsx',encoding='utf8').read()
def cab(ini,fin,nuevo,incl=False):
    global s
    i=s.index(ini);j=s.index(fin,i)+(len(fin) if incl else 0);s=s[:i]+nuevo+s[j:]
def r(a,b):
    global s
    assert a in s,a[:70];s=s.replace(a,b)
cab('/**','import React',"""/**
 * Formato 15, n.º 5 — YouTube horizontal «Palermo», capítulo 3 de «Buenos Aires, barrio por barrio».
 * Hilo conductor: el dormitorio de Rosas (se planta en 1838, vuelve en 1900) y la quinta de un solo hombre que terminó siendo de todos.
 * Datos y fuentes: remotion/moldes/piezas/youtube-05-palermo.md.
 */
""")
r("import { AperturaBoca } from './AperturaBoca';","import { AperturaPalermo } from './AperturaPalermo';")
cab("import { Chapa","import { albus2 }","""import { Agua, Vapor, G, ROJO, AZUL, VERDE, CREMA } from './Boca';
import { Persona, Casa } from './Dibujos';
import { Arboleda, BoteRemo, Cama, Caseron, Ecuestre, Escenario, Estatua, Explosion, Fondo, Gente, Obrero, Palmera, Pasto, Rosas, Sarmiento, Varado } from './Palermo';
import DOCE from './doce.json';
""")
for k,v in {'h1':1.45,'h2':1.45,'h3':1.45,'h4':0.7,'h5':1.45}.items():
    import re
    s,n=re.subn(r"(\{ k: '"+k+r"', v: \w+, antes: )[\d.]+",r"\g<1>"+str(v),s);assert n==1
r('DOC4_FIN','DOC5_FIN')
r("const TR = [0, INICIO.h4 - 0.25,","const TR = [0, INICIO.h3 - 0.25,")
cab('const VIAJES = [','];',"""const VIAJES = [
  { t: INICIO.h1 - 1.3, fin: INICIO.h1 + 0.35, de: 2026, a: 1838, txt: 'LA QUINTA', bg: TIN },
  { t: INICIO.h2 - 1.3, fin: INICIO.h2 + 0.3, de: 1838, a: 1852, txt: 'LA DERROTA', bg: TIN },
  { t: INICIO.h3 - 1.3, fin: INICIO.h3 + 0.05, de: 1852, a: 1899, txt: 'LA NOCHE DE LA DINAMITA', bg: TIN },
  { t: INICIO.h5 - 1.3, fin: INICIO.h5 + 0.05, de: 1899, a: 1901, txt: 'LA OTRA ORILLA DEL BARRIO', bg: TIN },
  { t: INICIO.p1 - 1.1, fin: INICIO.p1 - 0.02, de: 1901, a: 2026, txt: '5 PLANES', bg: NAR },
""")
cab('const CAP = [','] as const;',"""const CAP = [
  { k: 'p1', n: 1, nombre: 'EL ROSEDAL', sub: 'EN LOS BOSQUES DE PALERMO', w: 'rosedal' },
  { k: 'p2', n: 2, nombre: 'JARDÍN JAPONÉS', sub: 'PUENTES, CARPAS Y TÉ', w: 'jardin' },
  { k: 'p3', n: 3, nombre: 'PLANETARIO', sub: 'GALILEO GALILEI', w: 'planetario' },
  { k: 'p4', n: 4, nombre: 'MALBA', sub: 'ARTE LATINOAMERICANO', w: 'malba' },
  { k: 'p5', n: 5, nombre: 'PALERMO SOHO', sub: 'PLAZA SERRANO Y ALREDEDORES', w: 'palermo' },
""")
cab('const TOMAS: Toma[] = [','].sort(',"""const TOMAS: Toma[] = [
  { t: 0, src: 'ph11' },
  T('h2', 'el', 'js5', { foco: '50% 55%' }),
  T('h2', 'rosas', 'js18', { foco: '80% 30%', zoom: 1.2 }),
  T('h2', 'pierde', 'js5', { foco: '60% 60%', zoom: 1.35 }),
  T('h2', 'no', 'sm4', { foco: '50% 32%' }),
  T('h2', 'inaugura', 'ph3', { foco: '50% 40%' }),
  T('h2', '35', 'ph4', { foco: '50% 55%' }),
  T('h2', 'personas', 'ph2', { foco: '50% 50%' }),
  T('h2', 'sigue', 'pg9', { foco: '45% 45%' }),
  T('h3', 'para', 'ph13', { borrosa: true }),
  T('h4', 'lo', 'sm10', { foco: '50% 50%' }),
  T('h4', 'rodin', 'ro1', { foco: '50% 22%' }),
  T('h4', 'escultor', 'ro1', { foco: '50% 40%', zoom: 1.3 }),
  T('h4', 'y', 'ph13', { borrosa: true }, 3),
  T('h5', 'chico', 'bo24', { foco: '50% 32%' }),
  T('h5', 'es', 'bo33', { foco: '55% 40%' }, 2),
  T('h5', 'hoy', 'bo30', { foco: '50% 88%' }),
  T('h5', 'lleva', 'bo26', { foco: '50% 45%' }),
  T('h5', 'termina', 'bo31', { foco: '50% 50%' }),
  T('h5', 'plaza', 'pc3', { foco: '50% 55%' }),
  T('h5', 'julio', 'pc7', { foco: '50% 50%' }),
  T('p1', 'rosedal', 'pr10', { foco: '50% 45%' }),
  T('p1', '1914', 'ph7', { foco: '50% 45%', zoom: 1.12 }),
  T('p1', 'miles', 'pr8', { foco: '40% 75%' }),
  T('p1', 'puente', 'pl4', { foco: '15% 45%', zoom: 1.35 }),
  T('p1', 'lago', 'pl7', { foco: '60% 60%' }),
  T('p1', 'entrar', 'pr6', { foco: '50% 55%' }),
  T('p2', 'jardin', 'pj5', { foco: '40% 60%' }),
  T('p2', 'colectividad', 'jb5', { foco: '55% 45%' }),
  T('p2', 'visita', 'jb4', { foco: '50% 55%' }),
  T('p2', 'puentes', 'pj3', { foco: '30% 55%', zoom: 1.15 }),
  T('p2', 'casa', 'pj7', { foco: '55% 35%' }),
  T('p3', 'planetario', 'pp13', { foco: '50% 45%' }),
  T('p3', 'parece', 'pp11', { foco: '65% 45%', zoom: 1.12 }),
  T('p3', 'adentro', 'pp8', { foco: '50% 50%' }),
  T('p3', 'casi', 'pp12', { foco: '50% 55%' }),
  T('p3', 'meteoritos', 'pp17', { foco: '50% 45%' }),
  T('p4', 'malba', 'pm11', { foco: '50% 50%' }),
  T('p4', 'museo', 'pm7', { foco: '50% 45%' }),
  T('p4', 'coleccion', 'pm6', { foco: '50% 45%' }),
  T('p4', 'cine', 'pm2', { foco: '40% 50%' }),
  T('p5', 'palermo', 'ps11', { foco: '45% 50%' }),
  T('p5', 'plaza', 'pc5', { foco: '50% 55%' }),
  T('p5', 'fines', 'pc1', { foco: '40% 55%' }),
  T('p5', 'alrededor', 'ps13', { foco: '50% 55%' }),
  T('p5', 'murales', 'ps10', { foco: '50% 50%' }),
  T('p5', 'bares', 'pc3', { foco: '65% 55%', zoom: 1.2 }),
  { t: finBloque('p5') + 0.35, src: 'pl6', borrosa: true },
""")
cab('const NUMS: Num[] = [','];',"""const NUMS: Num[] = [
  N('h2', '1875', { valor: 1875, arriba: 'SE INAUGURA', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.7 }),
  N('h2', '35', { valor: 35000, arriba: 'FUERON', abajo: 'PERSONAS', bg: TIN, fg: '#fff', lado: 'der', dur: 1.9 }),
  N('p1', '1914', { valor: 1914, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.6 }),
  N('p2', '1967', { valor: 1967, arriba: 'DESDE', bg: PAPEL, fg: TIN, lado: 'izq', ano: true, dur: 1.5 }),
""")
cab('const LISTAS:','];',"""const LISTAS: { t: number; txt: string; fin: number }[] = [
  ...L('h2', [['domingo', 'DOMINGO FAUSTINO'], ['sarmiento', 'SARMIENTO']], en('h2', 'tiene') - 0.1),
  ...L('h5', [['jorge', 'JORGE LUIS'], ['borges', 'BORGES']], en('h5', 'hoy') - 0.1),
  ...L('p4', [['frida', 'FRIDA KAHLO'], ['xul', 'XUL SOLAR'], ['antonio', 'ANTONIO BERNI']], en('p4', 'cine') - 0.35),
""")
cab('const SELLOS:','\n];',"""const SELLOS: { t: number; txt: string; fin: number; bg: string; fg: string }[] = [
  { t: alPulso(en('h2', 'batalla')), txt: 'BATALLA DE CASEROS', fin: en('h2', 'y') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h2', 'sigue')), txt: 'SIGUE AHÍ', fin: finBloque('h2') + 0.15, bg: SOL, fg: TIN },
  { t: alPulso(en('h4', 'rodin')), txt: 'AUGUSTE RODIN', fin: en('h4', 'pero') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('h5', 'anos')), txt: 'CON SU HERMANA, 1908', fin: en('h5', 'escribe') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('h5', 'julio')), txt: 'PLAZA JULIO CORTÁZAR', fin: en('h5', 'y', 2) - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p1', 'gratis')) - 0.2, txt: 'ENTRADA GRATIS', fin: finBloque('p1') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p2', 'principe')), txt: 'LA VISITA DE AKIHITO', fin: en('p2', 'tiene') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p2', 'te')) - 0.2, txt: 'CASA DE TÉ', fin: finBloque('p2') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'nueve')), txt: 'CASI 9.000 ESTRELLAS', fin: en('p3', 'y') - 0.1, bg: SOL, fg: TIN },
  { t: alPulso(en('p3', 'verdad')) - 0.2, txt: 'METEORITOS DE VERDAD', fin: finBloque('p3') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p4', 'cine')), txt: 'CINE PROPIO', fin: finBloque('p4') + 0.35, bg: SOL, fg: TIN },
  { t: alPulso(en('p5', 'cortazar')), txt: 'O PLAZA CORTÁZAR', fin: en('p5', 'los') - 0.1, bg: TIN, fg: '#fff' },
  { t: alPulso(en('p5', 'feria')), txt: 'FERIA DE ARTISTAS', fin: en('p5', 'y') - 0.1, bg: SOL, fg: TIN },""")
cab('  <AperturaBoca','));',"""  <AperturaPalermo t={t} nombre="PALERMO" capitulo={3} T={{ rema: en('intro', 'donde', 2), noche: en('intro', 'noche'), quinta: en('intro', 'todo'), hombre: en('intro', 'solo'), caseron: en('intro', 'tenia'), barco: en('intro', 'barco'), hasta: en('intro', 'hasta'), dinamita: en('intro', 'dinamita'),
    titulo: en('intro', 'esto', 2), historia: en('intro', 'historia'), final: en('intro', 'final'), cinco: en('intro', 'cinco'), fin: INICIO.donde }} />
""")
cab("  const txt = plan ?",";\n","  const txt = plan ? `PLAN ${plan.n}/5` : t < INICIO.h2 - 1.3 ? '1838' : t < en('h2', 'y', 2) - 0.1 ? '1852' : t < INICIO.h3 - 1.3 ? '1875' : t < en('h4', 'en') - 0.1 ? '1899' : t < en('h4', 'pero') - 0.1 ? '1900' : t < en('h4', 'y', 3) - 0.1 ? '1985' : t < INICIO.h5 - 1.3 ? '1999' : 'BORGES'")
r('>LA BOCA</span>','>PALERMO</span>')
cab('const OPCIONES = [','];',"""const OPCIONES = [
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'rosedal', nombre: 'EL ROSEDAL', src: 'pl7' },
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'planetario', nombre: 'PLANETARIO', src: 'pp13' },
  { cond: '¿LLUEVE?', q: 'llueve', w: 'malba', nombre: 'MALBA', src: 'pm7' },
  { cond: '¿CON AMIGOS?', q: 'amigos', w: 'palermo', nombre: 'PALERMO SOHO', src: 'pc3' },
""")
r("fin = en('remate', 'cuando') - 0.15","fin = en('remate', 'una') - 0.15")
s=s[:s.index('/** Remate: medio pañuelo')]+"""/** Remate: la noche que quisieron borrarla → lo que quedó → la quinta de uno, el jardín de todos. */
const Final: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('remate', 'una') - 0.1), q = alPulso(en('remate', 'y') - 0.1), u = alPulso(en('remate', 'fue') - 0.1), h = alPulso(en('remate', 'hoy') - 0.1), f = t * FPS;
  if (t < a || t > INICIO.cierre + 0.2) return null;
  const txt = (top: number, s: number, c: React.ReactNode, t0: number) => <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: s, lineHeight: 0.98, letterSpacing: -s * 0.045, wordSpacing: s * 0.08, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.55)', transform: `scale(${1.25 - 0.25 * ent(t, t0, 0.35)})` }}>{c}</div>;
  return (
    <AbsoluteFill style={{ background: t < q ? 'linear-gradient(180deg,#0d1030,#6a3a4a)' : t < u ? 'linear-gradient(180deg,#4aa8dc,#fff0c4)' : t < h ? '#23182c' : 'linear-gradient(180deg,#ff8a3c,#ffdc7c 70%)', clipPath: `circle(${ent(t, a, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden' }}>
      {t < q && <><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform="translate(960 60)"><Arboleda seed="no" n={12} s={0.6} y={-20} /><Pasto c="#33472f" c2="#2a3c28" /><g opacity={1 - ent(t, en('remate', 'nada') - 0.35, 0.8)}><Caseron luz={0.9} /></g></g><rect width={1920} height={1080} fill="#0d1030" opacity={0.25} /></svg>{txt(120, 118, <>QUISIERON QUE<br />NO QUEDARA <span style={{ color: SOL }}>NADA</span></>, a)}</>}
      {t >= q && t < u && <><Escenario ancho l="final" f={f} t={t} a={q} k={q} b={u} z={1.04} cy={680} />{txt(90, 150, t < en('remate', 'arboles') - 0.1 ? 'Y QUEDÓ LO MEJOR' : t < en('remate', 'lago') - 0.1 ? 'LOS ÁRBOLES' : t < en('remate', 'puerta') - 0.1 ? 'EL LAGO' : 'LA PUERTA ABIERTA', t < en('remate', 'arboles') - 0.1 ? q : t < en('remate', 'lago') - 0.1 ? en('remate', 'arboles') - 0.1 : t < en('remate', 'puerta') - 0.1 ? en('remate', 'lago') - 0.1 : en('remate', 'puerta') - 0.1)}</>}
      {t >= u && t < h && <><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><g transform="translate(1330 130)"><g opacity={0.3}><Caseron s={0.85} /></g><Rosas x={0} y={G + 60} s={1.45} f={f} /></g></svg><div style={{ position: 'absolute', left: 120, top: 330, fontFamily: F, fontWeight: 900, fontSize: 120, lineHeight: 0.98, letterSpacing: -5, color: '#fff' }}>LA QUINTA<br />DE UN SOLO<br /><span style={{ color: SOL }}>HOMBRE</span></div></>}
      {t >= h && <><Escenario ancho l="final" f={f} t={t} a={h} k={h} b={h + 5} z={1 + 0.02 * (t - h)} cy={690} />{txt(70, 190, <span style={{ textShadow: `0 8px 0 ${NAR}, 0 20px 50px rgba(0,0,0,0.35)` }}>EL JARDÍN<br />DE TODOS</span>, h)}</>}
    </AbsoluteFill>
  );
};
"""
open('partes/cabeza.tsx','w',encoding='utf8',newline='\n').write(s)
c=open('../youtube-04-la-boca/partes/cola.tsx',encoding='utf8').read()
import re
i=c.index("  const escenas = [");j=c.index('\n',i);c=c[:i]+"  const escenas = [INICIO.donde - 0.2, en('donde', 'y', 2), en('donde', 'otra'), en('donde', 'discusion'), en('h1', 'juan'), en('h1', 'con'), en('h1', 'y', 4), en('h1', 'entonces'), en('h1', 'ah'), en('h2', 'y'), en('h2', 'tiene'), en('h2', 'como'), en('h2', 'ese'), en('h3', 'y'), en('h3', 'eligen'), en('h3', 'hay'), en('h3', 'muchos'), en('h3', 'y', 4), en('h4', 'en'), en('h4', 'pero'), en('h4', 'y', 3), en('h5', 'escribe'), en('p2', 'tiene'), en('remate', 'y'), en('remate', 'fue')];"+c[j:]
i=c.index("      {[en('donde', 'san')");j=c.index("      {OPCIONES.flatMap");c=c[:i]+"""      {[en('donde', 'recoleta'), en('donde', 'villa'), en('donde', 'colegiales'), en('donde', 'belgrano')].map((x, i) => s(x - 0.08, 'pop.wav', 0.45, 'ub' + i))}
      {Array.from({ length: 12 }, (_, i) => s(en('donde', 'entran') + i * 0.09, 'pop.wav', 0.3, 'st' + i))}
      {s(en('h1', 'caseron') - 0.1, 'golpe.wav', 0.6, 'cas')}
      {s(en('h1', 'tormenta') - 0.1, 'golpe.wav', 0.5, 'tor')}
      {s(en('h2', 'tres') - 0.05, 'golpe.wav', 0.7, 'tf')}
      {s(en('h3', '3') - 0.05, 'golpe.wav', 0.6, 'd3')}
      {[0, 0.12, 0.26].map((x, i) => s(en('h3', 'dinamita') - 0.1 + x, 'golpe.wav', 0.95, 'boom' + i))}{s(en('intro', 'dinamita') - 0.05, 'golpe.wav', 0.95, 'b1')}{s(en('intro', 'dinamita') + 0.1, 'golpe.wav', 0.8, 'b2')}
      {s(en('h4', 'sarmiento') - 0.05, 'golpe.wav', 0.85, 'est')}
      {s(en('h4', 'cimientos') - 0.05, 'sello.wav', 0.6, 'cim')}
"""+c[j:]
c=c.replace("en('remate', 'dejo') - 0.1","en('remate', 'hoy') - 0.1").replace('DocLaBoca','DocPalermo').replace('DOC4','DOC5').replace('DOC5_INFO','DOC5_INFO')
i=c.index('      <Ubicacion');j=c.index('      <Ruta');c=c[:i]+"      <Ubicacion t={t} /><Nombre t={t} />\n      <Bajos t={t} /><Quinta t={t} /><Estanque t={t} /><Barco t={t} /><Dormitorio t={t} />\n      <Exilio t={t} /><ParqueE t={t} /><Calendario t={t} /><Magnolia t={t} />\n      <Seguia t={t} /><Eligen t={t} /><Dinamita t={t} /><Ladrillo t={t} /><Asado t={t} />\n      <DormitorioB t={t} /><Monumento t={t} /><Excavan t={t} /><Vuelve t={t} />\n      <ArrabalE t={t} /><Libro t={t} /><Carpas t={t} />\n"+c[j:]
i=c.index('/** Miniatura');c=c[:i]+"""/** Miniatura 1280×720: la noche de la dinamita. */
export const PalermoMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#0d1030 0%,#7a3a4a 75%)', overflow: 'hidden' }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: 'absolute', inset: 0 }}><rect y={560} width={1280} height={200} fill="#3b5532" /><g transform="translate(850 130) scale(0.6)"><Arboleda seed="no" n={12} s={0.6} y={-20} /><Pasto c="#4a673d" c2="#3b5532" /><Caseron luz={0.9} cae={0.1} s={1.05} /><Explosion t={0.15} k={0} s={0.72} /><Gente seed="mi" n={9} x0={-560} x1={640} f={3} y={G + 150} brazo={0.9} s={1.05} /></g></svg>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.96) 24%, rgba(18,18,18,0.6) 46%, rgba(18,18,18,0) 64%)' }} />
    <div style={{ position: 'absolute', left: 52, top: 44, fontFamily: F, fontWeight: 900 }}>
      <div style={{ display: 'inline-block', fontSize: 64, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>PALERMO</div>
      <div style={{ marginTop: 16, fontSize: 138, lineHeight: 0.9, color: '#fff', letterSpacing: -7, textShadow: '0 6px 26px rgba(0,0,0,0.85)' }}>¿QUIÉN<br />VOLÓ<br />ESTA<br /><span style={{ color: SOL }}>CASA?</span></div>
    </div>
  </AbsoluteFill>
);
"""
open('partes/cola.tsx','w',encoding='utf8',newline='\n').write(c)
s=open('partes/cabeza.tsx',encoding='utf8').read();s=s.replace('letterSpacing: -10, whiteSpace','letterSpacing: -10, wordSpacing: 14, whiteSpace');open('partes/cabeza.tsx','w',encoding='utf8',newline='\n').write(s)
