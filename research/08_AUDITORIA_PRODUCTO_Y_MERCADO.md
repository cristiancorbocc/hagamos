# 08 · Auditoría de producto, UX/UI y mercado (2026-11-13)

Repaso completo de cómo está construido "Che, hagamos", cómo se compara con lo que ya existe y qué conviene hacer. Lo marcado **Hecho** se implementó en la iteración 12; el resto queda priorizado.

## 1. Cómo está construido (y si es la mejor manera)

| Tema | Cómo está | Veredicto |
| --- | --- | --- |
| Arquitectura | App estática (React + Vite + TypeScript estricto), sin servidor ni base de datos. Cada página se genera en el build como HTML completo | **Correcto para esta etapa.** Carga rápido, cuesta cero, no hay nada que se caiga. No hay que migrar hasta necesitar cuentas, votaciones o pagos |
| Datos | Planes en JSON validados por un schema propio; agenda importada de fuentes oficiales tres veces por semana | Correcto. El punto débil es depender de 2 fuentes (ver §4) |
| Recomendador | Reglas fijas y determinísticas: tiempo, plata, lugar y edad nunca se relajan | Correcto y explicable. No hace falta IA en vivo |
| Calidad | 384 pruebas automáticas (incluye accesibilidad con axe), lint y typecheck antes de publicar | Fuerte para un MVP |
| SEO técnico | 163 páginas pre-renderizadas, datos estructurados (Event, HowTo, FAQPage, ItemList, BreadcrumbList), sitemap, llms.txt | Fuerte, pero **apagado**: `INDEXING_ENABLED = false` hasta tener nombre y dominio. Hoy Google no puede encontrarnos |
| Peso | Un solo bundle de ~400 kB (121 kB comprimido) | Aceptable. Mejora posible: partir por ruta (ver §5) |

**Conclusión:** la base técnica no es el cuello de botella. Lo son (a) la indexación apagada, (b) la cantidad de fuentes de la agenda y (c) que todavía no medimos uso.

## 2. Auditoría UX/UI en celular (375 px)

Medido sobre producción antes de los cambios.

| Hallazgo | Impacto | Estado |
| --- | --- | --- |
| En la agenda, la primera actividad aparecía a 540 px de 812: tres filas de filtros ocupaban la pantalla | Alto: había que scrollear para ver contenido | **Hecho.** Calendario en una fila, categorías en otra, y gratis/zona plegados en "Filtros". Además se quitó el párrafo de relleno. Medido: la primera actividad pasó de 540 px a 451 px (con la franja beta de 32 px incluida) y ahora entra entera en la primera pantalla |
| No se podía elegir un día concreto: solo hoy, finde, 7 días o todo | Alto: "¿qué hay el sábado 21?" no tenía respuesta | **Hecho.** Tira de 14 días con cuántas actividades hay, más "Otra fecha" hasta 90 días |
| Al volver de una actividad se perdía el filtro elegido | Medio | **Hecho.** El día queda en la dirección (`?fecha=`), sobrevive a "Atrás" y se puede compartir |
| El título de la tarjeta era un blanco de 30 px de alto (mínimo recomendado: 44) | Medio: errores al tocar | **Hecho.** Toda la tarjeta lleva al detalle |
| Los tres botones de cada plan ocupaban dos renglones | Medio: tarjetas muy altas | **Hecho.** Entran en una fila |
| Links del pie de 18 px de alto | Bajo | **Hecho.** 44 px |
| Fechas con tres días se leían "vie y sáb y dom" | Bajo | **Hecho** |
| No había nada para familias con chicos | Alto (pedido por usuarios) | **Hecho.** Ver §3 |
| Las tarjetas no tienen imagen | Medio: Fever y Time Out venden con foto | Pendiente: las fuentes no ceden imágenes con licencia clara. Opción: ilustración por categoría |
| No hay búsqueda por texto | Medio | Pendiente (prioridad 2) |
| No hay mapa ni "cerca mío" | Medio | Pendiente: pide permiso de ubicación; decidir con datos de uso |

## 3. "En familia" y calendario (lo pedido por usuarios)

- **Audiencia nueva "En familia"** con edad de los chicos: 0 a 1 año, 1 a 3, 3 a 6 y 6 o más. La edad es regla dura: si elegís 0 a 1, nunca aparece un plan para otra edad.
- **20 planes nuevos** escritos para familia, todos sin gasto obligatorio, con nota de seguridad obligatoria (el schema rechaza un plan de familia sin edades o sin nota de seguridad) y variante para lluvia.
- **Estado editorial:** quedan como **Borrador** hasta que una persona los revise. Tratándose de chicos, esa revisión importa más que en cualquier otro contenido.
- **Páginas nuevas:** `/familia` y una por edad (`/familia/bebes`, `/familia/1-a-3`, `/familia/3-a-6`, `/familia/6-o-mas`), con la agenda "Para chicos" y preguntas frecuentes.
- **Límite conocido:** la agenda no trae edad recomendada por actividad; la página lo avisa.

