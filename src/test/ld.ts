// Los tests leen el JSON-LD como objeto suelto: lo tipado (schema-dts) es para armarlo, no para inspeccionarlo.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LooseLd = Record<string, any>;
export const loose = (ld: unknown) => ld as LooseLd;
export const looseAll = (lds: readonly unknown[]) => lds as LooseLd[];
