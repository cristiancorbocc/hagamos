# Huecos de cobertura: lo que existe en Buenos Aires y la guía todavía no tiene

Revisión del 17/12/2026 (pedido del dueño: "¿hay algo espectacular que no estemos levantando?"). **Solo Ciudad de
Buenos Aires** (dueño, 17/12): el conurbano queda fuera de esta lista (las escapadas siguen aparte). Lo leen los curadores
antes de su corrida: atacar de arriba hacia abajo, siempre con fuente abierta y verificada (nada inventado).
Al cerrar un hueco, tacharlo acá con la fecha.

## Foto del 17/12/2026

Lugares 688 · Escapadas 69 · Agenda curada 259 · Agenda del importador 163.

| Rubro | En la guía | Universo real (fuente) | Hueco |
|---|---|---|---|
| Teatro con fecha (obras en cartel) | 31 curadas + importador | ~220 salas: 8 oficiales, 28 comerciales, ~170 independientes (Universidad de Palermo); 5 o 6 estrenos off por semana (Ciudad) | **El más grande.** Alternativa Teatral, Teatrina y AllAccess bloquean al robot: ir sala por sala con web propia |
| Milongas | 10 lugares | ~30 por noche, todos los días (Mapa Milonguero 2026 de la Ciudad, PDF en buenosaires.gob.ar) | ~60 milongas semanales fijas, cada una con día y sala |
| Bares Notables | 38 | 90 en el catálogo oficial (12 nuevos en agosto de 2026) | 52, con fuente oficial única y foto de Commons |
| Museos | 62 | 11 o 12 de la Ciudad + nacionales, privados y universitarios (Turismo BA lista varias páginas) | ~50 a 80 |
| Cines y ciclos | casi nada (Lugones bloqueado) | complejos comerciales, Gaumont, Cosmos, MALBA Cine, Cine Lorca, ciclos gratis | Cines como lugar + ciclos con fecha |
| Stand-up | 3 lugares | decenas de salas y bares con show fijo semanal | ~20 salas |
| Boliches y fiestas | 2 lugares, 17 fiestas | Passline bloquea; la mayoría vive en Instagram | Usar pistas de IG (Meta, gratis) + web del organizador |
| Deporte para ver | 4 planes | fútbol (fixture oficial), turf (Palermo), polo, rugby, básquet, carreras de calle | Fixtures de la temporada 2027 cuando salgan |

## Íconos que faltan (buscados uno por uno el 17/12/2026)

Lugares o experiencias estables: Esquina Carlos Gardel y Rojo Tango
(cena show), Cine Gaumont, free tours y bike tours a pie o en bici (con operador de web propia), trampolines,
paintball, cabalgatas, vuelo de bautismo en helicóptero o avioneta, Distrito Arcos (outlet).

Grandes eventos anuales (cargar en cuanto haya fecha oficial): Lollapalooza Argentina (marzo), Cosquín Rock,
Primavera Sound si vuelve, Feria del Libro (La Rural, abril y mayo), arteBA, Gallery Nights, Casa FOA, BA Food Week,
Mundo Gourmet, Abierto Argentino de Polo (noviembre y diciembre, Palermo), Fuerza Bruta (si tiene temporada).

## Qué frena y qué lo destraba

1. **La rutina de la nube no puede abrir los sitios** (bitácora de agenda, 15 al 17/12: sumó 0, 0, 0). El entorno de la
   nube YA tiene acceso a internet Completo (lo mostró el dueño el 17/12): son los sitios argentinos los que bloquean a
   los servidores de afuera. Prueba del 17/12 desde la PC del dueño: abren la agenda LINDA, el Planetario, Konex, el
   Colón, Bellas Artes y Niceto (los seis fallan desde la nube). Solución (17/12, sin depender de la PC del dueño):
   `scripts/firecrawl-scrape.mjs` entra desde Argentina con el proxy común, 1 crédito por página (probado con el
   Planetario). Bonus: Entradas BA, la boletería oficial de la Ciudad, lista todos los eventos de cada espacio en una
   sola página (`entradasba.buenosaires.gob.ar/espacios/<id>`).
2. **Portales que bloquean a robots** (Alternativa Teatral, Passline, Teatrina, Ticketek): no se fuerzan. Se usan
   para enterarse y se verifica en la web de la sala o del organizador.
3. **Lo que vive solo en Instagram** (milongas, ferias, fiestas, stand-up): pistas por la API de Meta (gratis) y
   ampliar `content/curaduria/cuentas-pistas.json`.
4. **Presupuesto de Firecrawl** (1000 créditos por período, plan gratis; dueño 17/12: gratis hasta tener sponsors):
   primero el intento directo gratis, después un listado por sitio por día, nunca ficha por ficha ni el proxy caro.

## Fuentes nuevas sumadas el 17/12/2026 (estado por-verificar en fuentes-curaduria.json)

Centros culturales extranjeros (CCEBA, Goethe, Alliance Française, Istituto Italiano), Borges, Fundación OSDE, Rojas,
Derecho UBA, Biblioteca Nacional, visitas guiadas (Ciudad, Casa Rosada, Congreso, Legislatura), Amigos de la
Astronomía, carreras de calle, AFA, Hipódromo de Palermo, Liga Nacional, URBA, Buenos Aires Celebra (colectividades),
Resident Advisor y conciertos de la Catedral. Además: datos abiertos de la Ciudad para lugares, calendarios que
publican las salas en el importador y el formulario "Publicá tu evento gratis" (llega por mail, se verifica antes).
Pendiente: sumar cuentas de Instagram de milongas, ferias, stand-up y productoras a `cuentas-pistas.json`.

## Avance del 17/12/2026 (noche)

- Lugares: 688 → 739 (51 de datos abiertos de la Ciudad: centros culturales, galerías, museos, teatros, parques).
  Los conjuntos de espacios culturales son de 2019: cada uno se confirmó en su web; los de buenosaires.gob.ar daban
  403 (probar con firecrawl-scrape, que entra desde Argentina). Bibliotecas y clubes (marzo 2025) quedan pendientes.
- **Freno nuevo: el banco de fotos de referencia está en cero.** Antes de sumar lugares sin foto exacta, ampliar los
  bancos `ref-*` con fotos limpias (sin marcas ni caras reconocibles; nada de instrumentos de negocio) o priorizar
  lugares con foto exacta de Commons.
- Importador: Venti, Alpogo, Eventbrite y Bebop (~115 eventos nuevos en el dry-run).
