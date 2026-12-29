---
name: hagamos-juegos
description: Use when designing, building, reviewing or improving a game on chehagamos.com (/juegos: Famoso por barrio, Desafío del día, or any new game). Holds the owner's game rules, the craft bar (game feel, core loop, difficulty, replay, sharing), the build workflow and the playtest checklist a game must pass before it ships.
---

# Che, hagamos: Juegos

Meta del dueño: juegos que compitan con los mejores del mundo (nivel Wordle, Duolingo, Kahoot), no un quiz básico.
Reglas aprobadas y detalle de cada juego: `context/juegos-reglas.md`. Código: `src/juegos/`, `src/pages/JuegosPage.tsx`.
Para lo visual, sumar `hagamos-ux-ui` e `impeccable`; para el código, `web-dev` y `hagamos-engineering`.

## Reglas del dueño (no se negocian)
- Juegos es sección propia del menú. Sin registro para jugar (las cuentas son futuro y piden OK del dueño), salvo
  el **Pasaporche**, que ya tiene cuentas y su propia guía: `docs/PASAPORCHE.md`.
- **Famoso por barrio salió de Beta el 29/12/2026 (dueño).** Se presenta como gratis, para jugar en familia y con amigos, y tiene
  «Contanos cómo mejorarlo» en el inicio y al terminar (`Opinar` con tipo `juego`: la nota va a GA4 y el comentario llega por mail).
  Las redes hacen una pieza por día del juego (`scripts/social/famoso-del-dia.mjs`). El Pasaporche sigue en Beta.
- Cada partida cambia: primero lo que ese navegador no vio (memoria en localStorage, sin datos personales).
- Partidas largas de varias rondas: mínimo ~20 min (por defecto ≈35). Formatos cortos aparte (Desafío del día: 5
  preguntas en ~2 min, iguales para todos por fecha de Buenos Aires, racha con 1 día de gracia por semana).
- Verdad: cada dato del juego sale de una fuente verificada (pistas: barrio + año y después hitos reales).
  Excluidos y quiénes se quedan: `EXCLUIDOS` en `src/juegos/famosos.ts` (no volver a proponer sacar a Moria ni a Sofovich).
- Música propia lo-fi + funk suave (`src/juegos/musica.ts`); nunca 8-bit ni retro. Video explicativo antes de jugar,
  corto: ~1,5 min con solo el título de cada ronda (dueño, 13/12/2026: "muy largo, tedioso"); el detalle de cada ronda
  ya se explica en pantalla antes de jugarla.
- Albus 2.0, la mascota (dueño, 11/12/2026; guía de uso en `docs/ALBUS_PERSONAJE.md`), acompaña los juegos: festeja al acertar, se sorprende con el error y guiña
  en la portada. Componente `Albus` (`src/components/Albus.tsx`), siempre decorativo y sin tapar nada. Nunca pisa
  texto (dueño, 13/12/2026): el lugar se busca contra **todo** texto visible y el aire del saltito; se controla en el
  navegador recorriendo todas las pantallas del juego.
- Revelar una respuesta grande (la pregunta final) nunca es automático: al terminar el tiempo, pausa y botón "Ver la
  respuesta final" (dueño, 13/12/2026: "se devela muy rápido").

## La vara de calidad (qué hace grande a un juego)
1. **Bucle central claro en 5 segundos:** la persona entiende qué hacer sin leer. Primera jugada en ≤10 s desde que entra.
2. **Sensación de juego:** cada toque responde en <100 ms con algo visible (color, movimiento corto, sonido opcional).
   Acierto y error se sienten distintos. Animaciones 150–300 ms, respetando `prefers-reduced-motion`.
3. **Curva de dificultad:** arranca fácil (primer acierto casi seguro), sube de a poco, y la última ronda tiene un pico.
   Nunca 3 errores seguidos sin una pregunta más accesible.
4. **Ganas de volver:** algo nuevo cada partida, récord personal, racha diaria, "te faltó poco" al perder.
5. **Para compartir:** resultado en una tarjeta sin spoilers (estilo cuadraditos), con link a la web y el evento
   `compartir_whatsapp` (skill `whatsapp-share-optimizer`). Lo compartido debe dar ganas de jugar al que lo recibe.
6. **Puente a salir:** al terminar, un plan real relacionado (el barrio del famoso, un lugar de la agenda). Los
   juegos existen para que la gente salga: entretenimiento primero.
7. **Porteño y humano:** textos con voz de la marca (`hagamos-brand`), festejos cortos, nunca burlarse del error.

## Accesibilidad y técnica
- Celular primero (375 px), claro y oscuro, objetivos táctiles ≥44 px, se juega con teclado, contraste AA.
- Nada de color como única señal (acierto = color + ícono + texto). Lector de pantalla anuncia el resultado.
- Peso: cada juego se carga aparte (lazy) para no tocar el presupuesto de JS inicial (150 kB). Sin dependencias nuevas.
- Funciona sin conexión una vez cargado. Sin backend: todo determinístico en el repo (semilla por fecha o por partida).
- Medición GA4 (`docs/ANALYTICS_EVENTOS.md`): empezar, terminar, abandonar (en qué ronda), compartir y el puente a un plan.

## Cómo se hace un juego nuevo
1. Una página en `context/juegos-reglas.md`: bucle central, rondas, duración, de dónde salen los datos, qué cambia entre
   partidas, cómo se comparte y a qué plan lleva. Juegos nuevos o cambios de formato: con OK del dueño (anotar en
   `ESTADO.md` 👤 y la respuesta en `DECISIONS.md`). Mejoras dentro de un juego aprobado: sin preguntar.
2. Lógica pura en `src/juegos/<juego>.ts` con tests (sorteo sin repetir, dificultad, semilla, datos verificados).
3. Pantalla, después video explicativo y música.
4. Jugarlo de verdad en el navegador integrado (celular y compu, claro y oscuro) antes de darlo por terminado.

## Checklist antes de publicar (todo en sí)
- [ ] Se entiende y se juega la primera vez sin instrucciones.
- [ ] Dos partidas seguidas son claramente distintas.
- [ ] Ningún dato sin fuente; ningún excluido aparece.
- [ ] Acierto y error se sienten distintos y responden al instante.
- [ ] Tarjeta para compartir sin spoilers y puente a un plan real al final.
- [ ] 375 px, oscuro, teclado, `prefers-reduced-motion`, sin errores en consola.
- [ ] Tests verdes y `npm run check` en verde; eventos de GA4 disparan.
- [ ] Duración real medida contra la regla (≥20 min las partidas largas).
