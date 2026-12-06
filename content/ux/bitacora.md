# Bitácora del guardián de UX/UI

Lo último arriba. Cada entrada: "Guardián UX (fecha) · superficie", puntaje /20 (impeccable audit), qué se arregló,
qué quedó y líneas "👤 Para el dueño:" si algo lo necesita. Rol: `.claude/agents/guardian-ux.md`. Sistema: `docs/UX_UI.md`.

## Auditoría inicial (06/12/2026) · todo el sitio

Puntaje 16/20 (bueno): accesibilidad 4, rendimiento 2, tema 4, adaptación 3, integridad 3.

- Arreglado: "← Volver" y Atrás perdían filtros y scroll; Escapadas sin filtro en la dirección; agenda y lugares
  sin resultados quedaban en blanco; acciones de la ficha al final y "Cómo llegar" escondido; `--surface-muted` faltaba
  en modo oscuro; contraste AA del número del filtro activo de Escapadas; avisos con barra lateral; dato falso "la agenda
  se actualiza lunes, miércoles y viernes"; barra fija "Mandar al grupo / Cómo llegar" en el celular.
- Automatizado: `npm run qa:flujos` (8 recorridos) en CI y en el robot de producción de las 6:00.
- Quedó: velocidad de Lighthouse 65–82 en local (mirar CI; candidato `/lugares` con 260+ tarjetas en la carga
  inicial).
- 👤 Para el dueño: ¿sacamos la etiqueta chica "Planes en Buenos Aires" arriba del título de la portada?
