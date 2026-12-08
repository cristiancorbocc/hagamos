import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CATALOG,
  NO_REPEAT_DAYS,
  chooseMusic,
  creditOf,
  musicCredit,
  rankTracks,
  trackUrl,
  withPlayedMusic,
  // @ts-expect-error módulo JS de scripts sin tipos
} from '../../scripts/social/musica.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { validatePost } from '../../scripts/social/validate.mjs';

type Track = { id: string; title: string; mood: string };
type Played = { stem: string; music: string };
const SLOTS = ['-3', '-5', '', '-6', '-2', '-7', '-8', '-4'];
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

describe('música de los videos (ninguna repetida en la semana)', () => {
  it('el catálogo alcanza para 8 videos por día durante 7 días, con ids únicos y moods conocidos', () => {
    const tracks = CATALOG as Track[];
    // Dueño 08/12/2026 ("parece un videojuego de los 90"): el catálogo CC BY es solo respaldo de la música propia y ya
    // no tiene temas "alegre" ni "misterio" (chiptune y dibujito). Alcanza para 4 videos por día en la semana.
    expect(tracks.length).toBeGreaterThanOrEqual(4 * NO_REPEAT_DAYS);
    for (const t of tracks) expect(['alegre', 'misterio'], t.id).not.toContain(t.mood);
    for (const id of ['faster-does-it', 'spazzmatica-polka', 'fluffing-a-duck', 'pixel-peeker-polka-faster', 'happy-happy-game-show']) expect(tracks.map((t) => t.id)).not.toContain(id);
    expect(new Set(tracks.map((t) => t.id)).size).toBe(tracks.length);
    for (const t of tracks) expect(['alegre', 'groove', 'tranqui', 'noche', 'misterio', 'latina'], t.id).toContain(t.mood);
    expect(trackUrl({ title: 'Pixel Peeker Polka - faster' })).toBe('https://incompetech.com/music/royalty-free/mp3-royaltyfree/Pixel%20Peeker%20Polka%20-%20faster.mp3');
    expect(creditOf({ title: 'Carefree' })).toBe('Música: “Carefree”, Kevin MacLeod (incompetech.com), CC BY 4.0');
  });

  it('simulando un mes de 4 videos por día con el respaldo, ningún tema vuelve antes de 7 días', () => {
    const history: Played[] = [];
    let day = '2026-12-05';
    for (let d = 0; d < 30; d++, day = addDays(day, 1)) {
      for (const s of SLOTS.slice(0, 4)) {
        const stem = `${day}${s}`;
        const pick = (rankTracks({ formato: d % 2 ? 'adivina' : 'placas' }, stem, history) as Track[])[0]!;
        const prev = history.filter((h) => h.music === pick.id).map((h) => h.stem.slice(0, 10)).sort().at(-1);
        if (prev) expect(Date.parse(day) - Date.parse(prev), `${pick.id} en ${stem}`).toBeGreaterThanOrEqual(NO_REPEAT_DAYS * 864e5);
        history.push({ stem, music: pick.id });
      }
    }
  });

  it('prefiere el clima del turno y respeta el tema pedido si no sonó en la semana', () => {
    const noche = (rankTracks({}, '2026-12-10-8', []) as Track[])[0]!;
    expect(['noche', 'tranqui', 'latina']).toContain(noche.mood);
    expect((rankTracks({ formato: 'adivina' }, '2026-12-10', []) as Track[])[0]!.mood).toBe('groove');
    expect((rankTracks({ music: 'cool-vibes' }, '2026-12-10', []) as Track[])[0]!.id).toBe('cool-vibes');
    const used = [{ stem: '2026-12-07-3', music: 'cool-vibes' }];
    expect((rankTracks({ music: 'cool-vibes' }, '2026-12-10', used) as Track[]).map((t) => t.id)).not.toContain('cool-vibes');
  });

  it('baja el tema elegido y, si incompetech no responde, prueba otro y al final usa uno guardado', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'musica-'));
    let calls = 0;
    const fail = async () => {
      calls++;
      throw new Error('sin red');
    };
    const m = await chooseMusic({}, '2026-12-10-3', { history: [], download: fail, dir });
    expect(calls).toBe(4);
    expect(m.file).toMatch(/content\/social\/musica\/(bossa-antigua|tango-de-manzana)\.mp3$/);
    expect(m.credit).toMatch(/Kevin MacLeod/);
    expect(await chooseMusic({ music: 'ninguna' }, '2026-12-10-3', { history: [] })).toBeNull();
  });

  it('el crédito sale del tema que suena en el video (sello), no de lo que pedía la cola', () => {
    const root = mkdtempSync(join(tmpdir(), 'sellos-'));
    writeFileSync(join(root, '2026-12-10-3.calidad.json'), JSON.stringify({ version: 'x', music: 'hep-cats' }));
    writeFileSync(join(root, '2026-12-10-4.calidad.json'), JSON.stringify({ version: 'x', music: null }));
    writeFileSync(join(root, '2026-12-10-5.calidad.json'), JSON.stringify({ version: 'x' }));
    expect(musicCredit(withPlayedMusic({ music: 'bossa-antigua' }, '2026-12-10-3', root))).toMatch(/Hep Cats/);
    expect(musicCredit(withPlayedMusic({}, '2026-12-10-4', root))).toBeNull();
    expect(musicCredit(withPlayedMusic({ music: 'tango-de-manzana' }, '2026-12-10-5', root))).toMatch(/Tango de Manzana/);
    expect(musicCredit({})).toMatch(/Bossa Antigua/);
  });

  it('la cola no puede pedir un tema que no está en el catálogo', () => {
    const post = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
    expect((validatePost({ ...post, music: 'cualquiera' }) as string[]).join()).toMatch(/catalogo/);
    expect((validatePost({ ...post, music: 'hep-cats' }) as string[]).join()).not.toMatch(/catalogo/);
  });
});

