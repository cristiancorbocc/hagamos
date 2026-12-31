/** Placa final (dueño, 30/12/2026): con aire, una sola idea, sobre el atardecer del barrio. Sin «Che, hagamos.» repetido ni bloques blancos. */
const Cierre: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.cierre - 0.15; if (t < t0) return null;
  const w = en('cierre', 'chehagamos') - 0.15, url = 'chehagamos.com', n = Math.round(interpolate(t, [w + 0.1, w + 0.8], [0, url.length], clamp)), e = res(t, w, 14), f = t * FPS;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#ff9a4a,#ffe08c 70%)', clipPath: `circle(${ent(t, t0, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden' }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><circle cx={960} cy={640} r={330} fill="#ffeab0" opacity={0.75} /><rect y={905} width={1920} height={200} fill="#d9c9a4" /></svg>
      <Escenario ancho l="final" f={f} t={t} a={t0} k={t0} b={t0 + 5} z={0.805 + 0.004 * (t - t0)} cy={1010} dy={62} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 56, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: TIN, opacity: ent(t, t0 + 0.1) }}>Más planes en Recoleta</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 156, display: 'flex', justifyContent: 'center' }}><div style={{ width: 780, height: 122, borderRadius: 28, background: TIN, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})`, fontFamily: F, fontWeight: 900, fontSize: 80, letterSpacing: -3, color: '#fff' }}><span>{url.slice(0, Math.min(n, 10))}<span style={{ color: SOL }}>{n > 10 ? url.slice(10, n) : ''}</span></span></div></div>
    </AbsoluteFill>
  );
};
