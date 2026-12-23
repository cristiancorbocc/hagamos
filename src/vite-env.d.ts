/// <reference types="vite/client" />

/** Definido en vite.config.ts: true en dev, `--mode drafts` y tests; false en `npm run build`. */
declare const __INCLUDE_DRAFTS__: boolean;

/** Definido en vite.config.ts: el día del armado en Buenos Aires (AAAA-MM-DD). Elige los anuncios del día. */
declare const __FECHA_ARMADO__: string;
/** true solo en el JS del navegador: la agenda viene validada y sin repetidos (vite.config.ts). */
declare const __AGENDA_ARMADA__: boolean;

/** Catálogo filtrado en tiempo de build (vite.config.ts → catalogPlugin). */
declare module 'virtual:hagamos-catalog' {
  const data: unknown[];
  export default data;
}
