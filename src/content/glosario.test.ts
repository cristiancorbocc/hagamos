import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Glosario (dueño, 13/12/2026, PRO-08): Actividad = con fecha (agenda), Lugar = sitio fijo, Idea = sin fecha (Ideas),
// Salida = lo que arma la persona. "Plan" es palabra libre. Acá solo se frenan las mezclas más claras.
const leer = (ruta: string) => readFileSync(ruta, 'utf8');

describe('glosario: cada término nombra su tipo', () => {
  it('las ideas guardadas se llaman ideas, no planes', () => {
    const saved = leer('src/pages/SavedPage.tsx');
    expect(saved).not.toMatch(/Plan no disponible|Este plan ya no está|planes de Ideas/);
    expect(leer('src/components/MiSalidaPanel.tsx')).not.toMatch(/planes de Ideas/);
    expect(leer('src/pages/IdeaDetailPage.tsx')).not.toMatch(/Este plan implica/);
    expect(leer('src/pages/IdeasPage.tsx')).not.toMatch(/todos los planes para esta búsqueda/);
  });

  it('lo que tiene fecha es una actividad: contadores y barrios sin actividades', () => {
    expect(leer('src/pages/HomePage.tsx')).not.toMatch(/'plan hoy'|'planes hoy'/);
    expect(leer('src/pages/PlaceDetailPages.tsx')).not.toMatch(/no hay planes con fecha/);
    expect(leer('src/places/barrios.ts')).not.toMatch(/Los planes con fecha de los barrios/);
    expect(leer('src/pages/PlanesPage.tsx')).not.toMatch(/tipo de salida/);
  });

  it('una actividad de la agenda nunca se llama idea', () => {
    for (const f of ['src/pages/AgendaPage.tsx', 'src/pages/HoyPage.tsx', 'src/components/EventCard.tsx']) {
      let txt = '';
      try { txt = leer(f); } catch { continue; }
      const visible = txt.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
      expect(visible, f).not.toMatch(/>[^<{]*\b(la|esta|cada) idea\b/);
    }
  });
});
