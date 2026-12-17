/* global document, window, MediaRecorder, requestAnimationFrame */
// Piezas de EJEMPLO para el media kit y la ficha de especificaciones (17/12/2026): una marca neutra ("Tu marca"),
// nunca la de un anunciante real. Dibuja con el Chromium de Playwright (sin ffmpeg):
//   - videos de 10 s grabados del canvas en MP4 H.264 (MediaRecorder), vertical 1080×1920 y horizontal 1920×1080;
//   - 3 cuadros de cada video (PNG) para mostrarlos en el PDF;
//   - placas de imagen (tarjeta, banner, banner ancho, logo, carrusel) para las capturas de los espacios.
// Uso: node scripts/publicidad/ejemplos.mjs [carpeta-imagenes] [carpeta-videos]. Los cuadros que usa el PDF se copian
// en JPG a scripts/publicidad/capturas/ (junto con las capturas de los espacios, hechas con estas placas).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [dirImg = 'reports/publicidad-ejemplo', dirVideo = 'public/publicidad'] = process.argv.slice(2);
mkdirSync(dirImg, { recursive: true });
mkdirSync(dirVideo, { recursive: true });
// La fuente va embebida: desde una página en blanco el navegador no deja leer archivos locales.
const FUENTE = `data:font/woff2;base64,${readFileSync('src/assets/fonts/archivo-latin-800.woff2').toString('base64')}`;
const FONDO = '#1e2733';
const ACENTO = '#ffc542';

const html = `<html><head><style>@font-face{font-family:A;src:url(${FUENTE});font-weight:800}*{margin:0}body{background:#000}</style></head><body><canvas id="c"></canvas></body></html>`;

/** Dibuja el cuadro del tiempo t (segundos) en un canvas. Se ejecuta en el navegador. */
const DIBUJO = `
window.dibujar = (ctx, W, H, t, FONDO, ACENTO) => {
  const v = W < H; const u = Math.min(W, H) / 1080;
  const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
  ctx.fillStyle = FONDO; ctx.fillRect(0, 0, W, H);
  // Formas de fondo que se mueven despacio
  for (let i = 0; i < 6; i++) {
    const x = (W * (0.15 + 0.17 * i) + Math.sin(t * 0.6 + i) * 60 * u);
    const y = (H * (0.18 + 0.12 * ((i * 7) % 6)) + Math.cos(t * 0.5 + i * 2) * 80 * u);
    ctx.globalAlpha = 0.10; ctx.fillStyle = ACENTO;
    ctx.beginPath(); ctx.arc(x, y, (90 + 30 * i) * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const escenas = [
    [0, 3.4, 'Tu marca', 'en la guía de planes de BA'],
    [3.4, 6.8, 'Tu producto', 'en movimiento'],
    [6.8, 10.1, 'Hasta 15 segundos', 'sin sonido, con subtítulos'],
  ];
  const tam = (v ? 128 : 112) * u; const tam2 = (v ? 64 : 56) * u;
  const x0 = (v ? 90 : 140) * u; const yc = v ? H * 0.46 : H * 0.48;
  for (const [a, b, t1, t2] of escenas) {
    if (t < a || t >= b) continue;
    const ent = ease((t - a) / 0.6); const sal = 1 - ease((t - (b - 0.45)) / 0.45);
    const al = Math.min(ent, sal);
    ctx.globalAlpha = al;
    // Achica el título si no entra en el ancho (el vertical es angosto).
    let tt = tam; ctx.font = '800 ' + tt + 'px A';
    while (ctx.measureText(t1).width > W - 2 * x0 && tt > 40) { tt -= 4; ctx.font = '800 ' + tt + 'px A'; }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t1, x0 - (1 - ent) * 80 * u, yc);
    ctx.fillStyle = ACENTO; ctx.font = '800 ' + tam2 + 'px A';
    ctx.fillText(t2, x0 - (1 - ent) * 140 * u, yc + tam * 0.95);
    ctx.globalAlpha = 1;
  }
  // Subtítulo abajo (como se ve sin sonido) y barra de progreso
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  const sub = t < 3.4 ? 'Así se vería tu video en Che, hagamos' : t < 6.8 ? 'Se reproduce solo cuando está en pantalla' : 'Cerrá con tu marca y tu link';
  ctx.font = '800 ' + (v ? 44 : 38) * u + 'px A';
  const w = ctx.measureText(sub).width + 60 * u;
  const ys = v ? H * 0.78 : H * 0.82;
  ctx.fillRect((W - w) / 2, ys - 58 * u, w, 84 * u);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(sub, W / 2, ys); ctx.textAlign = 'left';
  ctx.fillStyle = ACENTO; ctx.fillRect(0, H - 12 * u, W * Math.min(t / 10, 1), 12 * u);
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '800 ' + 34 * u + 'px A';
  ctx.fillText('EJEMPLO', x0, (v ? 150 : 110) * u);
};`;

