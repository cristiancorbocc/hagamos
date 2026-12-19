# Programas de afiliados (investigado el 07/12/2026)

Decisión del dueño del 07/12/2026: afiliados y patrocinios sí, siempre identificados (`docs/PRINCIPIOS.md`).
Las comisiones salen de las páginas de cada programa o de directorios de afiliación y **cambian**: confirmarlas en el
panel antes de activar. El alta (cuenta, términos, datos de cobro) la hace el dueño; Claude solo pone los links.

| Prioridad | Programa | Dónde va en el sitio | Comisión (a confirmar) | Notas |
|---|---|---|---|---|
| 1 | **Civitatis** (directo, sin red) | `/de-visita`, `/escapadas/tigre`, `/en/day-trips` (12/12/2026; `src/config/afiliados.ts`, código en `CIVITATIS_AFILIADO`) | 8% (<1.000 €/mes), 9% (hasta 5.000 €), 10% (más); 1 € por asistente a free tours; cookie 30 días (verificado 12/12/2026) | Pide web operativa de viajes. Paga en euros desde 50 € acumulados, transferencia (comisión mín. 2 € a cargo del afiliado); autofactura |
| 2 | **GetYourGuide** (directo o vía Awin/Travelpayouts) | Mismas páginas, público en inglés | 5–8% según red; cookie 30 días | Fuentes no coinciden: ver el portal oficial |
| 3 | **Viator** (Tripadvisor) | Mismas páginas | 8% directo (4% en Awin); cookie 30 días | Cobra después de la fecha del tour |
| 4 | **Booking.com** (directo o vía Awin) | `/escapadas` (alojamiento) | Variable (4% en Awin; el directo paga parte de la comisión de Booking) | Se cobra después de la estadía; pagos lentos |
| 5 | **Mercado Libre Afiliados** | Guías del blog con equipo (pileta, camping, picnic) | Hasta 15% según categoría (tasa de lanzamiento) | Cobro en Mercado Pago; hay que facturar |
| — | Ticketeras (Passline, Ticketek, Alternativa Teatral, Entradaweb) | Botón "Entradas" | Sin programa público | Acuerdo directo: va en la etapa de Destacados |

Reglas para los links: `rel="sponsored noopener"`, marca visible "Link de afiliado", nunca en lugar del link a la
fuente oficial (va al lado), nunca en redes con precio. Medir `affiliate_click` en GA4 (programa y página, sin datos
personales).

Para sumar un link de Civitatis: agregar la página a `CIVITATIS_PRODUCTOS` (verificada en civitatis.com) y usar
`<LinkCivitatis producto=… pagina=…>` (marca, `rel="sponsored noopener"` y medición incluidos). Sin código cargado no se ve.
