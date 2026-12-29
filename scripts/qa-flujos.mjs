// Flujos de UX de punta a punta (dueño, 06/12/2026: "si hay que automatizar, avancemos").
// Lo que la revisión visual (qa-visual.mjs) no ve porque mira páginas sueltas: recorridos de una persona real en el
// celular. Cada flujo es una promesa del sitio; si se rompe, frena la publicación (CI) o avisa (robot de las 6:00).
//   1. Volver de una ficha trae los filtros y el mismo lugar de la lista.
//   2. Una búsqueda sin resultados nunca deja la pantalla vacía.
//   3. Lugares: "Limpiar filtros" en un toque.
//   4. Escapadas: el filtro queda en la dirección y sobrevive a entrar y volver.
//   5. Ficha de actividad: acciones en orden (Mandar al grupo → Cómo llegar → Ver fuente oficial).
//   6. Barra fija del celular: aparece lejos de los botones, se esconde cerca y nunca sale en la compu.
//   7. Grillas 100% con foto (exacta o de referencia), sin placas ni fotos repetidas en la misma pantalla.
//   8. Nada tocable de menos de 24 px en el celular (WCAG 2.5.8).
// Uso: npm run build && npm run qa:flujos   (o QA_BASE=https://www.chehagamos.com npm run qa:flujos)
/* global document, window, location -- partes que corren dentro del navegador (page.evaluate) */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = 'qa-capturas';
/** Puerto libre al azar: con uno fijo, otro `vite preview` abierto (de otra sesión) respondía con un sitio viejo. */
const PORT = await new Promise((resolve, reject) => {
  const srv = createServer();
  srv.once('error', reject);
  srv.listen(0, () => {
    const { port } = srv.address();
    srv.close(() => resolve(port));
  });
});
const MOBILE = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

async function startServer() {
  const proc = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://localhost:${PORT}/`)).ok) return proc;
    } catch {
      /* todavía arrancando */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error('No arrancó vite preview');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Sin scroll suave: la prueba lee la posición apenas se mueve. */
const scrollTo = (page, y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
const here = (page) => page.evaluate(() => location.pathname + location.search);
function check(cond, msg) {
  if (!cond) throw new Error(msg);
}

/** Espera a que la página ya esté en la mano de React (los botones responden). */
async function open(page, origin, path) {
  await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 45_000 });
  await wait(400);
}

