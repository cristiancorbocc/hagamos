import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ALLOWED_HOSTS, checkUrl } from '../../scripts/lib/media-safety.mjs';

// Catálogo del banco visual de Buenos Aires (skill ba-visual-director). Los archivos de imagen y video no van al
// repositorio (se rehacen con --reconstruir); lo que se controla acá es que cada pieza tenga su licencia en regla.
type Fuente = {
  id: string;
  origen: string;
  url_descarga: string | null;
  permiso?: { aceptado: string; condiciones: string; version: string };
  instagram?: string;
  portfolio?: string;
  pagina: string;
  autor: string;
  licencia: string;
  requiere_credito: boolean;
  credito: string | null;
  tema: string;
  barrio: string;
  foco: number[];
  apta: boolean;
  lugar_real?: boolean;
  nota?: string;
};
type Pieza = {
  id: string;
  tipo: 'imagen' | 'video';
  origen: 'foto-libre' | 'foto-fotografo' | 'ia-pollinations';
  ruta: string;
  placement: string;
  resolucion: string;
  barrio: string;
  tema: string;
  estetica: string;
  paleta: { marca: string[]; dominantes: string[] };
  licencia: string;
  autor: string;
  url_fuente: string;
  requiere_credito: boolean;
  credito: string | null;
  fuentes: string[];
  estado: string;
  receta: Record<string, unknown>;
  video?: { codec: string; fps: number; duracion_s: number; pix_fmt: string };
};

const catalogo = JSON.parse(readFileSync('banco-visual-ba/catalogo.json', 'utf8')) as { fuentes: Fuente[]; piezas: Pieza[] };
const RESOLUCION: Record<string, string> = { '9x16': '1080x1920', '4x5': '1080x1350', '16x9': '1920x1080', '1x1': '1080x1080' };
const MARCA = ['#ff4a1c', '#121212', '#fff7f2', '#ffc21a'];
const ESTETICAS = ['golden-recoleta', 'nocturno-corrientes', 'editorial-palermo'];

describe('fotos de fotógrafos (chehagamos.com/fotosbuenosaires)', () => {
  it('el script usa la misma versión de las condiciones que muestra la página', () => {
    const pagina = /FOTOGRAFOS_VERSION = '([\d-]+)'/.exec(readFileSync('src/pages/LegalPages.tsx', 'utf8'))?.[1];
    const script = /VERSION_CONDICIONES = "([\d-]+)"/.exec(readFileSync('scripts/visual/fotos_recibidas.py', 'utf8'))?.[1];
    expect(pagina).toBeTruthy();
    expect(script).toBe(pagina);
  });
});

describe('banco visual de Buenos Aires (catálogo)', () => {
  it('cada foto viene de un banco permitido o de Pollinations (marcada como IA), con licencia que deja recortar', () => {
    expect(catalogo.fuentes.length).toBeGreaterThan(0);
    for (const f of catalogo.fuentes) {
      if (f.origen === 'fotografo') {
        // Fotos que nos mandan (chehagamos.com/fotosbuenosaires): permiso por escrito, crédito siempre, nada de su mail.
        expect(f.permiso?.condiciones, f.id).toBe('https://www.chehagamos.com/fotosbuenosaires');
        expect(f.permiso?.aceptado, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(f.requiere_credito, f.id).toBe(true);
        expect(f.credito, f.id).toMatch(/^Foto: .+/);
        expect(f.pagina, f.id).toMatch(/^https:\/\//);
        expect(f.instagram, `${f.id}: Instagram obligatorio`).toMatch(/^https:\/\/www\.instagram\.com\/[A-Za-z0-9._]+\/$/);
        expect(f.portfolio, `${f.id}: portfolio obligatorio`).toMatch(/^https:\/\//);
        expect(JSON.stringify(f), `${f.id}: el mail del fotógrafo no va al repo`).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}/i);
        continue;
      }
      const ia = f.origen === 'ia-pollinations';
      // Pollinations se permite solo para este banco (dueño, 04/12/2026); la lista global del sitio no cambia.
      expect(checkUrl(f.url_descarga ?? '', ia ? ['image.pollinations.ai', 'gen.pollinations.ai'] : ALLOWED_HOSTS), f.id).toBeNull();
      expect(['pexels', 'wikimedia-commons', 'ia-pollinations'], f.id).toContain(f.origen);
      expect(f.licencia, f.id).not.toMatch(/\b(ND|NC)\b/i);
      if (ia) {
        expect(f.lugar_real, `${f.id}: una imagen de IA nunca es un lugar real`).toBe(false);
        expect(f.licencia, f.id).toMatch(/IA/);
      } else {
        expect(`${f.url_descarga} ${f.nota ?? ''}`, f.id).not.toMatch(/pollinations|midjourney|dall-?e|stable.?diffusion/i);
      }
      expect(f.pagina, f.id).toMatch(/^https:\/\//);
      expect(f.foco.every((v) => v >= 0 && v <= 1), f.id).toBe(true);
      if (/\bBY\b/i.test(f.licencia)) {
        expect(f.requiere_credito, f.id).toBe(true);
        expect(f.credito, f.id).toMatch(/Foto: .+ \/ Wikimedia Commons, CC BY/);
      }
      if (!f.apta) expect(f.nota, `${f.id}: una foto descartada dice por qué`).toBeTruthy();
    }
  });

  it('cada pieza tiene los campos del catálogo, su placement correcto y solo colores de marca', () => {
    const fuentes = new Map(catalogo.fuentes.map((f) => [f.id, f]));
    expect(new Set(catalogo.piezas.map((p) => p.id)).size).toBe(catalogo.piezas.length);
    for (const p of catalogo.piezas) {
      expect(['imagen', 'video'], p.id).toContain(p.tipo);
      const esIa = p.fuentes.some((id) => fuentes.get(id)?.origen === 'ia-pollinations');
      const deFotografo = p.fuentes.some((id) => fuentes.get(id)?.origen === 'fotografo');
      expect(p.origen, `${p.id}: el catálogo dice si es IA o de un fotógrafo`).toBe(
        esIa ? 'ia-pollinations' : deFotografo ? 'foto-fotografo' : 'foto-libre',
      );
      expect(p.resolucion, p.id).toBe(RESOLUCION[p.placement]);
      expect(p.ruta, p.id).toMatch(new RegExp(`^banco-visual-ba/${p.placement}/${p.id}\\.(jpg|mp4)$`));
      expect(ESTETICAS, p.id).toContain(p.estetica);
      expect(p.paleta.marca.every((c) => MARCA.includes(c)), p.id).toBe(true);
      expect(['revision', 'disponible', 'publicado', 'descartado'], p.id).toContain(p.estado);
      expect(p.barrio && p.tema && p.licencia && p.autor && p.url_fuente, p.id).toBeTruthy();
      for (const id of p.fuentes) {
        const f = fuentes.get(id);
        expect(f, `${p.id} usa ${id}`).toBeDefined();
        expect(f?.apta, `${p.id} usa una foto descartada (${id})`).toBe(true);
        if (f?.requiere_credito) expect(p.credito ?? '', `${p.id} lleva el crédito de ${id}`).toContain(f.credito ?? '');
      }
      expect(p.requiere_credito, p.id).toBe(p.fuentes.some((id) => fuentes.get(id)?.requiere_credito));
      if (p.tipo === 'video') {
        expect(p.video, p.id).toMatchObject({ codec: 'h264', fps: 30, pix_fmt: 'yuv420p' });
        expect(p.ruta.endsWith('.mp4'), p.id).toBe(true);
      }
    }
  });
});
