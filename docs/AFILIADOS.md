# Programas de afiliados (investigado el 07/12/2026)

Decisión del dueño del 07/12/2026: afiliados y patrocinios sí, siempre identificados (`docs/PRINCIPIOS.md`).
Las comisiones salen de las páginas de cada programa o de directorios de afiliación y **cambian**: confirmarlas en el
panel antes de activar. El alta (cuenta, términos, datos de cobro) la hace el dueño; Claude solo pone los links.

| Prioridad | Programa | Dónde va en el sitio | Comisión (a confirmar) | Notas |
|---|---|---|---|---|
| 1 | **Civitatis** (directo; ALTA 22/12/2026, prendido el 28/12 en español: `CIVITATIS_POR_LUGAR`, `CIVITATIS_POR_ESCAPADA` y `/de-visita`; links con `aid` y `cmp` = ubicación; cookie 30 días) | `/en`, `/de-visita`, lugares turísticos, tours | 8–10% según volumen; 1 € por asistente a free tours | En español, fuerte en Argentina. Pide web operativa de viajes. Paga por transferencia o PayPal |
| 2 | **GetYourGuide** (directo; ALTA 19/12/2026, partner_id en `config.ts`, prendido en /en/places, /en/walks y /en/day-trips) | Mismas páginas, público en inglés | 5–8% según red; cookie 30 días | Fuentes no coinciden: ver el portal oficial |
| 3 | **Viator** (Tripadvisor) | Mismas páginas | 8% directo (4% en Awin); cookie 30 días | Cobra después de la fecha del tour |
| 4 | **Booking.com** (directo o vía Awin) | `/escapadas` (alojamiento) | Variable (4% en Awin; el directo paga parte de la comisión de Booking) | Se cobra después de la estadía; pagos lentos |
| 5 | **Mercado Libre Afiliados** | Guías del blog con equipo (pileta, camping, picnic) | Hasta 15% según categoría (tasa de lanzamiento) | Cobro en Mercado Pago; hay que facturar |
| — | Ticketeras (Passline, Ticketek, Alternativa Teatral, Entradaweb) | Botón "Entradas" | Sin programa público | Acuerdo directo: va en la etapa de Destacados |

Reglas para los links: `rel="sponsored noopener"`, marca visible "Link de afiliado" (o, desde el 19/12/2026 por pedido del dueño, tarjeta con gancho y botón y el aviso de comisión en letra chica, sin la etiqueta gris: GetYourGuide en inglés), nunca en lugar del link a la
fuente oficial (va al lado), nunca en redes con precio. Medir `affiliate_click` en GA4 (programa y página, sin datos
personales).
