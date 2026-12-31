import re
s=open('../youtube-05-palermo/partes/cola.tsx',encoding='utf8').read()
def cab(ini,fin,nuevo):
    global s
    i=s.index(ini);j=s.index(fin,i);s=s[:i]+nuevo+s[j:]
cab("  const escenas = [","  return (\n","""  const escenas = [INICIO.donde - 0.2, en('donde', 'y', 3), en('donde', 'viene'), en('donde', 'gente'), en('h1', 'los'), en('h1', 'tambien'), en('h2', 'y', 3), en('h2', 'los', 3), en('h2', 'fueron', 2), en('h2', 'y', 5), en('h3', 'para'), en('h3', 'las'), en('h3', 'le'), en('h3', 'y', 4), en('h3', 'y', 5), en('h4', 'cuerpo'), INICIO.h5, en('p3', 'en'), en('p3', 'los'), en('p3', 'y'), en('p3', 'hoy'), en('p5', 'se'), en('p5', 'mesa'), en('remate', 'unos'), en('remate', 'en', 2) - 0.3];
""")
cab("      {[en('donde', 'recoleta')","      {OPCIONES.flatMap","""      {[en('donde', 'retiro'), en('donde', 'palermo'), en('donde', 'rio')].map((x, i) => s(x - 0.08, 'pop.wav', 0.45, 'ub' + i))}
      {[en('h1', 'convento') - 0.35, en('h1', 'iglesia') - 0.35, en('h3', 'mudan') - 0.2].map((x, i) => s(x, 'subida.wav', 0.3, 'su' + i))}
      {s(en('h2', 'convirtieron'), 'golpe.wav', 0.6, 'cem')}{s(en('h2', 'nene') + 0.2, 'golpe.wav', 0.45, 'l1')}{s(en('h2', 'joven') + 0.2, 'golpe.wav', 0.45, 'l2')}{s(en('h2', 'vecinos') - 0.1, 'pop.wav', 0.55, 've')}
      {[0, 1, 2, 3].map((i) => s(en('h3', 'esas') - 0.1 + (i * (en('h3', 'adentro') - 0.5 - en('h3', 'esas'))) / 4, 'golpe.wav', 0.5, 'bo' + i))}
      {[en('h4', 'milan'), en('h4', '1971') + 1.3, en('h4', '1976')].map((x, i) => s(x - 0.1, 'pop.wav', 0.6, 'tv' + i))}
      {['van', 'rembrandt', 'goya'].map((w, i) => s(en('p2', w), 'golpe.wav', 0.5, 'cu' + i))}
      {s(en('p3', 'arranco') - 0.1, 'golpe.wav', 0.95, 'tor')}{s(en('p5', 'biela', 2) - 0.15, 'golpe.wav', 0.7, 'bie')}
      {[0, 0.12, 0.24].map((d, i) => s(en('h5', 'cambio') - 0.1 + d, 'pop.wav', 0.5, 'so' + i))}
""")
s=s.replace("{s(en('remate', 'hoy') - 0.1,","{s(en('remate', 'plantaron') - 0.1, 'pop.wav', 0.5, 'hu')}{s(en('remate', 'florecio') - 0.5, 'subida.wav', 0.4, 'fs')}{s(en('remate', 'florecio') - 0.1, 'golpe.wav', 0.75, 'fg')}{Array.from({ length: 14 }, (_, j) => s(en('remate', 'casi') + j * 0.14, 'tic.wav', 0.3, 'an' + j))}{s(en('remate', 'chacarita') - 0.1,")
cab("      <Ubicacion t={t} />","      <Ruta t={t} />","""      <Ubicacion t={t} /><Nombre t={t} />
      <Afueras t={t} /><Levantan t={t} /><HuertaE t={t} />
      <SeVan t={t} /><Transforma t={t} /><Primeros t={t} /><Miedo t={t} />
      <Cap1 t={t} /><Fiebre t={t} /><Mudan t={t} /><Alvear t={t} /><PorticoE t={t} /><Compiten t={t} /><Piramide t={t} />
      <Travesia t={t} /><Trabajo t={t} />
      <Cuadros t={t} /><FloralisE t={t} /><BielaE t={t} /><MesaE t={t} />
""")
s=s.replace('DOC5','DOC6').replace('DocPalermo','DocRecoleta')
i=s.index("/** Miniatura");s=s[:i]+"""/** Miniatura 1280×720: el baldío que todos querían cerrar. */
export const RecoletaMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#0f1534 0%,#7a5a6a 78%)', overflow: 'hidden' }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: 'absolute', inset: 0 }}><circle cx={1120} cy={110} r={62} fill="#f4ecd2" />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 211) % 1280} cy={(i * 67) % 330} r={2} fill="#fff" opacity={0.7} />)}<rect y={600} width={1280} height={200} fill="#3a3a2c" /><g transform="translate(1120 74) scale(0.66)"><g>{(['cupula', 'templo', 'piramide', 'gotica'] as const).map((k, i) => <Boveda key={k} x={-330 + i * 300} y={G - 20} tipo={k} s={1.12} />)}</g><rect x={-1165} y={G - 20} width={2330} height={400} fill="#6a6448" /><Gente seed="mi" n={7} x0={-500} x1={600} f={3} y={G + 160} brazo={0.95} s={1.35} /><g transform="translate(-40 480) rotate(-5)"><path d="M0,60 V330" stroke="#8a5a2b" strokeWidth={16} /><rect x={-240} y={-90} width={480} height={156} rx={10} fill="#fff6de" stroke={TIN} strokeWidth={9} /><text y={24} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={78} textLength={410} fill={ROJO}>¡CIERREN!</text></g></g></svg>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.97) 52%, rgba(18,18,18,0.72) 66%, rgba(18,18,18,0) 76%)' }} />
    <div style={{ position: 'absolute', left: 52, top: 44, fontFamily: F, fontWeight: 900 }}>
      <div style={{ display: 'inline-block', fontSize: 64, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>CAPÍTULO 4</div>
      <div style={{ marginTop: 34, fontSize: 90, lineHeight: 1.0, color: '#fff', letterSpacing: -5, textShadow: '0 6px 26px rgba(0,0,0,0.95), 0 0 12px rgba(0,0,0,0.8)' }}>¿POR QUÉ<br />QUERÍAN <span style={{ color: SOL }}>CERRAR</span><br />EL CEMENTERIO<br />DE LA RECOLETA?</div>
    </div>
  </AbsoluteFill>
);
"""
open('partes/cola.tsx','w',encoding='utf8',newline='\n').write(s)
