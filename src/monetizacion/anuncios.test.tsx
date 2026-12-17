// @vitest-environment jsdom
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EspacioPublicitario, ETIQUETA_PUBLICIDAD } from './Anuncio';
import {
  ANUNCIOS,
  ESPACIOS_POR_PAGINA,
  MAXIMO_POR_PAGINA,
  PESO_MAXIMO_KB,
  VIDEO_SEGUNDOS_MAXIMO,
  anuncioPara,
  problemasAnuncio,
  urlAnuncio,
  type Anuncio,
  type EspacioAnuncio,
} from './anuncios';

const img = (src: string, ancho = 1200, alto = 900) => ({ src, ancho, alto, alt: 'Foto del local' });
const base: Anuncio = {
  id: 'marca-2027-01',
  anunciante: 'Marca',
  formato: 'tarjeta',
  espacios: ['listado-tarjeta'],
  desde: '2027-01-01',
  hasta: '2027-01-31',
  titulo: 'Un título corto',
  texto: 'Un texto de prueba.',
  cta: 'Ver más',
  url: 'https://marca.com.ar/promo',
  imagen: img('/publicidad/marca/foto.webp'),
};
const TODOS: EspacioAnuncio[] = Object.values(ESPACIOS_POR_PAGINA).flat();

describe('publicidad: espacios y reglas', () => {
  it('ninguna página tiene más de 3 espacios', () => {
    for (const espacios of Object.values(ESPACIOS_POR_PAGINA)) expect(espacios.length).toBeLessThanOrEqual(MAXIMO_POR_PAGINA);
  });

  it('sin anuncios vendidos no se dibuja nada en ningún espacio (sin huecos)', () => {
    for (const espacio of TODOS) {
      const { container } = render(<EspacioPublicitario espacio={espacio} seccion="agenda" lista={[]} />);
      expect(container).toBeEmptyDOMElement();
    }
  });

  it('cada anuncio cargado pasa los controles y sus archivos existen con el peso permitido', () => {
    for (const a of ANUNCIOS) {
      expect(problemasAnuncio(a), a.id).toEqual([]);
      const archivos = [a.imagen, a.imagenAncha, a.logo, a.video?.poster, ...(a.carrusel ?? [])].filter(Boolean).map((i) => i!.src);
      for (const src of archivos) {
        const ruta = join(process.cwd(), 'public', src);
        expect(existsSync(ruta), src).toBe(true);
        const tope = src === a.imagenAncha?.src ? PESO_MAXIMO_KB.banner_ancho : a.formato === 'carrusel' ? PESO_MAXIMO_KB.carrusel_foto : PESO_MAXIMO_KB.imagen;
        expect(statSync(ruta).size / 1024, src).toBeLessThanOrEqual(tope);
      }
      if (a.video) expect(statSync(join(process.cwd(), 'public', a.video.src)).size / 1024).toBeLessThanOrEqual(PESO_MAXIMO_KB.video);
    }
  });

  it('frena video de más de 15 segundos, imágenes de otros dominios y links sin https', () => {
    const video: Anuncio = { ...base, formato: 'video', video: { src: '/publicidad/marca/v.mp4', poster: img('/publicidad/marca/p.webp'), segundos: VIDEO_SEGUNDOS_MAXIMO + 1, ancho: 1080, alto: 1920 } };
    expect(problemasAnuncio(video).join()).toMatch(/15 segundos/);
    expect(problemasAnuncio({ ...base, imagen: img('https://cdn.otro.com/a.webp') }).join()).toMatch(/fuera de \/publicidad/);
    expect(problemasAnuncio({ ...base, url: 'http://marca.com.ar' }).join()).toMatch(/https/);
    expect(problemasAnuncio({ ...base, titulo: 'x'.repeat(51) }).join()).toMatch(/título/);
    expect(problemasAnuncio(base)).toEqual([]);
  });

  it('respeta fechas y secciones, y rota parejo entre anunciantes del mismo espacio', () => {
    expect(anuncioPara('listado-tarjeta', 'agenda', '2026-12-31', [base])).toBeNull();
    expect(anuncioPara('listado-tarjeta', 'agenda', '2027-02-01', [base])).toBeNull();
    expect(anuncioPara('listado-tarjeta', 'agenda', '2027-01-15', [base])?.id).toBe(base.id);
    expect(anuncioPara('listado-tarjeta', 'agenda', '2027-01-15', [{ ...base, secciones: ['lugares'] }])).toBeNull();
    const otro = { ...base, id: 'otra-2027-01', anunciante: 'Otra' };
    const dias = ['2027-01-10', '2027-01-11', '2027-01-12', '2027-01-13'].map((f) => anuncioPara('listado-tarjeta', 'agenda', f, [base, otro])?.id);
    expect(new Set(dias)).toEqual(new Set([base.id, otro.id]));
    expect(anuncioPara('listado-tarjeta', 'agenda', '2027-01-15', [{ ...base, url: 'http://x.com' }])).toBeNull();
  });

  it('suma las UTM sin pisar las del anunciante', () => {
    const u = new URL(urlAnuncio(base, 'listado-tarjeta'));
    expect(u.searchParams.get('utm_source')).toBe('chehagamos');
    expect(u.searchParams.get('utm_medium')).toBe('display');
    expect(u.searchParams.get('utm_campaign')).toBe(base.id);
    expect(u.searchParams.get('utm_content')).toBe('listado-tarjeta');
    expect(new URL(urlAnuncio({ ...base, url: 'https://m.com/?utm_source=ig' }, 'listado-tarjeta')).searchParams.get('utm_source')).toBe('ig');
  });
});

