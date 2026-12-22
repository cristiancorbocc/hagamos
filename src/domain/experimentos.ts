// Tipos del registro único de experimentos (content/experimentos.json). Lo lee scripts/experimentos.mjs.
// Regla (12/12/2026, hallazgo LOOP-05): todo experimento nuevo entra acá con métrica, línea base, umbral y fecha de
// lectura; al cerrarlo se escribe la decisión. Nada inventado: sin dato, la línea base es null.

export type AreaExperimento = 'seo' | 'redes' | 'producto' | 'agenda' | 'medicion';
export type EstadoExperimento = 'abierto' | 'gano' | 'perdio' | 'sin_datos';
export type OpExperimento = '>=' | '<=';

/** Una comprobación contra Search Console (content/analytics/latest.json → searchConsole). */
export interface ChequeoGsc {
  /** `pagina`: la URL termina en `match`. `consultas`: la búsqueda contiene alguno de los textos de `match`. */
  tipo: 'pagina' | 'consultas';
  match: string | string[];
  campo: 'position' | 'ctr' | 'clicks' | 'impressions';
  op: OpExperimento;
  valor: number;
  /** Varias filas que coinciden se juntan: clics e impresiones suman, la posición se pondera por impresiones. */
  nota?: string;
}

export type MetricaExperimento =
  /** Es una prueba del ciclo semanal: umbral, línea base y estado viven en context/ciclo-semanal.json (misma P<n>). */
  | { tipo: 'ciclo' }
  | { tipo: 'gsc_checks'; checks: ChequeoGsc[]; impresionesMin?: number }
  | { tipo: 'ga4_evento'; evento: string; op: OpExperimento; valor: number }
  /** % de sesiones desde redes que traen la pieza (utm_content) en latest.json → social.rows. */
  | { tipo: 'social_pieza_pct'; op: OpExperimento; valor: number }
  /** Sin cálculo automático todavía: `fuente` dice dónde mirar. Queda "sin datos" con eso como faltante. */
  | { tipo: 'manual'; fuente: string }
  /** Prueba de redes: vive, se mide y se cierra en content/social/pruebas.json (plan-dia.mjs). */
  | { tipo: 'prueba_redes'; resultado: { medidas: number; aciertos: number } | null };

export interface Experimento {
  id: string;
  area: AreaExperimento;
  /** Referencia a la prueba P<n> de context/ciclo-semanal.json (si es una del ciclo semanal). */
  ciclo?: string;
  titulo?: string;
  hipotesis?: string;
  metrica: MetricaExperimento;
  /** De dónde sale el dato (archivo, reporte o consulta). */
  fuente?: string;
  /** Número antes del cambio, o null con la nota "sin línea base". */
  linea_base?: { valor: number | null; nota: string };
  /** Qué hace que gane, en palabras. `fijado_12_12` marca los umbrales que se pusieron al migrar (12/12/2026). */
  umbral?: { texto: string; fijado_12_12?: boolean };
  /** Fecha del cambio aplicado (AAAA-MM-DD): un dato anterior no lo mide. */
  inicio?: string | null;
  /** Fecha de lectura (AAAA-MM-DD). */
  lectura?: string | null;
  estado: EstadoExperimento;
  /** Decisión escrita al cerrarlo: qué se hace con lo que pasó. null mientras esté abierto. */
  decision: string | null;
  /** Archivo donde nació, para no perder el contexto. */
  origen?: string;
}

export interface RegistroExperimentos {
  nota: string;
  experimentos: Experimento[];
}