const FLUJOS = [
  {
    id: 'primera-pantalla',
    nombre: 'Celular: planes a la vista en Agenda y Lugares, Mi lista sin vacío falso, textos y filas en su lugar (UX-02 a UX-08)',
    async run(page, origin) {
      // El HTML pre-armado no conoce lo guardado: nunca puede decir que no hay nada.
      const html = await (await page.request.get(`${origin}/guardadas`)).text();
      check(!html.includes('Todavía no guardaste'), 'el HTML de Mi lista dice que está vacía antes de leer lo guardado');

      for (const [path, sel] of [
        ['/agenda', '.agenda-results img'],
        ['/lugares', '.places .card-list img'],
      ]) {
        await open(page, origin, path);
        const caja = await page.locator(sel).first().boundingBox();
        const nav = await page.locator('.site-header nav').boundingBox();
        check(caja && nav && caja.y + 40 < nav.y, `${path}: el primer plan no se ve sin bajar (empieza en ${Math.round(caja?.y ?? -1)} px)`);
      }

      // Con chicos (24/12/2026): en la portada estaba recién en la quinta pantalla, y en Familia lo del finde, al final.
      await open(page, origin, '/');
      const alto = page.viewportSize().height;
      const chicos = await page.locator('main a[href="/familia"]').first().boundingBox();
      check(chicos && chicos.y < alto * 1.5, `portada: "¿Salís con chicos?" quedó muy abajo (${Math.round(chicos?.y ?? -1)} px)`);

      for (const path of ['/', '/escapadas', '/buscar?q=tango']) {
        await open(page, origin, path);
        const corridas = await page.evaluate(() =>
          [...document.querySelectorAll('main .chip-row')]
            .filter((f) => f.scrollWidth > f.clientWidth + 4 && f.scrollLeft === 0 && f.firstElementChild)
            .map((f) => Math.round(f.firstElementChild.getBoundingClientRect().left))
            .filter((x) => x > 20),
        );
        check(corridas.length === 0, `${path}: filas de botones corridas (empiezan en ${corridas.join(', ')} px)`);
      }

      const antes = page.viewportSize();
      for (const width of [320, 360, 375]) {
        await page.setViewportSize({ width, height: antes.height });
        await open(page, origin, '/');
        const salen = await page.evaluate(() =>
          [...document.querySelectorAll('.who-option')].flatMap((c) => {
            const t = c.querySelector('.who-title');
            if (!t || t.getClientRects().length === 0) return [];
            const r = document.createRange();
            r.selectNodeContents(t);
            return r.getBoundingClientRect().right > c.getBoundingClientRect().right - 2 ? [t.textContent] : [];
          }),
        );
        check(salen.length === 0, `portada a ${width} px: textos fuera de su tarjeta (${salen.join(', ')})`);
      }
      await page.setViewportSize(antes);

      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
      });
      await open(page, origin, '/arma-tu-salida');
      await wait(800);
      const cls = await page.evaluate(() => window.__cls);
      check(cls < 0.1, `Armá tu salida salta al cargar (CLS ${cls.toFixed(2)})`);
    },
  },
  {
    id: 'fecha-especial-acciones',
    nombre: 'Fecha especial: entra arriba y las acciones van en una fila sin WhatsApp repetido',
    async run(page, origin) {
      await open(page, origin, '/agenda/nochebuena');
      const y = await page.evaluate(() => window.scrollY);
      check(y < 40, `/agenda/nochebuena abre ya bajada (scrollY ${y})`);
      const visibles = await page.locator('.acciones-fila a:visible, .acciones-fila summary:visible').count();
      check(visibles <= 3, `la fila de acciones tiene ${visibles} botones (máximo 3)`);
      const wa = await page.locator('.acciones-fila a[href^="https://wa.me"]:visible').count();
      check(wa <= 1, `hay ${wa} botones de WhatsApp a la vista (debe haber uno)`);
    },
  },
  {
    id: 'volver-con-filtros',
    nombre: 'Volver de una ficha trae los filtros y el lugar de la lista',
    async run(page, origin) {
      await open(page, origin, '/agenda?cuando=todo&gratis=1');
      const start = await here(page);
      check(start.includes('gratis=1'), `la agenda no guardó el filtro en la dirección (${start})`);
      const cards = page.locator('.event-card .card-link');
      check((await cards.count()) >= 3, 'la agenda con "gratis" tiene menos de 3 actividades para probar');
      const target = cards.nth(2);
      await target.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy({ top: -120, behavior: 'instant' }));
      await wait(200);
      const y = await page.evaluate(() => window.scrollY);
      await target.click();
      await page.waitForURL(/\/agenda\/[^/?]+$/, { timeout: 10_000 });
      const back = page.locator('.detail-back a');
      check((await back.getAttribute('href')) === start, `"← Volver" lleva a ${await back.getAttribute('href')} y no a ${start}`);
      await back.click();
      await page.waitForURL((u) => u.pathname === '/agenda', { timeout: 10_000 });
      await wait(600);
      check((await here(page)) === start, `al volver quedó ${await here(page)} en lugar de ${start}`);
      const after = await page.evaluate(() => window.scrollY);
      check(Math.abs(after - y) < 120, `al volver la lista quedó en ${Math.round(after)} px y no en ${Math.round(y)} px`);
    },
  },
  {
    id: 'categoria-conserva-gratis',
    nombre: 'Agenda: cambiar de categoría con "Solo gratis" puesto no saca el filtro',
    async run(page, origin) {
      await open(page, origin, '/agenda?cuando=todo&gratis=1');
      const tab = page.locator('.cat-tab:not([aria-current="page"])').first();
      await tab.waitFor({ timeout: 10_000 });
      await tab.click();
      await page.waitForURL((u) => u.pathname.startsWith('/agenda/categoria/'), { timeout: 10_000 });
      check((await here(page)).includes('gratis=1'), `al cambiar de categoría se perdió "gratis" (${await here(page)})`);
    },
  },
  {
    id: 'agenda-sin-resultados',
    nombre: 'Una búsqueda sin resultados ofrece planes, no una pantalla vacía',
    async run(page, origin) {
      await open(page, origin, '/agenda?q=zzqxwvk');
      await page.locator('.empty-results').waitFor({ timeout: 10_000 });
      check((await page.locator('.empty-results .event-card').count()) >= 1, 'sin resultados no muestra actividades alternativas');
      check((await page.getByRole('button', { name: 'Limpiar filtros' }).count()) === 1, 'falta "Limpiar filtros"');
      check((await page.getByRole('button', { name: 'Ver todo' }).count()) === 1, 'falta "Ver todo"');
    },
  },
  {
    id: 'agenda-gratis-sin-planes',
    nombre: 'Agenda: si "Gratis" está apagado por falta de planes, un aviso dice por qué y qué hacer',
    async run(page, origin) {
      await open(page, origin, '/agenda/hoy?cuando=hoy&barrio=palermo');
      const sw = page.getByRole('switch', { name: 'Solo gratis' });
      await sw.waitFor({ timeout: 10_000 });
      if (await sw.isEnabled()) return; // hoy Palermo sí tiene gratis: nada que avisar
      check((await page.getByTestId('sin-gratis').count()) === 1, '"Gratis" apagado sin explicar por qué');
    },
  },
  {
    id: 'lugares-limpiar',
    nombre: 'Lugares: "Limpiar filtros" en un toque',
    async run(page, origin) {
      await open(page, origin, '/lugares?zona=centro&tipo=gratis');
      const clear = page.locator('.places > .filter-result .link-button');
      await clear.waitFor({ timeout: 10_000 });
      await clear.click();
      await wait(300);
      check((await here(page)) === '/lugares', `después de limpiar quedó ${await here(page)}`);
      check((await page.locator('.places > .filter-result .link-button').count()) === 0, '"Limpiar filtros" sigue a la vista sin filtros');
    },
  },
  {
    id: 'escapadas-filtro',
    nombre: 'Escapadas: el filtro sobrevive a entrar y volver',
    async run(page, origin) {
      await open(page, origin, '/escapadas');
      await page.locator('.escapada-filtros button', { hasText: 'Para el día' }).click();
      await wait(200);
      check((await here(page)) === '/escapadas?tipo=dia', `el filtro no quedó en la dirección (${await here(page)})`);
      await page.locator('.escapada-card__link').first().click();
      await page.waitForURL(/\/escapadas\/[a-z0-9-]+$/, { timeout: 10_000 });
      await page.locator('.escapada-volver a').click();
      await page.waitForURL((u) => u.pathname === '/escapadas', { timeout: 10_000 });
      await wait(400);
      check((await here(page)) === '/escapadas?tipo=dia', `al volver quedó ${await here(page)}`);
      const pressed = await page.locator('.escapada-filtros [aria-pressed="true"]').innerText();
      check(pressed.startsWith('Para el día'), `al volver el filtro marcado es "${pressed}"`);
    },
  },
  {
    id: 'ficha-acciones',
    nombre: 'Ficha de actividad: acciones en orden',
    async run(page, origin) {
      await open(page, origin, '/agenda?cuando=todo');
      const href = await page.locator('.event-card .card-link').first().getAttribute('href');
      await open(page, origin, href);
      const labels = await page.locator('.event-actions > a, .event-actions > button').evaluateAll((els) => els.map((e) => e.textContent.trim()));
      check(/^(Entradas|Ver fuente oficial)/.test(labels[0] ?? ''), `la primera acción es "${labels[0]}"`);
      check(labels[1]?.startsWith('Mandar al grupo'), `la segunda acción es "${labels[1]}"`);
      check(labels.some((l) => l.startsWith('Cómo llegar')), 'falta "Cómo llegar"');
      check(labels.length === 4, `hay ${labels.length} acciones a la vista en vez de 4`);
      const mas = page.locator('.event-actions .acciones-mas > summary');
      if (await mas.count()) {
        await mas.click();
        await page.locator('.acciones-mas .share-menu > summary').click();
        await page.locator('.acciones-mas .share-menu a').first().waitFor({ timeout: 10_000 });
      }
    },
  },
  {
    id: 'barra-fija',
    nombre: 'Barra fija del celular en las fichas',
    async run(page, origin) {
      await open(page, origin, '/agenda?cuando=todo');
      const event = await page.locator('.event-card .card-link').first().getAttribute('href');
      for (const [path, main] of [
        [event, '.event-actions a'],
        ['/lugares/teatro-colon', '.place-detail .card-actions a'],
        ['/escapadas/chascomus', '.escapada .hero-more a'],
      ]) {
        await open(page, origin, path);
        const bar = page.locator('.quick-actions');
        await bar.waitFor({ state: 'attached', timeout: 10_000 });
        await scrollTo(page, await page.evaluate(() => document.body.scrollHeight - 1600));
        await wait(500);
        check(await bar.isVisible(), `${path}: la barra no aparece lejos de los botones`);
        // Desde el 07/12/2026 la barra va al borde de abajo y las pestañas se esconden mientras está a la vista.
        await wait(300);
        const box = await bar.boundingBox();
        const vh = page.viewportSize().height;
        const nav = await page.locator('.site-header nav').boundingBox();
        check(box && box.y + box.height >= vh - 40 && box.y + box.height <= vh + 1, `${path}: la barra no queda pegada abajo`);
        check(nav && nav.y >= vh - 2, `${path}: las pestañas siguen a la vista con la barra fija`);
        await page.locator(main).first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await wait(500);
        check(!(await bar.isVisible()), `${path}: la barra sigue a la vista con los botones de la ficha en pantalla`);
      }
    },
  },
  {
    id: 'barra-fija-compu',
    nombre: 'La barra fija no sale en la compu',
    desktop: true,
    async run(page, origin) {
      await open(page, origin, '/lugares/teatro-colon');
      await scrollTo(page, await page.evaluate(() => document.body.scrollHeight - 1200));
      await wait(500);
      check(!(await page.locator('.quick-actions').isVisible()), 'la barra fija aparece en la compu');
    },
  },
  {
    id: 'fotos-sin-repetir',
    nombre: 'Grillas 100% con foto, sin placas y sin una foto repetida en la misma pantalla',
    async run(page, origin) {
      // Las vistas más cargadas: la categoría con más actividades, la agenda general, todos los lugares, escapadas,
      // la portada, un barrio y la página en inglés (dueño, 06/12/2026).
      for (const path of ['/agenda/categoria/musica', '/agenda/categoria/teatro', '/agenda?cuando=todo', '/lugares', '/escapadas', '/', '/barrios/palermo', '/en', '/blog/que-hacer-en-palermo', '/blog/que-hacer-en-san-telmo', '/blog/que-hacer-con-chicos-en-buenos-aires', '/buscar?q=konex', '/buscar?q=recoleta', '/agenda/zona/centro']) {
        await open(page, origin, path);
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await wait(300);
        const r = await page.evaluate(() => {
          const imgs = [...document.querySelectorAll('main .card-photo img, main .city-thumb, main .escapada-card__media img')].map((i) => i.getAttribute('src'));
          const placas = document.querySelectorAll('main .brand-placa').length;
          const dup = imgs.filter((s, i) => imgs.indexOf(s) !== i);
          return { n: imgs.length, placas, dup: [...new Set(dup)].slice(0, 3) };
        });
        check(r.n > 0, `${path}: no hay fotos en la grilla`);
        check(r.placas === 0, `${path}: ${r.placas} tarjetas con placa en lugar de foto`);
        check(r.dup.length === 0, `${path}: foto repetida en la misma pantalla (${r.dup.join(', ')})`);
      }
    },
  },
  {
    id: 'lugares-de-a-24',
    nombre: 'Lugares: arranca con 24 tarjetas y "Mostrar más" suma de a 24 (TBT en el celular)',
    async run(page, origin) {
      await open(page, origin, '/lugares');
      const cards = page.locator('main .place-card');
      check((await cards.count()) === 24, `/lugares arranca con ${await cards.count()} tarjetas y no con 24`);
      const links = await page.locator('main .all-places a').count();
      check(links >= 260, `el índice de todos los lugares tiene ${links} links`);
      await page.getByRole('button', { name: 'Mostrar más lugares' }).click();
      await wait(400);
      check((await cards.count()) === 48, `después de "Mostrar más" hay ${await cards.count()} tarjetas y no 48`);
      await page.getByRole('switch', { name: 'Abierto ahora' }).click();
      await wait(300);
      check((await here(page)).includes('abierto=1'), '"Abierto ahora" no quedó en la dirección');
    },
  },
  {
    id: 'escapadas-de-a-12',
    nombre: 'Escapadas: arranca con 12, "Mostrar más" suma 12 y al volver de una ficha siguen abiertas (UX-16)',
    async run(page, origin) {
      await open(page, origin, '/escapadas');
      const cards = page.locator('main .escapada-card');
      check((await cards.count()) === 12, `arranca con ${await cards.count()} tarjetas y no con 12`);
      check((await page.locator('main .all-places a').count()) >= 40, 'faltan links en "Todas las escapadas"');
      await page.getByRole('button', { name: 'Mostrar más escapadas' }).click();
      await wait(300);
      check((await cards.count()) === 24, `después de "Mostrar más" hay ${await cards.count()} y no 24`);
      await page.locator('.escapada-card__link').nth(20).click();
      await page.waitForURL(/\/escapadas\/[a-z0-9-]+$/, { timeout: 10_000 });
      await page.goBack();
      await page.waitForURL((u) => u.pathname === '/escapadas', { timeout: 10_000 });
      await wait(400);
      check((await cards.count()) === 24, `al volver hay ${await cards.count()} tarjetas y no 24`);
      await page.locator('.escapada-filtros button', { hasText: 'Para el día' }).click();
      await wait(200);
      check((await cards.count()) === 12, 'al filtrar no vuelve a 12');
    },
  },
  {
    id: 'escapadas-sin-auto',
    nombre: 'Escapadas: "Sin auto" deja solo las que tienen tren, micro o bondi',
    async run(page, origin) {
      await open(page, origin, '/escapadas');
      await page.locator('.escapada-filtros button', { hasText: 'Sin auto' }).click();
      await wait(200);
      check((await here(page)) === '/escapadas?tipo=sin-auto', `el filtro no quedó en la dirección (${await here(page)})`);
      check((await page.locator('.escapada-card').count()) > 0, 'sin escapadas con transporte público');
    },
  },
  {
    id: 'mi-salida',
    nombre: 'Guardadas (antes Mi salida): guardar lugares, el acceso no tapa pestañas ni barra fija, panel y link para votar',
    async run(page, origin) {
      await open(page, origin, '/lugares');
      // Desde el 11/12 (PRO-03) las tarjetas de lugares guardan con el ícono "Guardar", que suma a la misma lista.
      const sumar = page.locator('main .place-card .card-actions button[aria-pressed]');
      await sumar.nth(0).click();
      await sumar.nth(1).click();
      const fab = page.locator('.salida-fab');
      await fab.waitFor({ timeout: 5_000 });
      check((await fab.textContent()).includes('2'), 'el acceso no muestra las 2 guardadas');
      const box = await fab.boundingBox();
      const nav = await page.locator('.site-header nav').boundingBox();
      check(box && nav && box.y + box.height <= nav.y + 1, 'el acceso de las guardadas tapa las pestañas');
      await fab.click();
      const panel = page.locator('dialog.salida-panel');
      await panel.waitFor({ timeout: 5_000 });
      check((await panel.locator('.salida-lista > li').count()) === 2, 'el panel no muestra las 2 guardadas');
      // Desde el 16/12 no hay votación: la lista se manda por WhatsApp, con el link de cada plan.
      const wa = await panel.getByRole('link', { name: /Mandar mi lista por WhatsApp/ }).getAttribute('href');
      check(decodeURIComponent(wa ?? '').includes('chehagamos.com'), `el WhatsApp de la lista no trae los links de los planes (${wa})`);
      check((await panel.getByRole('link', { name: /Mandar a votar|Ver cómo le llega/ }).count()) === 0, 'el panel volvió a ofrecer votar');
      await panel.getByRole('button', { name: 'Cerrar' }).click();
      // En una ficha con la barra fija a la vista, el acceso queda arriba de ella.
      await open(page, origin, '/lugares/teatro-colon');
      await scrollTo(page, await page.evaluate(() => document.body.scrollHeight - 1200));
      await wait(600);
      const bar = page.locator('.quick-actions');
      if (await bar.isVisible()) {
        const b = await bar.boundingBox();
        const f = await fab.boundingBox();
        check(b && f && f.y + f.height <= b.y + 1, 'el acceso de las guardadas tapa la barra fija de la ficha');
      }
    },
  },
  {
    id: 'una-sola-puerta',
    nombre: 'Armá tu salida es la puerta única: "Elegí por mí" y los atajos viven adentro, no en la portada (UX-12)',
    async run(page, origin) {
      await open(page, origin, '/');
      check((await page.locator('main .decisor').count()) === 0, '"Elegí por mí" sigue en la portada');
      await open(page, origin, '/arma-tu-salida');
      const links = () => page.locator('.decisor a[href^="/lugares/"], .decisor a[href^="/agenda/"]').count();
      check((await links()) === 0, 'el atajo muestra paradas antes de tocarlo');
      await page.getByRole('button', { name: 'Elegí por mí' }).click();
      await page.locator('.decisor a[href^="/lugares/"], .decisor a[href^="/agenda/"]').first().waitFor({ timeout: 10_000 });
      check((await links()) >= 2, 'no eligió dos paradas');
      await page.locator('.salida-atajos a', { hasText: '¿Qué plan va con vos?' }).click();
      await page.waitForURL((u) => u.pathname === '/que-plan-va-con-vos', { timeout: 10_000 });
      const marcada = await page.locator('.ideas-tabs [aria-current="page"]').innerText();
      check(marcada === 'Armá tu salida', `en el test la pestaña marcada es "${marcada}"`);
    },
  },
  {
    id: 'salida-plan',
    nombre: 'Armá tu salida: plan de 2 o 3 pasos, "Cambiar este paso" toca uno solo y el link reproduce el mismo plan',
    async run(page, origin) {
      await open(page, origin, '/arma-tu-salida');
      const pasos = page.locator('.salida-pasos > li');
      const n = await pasos.count();
      check(n >= 2 && n <= 3, `el plan tiene ${n} pasos (tienen que ser 2 o 3)`);
      const titulos = () => page.locator('.salida-pasos .salida-parada__title').allTextContents();
      const antes = await titulos();
      const cambiar = page.locator('.salida-paso__cambiar').last();
      check((await cambiar.count()) === 1, 'no hay "Cambiar este paso"');
      const alto = await cambiar.evaluate((el) => el.getBoundingClientRect().height);
      check(alto >= 44, `"Cambiar este paso" mide ${alto} px de alto (mínimo 44)`);
      await cambiar.click();
      await wait(300);
      const despues = await titulos();
      const distintos = despues.filter((t, i) => t !== antes[i]).length;
      check(distintos === 1, `"Cambiar este paso" cambió ${distintos} pasos (tiene que cambiar uno)`);
      const url = await here(page);
      check(/[?&]plan=[el]-/.test(url), `la dirección no fija el plan: ${url}`);
      await open(page, origin, url);
      // El HTML pre-armado trae el plan del día; los pasos del link se toman al hidratar.
      const mismo = await page
        .waitForFunction((esperado) => JSON.stringify([...document.querySelectorAll('.salida-pasos .salida-parada__title')].map((a) => a.textContent)) === esperado, JSON.stringify(despues), { timeout: 8_000 })
        .then(() => true, () => false);
      check(mismo, `el link no abre el mismo plan: ${JSON.stringify(await titulos())} en vez de ${JSON.stringify(despues)}`);
      const wa = await page.locator('.salida-plan__acciones a[href^="https://wa.me/"]').getAttribute('href');
      check(wa && decodeURIComponent(wa).includes('plan='), 'el WhatsApp no lleva el link del plan');
    },
  },
  {
    id: 'hidratacion',
    nombre: 'El navegador reusa el HTML pre-armado (sin rehacer la página) en las páginas principales y en links con filtros',
    async run(page, origin) {
      const rehechas = [];
      const escondidos = [];
      // Los links con "?…" (compartidos, de redes): el HTML se arma sin esa parte y la página la toma al hidratar (PRO-06).
      const conFiltros = ['/lugares?tipo=gratis', '/escapadas?tipo=agua', '/agenda?cuando=finde', '/arma-tu-salida?con=amigos', '/que-plan-va-con-vos?r=parques'];
      for (const path of ['/', '/agenda', '/agenda/hoy', '/lugares', '/lugares/malba', '/hoy/palermo', '/escapadas', '/planes', '/blog', ...conFiltros]) {
        await open(page, origin, path);
        if (await page.evaluate(() => document.documentElement.dataset.hidratacion === 'recuperada')) rehechas.push(path);
        if (!conFiltros.includes(path)) continue;
        // Y lo que pide el link se ve: el chip marcado no queda escondido al costado de su fila.
        const fuera = await page.evaluate(() =>
          [...document.querySelectorAll('main .chip-row')]
            .filter((fila) => fila.getClientRects().length > 0)
            .flatMap((fila) => {
              const f = fila.getBoundingClientRect();
              return [...fila.querySelectorAll('[aria-pressed="true"]')]
                .filter((chip) => {
                  const a = chip.getBoundingClientRect();
                  return a.left < f.left - 1 || a.right > f.right + 1;
                })
                .map((chip) => chip.textContent.trim());
            }),
        );
        if (fuera.length) escondidos.push(`${path} (${fuera.join(', ')})`);
      }
      check(rehechas.length === 0, `el HTML pre-armado no coincide y React rehace: ${rehechas.join(', ')}`);
      check(escondidos.length === 0, `el chip marcado queda fuera de la vista: ${escondidos.join('; ')}`);
    },
  },
  {
    id: 'hoy-y-salida-armada',
    nombre: 'Qué hacer hoy en un barrio: franjas, sumar a mi salida y la salida armada que llega por WhatsApp',
    async run(page, origin) {
      await open(page, origin, '/hoy/palermo');
      const franjas = page.locator('.hoy-franja');
      check((await franjas.count()) >= 2, '/hoy/palermo tiene menos de 2 salidas');
      const wa = await franjas.nth(0).getByRole('link', { name: /Mandar por WhatsApp/ }).getAttribute('href');
      const link = /https:\/\/www\.chehagamos\.com(\/salida-armada\?p=[^&\s]+)/.exec(decodeURIComponent(wa ?? ''));
      check(link, `el WhatsApp no trae el link de la salida armada (${wa})`);
      await franjas.nth(0).getByRole('button', { name: 'Sumar a mi salida' }).click();
      await page.locator('.salida-fab').waitFor({ timeout: 5_000 });
      check((await page.locator('.salida-fab').textContent()).includes('2'), 'no se sumaron las dos paradas');
      await open(page, origin, link[1]);
      check((await page.locator('.salida-armada .salida-lista > li').count()) === 2, 'la salida armada no muestra las 2 paradas');
      await open(page, origin, '/');
      // Desde el 16/12 la portada dice "Tenés N planes en tu lista" con "Mandarla por WhatsApp".
      check((await page.getByRole('button', { name: 'Mandarla por WhatsApp' }).count()) === 1, 'la portada no ofrece mandar la lista por WhatsApp');
    },
  },
  {
    id: 'buscar-ideas-guardadas-juegos',
    nombre: 'Buscar da resultados, Guardadas vacía tiene salida, Ideas abre una idea y vuelve, Juegos carga',
    async run(page, origin) {
      await open(page, origin, '/buscar?q=tango');
      check((await page.locator('.search-page .detail-section a').count()) >= 1, '/buscar?q=tango no muestra resultados');
      check((await page.locator('.search-page input[type="search"], .search-page input').first().inputValue()) === 'tango', 'la búsqueda no trae "tango" en el campo');

      // Errores de tipeo (UX-03): resultados, aviso de lo que se muestra y salida para buscarlo tal cual.
      await open(page, origin, '/buscar?q=pizeria');
      check((await page.locator('.search-page .detail-section a').count()) >= 5, '/buscar?q=pizeria no muestra pizzerías');
      check((await page.locator('.search-correccion').innerText()).includes('pizzería'), 'el buscador no avisa que corrigió "pizeria"');
      await page.getByRole('button', { name: 'Buscar “pizeria” tal cual' }).click();
      check((await page.locator('.search-correccion').count()) === 0, '"tal cual" sigue corrigiendo');

      // Nadie se queda sin salida (UX-10): planes de hoy y barrios en la búsqueda vacía y en la página de error.
      await open(page, origin, '/buscar?q=zzqxwvk');
      check((await page.locator('.search-page a[href^="/barrios/"]').count()) >= 5, 'la búsqueda vacía no ofrece barrios');
      check((await page.locator('.search-page a[href="/agenda"]').count()) >= 1, 'la búsqueda vacía no ofrece la agenda');
      await open(page, origin, '/404.html');
      check((await page.locator('main a[href^="/barrios/"]').count()) >= 5, 'la página de error no ofrece barrios');
      await page.locator('main input[type="search"]').fill('museo');
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/buscar\?q=museo/, { timeout: 8_000 });
      await page.locator('.search-page .detail-section a').first().waitFor({ timeout: 8_000 });

      await open(page, origin, '/guardadas');
      check((await page.locator('.saved a[href="/agenda"]').count()) >= 1, 'Guardadas vacía no manda a la agenda');
      check((await page.locator('.saved a[href="/arma-tu-salida"]').count()) >= 1, 'Guardadas vacía no ofrece Armá tu salida');

      await open(page, origin, '/ideas');
      await page.getByRole('button', { name: 'Dale, mostrame' }).click();
      const idea = page.locator('.results .card-link').first();
      await idea.waitFor({ timeout: 8_000 });
      await idea.click();
      await page.waitForURL(/\/idea\//, { timeout: 8_000 });
      await page.getByRole('link', { name: /Volver/ }).first().click();
      await wait(500);
      check((await here(page)).startsWith('/ideas'), `volver de una idea no regresa a Ideas (${await here(page)})`);

      await open(page, origin, '/juegos');
      check((await page.locator('.juegos-lista a').count()) >= 1, 'Juegos no muestra ningún juego');
    },
  },
  {
    id: 'objetivos-tactiles',
    nombre: 'Nada tocable de menos de 24 px en el celular',
    async run(page, origin) {
      for (const path of ['/', '/agenda', '/lugares', '/escapadas']) {
        await open(page, origin, path);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('main button, main .btn, main .day, main .cat-tab, nav a')]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24) && window.getComputedStyle(el).visibility !== 'hidden';
            })
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${el.textContent.trim().slice(0, 20)}"`),
        );
        check(small.length === 0, `${path}: ${small.join(', ')}`);
      }
    },
  },
];