## 4. Mercado: contra quién competimos

Fuentes: listados de tiendas de apps, notas de prensa y sitios de los competidores (ver enlaces). No encontré estudios de UX independientes de 2026 para este rubro; las cifras de "mejora de citación" que circulan sobre GEO son de proveedores y no las pude verificar, así que no las uso.

| Competidor | Qué hace bien | Dónde podemos ganar |
| --- | --- | --- |
| **Time Out Buenos Aires** | Autoridad editorial, guías "qué hacer con chicos", accesos rápidos "esta noche / mañana / este finde" | Son notas largas, no una herramienta: no filtrás por día, edad, presupuesto y zona a la vez |
| **Fever** | Fotos, compra en la app, filtros por fecha, precio y cercanía; desde agosto de 2026 se integra con Gemini | Solo muestra lo que vende. No tiene lo gratuito ni lo oficial, ni planes sin gastar |
| **Eventbrite / Passline / Alternativa Teatral** | Catálogo enorme de lo que tiene entrada | Son ticketeras: buscás si ya sabés qué querés |
| **Agenda de la Ciudad (Turismo BA)** | Fuente oficial y gratuita | Una lista semanal sin filtros; nosotros la ordenamos |
| **Bs As Secreta / cuentas de Instagram** | Tono cercano y alcance en redes | Contenido efímero: no se puede consultar "qué hay el sábado" |

**Hueco que nadie cubre:** una respuesta en diez segundos a "¿qué hacemos hoy?" que mezcle lo gratis, lo oficial y lo pago, filtrada por con quién vas (incluida la edad de los chicos), cuándo y cuánto querés gastar. Ese es el producto.

**Señal a seguir:** Fever entró a Gemini. La gente va a preguntarle a un asistente "qué hacer el sábado con un nene de 4 años en Buenos Aires". Nuestras páginas por edad, por categoría y por día están pensadas para ser la respuesta citada. Solo funciona con la indexación prendida.

## 5. SEO / GEO / AEO

| Acción | Estado |
| --- | --- |
| Páginas propias para búsquedas reales: "qué hacer con chicos en Buenos Aires", "planes con bebés", "teatro en Buenos Aires" | **Hecho** (familia y edades hoy; categorías en la iteración 9) |
| Preguntas y respuestas visibles e idénticas en FAQPage (familia, calendario) | **Hecho** |
| Migas de pan (BreadcrumbList) en actividades, categorías y familia | **Hecho** |
| `eventStatus` e imagen en cada Event | **Hecho** |
| `llms.txt` actualizado: familia, categorías con cantidades, fuentes, y cómo pedir un día (`?fecha=`) | **Hecho.** Ojo: Google dijo que no lo usa; es barato y no molesta, pero no esperemos milagros |
| **Prender la indexación** | Bloqueado: necesita nombre aprobado y dominio. **Es la acción de SEO de mayor impacto y es la única que no depende de mí** |
| Hora de inicio en los eventos (hoy solo fecha) | Pendiente: Google la pide para mostrar resultados enriquecidos; hay que extraerla del texto de la fuente |
| Páginas por barrio/zona ("qué hacer en Palermo") | Pendiente (prioridad 2) |
| Foto por actividad | Pendiente: depende de licencias |

## 6. Próximos pasos, en orden

1. **Dueño:** INPI + dominio → prender indexación. Revisar los 20 planes de familia.
2. **Yo:** hora de inicio en eventos; búsqueda por texto; páginas por zona; ilustración por categoría.
3. **Yo:** más fuentes para la agenda (hoy 2). Es lo que más mejora la "calidad de información".
4. **Con datos de uso (Cloudflare Web Analytics, pendiente de activar):** decidir mapa, alertas y votación en grupo.

## Fuentes

- Time Out Buenos Aires, guías para ir con chicos: https://www.timeout.com/es/buenos-aires/que-hacer-con-chicos-actividades-infantiles-salidas-ninos
- Fever en Gemini (agosto 2026): https://newsroom.feverup.com/en-US/269240-fever-joins-gemini-live-experiences-now-just-a-conversation-away/
- Fever, ficha de la app: https://apps.apple.com/us/app/-/id497702817
- Agregadores de eventos por ciudad: https://localsinsider.com/?p=34826
- GEO, guía 2026 (con la salvedad sobre llms.txt): https://llmrefs.com/generative-engine-optimization
