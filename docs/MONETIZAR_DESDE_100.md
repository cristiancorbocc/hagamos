# Monetizable desde 100 visitas por día

Decisión del dueño (20/12/2026): "Me gusta lo del destacado, pero me gustaría cuando tengamos 100 visitas diarias.
Comenzá a anotar todo lo monetizable a partir de las 100 visitas diarias promedio."

## La regla

- **Umbral:** promedio de **100 sesiones de personas por día en los últimos 28 días** (GA4 limpio, sin robots ni
  pruebas; `docs/AUDITORIA_ANALYTICS.md`). Al 19/12/2026: ~24 por día.
- Hasta el umbral, todo lo de esta lista queda **anotado o construido y apagado**. No se ofrece en el sitio ni en
  redes ni por mail.
- Toda idea nueva de monetización que no esté ya activa **se anota acá** (fecha, qué es, dónde va, qué necesita del
  dueño) en vez de construirse o prenderse.
- Cuando el parte del orquestador marque el umbral cumplido, se le avisa al dueño con esta lista ordenada y él elige
  qué se prende. Nada se prende solo.

## Lo que ya está activo (no depende del umbral)

Publicidad directa vendida a mano (`/publicidad`), GetYourGuide en las páginas en inglés, Civitatis apenas llegue el
código y el sello «Recomendado» (es gratis: trae enlaces y tráfico).

## La lista

| Fecha | Qué | Dónde va | Estado | Qué necesita del dueño |
|---|---|---|---|---|
| 20/12/2026 | **Destacar mi evento** (pago, marcado «Destacado», sube arriba, máx. 3 por lista) | /agenda/publica-tu-evento, agenda del día y del finde | Construido y apagado: `DESTACAR_EVENTO_ACTIVO` en `src/events/publicaEvento.ts` | Precio en `contratos.json` y link de Mercado Pago |
| 20/12/2026 | **Lugar destacado** (la misma idea para bares y restaurantes, marcado) | Listas de lugares por barrio y tipo | Idea | Precio y link de cobro |
| 20/12/2026 | **Patrocinio de sección** ("El finde, presentado por X") | /agenda/este-finde, /escapadas | Idea | Vender al anunciante |
| 20/12/2026 | **Booking.com** (afiliado) | /escapadas (alojamiento) | Idea; espera el umbral y va primero (dueño 22/12) | Alta en Booking o Awin y datos de cobro |
| 20/12/2026 | **Mercado Libre Afiliados** | Guías de pileta, camping, picnic y playa | Idea; espera el umbral, después de Booking (dueño 22/12) | Alta y facturar |
| 20/12/2026 | **Ticketeras con programa de afiliados** (Fever u otras, a confirmar) | Botón "Entradas" de agenda y experiencias | Por investigar | Alta |
| 20/12/2026 | **Guías "presentadas por"** una marca, marcadas y sin tocar el criterio editorial | Blog | Idea | Vender al anunciante |
| 20/12/2026 | **Paquetes de temporada** (Carnaval, vacaciones de invierno, fin de año) para anunciantes | Sitio + redes | Idea | Vender al anunciante |
| 20/12/2026 | **Newsletter o canal de WhatsApp con un espacio patrocinado** | Envío semanal | Idea (las comunicaciones salientes siguen en "todavía no", 07/12) | Habilitar el canal |
| 29/12/2026 | **Sello de un comercio en el Pasaporche**: un bar o local paga por tener su sello, marcado como publicidad y aparte de los 10 gratis de cada barrio | Pasaporche | Idea (dueño, 29/12) | Beta abierta a todos y gente jugando |

Siguen afuera, también con más tráfico: redes de anuncios como AdSense (decisión del dueño, 17/12/2026).