async function main() {
  const base = process.env.QA_BASE?.replace(/\/$/, '');
  const server = base ? null : await startServer();
  const origin = base ?? `http://localhost:${PORT}`;
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const f of FLUJOS) {
      const ctx = await browser.newContext({ ...(f.desktop ? DESKTOP : MOBILE), locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' });
      // Sin analítica ni mapas de afuera: más rápido y sin contar visitas de prueba.
      await ctx.route(/tile\.openstreetmap\.org|googletagmanager|google-analytics|facebook/, (r) => r.abort());
      const page = await ctx.newPage();
      try {
        await f.run(page, origin);
        results.push({ id: f.id, nombre: f.nombre, ok: true });
      } catch (e) {
        results.push({ id: f.id, nombre: f.nombre, ok: false, error: e.message.split('\n')[0] });
        mkdirSync(OUT, { recursive: true });
        await page.screenshot({ path: `${OUT}/flujo-${f.id}.png` }).catch(() => {});
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    server?.kill();
  }
  mkdirSync(OUT, { recursive: true });
  const failed = results.filter((r) => !r.ok);
  writeFileSync(`${OUT}/flujos.json`, JSON.stringify({ origin, fecha: new Date().toISOString(), results }, null, 2));
  if (failed.length) {
    console.error(`✗ flujos de UX: ${failed.length} de ${results.length} fallaron\n- ${failed.map((r) => `${r.nombre}: ${r.error}`).join('\n- ')}`);
    process.exit(1);
  }
  console.log(`ok flujos de UX: ${results.length} recorridos en celular y compu (${results.map((r) => r.id).join(', ')})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
