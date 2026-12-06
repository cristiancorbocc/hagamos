# 13 — Modelo de misión y algoritmo exacto del recomendador

Este documento resuelve ambigüedades entre modelos de contenido y reglas de recomendación. Prevalece sobre representaciones anteriores del selector; el schema JSON y tests deben coincidir exactamente.

## 1. Tipos normativos

```ts
export type DurationBand = 'short' | 'medium' | 'long';
export type BudgetBand = 'free_required' | 'low_optional_cost' | 'flexible';
export type Setting = 'home' | 'out' | 'either';
export type Environment = 'indoors' | 'outdoors' | 'both';
export type Energy = 'calm' | 'active' | 'mixed';
export type Style = 'play' | 'conversation' | 'creative' | 'surprise' | 'teamwork' | 'exploration' | 'calm';
export type EditorialStatus = 'draft' | 'reviewed' | 'approved';

export interface Mission {
  id: string;                    // kebab-case estable, nunca dato personal
  version: number;               // entero >= 1
  locale: 'es-AR';
  audience: 'couple';
  title: string;                  // 3–8 palabras idealmente
  hook: string;                   // una oración breve
  steps: [string, string, string, ...string[]]; // min 3, max 6
  estimatedMinutes: number;       // entero > 0
  durationBand: DurationBand[];   // al menos 1
  requiredCost: boolean;
  budgetBand: BudgetBand;
  optionalCosts: string[];
  setting: Setting;
  environment: Environment;
  energy: Energy;
  styles: Style[];                // 1–3, usado para diversidad
  prepMinutes: number;            // entero >= 0
  materialsOptional: string[];
  variants: { rain?: string; lowEnergy?: string; home?: string; outdoors?: string };
  safetyNotes: string[];
  accessibilityNotes: string[];
  editorialStatus: EditorialStatus;
  published: boolean;             // true solo si status=approved
}
```

MVP con JSON estático no necesita timestamps ni author IDs. Añadir timestamps/backend solo con decisión de modelo de datos. Schema valida `published === (editorialStatus === 'approved')` antes de exponer, y en CI se permite draft/unpublished.

### Coherencia de presupuesto

- `free_required` implica `requiredCost=false` y ningún paso depende de comprar/consumir algo.
- `low_optional_cost` implica `requiredCost=false`; puede listar costos optativos claramente.
- `flexible` puede tener requiredCost true/false; si `requiredCost=true`, el selector no lo muestra si la persona marcó “sin gasto obligatorio”.
- No hay montos monetarios en seed. No llamar “gratis” cuando hace falta transporte, ticket o insumo.

### Coherencia de escenario

- `setting='home'` no puede depender de lugar público.
- `setting='out'` significa actividad requiere salir de casa; se evalúa para interior público u outdoor según environment.
- `setting='either'` debe tener al menos una variante usable en cada contexto disponible.
- `environment='both'` significa que existe forma indoor y outdoor sin que ambas sean obligatorias.

## 2. Input y output

```ts
interface Preferences {
  duration: DurationBand | 'any';
  budget: BudgetBand; // seleccionado como límite: free_required | low_optional_cost | flexible
  setting: Setting;
  energy: Energy | 'any';
  environment: Environment | 'both';
  seed: string;                  // aleatorio por sesión, no PII
  excludedIds: string[];
}
interface RecommendationResult {
  missions: Mission[];           // 0–3
  relaxed: Array<'energy'|'environment'>;
  messageKey?: 'no-results'|'relaxed-secondary-filters'|'fewer-than-three';
}
```

No enviar input a servidor en MVP. `seed` aleatoria local no ligada a usuario.

## 3. Reglas duras (nunca relajar silenciosamente)

Excluir siempre si: draft/no aprobado/no publicado; locale incorrecto; audience != couple; `requiredCost=true` cuando budget free_required o low_optional_cost; setting incompatible; duración no compatible tras tolerancia indicada abajo; ID excluido si quedan opciones no excluidas.

