// Reglas del chequeo de choques del video (dueño, 11/12/2026: "nada se pisa; todos los videos prolijos").
// Puro y sin dependencias: lo usa remotion/scripts/choques.mjs (que mide el DOM real con Chrome) y lo prueba
// src/social/maqueta.test.ts. Cada capa viene del DOM con { c: nombre (data-capa), e: escena, listo, x, y, w, h }.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ZONAS = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../scripts/social/zonas-seguras.json'), 'utf8'));
const L = ZONAS.vertical.lienzo;
const U = ZONAS.vertical.universal;
/** Zona segura universal (la misma de zonas.ts y de las placas). */
export const ZONA_SEGURA = { x: U.izq, y: U.arriba, x2: L.w - U.der, y2: L.h - U.abajo };

/** Capas que se miran contra todas las demás: todo lo que es texto, mapa, chip o subtítulo (las fotos y los fondos no tienen data-capa). */
const TOLERANCIA_ZONA = 6;
/** Capas con rotación o latido que pueden asomar unos px (etiquetas torcidas, pregunta, VS): margen extra a los costados. */
const ROTADAS = new Set(['etiqueta', 'pregunta', 'vs', 'titulo', 'numero-dato']);

const cruce = (a, b) => {
  const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return dx > 2 && dy > 2 ? { dx, dy } : null;
};

/**
 * Problemas de un cuadro. capas: lo que devuelve el Medidor. Solo cuentan las capas asentadas (listo): una que todavía
 * rebota al entrar no se compara, el choque que importa es el de la pantalla quieta.
 * Devuelve [{ tipo: 'cruce' | 'zona', capas: [a, b?], escena, detalle }].
 */
export function problemasDeCuadro(capas, zona = ZONA_SEGURA) {
  const vivas = capas.filter((c) => c.listo && c.w > 0 && c.h > 0);
  const out = [];
  for (let i = 0; i < vivas.length; i++)
    for (let j = i + 1; j < vivas.length; j++) {
      const a = vivas[i];
      const b = vivas[j];
      const c = cruce(a, b);
      if (c) out.push({ tipo: 'cruce', capas: [a.c, b.c], escena: a.e ?? b.e ?? null, detalle: `${a.c} y ${b.c} se pisan (${Math.round(c.dx)}×${Math.round(c.dy)} px)` });
    }
  for (const a of vivas) {
    const t = TOLERANCIA_ZONA + (ROTADAS.has(a.c) ? 14 : 0);
    const afuera = [];
    if (a.x < zona.x - t) afuera.push(`izquierda ${Math.round(zona.x - a.x)} px`);
    if (a.x + a.w > zona.x2 + t) afuera.push(`derecha ${Math.round(a.x + a.w - zona.x2)} px`);
    if (a.y < zona.y - t) afuera.push(`arriba ${Math.round(zona.y - a.y)} px`);
    if (a.y + a.h > zona.y2 + t) afuera.push(`abajo ${Math.round(a.y + a.h - zona.y2)} px`);
    if (afuera.length) out.push({ tipo: 'zona', capas: [a.c], escena: a.e ?? null, detalle: `${a.c} sale de la zona segura (${afuera.join(', ')})` });
  }
  return out;
}

/** Cuadros a medir: uno cada `paso` y los dos primeros de cada escena ya asentada se cubren con el paso corto. */
export function cuadrosAMedir(total, paso = 12) {
  const fs = [];
  for (let f = 6; f < total - 1; f += paso) fs.push(f);
  fs.push(total - 2);
  return [...new Set(fs)];
}

/** Voz de prueba con marcas por palabra (para guiones sin voz real): mismo formato que voz.mjs, sin audio. */
export function vozDePrueba(textos, { porPalabra = 0.13, porLetra = 0.05, pausa = 0.55 } = {}) {
  const palabras = [];
  const bloques = [];
  let t = 0.2;
  for (const texto of textos) {
    const ws = texto.replace(/\*/g, '').split(/\s+/).filter(Boolean);
    const desde = t;
    for (const w of ws) {
      const t1 = t + porPalabra + porLetra * w.replace(/[^\p{L}\p{N}]/gu, '').length;
      palabras.push({ w, t0: Math.round(t * 1000) / 1000, t1: Math.round(t1 * 1000) / 1000 });
      t = t1 + 0.02;
    }
    bloques.push({ desde: Math.round(desde * 1000) / 1000, hasta: Math.round(t * 1000) / 1000 });
    t += pausa;
  }
  return { archivo: '', palabras, bloques };
}