describe('publicidad: cómo se dibuja cada formato', () => {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
  const vigente = (a: Partial<Anuncio>): Anuncio => ({ ...base, desde: hoy, hasta: hoy, ...a });

  it('tarjeta: etiqueta visible, link sponsored y foto con medidas (no salta al cargar)', () => {
    const { container } = render(<EspacioPublicitario espacio="listado-tarjeta" seccion="agenda" lista={[vigente({})]} />);
    expect(container.textContent).toContain(ETIQUETA_PUBLICIDAD);
    for (const a of container.querySelectorAll('a')) expect(a.getAttribute('rel')).toContain('sponsored');
    const foto = container.querySelector('img')!;
    expect(foto.getAttribute('width')).toBe('1200');
    expect(foto.getAttribute('height')).toBe('900');
    expect(foto.getAttribute('loading')).toBe('lazy');
  });

  it('video: sin sonido, no baja nada hasta estar en pantalla y lleva póster', () => {
    const a = vigente({ formato: 'video', imagen: undefined, video: { src: '/publicidad/marca/v.mp4', poster: img('/publicidad/marca/p.webp', 1080, 1920), segundos: 15, ancho: 1080, alto: 1920 } });
    const { container } = render(<EspacioPublicitario espacio="listado-tarjeta" seccion="agenda" lista={[a]} />);
    const v = container.querySelector('video')!;
    expect(v.muted).toBe(true);
    expect(v.getAttribute('preload')).toBe('none');
    expect(v.getAttribute('poster')).toBe('/publicidad/marca/p.webp');
    expect(v.hasAttribute('autoplay')).toBe(false);
  });

  it('banner, carrusel y "Presentada por" se marcan y no usan nada de terceros', () => {
    const banner = vigente({ id: 'b', formato: 'banner', espacios: ['listado-banner'], imagen: img('/publicidad/m/b.webp', 640, 200), imagenAncha: img('/publicidad/m/bw.webp', 1940, 500) });
    const carrusel = vigente({ id: 'c', formato: 'carrusel', espacios: ['guia-medio'], imagen: undefined, carrusel: [img('/publicidad/m/1.webp'), img('/publicidad/m/2.webp'), img('/publicidad/m/3.webp')] });
    const presentado = vigente({ id: 'p', formato: 'presentado', espacios: ['guia-arriba'], imagen: undefined, logo: img('/publicidad/m/logo.svg', 200, 60) });
    const r = render(
      <>
        <EspacioPublicitario espacio="listado-banner" seccion="agenda" lista={[banner]} />
        <EspacioPublicitario espacio="guia-medio" seccion="blog" lista={[carrusel]} />
        <EspacioPublicitario espacio="guia-arriba" seccion="blog" lista={[presentado]} />
      </>,
    );
    expect(r.container.querySelectorAll('aside.anuncio')).toHaveLength(3);
    expect(r.container.textContent).toContain('Presentada por');
    expect(r.container.querySelector('source')?.getAttribute('media')).toBe('(min-width: 48rem)');
    for (const el of r.container.querySelectorAll('img, source, video')) {
      const src = el.getAttribute('src') ?? el.getAttribute('srcset') ?? '';
      expect(src.startsWith('/publicidad/')).toBe(true);
    }
    expect(r.container.querySelector('script, iframe')).toBeNull();
  });
});