const b = await chromium.launch();
const p = await b.newPage();
await p.setContent(html);
await p.addScriptTag({ content: DIBUJO });
await p.evaluate('document.fonts.load("800 40px A")');

for (const [nombre, W, H] of [['vertical', 1080, 1920], ['horizontal', 1920, 1080]]) {
  // Cuadros para el PDF
  for (const [i, t] of [[1, 1.6], [2, 5], [3, 8.4]]) {
    const png = await p.evaluate(
      ([W, H, t, F, A]) => {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        window.dibujar(c.getContext('2d'), W, H, t, F, A);
        return c.toDataURL('image/png').split(',')[1];
      },
      [W, H, t, FONDO, ACENTO],
    );
    writeFileSync(join(dirImg, `video-${nombre}-${i}.png`), Buffer.from(png, 'base64'));
  }
  // Video de 10 s, grabado en tiempo real del canvas
  const mp4 = await p.evaluate(
    async ([W, H, F, A]) => {
      const c = document.getElementById('c'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/mp4;codecs=avc1.640028', videoBitsPerSecond: 1_400_000 });
      const partes = [];
      rec.ondataavailable = (e) => partes.push(e.data);
      const fin = new Promise((r) => (rec.onstop = r));
      const t0 = performance.now();
      rec.start(250);
      await new Promise((listo) => {
        const paso = () => {
          const t = (performance.now() - t0) / 1000;
          window.dibujar(ctx, W, H, t, F, A);
          if (t < 10) requestAnimationFrame(paso);
          else listo();
        };
        paso();
      });
      rec.stop();
      await fin;
      const buf = await new Blob(partes, { type: 'video/mp4' }).arrayBuffer();
      let s = ''; const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(s);
    },
    [W, H, FONDO, ACENTO],
  );
  const ruta = join(dirVideo, `ejemplo-video-${nombre}.mp4`);
  writeFileSync(ruta, Buffer.from(mp4, 'base64'));
  console.log(ruta, Math.round(Buffer.from(mp4, 'base64').length / 1024), 'KB');
}

// Placas de imagen de ejemplo (para las capturas de los espacios)
const placa = (w, h, cuerpo) => `<html><head><style>@font-face{font-family:A;src:url(${FUENTE});font-weight:800}*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;font-family:A,sans-serif;font-weight:800;background:${FONDO};color:#fff;overflow:hidden;position:relative}
.a{color:${ACENTO}}.c{position:absolute;border-radius:50%;background:${ACENTO};opacity:.14}.e{position:absolute;font-size:${Math.round(Math.min(w, h) * 0.06)}px;opacity:.75;letter-spacing:.06em}</style></head><body>${cuerpo}</body></html>`;
const circ = (x, y, r) => `<div class="c" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px"></div>`;
const piezas = {
  tarjeta: [1200, 900, `${circ(700, 80, 420)}${circ(860, 520, 260)}<div class="e" style="left:80px;top:70px">EJEMPLO</div><div style="position:absolute;left:80px;top:300px;font-size:118px;line-height:1">Tu marca<br><span class="a">acá</span></div><div style="position:absolute;left:80px;bottom:80px;font-size:40px">Imagen 1200×900 · 4:3</div>`],
  banner: [640, 200, `${circ(470, -40, 220)}<div style="position:absolute;left:28px;top:44px;font-size:38px">Tu marca <span class="a">acá</span></div><div style="position:absolute;left:28px;bottom:36px;font-size:22px">Banner 640×200 (celular)</div>`],
  'banner-ancho': [1940, 500, `${circ(1450, -80, 600)}<div class="e" style="left:90px;top:60px">EJEMPLO</div><div style="position:absolute;left:90px;top:150px;font-size:120px">Tu marca <span class="a">acá</span></div><div style="position:absolute;left:90px;bottom:70px;font-size:50px">Banner ancho 1940×500 (compu)</div>`],
  logo: [400, 120, `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px">TU<span class="a">&nbsp;MARCA</span></div>`],
};
['Producto', 'Servicio', 'Promo'].forEach((t, i) => {
  piezas[`carrusel-${i + 1}`] = [1200, 900, `${circ(600 + i * 60, 100, 400)}<div class="e" style="left:80px;top:70px">EJEMPLO · ${i + 1} DE 3</div><div style="position:absolute;left:80px;bottom:110px;font-size:110px;line-height:1">${t}<br><span class="a">de tu marca</span></div>`];
});
for (const [n, [w, h, cuerpo]] of Object.entries(piezas)) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(placa(w, h, cuerpo));
  await p.evaluate('document.fonts.ready');
  await p.screenshot({ path: join(dirImg, `${n}.png`) });
}
await b.close();
console.log('placas:', Object.keys(piezas).length);