### Duración

Mapa estimado: `short` 30–60 min; `medium` 60–120 min; `long` 120+ min. Misión puede pertenecer a bandas contiguas si estimatedMinutes está en borde. Si input es `short`, aceptar missions con estimatedMinutes <= 75; `medium`, 45–150; `long`, >=90. Si el usuario elige `any`, no filtrar. La tolerancia es fija por defecto y debe estar cubierta por tests; no inventar “30 minutos” exactos cuando estimación es rango. La UI muestra `estimatedMinutes` como aproximación (“unos N min”).

### Setting

- Preferencia home acepta `home` o `either`, pero solo `either` si tiene variante home ejecutable.
- out acepta `out` o `either` con variante out.
- any acepta cualquiera.
- Si una variación no existe, no declarar que la idea aplica en ese contexto.

### Budget

- free_required: solo `requiredCost=false && budgetBand='free_required'`.
- low_optional_cost: `requiredCost=false` y `budgetBand` free_required o low_optional_cost.
- flexible: cualquiera.

## 4. Puntuación determinística

Después de filtrar reglas duras, asignar:
- duración: 3 exact band match, 1 solo tolerancia por minutos, 0 para any;
- setting: 4 exact, 2 either con variant, 0 any;
- budget: 4 band exact, 2 menos costo, 0 flexible;
- energy: 2 exact, 1 mixed compatible, 0 any;
- environment: 2 exact, 1 both compatible, 0 any;
- recency/session diversity: 1 si no mostró previamente en sesión; si ya mostró y hay alternativas, excluir.

Las puntuaciones son solo orden. No exponer el total ni usarlo para comercializar. En empate, ordenar por hash determinístico `hash(seed + mission.id)`; no cambiar resultado en refresh si session seed persiste. No sesgar hacia categorías con monetización.

## 5. Selección de hasta tres y diversidad

1. Tomar candidatos hard-valid.
2. Si ningún candidato por preferencias secundarias, relajar en este orden: environment, energy. Una dimensión por etapa y devolver `relaxed` para avisar al usuario. Nunca relajar costo, setting, duración, audience o publicación.
3. Ordenar por score y desempate hash.
4. Elegir máximo 3, evitando repetir style principal: principal = primer `styles[]` de catálogo. En segunda pasada permitir duplicado solo si no hay otra alternativa; diversidad categoría/style tiene menor prioridad que reglas duras.
5. Excluir previamente vistos; si al excluir queda cero pero existían opciones, ofrecer acción “Ver de nuevo” para la pareja; no resetear sin aviso.
6. Si quedan 1–2, mostrarlas con mensaje “Encontramos X ideas con estos filtros”; no inventar faltantes.
7. Nunca lanzar generative model, fetch, geolocation, analytics call o precio en runtime.

## 6. Contenido seed actual

Los 6 objetos bajo `content/missions_seed.json` son examples/drafts. Antes de importarlos, corregir incompatibilidades a este schema. Por ejemplo, `budgetBand='free_required'` requiere que `requiredCost=false`; verificar que las instrucciones/variantes no presupongan costo ni desplazamiento obligatorio. Las ideas deben permanecer unpublished hasta revisión humana. No hay target de 60 para prototype; target 60 aprobadas es gate de beta pública.

## 7. Pruebas obligatorias

- schema valida todos los campos, límites, enums y consistencias.
- NPE: no publicación/draft/nombre duplicado.
- Budget matriz: free/low/flexible × requiredCost & band.
- Setting matriz con/sin variantes home/out.
- Tolerancias en fronteras short 75, medium 45/150, long 90.
- Relajación solo secondary y orden environment → energy; resultado indica relajación.
- 3 cards máximo, diversidad y fallback duplicado documentado.
- Stable seed => stable order; distintas seeds pueden alterar empates.
- Excluded IDs siempre omitidos cuando hay alternativas y repetición voluntaria explícita.
- Empty pool resultado [] más mensaje; no invoca API.
