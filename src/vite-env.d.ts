/// <reference types="vite/client" />

/** Definido en vite.config.ts: true en dev, `--mode drafts` y tests; false en `npm run build`. */
declare const __INCLUDE_DRAFTS__: boolean;

/** Catálogo filtrado en tiempo de build (vite.config.ts → catalogPlugin). */
declare module 'virtual:hagamos-catalog' {
  const data: unknown[];
  export default data;
}