describe('historial de música', () => {
  it('los sellos viejos (sin "music") cuentan con el tema que pedía la cola', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { musicHistory } = await import('../../scripts/social/musica.mjs');
    const root = mkdtempSync(join(tmpdir(), 'sellos-'));
    const cola = mkdtempSync(join(tmpdir(), 'cola-'));
    writeFileSync(join(root, '2026-12-04-3.calidad.json'), JSON.stringify({ version: 'x' }));
    writeFileSync(join(root, '2026-12-04-4.calidad.json'), JSON.stringify({ version: 'x' }));
    writeFileSync(join(root, '2026-12-05.calidad.json'), JSON.stringify({ version: 'x', music: 'hep-cats' }));
    writeFileSync(join(cola, '2026-12-04-3.json'), JSON.stringify({ music: 'tango-de-manzana' }));
    expect(musicHistory(root, cola)).toEqual(
      expect.arrayContaining([
        { stem: '2026-12-04-3', music: 'tango-de-manzana' },
        { stem: '2026-12-04-4', music: 'bossa-antigua' },
        { stem: '2026-12-05', music: 'hep-cats' },
      ]),
    );
  });
});

describe('créditos en el texto, no en pantalla (dueño, 04/12/2026)', () => {
  it('suma "Fotos: Wikimedia Commons" al texto si alguna foto es de Commons, y nada en pantalla', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { photoCredit, postCredits } = await import('../../scripts/social/musica.mjs');
    // @ts-expect-error módulo JS de scripts sin tipos
    const { CREDITOS_EN_PANTALLA } = await import('../../scripts/social/render.mjs');
    const commons = { music: 'bossa-antigua', slides: [{ kind: 'item', credit: 'Foto: X / Wikimedia Commons (CC BY-SA 4.0)' }] };
    expect(photoCredit(commons)).toBe('Fotos: Wikimedia Commons');
    expect(postCredits(commons)).toMatch(/Bossa Antigua[\s\S]*\nFotos: Wikimedia Commons$/);
    expect(postCredits(commons, false)).toBe('Fotos: Wikimedia Commons');
    expect(photoCredit({ slides: [{ kind: 'item', photo: '/fotos/libres/px-1-x.jpg' }] })).toBeNull();
    expect(CREDITOS_EN_PANTALLA).toBe(false);
  });
});
