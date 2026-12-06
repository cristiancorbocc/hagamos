// Capa 4 del protocolo de curaduría (dueño, 06/12/2026): valida que una escapada quede a 4 horas o menos en auto
// desde el Obelisco antes de aprobarla. Coordenadas con Nominatim (un pedido por segundo, User-Agent propio) y ruta
// con OSRM (auto, sin tránsito). Clasifica en dos bandas: "dia" (menos de 2 h, ida y vuelta en el día) y "finde"
// (de 2 a 4 h). Más de 240 minutos: DESCARTADA. OSRM no calcula tren ni micro: ese tiempo sale del horario oficial
// de la empresa y se anota aparte.
// Uso: node scripts/escapada-ruta.mjs "Baradero, Buenos Aires" "Roque Pérez, Buenos Aires" ...
//      node scripts/escapada-ruta.mjs --coords -59.50,-33.81 "Nombre"   (si ya tenés lon,lat)
// Sale una tabla y, con --json, un JSON por línea. Código de salida 1 si alguna quedó descartada o sin ruta.

const OBELISCO = [-58.3816, -34.6037]; // lon, lat
const MAX_MIN = 240;
const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com; escapadas)', 'accept-language': 'es' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function banda(min) {
  if (min > MAX_MIN) return 'descartada';
  return min < 120 ? 'dia' : 'finde';
}

async function geocode(q) {
  const params = new URLSearchParams({ q, format: 'jsonv2', limit: '1', countrycodes: 'ar,uy' });
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: UA, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`Nominatim respondió ${r.status}`);
  const [hit] = await r.json();
  return hit ? { lon: Number(hit.lon), lat: Number(hit.lat), nombre: hit.display_name } : null;
}

async function ruta(lon, lat) {
  const url = `https://router.project-osrm.org/route/v1/driving/${OBELISCO.join(',')};${lon},${lat}?overview=false`;
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`OSRM respondió ${r.status}`);
  const j = await r.json();
  if (j.code !== 'Ok' || !j.routes?.[0]) throw new Error(`OSRM: ${j.code}`);
  return { km: Math.round(j.routes[0].distance / 1000), minutos: Math.round(j.routes[0].duration / 60) };
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const items = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') continue;
    if (args[i] === '--coords') {
      const [lon, lat] = args[i + 1].split(',').map(Number);
      items.push({ q: args[i + 2], lon, lat });
      i += 2;
    } else items.push({ q: args[i] });
  }
  if (!items.length) {
    console.error('Uso: node scripts/escapada-ruta.mjs "Lugar, Provincia" [...] [--json]');
    process.exit(2);
  }
  let fallas = 0;
  for (const [n, it] of items.entries()) {
    let out;
    try {
      let { lon, lat } = it;
      if (lon == null) {
        if (n > 0) await sleep(1100);
        const g = await geocode(it.q);
        if (!g) throw new Error('Nominatim sin resultado');
        ({ lon, lat } = g);
      }
      const { km, minutos } = await ruta(lon, lat);
      out = { lugar: it.q, lat: Number(lat.toFixed(5)), lon: Number(lon.toFixed(5)), km, minutos, banda: banda(minutos) };
    } catch (e) {
      out = { lugar: it.q, error: e instanceof Error ? e.message : String(e), banda: 'sin-ruta' };
    }
    if (out.banda === 'descartada' || out.banda === 'sin-ruta') fallas++;
    console.log(json ? JSON.stringify(out) : `${out.lugar} | ${out.km ?? '-'} km | ${out.minutos ?? '-'} min | ${out.banda}${out.error ? ` (${out.error})` : ''}${out.lat ? ` | ${out.lat}, ${out.lon}` : ''}`);
  }
  process.exit(fallas ? 1 : 0);
}

main();
